import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildVillageScene } from './village.js';
import { buildWorkshopScene } from './workshop.js';
import { buildForestScene } from './forest.js';
import { buildCastleScene } from './castle.js';
import { createSnowflakeTexture } from './sceneHelpers.js';
import { gameState } from '../core/gameState.js';

export class WorldStage {
  constructor(canvas, fallbackEl, snowCanvas, onSecretClick) {
    this.canvas = canvas;
    this.fallbackEl = fallbackEl;
    this.snowCanvas = snowCanvas;
    this.onSecretClick = onSecretClick;
    this.renderer = null;
    this.composer = null;
    this.bloomPass = null;
    this.scene = null;
    this.camera = null;
    this.activeEnv = null;
    this.envBuilders = {
      village: buildVillageScene,
      workshop: buildWorkshopScene,
      forest: buildForestScene,
      castle: buildCastleScene
    };
    this.envs = {};
    this.clock = new THREE.Clock();
    this.mouseNDC = new THREE.Vector2(0, 0);
    this.targetCam = new THREE.Vector3(0, 2.7, 5.8);
    this.targetLook = new THREE.Vector3(0, 1.8, -4);
    this.raycaster = new THREE.Raycaster();
    this.webglOk = false;

    this.initWebGL();
    this.init2DSnowOverlay();
    this.bindEvents();
    this.setScene('village');
    this.animate();
  }

  initWebGL() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x081029);
      this.scene.fog = new THREE.FogExp2(0x0e183b, 0.036);

      this.camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
      this.camera.position.copy(this.targetCam);

      const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.95);
      this.scene.add(hemi);

      const moonDir = new THREE.DirectionalLight(0xeef6ff, 1.35);
      moonDir.position.set(8, 14, 9);
      moonDir.castShadow = true;
      moonDir.shadow.mapSize.width = 1024;
      moonDir.shadow.mapSize.height = 1024;
      this.scene.add(moonDir);

      const pinkAccent = new THREE.PointLight(0xf7a8d8, 1.25, 24);
      pinkAccent.position.set(-5, 4.5, -2);
      this.scene.add(pinkAccent);

      // Luminous Full Moon
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(1.5, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0xfff8e7 })
      );
      moon.position.set(-10, 11.5, -28);
      this.scene.add(moon);

      // Starfield Dome
      const starCount = 320;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 65;
        starPos[i * 3 + 1] = 4 + Math.random() * 20;
        starPos[i * 3 + 2] = -12 - Math.random() * 28;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      this.stars = new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({ color: 0xfff5d6, size: 0.18, transparent: true, opacity: 0.9 })
      );
      this.scene.add(this.stars);

      // Realistic soft bokeh 3D Snowfall
      const snowTex = createSnowflakeTexture();
      const count = 480;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 32;
        positions[i * 3 + 1] = Math.random() * 15;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 26 - 3;
      }
      const snowGeo = new THREE.BufferGeometry();
      snowGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const snowMat = new THREE.PointsMaterial({
        color: 0xffffff,
        map: snowTex,
        size: 0.24,
        transparent: true,
        opacity: 0.9,
        depthWrite: false
      });
      this.snowPoints = new THREE.Points(snowGeo, snowMat);
      this.scene.add(this.snowPoints);

      // Post-processing UnrealBloomPass for cinematic glow
      try {
        this.composer = new EffectComposer(this.renderer);
        this.composer.addPass(new RenderPass(this.scene, this.camera));
        this.bloomPass = new UnrealBloomPass(
          new THREE.Vector2(window.innerWidth, window.innerHeight),
          0.42,
          0.65,
          0.78
        );
        this.composer.addPass(this.bloomPass);
        this.composer.addPass(new OutputPass());
      } catch {
        this.composer = null;
      }

      this.webglOk = true;
    } catch (err) {
      console.warn('WebGL unavailable for world background, using CSS fallback:', err);
      this.webglOk = false;
      this.canvas.classList.add('hidden');
      this.fallbackEl.classList.remove('hidden');
    }
  }

  init2DSnowOverlay() {
    if (!this.snowCanvas) return;
    this.snowCtx = this.snowCanvas.getContext('2d');
    this.resizeSnowCanvas();
    this.flakes = Array.from({ length: 48 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.2 + Math.random() * 2.2,
      vy: 0.35 + Math.random() * 0.95,
      vx: (Math.random() - 0.5) * 0.4,
      alpha: 0.28 + Math.random() * 0.42
    }));
  }

  resizeSnowCanvas() {
    if (!this.snowCanvas) return;
    this.snowCanvas.width = window.innerWidth;
    this.snowCanvas.height = window.innerHeight;
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      if (this.webglOk && this.renderer && this.camera) {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        if (this.composer) {
          this.composer.setSize(window.innerWidth, window.innerHeight);
        }
      }
      this.resizeSnowCanvas();
    });

    window.addEventListener('pointermove', (e) => {
      this.mouseNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouseNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    window.addEventListener('click', (e) => {
      if (!this.webglOk || !this.activeEnv || !this.activeEnv.clickables?.length) return;
      if (e.target.closest('button, a, input, select, .card, .kitty-viewport, .modal-card')) return;
      const pointer = new THREE.Vector2(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      this.raycaster.setFromCamera(pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.activeEnv.clickables, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData.secretId) obj = obj.parent;
        if (obj && obj.userData.secretId && this.onSecretClick) {
          this.onSecretClick(obj.userData.secretId, obj.userData.secretLabel);
        }
      }
    });
  }

  setScene(name) {
    if (!this.webglOk) return;
    if (!this.envs[name]) {
      const builder = this.envBuilders[name] || this.envBuilders.village;
      this.envs[name] = builder();
    }
    if (this.activeEnv && this.activeEnv.root) {
      this.scene.remove(this.activeEnv.root);
    }
    this.activeEnv = this.envs[name];
    this.scene.add(this.activeEnv.root);
    this.scene.background.setHex(this.activeEnv.skyColor);
    this.scene.fog.color.setHex(this.activeEnv.fogColor);
    this.targetCam.copy(this.activeEnv.cameraPos);
    this.targetLook.copy(this.activeEnv.lookAt);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const reduced = gameState.get().settings.reducedMotion;
    const t = this.clock.getElapsedTime();

    if (this.webglOk && this.renderer && this.scene && this.camera) {
      if (this.activeEnv && !reduced) {
        this.activeEnv.update(t);
      }

      if (this.stars && !reduced) {
        this.stars.material.opacity = 0.72 + Math.sin(t * 1.8) * 0.2;
      }

      if (this.snowPoints && !reduced) {
        const pos = this.snowPoints.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          let y = pos.getY(i) - 0.024;
          let x = pos.getX(i) + Math.sin(t + i) * 0.004;
          if (y < 0) y = 15;
          pos.setXY(i, x, y);
        }
        pos.needsUpdate = true;
      }

      const px = reduced ? 0 : this.mouseNDC.x * 0.35;
      const py = reduced ? 0 : this.mouseNDC.y * 0.18;
      this.camera.position.x += (this.targetCam.x + px - this.camera.position.x) * 0.04;
      this.camera.position.y += (this.targetCam.y + py - this.camera.position.y) * 0.04;
      this.camera.position.z += (this.targetCam.z - this.camera.position.z) * 0.04;
      this.camera.lookAt(this.targetLook);

      if (this.composer) {
        this.composer.render();
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    }

    if (this.snowCtx && this.flakes) {
      const ctx = this.snowCtx;
      ctx.clearRect(0, 0, this.snowCanvas.width, this.snowCanvas.height);
      if (!reduced) {
        for (const f of this.flakes) {
          f.y += f.vy;
          f.x += f.vx + Math.sin(t + f.y * 0.01) * 0.2;
          if (f.y > this.snowCanvas.height) {
            f.y = -4;
            f.x = Math.random() * this.snowCanvas.width;
          }
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${f.alpha})`;
          ctx.fill();
        }
      }
    }
  }
}
