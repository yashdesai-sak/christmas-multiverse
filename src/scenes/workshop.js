import * as THREE from 'three';
import { createPineTree, createGiftBox, createCandyCane, createSnowGround } from './sceneHelpers.js';

export function buildWorkshopScene() {
  const root = new THREE.Group();
  const gears = [];
  const animatedLights = [];
  const clickables = [];

  root.add(createSnowGround(0x522b1e, 30, 0.1));

  // Cozy Timber Workshop Back Wall & Brick Hearth
  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(16, 7.5, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x6f1d1b, roughness: 0.85 })
  );
  backWall.position.set(0, 3.6, -7);
  backWall.receiveShadow = true;
  root.add(backWall);

  const hearth = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 2.7, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x9b2226, roughness: 0.72 })
  );
  hearth.position.set(0, 1.35, -6.5);
  root.add(hearth);

  const fireGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 14, 14),
    new THREE.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0xff6b00, emissiveIntensity: 2.8 })
  );
  fireGlow.position.set(0, 0.75, -6.02);
  root.add(fireGlow);

  const hearthLight = new THREE.PointLight(0xff8800, 3.2, 12);
  hearthLight.position.set(0, 1.2, -5.2);
  root.add(hearthLight);

  // Brass Clockwork Gears
  const gearMat = new THREE.MeshStandardMaterial({
    color: 0xffd166,
    metalness: 0.65,
    roughness: 0.28
  });
  for (let i = 0; i < 3; i++) {
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.68 + i * 0.18, 0.14, 10, 14), gearMat);
    gear.position.set(-4.2 + i * 1.4, 3.7 + (i % 2) * 0.9, -6.5);
    gear.userData.dir = i % 2 === 0 ? 1 : -1;
    root.add(gear);
    gears.push(gear);
  }

  // Toy Workbench
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.9, 1.65),
    new THREE.MeshStandardMaterial({ color: 0x7f4f24, roughness: 0.75 })
  );
  bench.position.set(3.2, 0.45, -4.6);
  bench.castShadow = true;
  bench.receiveShadow = true;
  root.add(bench);

  root.add(createGiftBox(0.6, 0xe63946, 0xffd166)).position.set(2.2, 0.9, -4.5);
  root.add(createGiftBox(0.5, 0x2a9d8f, 0xffffff)).position.set(3.3, 0.9, -4.4);
  root.add(createGiftBox(0.55, 0xf7a8d8, 0xffd166)).position.set(4.3, 0.9, -4.6);

  const secretKey = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.MeshStandardMaterial({ color: 0xf7a8d8, emissive: 0xff5c8a, emissiveIntensity: 2.2 })
  );
  secretKey.position.set(-3.6, 1.45, -3.5);
  secretKey.userData.secretId = 'workshop_candy_key';
  secretKey.userData.secretLabel = 'Peppermint Skeleton Key';
  root.add(secretKey);
  clickables.push(secretKey);

  const tree = createPineTree(4.3, false, true);
  tree.group.position.set(-4.3, 0, -4.8);
  root.add(tree.group);
  animatedLights.push(...tree.lightBulbs);

  const cane = createCandyCane(1.1);
  cane.position.set(5.4, 0, -3.4);
  root.add(cane);

  return {
    root,
    skyColor: 0x240f13,
    fogColor: 0x240f13,
    cameraPos: new THREE.Vector3(0, 2.5, 5.2),
    lookAt: new THREE.Vector3(0, 1.7, -4.5),
    clickables,
    update(t) {
      gears.forEach((g) => {
        g.rotation.z = t * 0.9 * g.userData.dir;
      });
      const flicker = 0.92 + Math.sin(t * 7.5) * 0.08 + Math.cos(t * 13) * 0.05;
      fireGlow.scale.setScalar(flicker);
      hearthLight.intensity = 2.8 + Math.sin(t * 9) * 0.45;
      animatedLights.forEach((b) => {
        b.material.emissiveIntensity = 1.0 + 1.1 * Math.sin(t * 3 + b.userData.phase);
      });
      secretKey.rotation.y = t * 1.8;
      secretKey.position.y = 1.45 + Math.sin(t * 2.5) * 0.14;
    }
  };
}
