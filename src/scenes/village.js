import * as THREE from 'three';
import { createPineTree, createGiftBox, createCandyCane, createSnowGround, createAuroraRibbon } from './sceneHelpers.js';

function createCottage(x, z, rotY = 0) {
  const group = new THREE.Group();
  const smokePuffs = [];

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 1.75, 2.1),
    new THREE.MeshStandardMaterial({ color: 0xfff3e6, roughness: 0.82 })
  );
  wall.position.y = 0.875;
  wall.castShadow = true;
  wall.receiveShadow = true;
  group.add(wall);

  // Timber frame beams
  const beamMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  for (const bx of [-1.22, 1.22]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.76, 2.16), beamMat);
    post.position.set(bx, 0.88, 0);
    group.add(post);
  }

  // Stone Chimney + Rising Smoke
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 1.35, 0.44),
    new THREE.MeshStandardMaterial({ color: 0x6c757d, roughness: 0.95 })
  );
  chimney.position.set(0.75, 2.35, -0.3);
  group.add(chimney);

  const smokeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.42,
    roughness: 1
  });
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14 + i * 0.04, 10, 10), smokeMat);
    puff.position.set(0.75, 3.1 + i * 0.42, -0.3);
    puff.userData.offset = i * 0.7;
    group.add(puff);
    smokePuffs.push(puff);
  }

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.05, 1.35, 4),
    new THREE.MeshStandardMaterial({ color: 0x8d1b22, roughness: 0.72 })
  );
  roof.position.y = 2.35;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  group.add(roof);

  const snowRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.96, 0.58, 4),
    new THREE.MeshStandardMaterial({ color: 0xf8fbff, roughness: 0.5 })
  );
  snowRoof.position.y = 2.75;
  snowRoof.rotation.y = Math.PI / 4;
  group.add(snowRoof);

  // Warm glowing framed windows
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffe082,
    emissive: 0xffb703,
    emissiveIntensity: 2.1
  });
  for (const wx of [-0.62, 0.62]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.66, 0.06), beamMat);
    frame.position.set(wx, 0.98, 1.05);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), winMat);
    pane.position.set(wx, 0.98, 1.09);
    group.add(frame, pane);
  }

  // Cozy PointLight spilling warm light on snow outside cottage
  const porchLight = new THREE.PointLight(0xffb703, 1.5, 5.5);
  porchLight.position.set(0, 1.25, 1.45);
  group.add(porchLight);

  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.96, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x5f1816, roughness: 0.8 })
  );
  door.position.set(0, 0.48, 1.05);
  group.add(door);

  group.position.set(x, 0, z);
  group.rotation.y = rotY;
  return { group, smokePuffs };
}

function createStreetLamp(x, z) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.07, 2.3, 10),
    new THREE.MeshStandardMaterial({ color: 0x22223b, metalness: 0.6, roughness: 0.4 })
  );
  post.position.y = 1.15;
  g.add(post);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffc300, emissiveIntensity: 2.4 })
  );
  globe.position.y = 2.35;
  g.add(globe);
  const light = new THREE.PointLight(0xffd166, 1.6, 6.5);
  light.position.y = 2.35;
  g.add(light);
  g.position.set(x, 0, z);
  return g;
}

function createReindeer() {
  const group = new THREE.Group();
  const brown = new THREE.MeshStandardMaterial({ color: 0x7f4f24, roughness: 0.78 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.55, 8, 12), brown);
  body.rotation.z = Math.PI / 2;
  body.position.y = 0.72;
  body.castShadow = true;
  group.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.4, 10), brown);
  neck.position.set(0.36, 0.95, 0);
  neck.rotation.z = -0.35;
  group.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 12), brown);
  head.scale.set(1.25, 0.95, 0.9);
  head.position.set(0.52, 1.16, 0);
  group.add(head);
  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xff2a4b, emissive: 0xff2a4b, emissiveIntensity: 2.4 })
  );
  nose.position.set(0.74, 1.14, 0);
  group.add(nose);
  for (const lx of [-0.26, 0.26]) {
    for (const lz of [-0.12, 0.12]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.55, 8), brown);
      leg.position.set(lx, 0.28, lz);
      group.add(leg);
    }
  }
  return group;
}

function createSleigh() {
  const group = new THREE.Group();
  const sleighBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.52, 0.82),
    new THREE.MeshPhysicalMaterial({ color: 0xd62828, roughness: 0.3, clearcoat: 0.7 })
  );
  group.add(sleighBody);
  const goldTrim = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.12, 0.88),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.7, metalness: 0.6 })
  );
  goldTrim.position.y = -0.28;
  group.add(goldTrim);
  const deer = createReindeer();
  deer.scale.setScalar(0.65);
  deer.position.set(1.45, -0.35, 0);
  group.add(deer);

  // Sparkle trail behind sleigh
  const trail = [];
  const sparkMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    emissive: 0xffd166,
    emissiveIntensity: 2.5
  });
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.08 - i * 0.008, 0), sparkMat);
    sp.position.set(-1.1 - i * 0.42, (i % 2 === 0 ? 0.08 : -0.08), 0);
    group.add(sp);
    trail.push(sp);
  }
  return { group, trail };
}

export function buildVillageScene() {
  const root = new THREE.Group();
  const animatedLights = [];
  const clickables = [];
  const smokeAll = [];

  root.add(createSnowGround(0xe4f0ff, 38, 0.48));

  const aurora = createAuroraRibbon(0x72efdd, 0xf7a8d8);
  root.add(aurora.mesh);

  // Center Grand Christmas Tree
  const mainTree = createPineTree(5.8, true, true);
  mainTree.group.position.set(0, 0, -4.5);
  root.add(mainTree.group);
  animatedLights.push(...mainTree.lightBulbs);

  const treeGlow = new THREE.PointLight(0xffd166, 2.2, 9);
  treeGlow.position.set(0, 2.8, -4.1);
  root.add(treeGlow);

  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.4, 0),
    new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffc300, emissiveIntensity: 2.4 })
  );
  star.position.set(0, 5.9, -4.5);
  star.userData.secretId = 'village_secret_star';
  star.userData.secretLabel = 'Secret Stardust';
  root.add(star);
  clickables.push(star);

  // Surrounding trees
  const treeCoords = [
    [-7.5, -7, 3.8], [7.8, -6.5, 4.0], [-9.2, -2, 3.2], [9.2, -2.5, 3.4], [-5.5, -10.5, 4.5], [5.5, -10, 4.3]
  ];
  treeCoords.forEach(([x, z, h]) => {
    const t = createPineTree(h, true, true);
    t.group.position.set(x, 0, z);
    root.add(t.group);
    animatedLights.push(...t.lightBulbs);
  });

  // Cozy cottages + smoke
  [
    [-4.9, -4.2, 0.45],
    [5.0, -4.0, -0.45],
    [0.2, -10.2, 0]
  ].forEach(([x, z, r]) => {
    const c = createCottage(x, z, r);
    root.add(c.group);
    smokeAll.push(...c.smokePuffs);
  });

  // Glowing Streetlamps
  root.add(createStreetLamp(-2.6, -2.8));
  root.add(createStreetLamp(2.6, -2.8));

  // Presents & Candy Canes
  root.add(createGiftBox(0.75, 0xe63946, 0xffd166)).position.set(-1.35, 0, -3.5);
  root.add(createGiftBox(0.65, 0x2a9d8f, 0xf7a8d8)).position.set(1.25, 0, -3.4);
  root.add(createGiftBox(0.55, 0xb5838d, 0xffe066)).position.set(0.4, 0, -2.9);

  const cane1 = createCandyCane(0.95);
  cane1.position.set(-2.2, 0, -2.1);
  root.add(cane1);
  const cane2 = createCandyCane(0.95);
  cane2.position.set(2.2, 0, -2.1);
  cane2.rotation.y = Math.PI;
  root.add(cane2);

  const reindeer = createReindeer();
  reindeer.position.set(2.9, 0, -5.8);
  reindeer.rotation.y = -2.2;
  root.add(reindeer);

  const sleigh = createSleigh();
  sleigh.group.position.set(-18, 6.5, -10);
  root.add(sleigh.group);

  return {
    root,
    skyColor: 0x081029,
    fogColor: 0x0e183b,
    cameraPos: new THREE.Vector3(0, 2.75, 5.9),
    lookAt: new THREE.Vector3(0, 1.85, -4.2),
    clickables,
    update(t) {
      aurora.mat.uniforms.uTime.value = t;
      animatedLights.forEach((bulb) => {
        bulb.material.emissiveIntensity = 1.0 + 1.2 * Math.sin(t * 3.2 + bulb.userData.phase);
      });
      star.rotation.y = t * 1.4;
      star.position.y = 5.9 + Math.sin(t * 2.2) * 0.12;

      smokeAll.forEach((puff) => {
        const life = ((t * 0.45 + puff.userData.offset) % 2.4) / 2.4;
        puff.position.y = 3.05 + life * 1.7;
        puff.position.x = 0.75 + Math.sin(t * 1.4 + puff.userData.offset) * 0.16;
        puff.scale.setScalar(0.75 + life * 0.9);
      });

      const cycle = (t % 18) / 18;
      sleigh.group.position.x = -20 + cycle * 40;
      sleigh.group.position.y = 6.2 + Math.sin(cycle * Math.PI * 2) * 0.9;
      sleigh.group.position.z = -11 + Math.cos(cycle * Math.PI) * 2;
      sleigh.trail.forEach((sp, i) => {
        sp.rotation.y = t * 4 + i;
        sp.scale.setScalar(0.7 + 0.4 * Math.sin(t * 6 + i));
      });
      reindeer.rotation.z = Math.sin(t * 2) * 0.03;
    }
  };
}
