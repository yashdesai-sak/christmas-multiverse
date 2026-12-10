import * as THREE from 'three';

/**
 * Generates a soft radial bokeh snowflake texture on a canvas for realistic 3D snow particles.
 */
export function createSnowflakeTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.45, 'rgba(235,245,255,0.85)');
  grad.addColorStop(1, 'rgba(235,245,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Undulating realistic snow-drifted terrain mesh.
 */
export function createSnowGround(color = 0xeaf4ff, radius = 36, amp = 0.42) {
  const geo = new THREE.CircleGeometry(radius, 64, 1);
  // Use PlaneGeometry for rich radial snow-drift vertex waves
  geo.dispose();
  const plane = new THREE.PlaneGeometry(radius * 2, radius * 2, 56, 56);
  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const dist = Math.hypot(x, y);
    // Keep center path slightly flatter for cottages/altar while rolling snow hills surround it
    const flatten = Math.min(1, Math.max(0.15, (dist - 2.5) / 6));
    const drift =
      (Math.sin(x * 0.38) * Math.cos(y * 0.34) * 0.65 +
        Math.sin(x * 0.8 + y * 0.6) * 0.35) *
      amp *
      flatten;
    pos.setZ(i, drift);
  }
  plane.computeVertexNormals();

  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.62,
    metalness: 0.04
  });
  const mesh = new THREE.Mesh(plane, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Multi-tier pine tree with organic snow boughs, ornaments, and twinkling fairy lights.
 */
export function createPineTree(height = 3.4, snowTop = true, withLights = false) {
  const group = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.25, height * 0.28, 12),
    new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.92 })
  );
  trunk.position.y = height * 0.14;
  trunk.castShadow = true;
  group.add(trunk);

  const layers = 4;
  const lightBulbs = [];
  const palette = [0xff4d6d, 0xffd166, 0x72efdd, 0xf7a8d8, 0xfff3b0];

  for (let i = 0; i < layers; i++) {
    const t = i / (layers - 1);
    const r = height * 0.38 * (1 - t * 0.56);
    const h = height * 0.36 * (1 - t * 0.18);
    const y = height * 0.24 + i * (height * 0.19);

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(r, h, 14),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x14532d : 0x166534,
        roughness: 0.82
      })
    );
    cone.position.y = y;
    cone.rotation.y = i * 0.4;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);

    if (snowTop) {
      const snowCone = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.78, h * 0.42, 14),
        new THREE.MeshStandardMaterial({ color: 0xf4f9ff, roughness: 0.55 })
      );
      snowCone.position.y = y + h * 0.27;
      snowCone.rotation.y = i * 0.4;
      group.add(snowCone);
    }

    if (withLights) {
      const count = Math.max(3, 6 - i);
      for (let j = 0; j < count; j++) {
        const angle = (j / count) * Math.PI * 2 + i * 0.65;
        const bulbColor = palette[(i + j) % palette.length];
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.068, 10, 10),
          new THREE.MeshStandardMaterial({
            color: bulbColor,
            emissive: bulbColor,
            emissiveIntensity: 1.9,
            roughness: 0.2
          })
        );
        bulb.position.set(
          Math.cos(angle) * r * 0.86,
          y - h * 0.22,
          Math.sin(angle) * r * 0.86
        );
        bulb.userData.phase = i * 1.4 + j * 0.85;
        group.add(bulb);
        lightBulbs.push(bulb);
      }
    }
  }

  return { group, lightBulbs };
}

export function createGiftBox(size = 0.7, boxColor = 0xd62839, ribbonColor = 0xffd166) {
  const group = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(size, size * 0.84, size),
    new THREE.MeshPhysicalMaterial({
      color: boxColor,
      roughness: 0.3,
      clearcoat: 0.6,
      clearcoatRoughness: 0.25
    })
  );
  box.position.y = size * 0.42;
  box.castShadow = true;
  group.add(box);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(size * 1.06, size * 0.16, size * 1.06),
    new THREE.MeshPhysicalMaterial({ color: boxColor, roughness: 0.28, clearcoat: 0.6 })
  );
  lid.position.y = size * 0.82;
  group.add(lid);

  const rMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    emissive: ribbonColor,
    emissiveIntensity: 0.3,
    roughness: 0.22,
    metalness: 0.45
  });
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.08, size * 0.9, size * 0.15), rMat);
  r1.position.y = size * 0.45;
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.15, size * 0.9, size * 1.08), rMat);
  r2.position.y = size * 0.45;
  group.add(r1, r2);

  const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(size * 0.15, size * 0.045, 28, 8), rMat);
  bow.position.y = size * 0.96;
  group.add(bow);

  return group;
}

export function createCandyCane(scale = 1) {
  const group = new THREE.Group();
  const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 0.8 });
  const redMat = new THREE.MeshPhysicalMaterial({ color: 0xe63946, roughness: 0.2, clearcoat: 0.8 });

  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 * scale, 0.08 * scale, 0.24 * scale, 12),
      i % 2 === 0 ? redMat : whiteMat
    );
    seg.position.y = (i * 0.24 + 0.12) * scale;
    seg.castShadow = true;
    group.add(seg);
  }
  const hook = new THREE.Mesh(
    new THREE.TorusGeometry(0.22 * scale, 0.08 * scale, 12, 20, Math.PI),
    redMat
  );
  hook.position.set(0.22 * scale, 1.44 * scale, 0);
  group.add(hook);
  return group;
}

/**
 * Animated Northern Lights (Aurora Borealis) translucent ribbon for winter sky scenes.
 */
export function createAuroraRibbon(colorA = 0x72efdd, colorB = 0xc77dff) {
  const geo = new THREE.PlaneGeometry(34, 6.5, 40, 6);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) }
    },
    vertexShader: `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.z += sin(p.x * 0.35 + uTime * 0.7) * 1.4;
        p.y += cos(p.x * 0.22 + uTime * 0.5) * 0.5;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      varying vec2 vUv;
      void main() {
        float verticalFade = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.45, 1.0, vUv.y));
        float edgeFade = smoothstep(0.0, 0.18, vUv.x) * (1.0 - smoothstep(0.82, 1.0, vUv.x));
        float wave = 0.55 + 0.45 * sin(vUv.x * 18.0 + uTime * 1.2);
        vec3 col = mix(uColorA, uColorB, vUv.x * 0.7 + 0.2 * sin(uTime * 0.4));
        gl_FragColor = vec4(col, verticalFade * edgeFade * wave * 0.48);
      }
    `
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 9.2, -16);
  mesh.rotation.x = 0.18;
  return { mesh, mat };
}
