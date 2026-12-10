import * as THREE from 'three';
import { createPineTree, createSnowGround, createAuroraRibbon } from './sceneHelpers.js';

export function buildForestScene() {
  const root = new THREE.Group();
  const crystals = [];
  const clickables = [];

  root.add(createSnowGround(0xd9ecff, 36, 0.55));

  const aurora = createAuroraRibbon(0x48bfe3, 0xc77dff);
  root.add(aurora.mesh);

  const spots = [
    [-6, -5, 4.3], [6, -5, 4.5], [-8.5, -2, 3.8], [8.5, -2, 4.0],
    [-4.2, -8.5, 4.9], [4.2, -8.5, 5.0], [0, -10.5, 5.5]
  ];
  spots.forEach(([x, z, h]) => {
    const t = createPineTree(h, true, false);
    t.group.position.set(x, 0, z);
    root.add(t.group);
  });

  const crystalPositions = [
    [-2.8, 0.95, -3.5, 0x72efdd],
    [2.9, 1.15, -3.8, 0xc77dff],
    [-1.4, 0.75, -6.2, 0x90e0ef],
    [1.7, 0.85, -6.0, 0xf7a8d8],
    [0, 1.55, -4.8, 0x48bfe3]
  ];
  crystalPositions.forEach(([x, y, z, color], idx) => {
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(idx === 4 ? 0.58 : 0.38, 0),
      new THREE.MeshPhysicalMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.45,
        transparent: true,
        opacity: 0.9,
        roughness: 0.1,
        clearcoat: 1.0
      })
    );
    crystal.position.set(x, y, z);
    crystal.scale.set(0.7, 1.55, 0.7);
    crystal.userData.baseY = y;
    crystal.userData.phase = idx * 1.1;
    root.add(crystal);
    crystals.push(crystal);

    const cLight = new THREE.PointLight(color, 1.3, 6);
    cLight.position.set(x, y, z);
    root.add(cLight);

    if (idx === 4) {
      crystal.userData.secretId = 'forest_frost_heart';
      crystal.userData.secretLabel = 'Heart of Frost';
      clickables.push(crystal);
    }
  });

  return {
    root,
    skyColor: 0x091830,
    fogColor: 0x0d2140,
    cameraPos: new THREE.Vector3(0, 2.55, 5.45),
    lookAt: new THREE.Vector3(0, 1.55, -4.5),
    clickables,
    update(t) {
      aurora.mat.uniforms.uTime.value = t;
      crystals.forEach((c) => {
        c.rotation.y = t * 0.9 + c.userData.phase;
        c.position.y = c.userData.baseY + Math.sin(t * 2 + c.userData.phase) * 0.15;
      });
    }
  };
}
