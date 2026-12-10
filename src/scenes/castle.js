import * as THREE from 'three';
import { createSnowGround, createGiftBox } from './sceneHelpers.js';

export function buildCastleScene() {
  const root = new THREE.Group();
  const clickables = [];

  root.add(createSnowGround(0xe4e8ff, 34));

  const iceWallMat = new THREE.MeshStandardMaterial({
    color: 0xcbe4ff,
    emissive: 0x3a508f,
    emissiveIntensity: 0.35,
    roughness: 0.25
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xc77dff,
    emissive: 0x7b2cbf,
    emissiveIntensity: 0.45,
    roughness: 0.3
  });

  // Main Castle Keep
  const keep = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.8, 3.2), iceWallMat);
  keep.position.set(0, 1.9, -7.2);
  root.add(keep);

  // Twin Towers & Spires
  for (const tx of [-3.2, 3.2, -1.6, 1.6]) {
    const height = Math.abs(tx) > 2 ? 4.8 : 5.6;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, height, 10), iceWallMat);
    tower.position.set(tx, height / 2, -6.8);
    root.add(tower);

    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.8, 10), roofMat);
    spire.position.set(tx, height + 0.85, -6.8);
    root.add(spire);
  }

  // Glowing Golden Portal Arch
  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(1.15, 0.15, 10, 24, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 1.4 })
  );
  arch.position.set(0, 0.9, -5.55);
  root.add(arch);

  // Star Altar Pedestal
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.9, 1.1, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8f9ff, roughness: 0.3 })
  );
  pedestal.position.set(0, 0.55, -3.5);
  root.add(pedestal);

  const floatingStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xffd166,
      emissiveIntensity: 1.7
    })
  );
  floatingStar.position.set(0, 1.75, -3.5);
  floatingStar.userData.secretId = 'castle_star_shard';
  floatingStar.userData.secretLabel = 'Starlight Echo';
  root.add(floatingStar);
  clickables.push(floatingStar);

  root.add(createGiftBox(0.65, 0xe63946, 0xffd166)).position.set(-2.2, 0, -4.2);
  root.add(createGiftBox(0.65, 0xf7a8d8, 0xffffff)).position.set(2.2, 0, -4.2);

  return {
    root,
    skyColor: 0x160f30,
    fogColor: 0x1e1540,
    cameraPos: new THREE.Vector3(0, 2.8, 5.6),
    lookAt: new THREE.Vector3(0, 2.0, -5),
    clickables,
    update(t) {
      floatingStar.rotation.y = t * 1.5;
      floatingStar.rotation.x = Math.sin(t * 0.8) * 0.25;
      floatingStar.position.y = 1.75 + Math.sin(t * 2.2) * 0.16;
    }
  };
}
