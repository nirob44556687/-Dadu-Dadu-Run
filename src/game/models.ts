import * as THREE from 'three';
import type { GameTextures } from './textures';
import { CHARACTERS, CharacterId } from './types';

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  cape?: THREE.Mesh;
  propeller?: THREE.Group;
  bag?: THREE.Group;
  sariDrape?: THREE.Group;
  rollingPin?: THREE.Group;
  shieldBubble?: THREE.Mesh;
}

function makeMat(
  color: string | number,
  roughness = 0.65,
  metalness = 0.05
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function buildSandalFoot(
  shoeMat: THREE.Material,
  skinMat: THREE.Material,
  strapMat: THREE.Material
): THREE.Group {
  const footGroup = new THREE.Group();
  // Sole
  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.055, 0.31), shoeMat);
  sole.position.set(0, 0, -0.04);
  sole.castShadow = true;
  footGroup.add(sole);
  // Warm skin foot & toes resting inside sandal
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.065, 0.25), skinMat);
  foot.position.set(0, 0.045, -0.03);
  footGroup.add(foot);
  const toes = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), skinMat);
  toes.scale.set(1, 0.55, 0.9);
  toes.position.set(0, 0.042, -0.155);
  footGroup.add(toes);
  // Criss-cross / Y-strap
  const strapL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.14), strapMat);
  strapL.position.set(-0.036, 0.075, -0.085);
  strapL.rotation.y = 0.36;
  footGroup.add(strapL);
  const strapR = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.14), strapMat);
  strapR.position.set(0.036, 0.075, -0.085);
  strapR.rotation.y = -0.36;
  footGroup.add(strapR);
  return footGroup;
}

function attachShieldBubble(root: THREE.Group, yCenter = 0.96): THREE.Mesh {
  const shieldGeo = new THREE.SphereGeometry(1.04, 18, 14);
  const shieldMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.32,
    roughness: 0.1,
    metalness: 0.2,
    depthWrite: false,
  });
  const shieldBubble = new THREE.Mesh(shieldGeo, shieldMat);
  shieldBubble.position.y = yCenter;
  shieldBubble.visible = false;
  root.add(shieldBubble);
  return shieldBubble;
}

function buildDadiSpecialRunner(textures?: GameTextures): CharacterRig {
  const dadi = buildDadiModel(textures, 'green', false);
  // Give playable Dadi Special her own lucky burlap '$' bag over shoulder!
  const bag = new THREE.Group();
  bag.position.set(0.25, 0.95, 0.26);
  bag.rotation.set(0.18, 0, -0.22);
  const bagMat = textures?.burlapBag
    ? new THREE.MeshStandardMaterial({
        map: textures.burlapBag,
        color: 0xfef08a,
        roughness: 0.72,
      })
    : makeMat(0xf59e0b, 0.72, 0.08);
  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), bagMat);
  sack.scale.set(1, 1.15, 0.88);
  sack.rotation.y = -Math.PI / 2;
  sack.castShadow = true;
  bag.add(sack);
  dadi.bodyPivot.add(bag);
  dadi.bag = bag;
  dadi.shieldBubble = attachShieldBubble(dadi.root);
  return dadi;
}

function buildExtraRunnerModel(
  characterId: 'scholar' | 'robocat' | 'kid' | 'uncle' | 'slim' | 'skater',
  textures?: GameTextures
): CharacterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = makeMat(0xf3b384, 0.54, 0.02);
  const cheekMat = makeMat(0xee8f6d, 0.58, 0.02);
  const darkMat = makeMat(0x111827, 0.35, 0.12);
  const whiteMat = makeMat(0xffffff, 0.25, 0.02);

  if (characterId === 'robocat') {
    const blueMat = makeMat(0x0284c7, 0.38, 0.12);
    const collarMat = makeMat(0xdc2626, 0.4, 0.1);
    const goldMat = makeMat(0xfacc15, 0.2, 0.78);

    // Chubby round blue body + white belly pouch
    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 16), blueMat);
    torso.scale.set(0.96, 1.05, 0.88);
    torso.position.y = 0.86;
    torso.castShadow = true;
    bodyPivot.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), whiteMat);
    belly.scale.set(0.95, 0.95, 0.45);
    belly.position.set(0, 0.85, -0.24);
    bodyPivot.add(belly);

    // Red collar + gold bell + red ball tail
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 18), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.18;
    bodyPivot.add(collar);

    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 10), goldMat);
    bell.position.set(0, 1.14, -0.32);
    bodyPivot.add(bell);

    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), collarMat);
    tail.position.set(0, 0.72, 0.41);
    bodyPivot.add(tail);

    // Large round robot cat head
    const head = new THREE.Group();
    head.position.set(0, 1.5, 0);
    bodyPivot.add(head);

    const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.41, 20, 18), blueMat);
    headSphere.position.y = 0.14;
    headSphere.castShadow = true;
    head.add(headSphere);

    const faceWhite = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 14), whiteMat);
    faceWhite.scale.set(1, 0.9, 0.55);
    faceWhite.position.set(0, 0.09, -0.22);
    head.add(faceWhite);

    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 10), whiteMat);
      eye.scale.set(0.85, 1.15, 0.5);
      eye.position.set(side * 0.082, 0.25, -0.35);
      head.add(eye);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), darkMat);
      pupil.position.set(side * 0.082, 0.25, -0.385);
      head.add(pupil);

      for (let w = -1; w <= 1; w++) {
        const whisker = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.014), darkMat);
        whisker.position.set(side * 0.21, 0.12 + w * 0.055, -0.37);
        whisker.rotation.z = side * w * 0.16;
        head.add(whisker);
      }
    }

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), collarMat);
    nose.position.set(0, 0.17, -0.4);
    head.add(nose);

    const smile = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.06), makeMat(0xb91c1c, 0.4, 0));
    smile.position.set(0, 0.01, -0.38);
    head.add(smile);

    const buildArm = (side: -1 | 1) => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.42, 1.1, 0);
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.26, 6, 8), blueMat);
      limb.position.y = -0.15;
      limb.castShadow = true;
      arm.add(limb);
      const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), whiteMat);
      mitten.position.y = -0.35;
      arm.add(mitten);
      return arm;
    };
    const buildLeg = (side: -1 | 1) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.18, 0.5, 0);
      const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.22, 6, 8), blueMat);
      thigh.position.y = -0.16;
      thigh.castShadow = true;
      leg.add(thigh);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), whiteMat);
      foot.scale.set(1, 0.65, 1.3);
      foot.position.set(0, -0.42, -0.04);
      leg.add(foot);
      return leg;
    };
    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);
    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);
    bodyPivot.add(leftArm, rightArm, leftLeg, rightLeg);

    const shieldBubble = attachShieldBubble(root);
    return { root, bodyPivot, head, leftArm, rightArm, leftLeg, rightLeg, shieldBubble };
  }

  // --- Shared Humanoid Stylings for Scholar, Kid, Uncle, Slim, Skater ---
  const isUncle = characterId === 'uncle';
  const isSlim = characterId === 'slim';
  const isKid = characterId === 'kid';
  const isScholar = characterId === 'scholar';
  const isSkater = characterId === 'skater';

  const shirtColor = isScholar
    ? 0xfacc15
    : isKid
    ? 0xef4444
    : isUncle
    ? 0xdc2626
    : isSkater
    ? 0x16a34a
    : 0xeab308;
  const pantColor = isScholar
    ? 0x1d4ed8
    : isKid
    ? 0xfacc15
    : isUncle
    ? 0xfacc15
    : isSkater
    ? 0x4338ca
    : 0xfef08a;
  const shoeColor = isScholar
    ? 0x1e3a8a
    : isKid
    ? 0x78350f
    : isSkater
    ? 0x7c3aed
    : 0x3f230e;

  const shirtMat = makeMat(shirtColor, 0.65, 0.04);
  const pantMat = makeMat(pantColor, 0.72, 0.02);
  const shoeMat = makeMat(shoeColor, 0.45, 0.08);
  const vestMat = makeMat(0x1e293b, 0.58, 0.08);
  const brownHairMat = makeMat(0x3e2723, 0.7, 0.05);

  const torsoW = isUncle ? 0.42 : isSlim ? 0.25 : 0.3;
  const torsoBot = isUncle ? 0.46 : isSlim ? 0.3 : 0.34;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(torsoW, torsoBot, 0.66, 16), shirtMat);
  torso.position.y = 0.94;
  torso.castShadow = true;
  bodyPivot.add(torso);

  if (isUncle) {
    // Dark vest over red kurta
    const vest = new THREE.Mesh(
      new THREE.CylinderGeometry(0.435, 0.47, 0.52, 16, 1, false, -Math.PI * 0.76, Math.PI * 1.52),
      vestMat
    );
    vest.position.y = 0.96;
    vest.rotation.y = Math.PI;
    vest.castShadow = true;
    bodyPivot.add(vest);
  } else if (isScholar) {
    // White polo collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.09, 12), whiteMat);
    collar.position.y = 1.28;
    bodyPivot.add(collar);
  } else if (isSkater) {
    // Red tee neckline peek, pink layered shirt hem, kangaroo pocket, hood & drawstrings
    const teePeek = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 12), makeMat(0xef4444, 0.6, 0.02));
    teePeek.position.y = 1.28;
    bodyPivot.add(teePeek);

    const pinkHem = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.1, 14), makeMat(0xec4899, 0.65, 0.03));
    pinkHem.position.y = 0.58;
    bodyPivot.add(pinkHem);

    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.08), makeMat(0x15803d, 0.65, 0.03));
    pocket.position.set(0, 0.77, -0.31);
    bodyPivot.add(pocket);

    const hood = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.075, 8, 14), shirtMat);
    hood.rotation.x = Math.PI / 2 - 0.32;
    hood.position.set(0, 1.31, 0.1);
    bodyPivot.add(hood);

    for (const sx of [-0.07, 0.07]) {
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), whiteMat);
      string.position.set(sx, 1.15, -0.32);
      string.rotation.x = -0.14;
      bodyPivot.add(string);
    }
  }

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.44, 0);
  bodyPivot.add(head);

  const headRadius = isKid ? 0.34 : isUncle ? 0.33 : 0.3;
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 18, 16), skinMat);
  cranium.position.y = 0.16;
  cranium.castShadow = true;
  head.add(cranium);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), skinMat);
    ear.scale.set(0.55, 1, 0.8);
    ear.position.set(side * (headRadius - 0.01), 0.14, 0.02);
    head.add(ear);

    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), cheekMat);
    cheek.position.set(side * 0.14, 0.09, -(headRadius - 0.07));
    head.add(cheek);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(isScholar ? 0.072 : 0.056, 10, 10), whiteMat);
    eye.position.set(side * 0.1, 0.21, -(headRadius - 0.04));
    head.add(eye);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), darkMat);
    pupil.position.set(side * 0.1, 0.21, -(headRadius + 0.004));
    head.add(pupil);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, isKid ? 0.042 : 0.026, 0.03), darkMat);
    brow.position.set(side * 0.1, 0.3, -(headRadius - 0.04));
    head.add(brow);

    if (isScholar || isSlim) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 8, 16), darkMat);
      rim.position.set(side * 0.105, 0.21, -(headRadius + 0.01));
      head.add(rim);
    }
  }

  if (isScholar || isSlim) {
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.07, 6), darkMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.22, -(headRadius + 0.012));
    head.add(bridge);
  }

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), skinMat);
  nose.position.set(0, 0.14, -(headRadius + 0.018));
  head.add(nose);

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.065, 0.04), makeMat(0x991b1b, 0.45, 0));
  mouth.position.set(0, 0.03, -(headRadius - 0.015));
  head.add(mouth);

  if (isScholar || isKid) {
    // Neat black hair cap
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius + 0.014, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      darkMat
    );
    hairCap.position.y = 0.18;
    hairCap.rotation.x = 0.15;
    head.add(hairCap);
  } else if (isSkater) {
    // Brown hair + side strands + ponytail + backwards blue baseball cap!
    const capMat = makeMat(0x2563eb, 0.52, 0.06);
    const hairBack = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius + 0.018, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      brownHairMat
    );
    hairBack.position.y = 0.18;
    hairBack.rotation.x = 0.18;
    head.add(hairBack);

    // Side framing hair strands & cute ponytail
    for (const side of [-1, 1]) {
      const strand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.09), brownHairMat);
      strand.position.set(side * 0.25, 0.08, -0.14);
      strand.rotation.z = side * -0.14;
      head.add(strand);
    }
    const ponytail = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.22, 6, 8), brownHairMat);
    ponytail.position.set(0, 0.06, 0.34);
    ponytail.rotation.x = 0.48;
    head.add(ponytail);

    // Blue snapback dome + backwards visor pointing +Z + front snap strap
    const capDome = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius + 0.032, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      capMat
    );
    capDome.position.set(0, 0.21, 0);
    capDome.rotation.x = -0.1;
    head.add(capDome);

    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.035, 14, 1, false, -0.9, 1.8), capMat);
    visor.position.set(0, 0.24, 0.22);
    visor.rotation.x = 0.18;
    head.add(visor);

    const snapStrap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.045, 0.04), whiteMat);
    snapStrap.position.set(0, 0.28, -(headRadius + 0.015));
    head.add(snapStrap);
  } else if (isUncle) {
    // Side hair tufts + handlebar moustache
    for (const side of [-1, 1]) {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 8), darkMat);
      tuft.position.set(side * 0.29, 0.2, 0.08);
      head.add(tuft);
      const stache = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.16, 8), darkMat);
      stache.position.set(side * 0.09, 0.095, -(headRadius + 0.005));
      stache.rotation.z = side * (Math.PI / 2 + 0.22);
      head.add(stache);
    }
  } else if (isSlim) {
    // Signature top curved hair strands on bald crown
    for (let i = -1; i <= 1; i++) {
      const strand = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.1, 0.018), darkMat);
      strand.position.set(i * 0.035, 0.49, 0);
      strand.rotation.z = i * -0.25;
      head.add(strand);
    }
  }

  // Optional backpack (for Scholar) or lucky burlap sack (for Uncle/Slim)
  let bag: THREE.Group | undefined;
  if (isScholar) {
    bag = new THREE.Group();
    bag.position.set(0, 0.94, 0.34);
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.24), makeMat(0x1e3a8a, 0.7, 0.05));
    pack.castShadow = true;
    bag.add(pack);
    bodyPivot.add(bag);
  } else if (isUncle || isSlim) {
    bag = new THREE.Group();
    bag.position.set(0.26, 0.94, 0.28);
    bag.rotation.set(0.18, 0, -0.22);
    const bagMat = textures?.burlapBag
      ? new THREE.MeshStandardMaterial({ map: textures.burlapBag, roughness: 0.76 })
      : makeMat(0xd4a359, 0.76, 0.05);
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), bagMat);
    sack.scale.set(1, 1.15, 0.88);
    sack.rotation.y = -Math.PI / 2;
    sack.castShadow = true;
    bag.add(sack);
    bodyPivot.add(bag);
  }

  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * (torsoW + 0.08), 1.18, 0);
    const armMat = isScholar ? skinMat : shirtMat;
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.32, 6, 8), armMat);
    sleeve.position.y = -0.18;
    sleeve.castShadow = true;
    arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 8), skinMat);
    hand.position.y = -0.4;
    arm.add(hand);
    return arm;
  };
  const buildLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.16, 0.52, 0);
    const legMat = isScholar || isKid || isSkater ? skinMat : pantMat;
    const shortTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.16, 6, 8), pantMat);
    shortTop.position.y = -0.11;
    shortTop.castShadow = true;
    leg.add(shortTop);

    if (isSkater) {
      // Cyan racing stripe down purple shorts + white athletic sock
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.2, 0.09), makeMat(0x38bdf8, 0.5, 0.05));
      stripe.position.set(side * 0.09, -0.1, 0);
      leg.add(stripe);
    }

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.2, 6, 8), legMat);
    shin.position.y = -0.32;
    shin.castShadow = true;
    leg.add(shin);

    if (isSkater) {
      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.082, 0.14, 10), whiteMat);
      sock.position.y = -0.37;
      leg.add(sock);
      // Colorful rainbow high-top sneaker
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.32), shoeMat);
      shoe.position.set(0, -0.47, -0.05);
      shoe.castShadow = true;
      leg.add(shoe);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.04, 0.33), whiteMat);
      sole.position.set(0, -0.52, -0.05);
      leg.add(sole);
      const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), makeMat(0xfacc15, 0.4, 0.05));
      tongue.position.set(0, -0.41, -0.1);
      leg.add(tongue);
      const sidePatch = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.06, 0.14), makeMat(0x22c55e, 0.45, 0.05));
      sidePatch.position.set(0, -0.46, -0.06);
      leg.add(sidePatch);
    } else {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.3), shoeMat);
      shoe.position.set(0, -0.47, -0.05);
      shoe.castShadow = true;
      leg.add(shoe);
    }
    return leg;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  bodyPivot.add(leftArm, rightArm, leftLeg, rightLeg);

  const shieldBubble = attachShieldBubble(root);
  return { root, bodyPivot, head, leftArm, rightArm, leftLeg, rightLeg, bag, shieldBubble };
}

/**
 * Builds the selected playable 3D runner matching the character sheet artwork.
 */
export function buildDaduModel(
  characterId: CharacterId,
  textures?: GameTextures
): CharacterRig {
  if (characterId === 'special') {
    return buildDadiSpecialRunner(textures);
  }
  if (
    characterId === 'scholar' ||
    characterId === 'robocat' ||
    characterId === 'kid' ||
    characterId === 'uncle' ||
    characterId === 'slim' ||
    characterId === 'skater'
  ) {
    return buildExtraRunnerModel(characterId, textures);
  }

  const def = CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0];

  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = makeMat(0xf3b384, 0.54, 0.02);
  const cheekMat = makeMat(0xee8f6d, 0.58, 0.02);
  const hairMat = makeMat(0xf8fafc, 0.82, 0.02);
  const kurtaMat = makeMat(def.kurtaColor, 0.78, 0.02);
  const vestMat = makeMat(def.vestColor, 0.56, 0.06);
  const pocketMat = makeMat(def.vestColor, 0.62, 0.04);
  const shoeMat = makeMat(def.shoesColor, 0.45, 0.08);
  const strapMat = makeMat(0x3f230e, 0.5, 0.05);
  const bagMat = textures?.burlapBag
    ? new THREE.MeshStandardMaterial({
        map: textures.burlapBag,
        color: characterId === 'original' ? 0xffffff : def.bagColor,
        roughness: 0.78,
        metalness: 0.04,
      })
    : makeMat(def.bagColor, 0.76, 0.05);
  const goldMat = makeMat(0xfacc15, 0.25, 0.72);
  const brassMat = makeMat(0x92400e, 0.32, 0.55);
  const glassMat = makeMat(0x111827, 0.25, 0.35);
  const darkMat = makeMat(0x1e293b, 0.3, 0.15);
  const irisMat = makeMat(0x451a03, 0.22, 0.05);
  const eyeWhiteMat = makeMat(0xffffff, 0.2, 0);

  // --- Torso (White Kurta / Rich Suit / Super Hero Suit / Funny Tunic) ---
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.37, 0.72, 18), kurtaMat);
  torso.position.y = 0.96;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Mandarin collar & center kurta placket
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.09, 14), kurtaMat);
  collar.position.y = 1.34;
  bodyPivot.add(collar);

  // Flared kurta lower hem (or dark slacks/shorts for Rich/Super)
  const lowerMat = characterId === 'rich' ? vestMat : kurtaMat;
  const kurtaHem = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.26, 18), lowerMat);
  kurtaHem.position.y = 0.56;
  kurtaHem.castShadow = true;
  bodyPivot.add(kurtaHem);

  // Open Vest / Jacket back & side panels (open down center-front -Z)
  if (characterId !== 'super') {
    const vestBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.33, 0.385, 0.6, 18, 1, false, -Math.PI * 0.78, Math.PI * 1.56),
      vestMat
    );
    vestBack.position.y = 0.97;
    vestBack.rotation.y = Math.PI;
    vestBack.castShadow = true;
    bodyPivot.add(vestBack);

    for (const side of [-1, 1]) {
      const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.13, 0.03), pocketMat);
      pocket.position.set(side * 0.2, 0.83, -0.32);
      pocket.rotation.y = side * -0.45;
      bodyPivot.add(pocket);
    }
  }

  // Kurta front buttons
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), brassMat);
    btn.position.set(0, 1.2 - i * 0.11, -0.335);
    bodyPivot.add(btn);
  }

  // Costume Accents (Super cape + $ chest badge / Rich gold chains / Funny colorful patches)
  let cape: THREE.Mesh | undefined;
  if (characterId === 'super') {
    const capeGeo = new THREE.BoxGeometry(0.66, 0.92, 0.04);
    capeGeo.translate(0, -0.46, 0);
    cape = new THREE.Mesh(capeGeo, makeMat(0xef4444, 0.5, 0.05));
    cape.position.set(0, 1.3, 0.34);
    cape.rotation.x = 0.28;
    cape.castShadow = true;
    bodyPivot.add(cape);

    const chestBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 16), goldMat);
    chestBadge.rotation.x = Math.PI / 2;
    chestBadge.position.set(0, 1.04, -0.34);
    bodyPivot.add(chestBadge);

    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.05, 8, 18), makeMat(0xef4444, 0.4, 0.2));
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.68;
    bodyPivot.add(belt);
  } else if (characterId === 'rich') {
    // Twin gold chains & belt buckle
    for (let c = 0; c < 2; c++) {
      const chain = new THREE.Mesh(new THREE.TorusGeometry(0.2 + c * 0.04, 0.018, 6, 16), goldMat);
      chain.position.set(0, 1.22 - c * 0.06, -0.22);
      chain.rotation.x = 0.72;
      bodyPivot.add(chain);
    }
  } else if (characterId === 'funny') {
    const dotColors = [0xef4444, 0x3b82f6, 0xfacc15, 0x22c55e];
    for (let i = 0; i < 6; i++) {
      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        makeMat(dotColors[i % dotColors.length], 0.4, 0.1)
      );
      const ang = (i / 6) * Math.PI * 2;
      dot.position.set(Math.sin(ang) * 0.4, 0.58 + (i % 2) * 0.08, Math.cos(ang) * 0.4);
      bodyPivot.add(dot);
    }
  }

  // --- Head Group ---
  const head = new THREE.Group();
  head.position.set(0, 1.48, 0);
  bodyPivot.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 16), skinMat);
  cranium.position.y = 0.16;
  cranium.castShadow = true;
  head.add(cranium);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinMat);
    ear.scale.set(0.55, 1, 0.8);
    ear.position.set(side * 0.3, 0.14, 0.02);
    head.add(ear);
  }

  const hairRingSpecs: [number, number, number, number][] = [
    [0, 0.14, 0.25, 0.17],
    [-0.17, 0.16, 0.21, 0.14],
    [0.17, 0.16, 0.21, 0.14],
    [-0.27, 0.2, 0.09, 0.125],
    [0.27, 0.2, 0.09, 0.125],
    [-0.29, 0.15, -0.02, 0.095],
    [0.29, 0.15, -0.02, 0.095],
  ];
  for (const [hx, hy, hz, hr] of hairRingSpecs) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(hr, 10, 10), hairMat);
    puff.position.set(hx, hy, hz);
    puff.castShadow = true;
    head.add(puff);
  }

  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), cheekMat);
    cheek.position.set(side * 0.14, 0.1, -0.24);
    head.add(cheek);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), skinMat);
  nose.position.set(0, 0.15, -0.325);
  head.add(nose);

  const rimMat = characterId === 'funny' ? makeMat(0x2563eb, 0.3, 0.2) : glassMat;
  const darkLensMat = makeMat(0x090d16, 0.08, 0.6);
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 10), eyeWhiteMat);
    eye.position.set(side * 0.1, 0.22, -0.265);
    head.add(eye);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), irisMat);
    iris.position.set(side * 0.1, 0.22, -0.305);
    head.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), darkMat);
    pupil.position.set(side * 0.1, 0.22, -0.325);
    head.add(pupil);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.08, 4, 8), hairMat);
    brow.position.set(side * 0.1, 0.3, -0.285);
    brow.rotation.z = Math.PI / 2 + side * -0.15;
    head.add(brow);

    if (characterId === 'rich') {
      // Cool dark sunglasses lenses!
      const shade = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.095, 0.025), darkLensMat);
      shade.position.set(side * 0.105, 0.22, -0.322);
      head.add(shade);
    } else if (characterId !== 'turban') {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.012, 8, 18), rimMat);
      rim.position.set(side * 0.105, 0.22, -0.315);
      head.add(rim);
    }

    if (characterId !== 'turban') {
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.015, 0.34), rimMat);
      temple.position.set(side * 0.24, 0.21, -0.14);
      temple.rotation.y = side * -0.38;
      head.add(temple);
    }
  }

  if (characterId !== 'turban') {
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.07, 6), rimMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.23, -0.32);
    head.add(bridge);
  }

  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 14), hairMat);
  beard.position.set(0, -0.02, -0.13);
  beard.scale.set(1.06, 0.98, 0.88);
  head.add(beard);

  for (const side of [-1, 1]) {
    const stache = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.17, 8), hairMat);
    stache.position.set(side * 0.1, 0.085, -0.305);
    stache.rotation.z = side * (Math.PI / 2 + 0.24);
    head.add(stache);
  }

  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.15, 0.072, 0.045),
    makeMat(0x991b1b, 0.45, 0)
  );
  mouth.position.set(0, 0.02, -0.31);
  head.add(mouth);
  const teeth = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.022, 0.048),
    makeMat(0xffffff, 0.25, 0)
  );
  teeth.position.set(0, 0.042, -0.312);
  head.add(teeth);
  const tongue = new THREE.Mesh(
    new THREE.SphereGeometry(characterId === 'funny' ? 0.048 : 0.036, 8, 8),
    makeMat(0xf472b6, 0.45, 0)
  );
  tongue.position.set(0, characterId === 'funny' ? -0.015 : -0.002, characterId === 'funny' ? -0.34 : -0.315);
  head.add(tongue);

  // Funny Propeller Cap OR Festive White Pagri Turban
  let propeller: THREE.Group | undefined;
  if (characterId === 'funny') {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      makeMat(0x3b82f6, 0.6, 0.1)
    );
    beanie.position.set(0, 0.34, 0);
    head.add(beanie);
    propeller = new THREE.Group();
    propeller.position.set(0, 0.6, 0);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.02, 0.06), makeMat(0xfacc15, 0.3, 0.2));
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.38), makeMat(0xef4444, 0.3, 0.2));
    propeller.add(blade1, blade2);
    head.add(propeller);
  } else if (characterId === 'turban') {
    const turbanWhiteMat = makeMat(0xf8fafc, 0.72, 0.04);
    const crimsonCrestMat = makeMat(0xdc2626, 0.55, 0.08);
    // Crimson inner forehead cap visible beneath turban folds
    const crest = new THREE.Mesh(new THREE.SphereGeometry(0.295, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), crimsonCrestMat);
    crest.position.set(0, 0.26, -0.02);
    head.add(crest);

    // Layered diagonal white pagri folds + rounded crown
    const turbanCrown = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), turbanWhiteMat);
    turbanCrown.scale.set(1.06, 0.78, 1.05);
    turbanCrown.position.set(0, 0.46, 0.02);
    turbanCrown.castShadow = true;
    head.add(turbanCrown);

    for (const tilt of [-0.34, 0.34]) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.115, 10, 18), turbanWhiteMat);
      wrap.position.set(tilt > 0 ? 0.05 : -0.05, 0.41, -0.01);
      wrap.rotation.x = Math.PI / 2 - 0.18;
      wrap.rotation.y = tilt;
      head.add(wrap);
    }

    const goldPin = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), goldMat);
    goldPin.position.set(0, 0.38, -0.34);
    head.add(goldPin);
  }

  // --- Arms ---
  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.38, 1.2, 0);
    const armSleeveMat = characterId === 'rich' ? vestMat : kurtaMat;
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.34, 6, 10), armSleeveMat);
    sleeve.position.y = -0.2;
    sleeve.castShadow = true;
    arm.add(sleeve);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.086, 10, 10), skinMat);
    hand.position.y = -0.44;
    arm.add(hand);
    return arm;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  bodyPivot.add(leftArm, rightArm);

  // --- Plump Burlap Money Sack Slung Over Right Shoulder / Back ---
  const bag = new THREE.Group();
  bag.position.set(0.26, 0.96, 0.28);
  bag.rotation.set(0.18, 0, -0.22);

  const sack = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 14), bagMat);
  sack.scale.set(1.0, 1.18, 0.88);
  sack.rotation.y = -Math.PI / 2;
  sack.castShadow = true;
  bag.add(sack);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.145, 0.14, 12), bagMat);
  neck.position.y = 0.29;
  bag.add(neck);

  const tie = new THREE.Mesh(
    new THREE.TorusGeometry(0.098, 0.024, 8, 14),
    makeMat(0xa16207, 0.65, 0.05)
  );
  tie.rotation.x = Math.PI / 2;
  tie.position.y = 0.25;
  bag.add(tie);

  const greenBillMat = makeMat(0x22c55e, 0.5, 0.05);
  const darkGreenBillMat = makeMat(0x16a34a, 0.5, 0.05);
  for (let b = 0; b < 4; b++) {
    const bill = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.18, 0.028),
      b % 2 === 0 ? greenBillMat : darkGreenBillMat
    );
    bill.position.set(-0.065 + b * 0.044, 0.39, b % 2 === 0 ? -0.015 : 0.02);
    bill.rotation.z = -0.24 + b * 0.16;
    bill.rotation.x = 0.1;
    bag.add(bill);
  }
  bodyPivot.add(bag);

  // --- Legs (White Pajama / Slacks + Purple Shoes or Sandals) ---
  const legPantMat = characterId === 'rich' ? vestMat : kurtaMat;
  const buildLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.16, 0.52, 0);
    const pant = new THREE.Mesh(new THREE.CapsuleGeometry(0.098, 0.32, 6, 10), legPantMat);
    pant.position.y = -0.21;
    pant.castShadow = true;
    leg.add(pant);

    if (characterId === 'super' || characterId === 'rich') {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 0.33), shoeMat);
      boot.position.set(0, -0.47, -0.05);
      boot.castShadow = true;
      leg.add(boot);
    } else {
      const sandal = buildSandalFoot(shoeMat, skinMat, strapMat);
      sandal.position.set(0, -0.49, 0);
      leg.add(sandal);
    }
    return leg;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  const shieldBubble = attachShieldBubble(root);

  return {
    root,
    bodyPivot,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cape,
    propeller,
    bag,
    shieldBubble,
  };
}

/**
 * Builds 3D Dadi (supports 'purple' or 'green' saree + optional wooden lathi stick).
 */
export function buildDadiModel(
  textures?: GameTextures,
  variant: 'purple' | 'green' = 'purple',
  withStick = true
): CharacterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = makeMat(0xf1b284, 0.56, 0.02);
  const hairMat = makeMat(0x94a3b8, 0.78, 0.05);
  const sariTex = variant === 'green' ? textures?.greenSari : textures?.purpleSari;
  const sariMat = sariTex
    ? new THREE.MeshStandardMaterial({
        map: sariTex,
        color: 0xffffff,
        roughness: 0.65,
        metalness: 0.08,
      })
    : makeMat(variant === 'green' ? 0x16a34a : 0x5b21b6, 0.68, 0.06);
  const blouseMat = makeMat(0xdb2777, 0.62, 0.05); // Deep magenta/pink blouse
  const goldMat = makeMat(0xf59e0b, 0.25, 0.72); // Rich gold border & bangles
  const crimsonMat = makeMat(variant === 'green' ? 0xea580c : 0xbe185d, 0.5, 0.08);
  const shoeMat = makeMat(0x5c3a21, 0.48, 0.06);
  const strapMat = makeMat(0x3f230e, 0.5, 0.05);
  const glassMat = makeMat(0x111827, 0.25, 0.35);
  const darkMat = makeMat(0x1e293b, 0.3, 0.15);
  const irisMat = makeMat(0x451a03, 0.2, 0.05);
  const bindiMat = makeMat(0xdc2626, 0.35, 0.1);
  const woodMat = textures?.woodGrain
    ? new THREE.MeshStandardMaterial({
        map: textures.woodGrain,
        color: 0xffffff,
        roughness: 0.55,
        metalness: 0.05,
      })
    : makeMat(0x92400e, 0.6, 0.05);

  // --- Purple Floral Saree Skirt + Crimson/Gold Border ---
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.47, 0.74, 20), sariMat);
  skirt.position.y = 0.49;
  skirt.castShadow = true;
  bodyPivot.add(skirt);

  const bottomCrimson = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.48, 0.09, 20),
    crimsonMat
  );
  bottomCrimson.position.y = 0.16;
  bodyPivot.add(bottomCrimson);

  const bottomGold = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.04, 20), goldMat);
  bottomGold.position.y = 0.21;
  bodyPivot.add(bottomGold);

  // --- Magenta Blouse Torso & Diagonal Purple-Gold Saree Pallu ---
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.33, 0.5, 18), blouseMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Diagonal saree sash across chest & back
  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.16, 0.55), sariMat);
  sash.position.set(0, 1.06, 0.02);
  sash.rotation.z = 0.46;
  bodyPivot.add(sash);

  const sashGoldEdge = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.56), goldMat);
  sashGoldEdge.position.set(0, 1.13, 0.02);
  sashGoldEdge.rotation.z = 0.46;
  bodyPivot.add(sashGoldEdge);

  // Billowing Saree Pallu trailing behind & to the left
  const sariDrape = new THREE.Group();
  sariDrape.position.set(-0.22, 1.08, 0.24);
  const drapeBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.62, 0.045), sariMat);
  drapeBody.position.set(-0.08, -0.26, 0.08);
  drapeBody.rotation.x = 0.42;
  drapeBody.rotation.z = 0.32;
  drapeBody.castShadow = true;
  sariDrape.add(drapeBody);

  const drapeBorder = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.052), goldMat);
  drapeBorder.position.set(-0.17, -0.52, 0.19);
  drapeBorder.rotation.x = 0.42;
  drapeBorder.rotation.z = 0.32;
  sariDrape.add(drapeBorder);
  bodyPivot.add(sariDrape);

  // --- Head (Braided Khopa Bun, Gold Earrings, Round Glasses, Red Bindi, Angry Face) ---
  const head = new THREE.Group();
  head.position.set(0, 1.46, 0);
  bodyPivot.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.285, 18, 16), skinMat);
  cranium.position.y = 0.14;
  cranium.castShadow = true;
  head.add(cranium);

  // Ears + Gold Stud Earrings
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), skinMat);
    ear.scale.set(0.55, 1, 0.8);
    ear.position.set(side * 0.275, 0.13, 0.02);
    head.add(ear);

    const earring = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), goldMat);
    earring.position.set(side * 0.295, 0.075, 0.01);
    head.add(earring);
  }

  // Prominent nose
  const dadiNose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), skinMat);
  dadiNose.scale.set(0.85, 1.1, 1.3);
  dadiNose.position.set(0, 0.125, -0.29);
  head.add(dadiNose);

  // Silver-grey parted hair cap & high braided hair bun (khopa) with gold tie
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.295, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.y = 0.16;
  hairCap.rotation.x = 0.22;
  head.add(hairCap);

  const bunBase = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10), hairMat);
  bunBase.position.set(0, 0.34, 0.23);
  head.add(bunBase);

  const bunTop = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), hairMat);
  bunTop.position.set(0, 0.42, 0.25);
  head.add(bunTop);

  const hairBand = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.02, 8, 16), goldMat);
  hairBand.position.set(0, 0.31, 0.21);
  hairBand.rotation.x = 0.85;
  head.add(hairBand);

  // Red bindi
  const bindi = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), bindiMat);
  bindi.position.set(0, 0.25, -0.278);
  head.add(bindi);

  // Angry eyes, round black glasses + bridge, steep furrowed brows
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), makeMat(0xffffff, 0.2, 0));
    eye.position.set(side * 0.095, 0.19, -0.245);
    head.add(eye);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), irisMat);
    iris.position.set(side * 0.095, 0.19, -0.28);
    head.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), darkMat);
    pupil.position.set(side * 0.095, 0.19, -0.3);
    head.add(pupil);

    const glassRim = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.011, 8, 16), glassMat);
    glassRim.position.set(side * 0.098, 0.19, -0.288);
    head.add(glassRim);

    const temple = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.3), glassMat);
    temple.position.set(side * 0.22, 0.18, -0.14);
    temple.rotation.y = side * -0.36;
    head.add(temple);

    // Steep angry furrowed eyebrows
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.034, 0.04), darkMat);
    brow.position.set(side * 0.095, 0.27, -0.265);
    brow.rotation.z = side * 0.36;
    head.add(brow);
  }

  const dadiBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.065, 6), glassMat);
  dadiBridge.rotation.z = Math.PI / 2;
  dadiBridge.position.set(0, 0.2, -0.292);
  head.add(dadiBridge);

  // Shouting angry mouth with teeth
  const shout = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.065, 0.042), makeMat(0x7f1d1d, 0.5, 0));
  shout.position.set(0, 0.04, -0.272);
  head.add(shout);
  const dadiTeeth = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.02, 0.045),
    makeMat(0xffffff, 0.3, 0)
  );
  dadiTeeth.position.set(0, 0.06, -0.274);
  head.add(dadiTeeth);

  // --- Arms + Magenta Sleeves + Gold Cuffs + Twin Gold Bangles + Wooden Stick (Lathi) ---
  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.35, 1.2, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.16, 6, 8), blouseMat);
    sleeve.position.y = -0.1;
    arm.add(sleeve);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.076, 0.042, 10), goldMat);
    cuff.position.y = -0.18;
    arm.add(cuff);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.24, 6, 8), skinMat);
    forearm.position.y = -0.28;
    arm.add(forearm);
    // Two gold bangles on wrist
    for (let b = 0; b < 2; b++) {
      const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 14), goldMat);
      bangle.rotation.x = Math.PI / 2;
      bangle.position.y = -0.35 - b * 0.03;
      arm.add(bangle);
    }
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.076, 8, 8), skinMat);
    hand.position.y = -0.43;
    arm.add(hand);
    return arm;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  bodyPivot.add(leftArm, rightArm);

  // Thick polished wooden stick (lathi) gripped in Dadi's right hand (for chaser mode)
  let rollingPin: THREE.Group | undefined;
  if (withStick) {
    rollingPin = new THREE.Group();
    rollingPin.position.set(0, -0.44, -0.05);
    rollingPin.rotation.x = Math.PI * 0.38;
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 1.12, 12), woodMat);
    stick.position.y = 0.25;
    stick.castShadow = true;
    rollingPin.add(stick);
    rightArm.add(rollingPin);
  }

  // --- Legs (Brown Chappal Sandals) ---
  const buildLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.15, 0.32, 0);
    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.18, 6, 8), skinMat);
    calf.position.y = -0.12;
    leg.add(calf);
    const sandal = buildSandalFoot(shoeMat, skinMat, strapMat);
    sandal.scale.setScalar(0.88);
    sandal.position.set(0, -0.28, 0);
    leg.add(sandal);
    return leg;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  return {
    root,
    bodyPivot,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    sariDrape,
    rollingPin,
  };
}

export function animateDaduRun(
  rig: CharacterRig,
  phase: number,
  isJumping: boolean,
  isSliding: boolean,
  leanX: number,
  dt: number
): void {
  if (rig.propeller) {
    rig.propeller.rotation.y += dt * 16;
  }

  if (isSliding) {
    rig.bodyPivot.position.y = 0.26;
    rig.bodyPivot.rotation.x = 1.05; // leaned back slide
    rig.bodyPivot.rotation.z = leanX * 0.15;
    rig.leftLeg.rotation.x = -0.5;
    rig.rightLeg.rotation.x = -0.25;
    rig.leftArm.rotation.x = 0.9;
    rig.rightArm.rotation.x = 0.45;
    rig.head.rotation.x = -0.55;
    if (rig.bag) rig.bag.rotation.x = 0.3;
    return;
  }

  if (isJumping) {
    rig.bodyPivot.position.y = 0;
    rig.bodyPivot.rotation.x = -0.18;
    rig.bodyPivot.rotation.z = leanX * 0.22;
    rig.leftLeg.rotation.x = 0.7;
    rig.rightLeg.rotation.x = -0.45;
    rig.leftArm.rotation.x = -1.35;
    rig.rightArm.rotation.x = -0.55;
    rig.head.rotation.x = 0.1;
    if (rig.cape) rig.cape.rotation.x = 0.65;
    if (rig.bag) rig.bag.rotation.x = 0.28;
    return;
  }

  // Ground running cycle
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  rig.bodyPivot.position.y = Math.abs(c) * 0.1;
  rig.bodyPivot.rotation.x = -0.14; // leaning forward in sprint
  rig.bodyPivot.rotation.z = leanX * 0.25;

  rig.leftLeg.rotation.x = s * 0.85;
  rig.rightLeg.rotation.x = -s * 0.85;
  rig.leftArm.rotation.x = -s * 0.78;
  // Right arm pumps naturally at shoulder/chest while keeping sack slung over back
  rig.rightArm.rotation.x = s * 0.42 - 0.18;
  rig.head.rotation.y = Math.sin(phase * 0.5) * 0.08;
  rig.head.rotation.x = 0.05;

  if (rig.bag) {
    rig.bag.position.y = 0.96 + Math.abs(c) * 0.04;
    rig.bag.rotation.x = 0.18 + Math.sin(phase * 2) * 0.05;
  }
  if (rig.cape) {
    rig.cape.rotation.x = 0.32 + Math.sin(phase * 1.4) * 0.16;
  }
}

export function animateDadiChase(rig: CharacterRig, phase: number, isCatching = false): void {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  rig.bodyPivot.position.y = Math.abs(c) * 0.09;
  rig.bodyPivot.rotation.x = isCatching ? -0.32 : -0.2;
  rig.leftLeg.rotation.x = s * 0.82;
  rig.rightLeg.rotation.x = -s * 0.82;
  rig.leftArm.rotation.x = -s * 0.75;
  // Wave wooden stick menacingly overhead!
  rig.rightArm.rotation.x = -2.05 + Math.sin(phase * 1.4) * 0.52;
  rig.head.rotation.y = Math.sin(phase * 0.8) * 0.12;
  if (rig.sariDrape) {
    rig.sariDrape.rotation.y = Math.sin(phase * 1.2) * 0.16;
    rig.sariDrape.rotation.z = Math.cos(phase * 1.2) * 0.06;
  }
}
