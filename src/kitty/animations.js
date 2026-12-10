/**
 * 15 distinct procedural 3D animations for Kitty:
 * 1. idle (breathing)
 * 2. blink
 * 3. waving
 * 4. jumping
 * 5. dancing
 * 6. laughing
 * 7. crying
 * 8. clapping
 * 9. facepalm
 * 10. surprised
 * 11. pointing
 * 12. celebrating
 * 13. lookingAtPlayer
 * 14. walking
 * 15. sitting
 */
export const KITTY_ANIMATION_LIST = [
  'idle',
  'blink',
  'waving',
  'jumping',
  'dancing',
  'laughing',
  'crying',
  'clapping',
  'facepalm',
  'surprised',
  'pointing',
  'celebrating',
  'lookingAtPlayer',
  'walking',
  'sitting'
];

export function resetKittyPose(rig) {
  rig.root.position.set(0, -0.78, 0);
  rig.root.rotation.set(0, 0, 0);
  rig.root.scale.set(1, 1, 1);

  rig.bodyGroup.position.set(0, 0.55, 0);
  rig.bodyGroup.rotation.set(0, 0, 0);

  rig.headGroup.position.set(0, 1.18, 0);
  rig.headGroup.rotation.set(0, 0, 0);

  rig.leftArm.position.set(-0.42, 0.72, 0);
  rig.leftArm.rotation.set(0, 0, 0.35);

  rig.rightArm.position.set(0.42, 0.72, 0);
  rig.rightArm.rotation.set(0, 0, -0.35);

  rig.leftLeg.position.set(-0.18, 0.16, 0);
  rig.leftLeg.rotation.set(0, 0, 0);

  rig.rightLeg.position.set(0.18, 0.16, 0);
  rig.rightLeg.rotation.set(0, 0, 0);

  rig.leftEye.scale.set(1, 1, 1);
  rig.rightEye.scale.set(1, 1, 1);

  rig.tearL.visible = false;
  rig.tearR.visible = false;
}

export function applyKittyAnimation(rig, animName, t, animElapsed, pointerOffset = { x: 0, y: 0 }, forceBlink = false) {
  resetKittyPose(rig);

  // Subtle idle breathing always runs underneath
  const breath = Math.sin(t * 2.6) * 0.025;
  rig.bodyGroup.scale.set(1 + breath * 0.5, 1 - breath * 0.4, 1 + breath * 0.5);
  rig.tail.rotation.y = Math.sin(t * 3.4) * 0.35;
  rig.hatPom.rotation.z = Math.sin(t * 2.5) * 0.12;

  // Automatic periodic blinking (every ~3.8s) or explicit 'blink' animation
  const autoBlink = (t % 3.8) > 3.64;
  if (forceBlink || animName === 'blink' || autoBlink) {
    rig.leftEye.scale.y = 0.12;
    rig.rightEye.scale.y = 0.12;
  }

  switch (animName) {
    case 'idle': {
      rig.headGroup.rotation.y = pointerOffset.x * 0.25 + Math.sin(t * 1.1) * 0.08;
      rig.headGroup.rotation.x = pointerOffset.y * 0.12;
      rig.headGroup.position.y = 1.18 + breath * 0.6;
      break;
    }

    case 'blink': {
      rig.leftEye.scale.y = Math.abs(Math.sin(animElapsed * 8)) < 0.4 ? 0.1 : 1;
      rig.rightEye.scale.y = rig.leftEye.scale.y;
      break;
    }

    case 'waving': {
      rig.rightArm.rotation.z = 2.4 + Math.sin(animElapsed * 10) * 0.45;
      rig.rightArm.rotation.x = -0.3;
      rig.headGroup.rotation.z = -0.1;
      rig.headGroup.rotation.y = 0.1;
      break;
    }

    case 'jumping': {
      const hop = Math.abs(Math.sin(animElapsed * 6.5));
      rig.root.position.y = -0.78 + hop * 0.45;
      rig.leftArm.rotation.z = 1.6;
      rig.rightArm.rotation.z = -1.6;
      rig.leftLeg.rotation.x = hop * 0.35;
      rig.rightLeg.rotation.x = hop * 0.35;
      break;
    }

    case 'dancing': {
      const beat = animElapsed * 7.5;
      rig.root.position.y = -0.78 + Math.abs(Math.sin(beat)) * 0.18;
      rig.root.rotation.y = Math.sin(beat * 0.5) * 0.35;
      rig.headGroup.rotation.z = Math.sin(beat) * 0.18;
      rig.leftArm.rotation.z = 1.2 + Math.sin(beat) * 0.9;
      rig.rightArm.rotation.z = -1.2 + Math.sin(beat) * 0.9;
      rig.leftLeg.rotation.z = Math.sin(beat) * 0.18;
      rig.rightLeg.rotation.z = -Math.sin(beat) * 0.18;
      break;
    }

    case 'laughing': {
      const giggle = Math.sin(animElapsed * 18);
      rig.headGroup.rotation.x = -0.18 + giggle * 0.12;
      rig.bodyGroup.position.y = 0.55 + Math.abs(giggle) * 0.05;
      rig.leftArm.rotation.z = 0.8 + giggle * 0.15;
      rig.rightArm.rotation.z = -0.8 - giggle * 0.15;
      rig.leftEye.scale.y = 0.35;
      rig.rightEye.scale.y = 0.35;
      break;
    }

    case 'crying': {
      rig.headGroup.rotation.x = 0.28;
      rig.headGroup.rotation.z = Math.sin(animElapsed * 9) * 0.08;
      rig.leftArm.rotation.set(-1.3, 0, 0.5);
      rig.rightArm.rotation.set(-1.3, 0, -0.5);
      rig.leftEye.scale.y = 0.22;
      rig.rightEye.scale.y = 0.22;
      rig.tearL.visible = true;
      rig.tearR.visible = true;
      const drop = (animElapsed * 1.5) % 0.26;
      rig.tearL.position.y = 1.07 - drop;
      rig.tearR.position.y = 1.07 - ((drop + 0.13) % 0.26);
      break;
    }

    case 'clapping': {
      const clap = Math.abs(Math.sin(animElapsed * 11));
      rig.leftArm.rotation.set(-1.1, 0.45 + clap * 0.5, 0.4);
      rig.rightArm.rotation.set(-1.1, -0.45 - clap * 0.5, -0.4);
      rig.root.position.y = -0.78 + clap * 0.08;
      break;
    }

    case 'facepalm': {
      rig.headGroup.rotation.x = 0.26;
      rig.headGroup.rotation.y = -0.18;
      rig.rightArm.rotation.set(-1.95, 0.35, -0.55);
      rig.leftArm.rotation.z = 0.2;
      rig.leftEye.scale.y = 0.25;
      rig.rightEye.scale.y = 0.25;
      break;
    }

    case 'surprised': {
      const pop = Math.min(1, animElapsed * 5);
      rig.root.position.y = -0.78 + Math.sin(pop * Math.PI) * 0.26;
      rig.headGroup.rotation.x = -0.18;
      rig.leftEye.scale.set(1.25, 1.25, 1);
      rig.rightEye.scale.set(1.25, 1.25, 1);
      rig.leftArm.rotation.z = 2.0;
      rig.rightArm.rotation.z = -2.0;
      break;
    }

    case 'pointing': {
      rig.root.rotation.y = -0.3;
      rig.leftArm.rotation.set(-0.9, 0.2, 1.45 + Math.sin(animElapsed * 6) * 0.15);
      rig.headGroup.rotation.y = 0.22;
      break;
    }

    case 'celebrating': {
      const bounce = Math.abs(Math.sin(animElapsed * 8));
      rig.root.position.y = -0.78 + bounce * 0.34;
      rig.root.rotation.y = animElapsed * 2.6;
      rig.leftArm.rotation.z = 2.55;
      rig.rightArm.rotation.z = -2.55;
      break;
    }

    case 'lookingAtPlayer': {
      rig.root.rotation.y = 0;
      rig.headGroup.rotation.set(-0.04, 0, 0.06);
      rig.headGroup.position.z = 0.12;
      rig.leftEye.scale.set(1.12, 1.12, 1);
      rig.rightEye.scale.set(1.12, 1.12, 1);
      break;
    }

    case 'walking': {
      const stride = Math.sin(animElapsed * 9);
      rig.leftLeg.rotation.x = stride * 0.55;
      rig.rightLeg.rotation.x = -stride * 0.55;
      rig.leftArm.rotation.x = -stride * 0.45;
      rig.rightArm.rotation.x = stride * 0.45;
      rig.root.position.y = -0.78 + Math.abs(stride) * 0.08;
      rig.root.position.x = Math.sin(animElapsed * 2.2) * 0.22;
      rig.root.rotation.y = Math.cos(animElapsed * 2.2) * 0.25;
      break;
    }

    case 'sitting': {
      rig.root.position.y = -0.96;
      rig.leftLeg.rotation.x = -1.35;
      rig.rightLeg.rotation.x = -1.35;
      rig.leftLeg.position.set(-0.18, 0.28, 0.18);
      rig.rightLeg.position.set(0.18, 0.28, 0.18);
      rig.leftArm.rotation.z = 0.25;
      rig.rightArm.rotation.z = -0.25;
      rig.headGroup.rotation.z = Math.sin(t * 1.4) * 0.08;
      break;
    }
  }
}
