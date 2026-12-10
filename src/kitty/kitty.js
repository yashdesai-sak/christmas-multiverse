import * as THREE from 'three';
import { applyKittyAnimation } from './animations.js';
import { KITTY_DIALOGUES, pickRandom } from './dialogue.js';
import { gameState } from '../core/gameState.js';
import { audio } from '../systems/audio.js';
import { evaluateStatAchievements } from '../systems/achievements.js';

/**
 * Builds an original kawaii white kitten Christmas elf 3D model using Three.js primitives.
 */
function buildKittyModel() {
  const root = new THREE.Group();

  const whiteFur = new THREE.MeshStandardMaterial({ color: 0xfffdfd, roughness: 0.55 });
  const redSuit = new THREE.MeshStandardMaterial({ color: 0xd62839, roughness: 0.45 });
  const greenSuit = new THREE.MeshStandardMaterial({ color: 0x1b7a43, roughness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.25 });
  const pinkBlush = new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.6 });
  const darkEye = new THREE.MeshStandardMaterial({ color: 0x1a1423, roughness: 0.15 });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const tearMat = new THREE.MeshBasicMaterial({ color: 0x72efdd });

  // Body Group
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.55, 0);
  root.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.56, 16), greenSuit);
  bodyGroup.add(torso);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 10, 20), whiteFur);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.25;
  bodyGroup.add(collar);

  const trim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 10, 20), whiteFur);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = -0.26;
  bodyGroup.add(trim);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.305, 0.08, 16), redSuit);
  belt.position.y = -0.06;
  bodyGroup.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.05), goldMat);
  buckle.position.set(0, -0.06, 0.29);
  bodyGroup.add(buckle);

  // Cute kitten tail
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), whiteFur);
  tail.scale.set(0.8, 0.8, 1.8);
  tail.position.set(0, -0.18, -0.34);
  bodyGroup.add(tail);

  // Arms
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.42, 0.72, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.22, 6, 10), redSuit);
    sleeve.position.y = -0.14;
    pivot.add(sleeve);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), whiteFur);
    paw.position.y = -0.3;
    pivot.add(paw);
    root.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs + Tiny Elf Shoes
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.18, 0.16, 0);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 10), whiteFur);
    leg.position.y = -0.08;
    pivot.add(leg);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 10), redSuit);
    boot.scale.set(1, 0.75, 1.35);
    boot.position.set(0, -0.2, 0.04);
    pivot.add(boot);
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), goldMat);
    bell.position.set(0, -0.16, 0.18);
    pivot.add(bell);
    root.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.18, 0);
  root.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 20), whiteFur);
  head.scale.set(1.18, 0.96, 1.0);
  headGroup.add(head);

  // Pointed Cat Ears
  const earGeo = new THREE.ConeGeometry(0.14, 0.26, 12);
  const earL = new THREE.Mesh(earGeo, whiteFur);
  earL.position.set(-0.32, 0.34, 0.02);
  earL.rotation.z = 0.42;
  const earR = new THREE.Mesh(earGeo, whiteFur);
  earR.position.set(0.32, 0.34, 0.02);
  earR.rotation.z = -0.42;
  headGroup.add(earL, earR);

  // Inner Ears
  const innerGeo = new THREE.ConeGeometry(0.075, 0.15, 10);
  const innerL = new THREE.Mesh(innerGeo, pinkBlush);
  innerL.position.set(-0.32, 0.33, 0.08);
  innerL.rotation.z = 0.42;
  const innerR = new THREE.Mesh(innerGeo, pinkBlush);
  innerR.position.set(0.32, 0.33, 0.08);
  innerR.rotation.z = -0.42;
  headGroup.add(innerL, innerR);

  // Signature Red Christmas Bow on left ear
  const bowGroup = new THREE.Group();
  bowGroup.position.set(-0.28, 0.33, 0.22);
  bowGroup.rotation.z = 0.35;
  const bowLoopGeo = new THREE.SphereGeometry(0.09, 10, 10);
  const bowL = new THREE.Mesh(bowLoopGeo, redSuit);
  bowL.scale.set(1.2, 0.9, 0.55);
  bowL.position.x = -0.09;
  const bowR = new THREE.Mesh(bowLoopGeo, redSuit);
  bowR.scale.set(1.2, 0.9, 0.55);
  bowR.position.x = 0.09;
  const bowCenter = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), goldMat);
  bowGroup.add(bowL, bowR, bowCenter);
  headGroup.add(bowGroup);

  // Pointed Elf Hat
  const hatGroup = new THREE.Group();
  hatGroup.position.set(0.06, 0.37, -0.02);
  hatGroup.rotation.z = -0.22;
  const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.5, 14), greenSuit);
  hatCone.position.y = 0.2;
  const hatTrim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 8, 18), whiteFur);
  hatTrim.rotation.x = Math.PI / 2;
  const hatPom = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), whiteFur);
  hatPom.position.y = 0.46;
  hatGroup.add(hatCone, hatTrim, hatPom);
  headGroup.add(hatGroup);

  // Large Adorable Kawaii Eyes + Sparkle
  const makeEye = (x) => {
    const g = new THREE.Group();
    g.position.set(x, -0.02, 0.39);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), darkEye);
    pupil.scale.set(0.88, 1.18, 0.5);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), shineMat);
    sparkle.position.set(0.02, 0.03, 0.032);
    g.add(pupil, sparkle);
    headGroup.add(g);
    return g;
  };
  const leftEye = makeEye(-0.18);
  const rightEye = makeEye(0.18);

  // Cute Nose & Blush Cheeks
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), goldMat);
  nose.scale.set(1.3, 0.9, 0.8);
  nose.position.set(0, -0.08, 0.42);
  headGroup.add(nose);

  const cheekGeo = new THREE.SphereGeometry(0.058, 12, 12);
  const cheekL = new THREE.Mesh(cheekGeo, pinkBlush);
  cheekL.scale.set(1.3, 0.8, 0.4);
  cheekL.position.set(-0.27, -0.1, 0.35);
  const cheekR = new THREE.Mesh(cheekGeo, pinkBlush);
  cheekR.scale.set(1.3, 0.8, 0.4);
  cheekR.position.set(0.27, -0.1, 0.35);
  headGroup.add(cheekL, cheekR);

  // Cute 3D Whiskers on each cheek
  const whiskerMat = new THREE.MeshStandardMaterial({ color: 0x3a2e39, roughness: 0.5 });
  const whiskerGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6);
  for (const side of [-1, 1]) {
    [-0.18, 0, 0.18].forEach((angle, idx) => {
      const w = new THREE.Mesh(whiskerGeo, whiskerMat);
      w.position.set(side * 0.42, -0.04 - idx * 0.045, 0.25);
      w.rotation.z = Math.PI / 2 + side * angle;
      w.rotation.y = side * -0.25;
      headGroup.add(w);
    });
  }

  // Teardrops (for crying animation)
  const tearL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), tearMat);
  tearL.position.set(-0.18, 1.07, 0.43);
  tearL.visible = false;
  const tearR = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), tearMat);
  tearR.position.set(0.18, 1.07, 0.43);
  tearR.visible = false;
  root.add(tearL, tearR);

  return {
    root,
    bodyGroup,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftEye,
    rightEye,
    tail,
    hatPom,
    tearL,
    tearR
  };
}

export class KittyCompanion {
  constructor() {
    this.container = document.getElementById('kitty-companion');
    this.viewport = document.getElementById('kitty-viewport');
    this.canvas = document.getElementById('kitty-canvas');
    this.fallback = document.getElementById('kitty-fallback');
    this.bubble = document.getElementById('kitty-speech-bubble');
    this.speechText = document.getElementById('kitty-speech-text');
    this.moodBadge = document.getElementById('kitty-mood-badge');
    this.ttsBtn = document.getElementById('btn-kitty-tts');

    this.currentAnim = 'idle';
    this.animTimer = 0;
    this.animRevertTimeout = null;
    this.typewriterTimer = null;
    this.bubbleHideTimer = null;
    this.idleWatchTimer = null;
    this.recentClickTimes = [];
    this.pointerOffset = { x: 0, y: 0 };
    this.clock = new THREE.Clock();
    this.webglOk = false;

    this.init3D();
    this.bindEvents();
    this.startIdleWatch();
    this.animate();
  }

  init3D() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: true
      });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(160, 175);
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.08;

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(40, 160 / 175, 0.1, 20);
      this.camera.position.set(0, 0.35, 3.15);
      this.camera.lookAt(0, 0.15, 0);

      // 3-point studio lighting for cinematic figurine look
      const hemi = new THREE.HemisphereLight(0xfff7fa, 0x90b4e8, 1.15);
      const keyLight = new THREE.DirectionalLight(0xfff3e0, 1.15);
      keyLight.position.set(2.5, 4.5, 4);
      const rimLight = new THREE.PointLight(0xf7a8d8, 1.6, 8);
      rimLight.position.set(-2.2, 2.0, -1.8);
      this.scene.add(hemi, keyLight, rimLight);

      // Snow-globe base mound
      const snowBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.88, 0.18, 24),
        new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.55 })
      );
      snowBase.position.set(0, -0.94, 0);
      this.scene.add(snowBase);

      this.rig = buildKittyModel();
      this.scene.add(this.rig.root);
      this.webglOk = true;
    } catch (err) {
      console.warn('Kitty WebGL fallback activated:', err);
      this.webglOk = false;
      this.canvas.classList.add('hidden');
      this.fallback.classList.remove('hidden');
    }
  }

  bindEvents() {
    const handlePoke = () => {
      audio.playSfx('kitty');
      const state = gameState.get();
      state.kittyStats.clicks += 1;
      gameState.notify();
      evaluateStatAchievements();

      const now = Date.now();
      this.recentClickTimes = this.recentClickTimes.filter((t) => now - t < 4500);
      this.recentClickTimes.push(now);

      if (this.recentClickTimes.length >= 4) {
        this.say(pickRandom(KITTY_DIALOGUES.clickSpam), 'facepalm', { badge: '😤', duration: 4800 });
        return;
      }

      if (state.kittyStats.clicks === 7 || state.kittyStats.clicks === 14) {
        this.say(pickRandom(KITTY_DIALOGUES.secretDeveloper), 'lookingAtPlayer', {
          badge: '💘',
          duration: 6200
        });
        return;
      }

      const pick = pickRandom(KITTY_DIALOGUES.randomChats);
      this.say(pick.text, pick.anim, { badge: '🎀', duration: 4800 });
    };

    this.viewport.addEventListener('click', handlePoke);
    this.viewport.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handlePoke();
      }
    });

    window.addEventListener('pointermove', (e) => {
      this.pointerOffset.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerOffset.y = (e.clientY / window.innerHeight) * 2 - 1;
      this.resetIdleWatch();
    });

    if (this.ttsBtn) {
      this.syncTtsButton();
      this.ttsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const cur = gameState.get().settings.ttsEnabled;
        gameState.updateSetting('ttsEnabled', !cur);
        this.syncTtsButton();
        if (!cur) {
          this.speakText('Hello! Voice mode is on!');
        } else {
          window.speechSynthesis?.cancel();
        }
      });
    }
  }

  syncTtsButton() {
    if (!this.ttsBtn) return;
    const on = gameState.get().settings.ttsEnabled;
    this.ttsBtn.classList.toggle('active', on);
    this.ttsBtn.textContent = on ? '🔊' : '🗣️';
  }

  show() {
    this.container.classList.remove('hidden');
  }

  hide() {
    this.container.classList.add('hidden');
  }

  setAnimation(animName = 'idle', durationMs = 3400) {
    this.currentAnim = animName;
    this.animTimer = 0;
    if (this.animRevertTimeout) clearTimeout(this.animRevertTimeout);
    if (animName !== 'idle' && durationMs > 0) {
      this.animRevertTimeout = setTimeout(() => {
        this.currentAnim = 'idle';
        this.animTimer = 0;
      }, durationMs);
    }
  }

  /**
   * Make Kitty speak with typewriter effect, animation, and optional TTS.
   */
  say(text, anim = 'waving', { badge = '✨', duration = 5600, autoHide = true } = {}) {
    this.show();
    this.setAnimation(anim, Math.max(2800, duration - 400));
    if (this.moodBadge) this.moodBadge.textContent = badge;

    this.bubble.classList.remove('hidden');
    if (this.typewriterTimer) clearInterval(this.typewriterTimer);
    if (this.bubbleHideTimer) clearTimeout(this.bubbleHideTimer);

    const reduced = gameState.get().settings.reducedMotion;
    if (reduced) {
      this.speechText.textContent = text;
    } else {
      this.speechText.textContent = '';
      let idx = 0;
      this.typewriterTimer = setInterval(() => {
        idx += 1;
        this.speechText.textContent = text.slice(0, idx);
        if (idx >= text.length) {
          clearInterval(this.typewriterTimer);
          this.typewriterTimer = null;
        }
      }, 20);
    }

    if (gameState.get().settings.ttsEnabled) {
      this.speakText(text);
    }

    if (autoHide) {
      this.bubbleHideTimer = setTimeout(() => {
        this.bubble.classList.add('hidden');
      }, duration);
    }
  }

  speakText(text) {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.pitch = 1.35;
      utter.rate = 1.06;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore TTS browser restrictions
    }
  }

  pointAtElement(selector) {
    const el = document.querySelector(selector);
    if (el) {
      el.classList.add('kitty-spotlight');
      setTimeout(() => el.classList.remove('kitty-spotlight'), 2600);
    }
    this.setAnimation('pointing', 2600);
  }

  startIdleWatch() {
    this.resetIdleWatch();
  }

  resetIdleWatch() {
    if (this.idleWatchTimer) clearTimeout(this.idleWatchTimer);
    this.idleWatchTimer = setTimeout(() => {
      const ch = gameState.get().currentChapter;
      if (ch !== 'menu' && ch !== 'finale' && !this.container.classList.contains('hidden')) {
        this.say(pickRandom(KITTY_DIALOGUES.idleTooLong), 'lookingAtPlayer', { badge: '👀', duration: 4800 });
      }
      this.resetIdleWatch();
    }, 26000);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    if (!this.webglOk || !this.rig) return;
    const dt = this.clock.getDelta();
    const t = this.clock.elapsedTime;
    this.animTimer += dt;
    const reduced = gameState.get().settings.reducedMotion;
    applyKittyAnimation(
      this.rig,
      reduced ? 'idle' : this.currentAnim,
      t,
      this.animTimer,
      this.pointerOffset,
      false
    );
    this.renderer.render(this.scene, this.camera);
  }
}
