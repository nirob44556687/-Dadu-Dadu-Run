import * as THREE from 'three';
import { GameTextures } from './textures';
import { PowerUpType } from './types';

export type CollectibleKind =
  | 'coin'
  | 'large_coin'
  | 'small_bag'
  | 'large_bag'
  | 'treasure_bag';

export type ObstacleKind =
  | 'drum'
  | 'barricade_low'
  | 'barricade_lights'
  | 'barricade_high'
  | 'box'
  | 'cone'
  | 'construction'
  | 'roadblock'
  | 'spiked_log'
  | 'brick_wall';

export const LANE_WIDTH = 2.4;
export const LANE_X = [-LANE_WIDTH, 0, LANE_WIDTH] as const;
export const SEGMENT_LENGTH = 18;
export const SEGMENT_COUNT = 8; // Covers Z from +18 to -126 continuously

export function getCollectibleValue(kind: CollectibleKind): { coins: number; isBag: boolean } {
  switch (kind) {
    case 'coin':
      return { coins: 1, isBag: false };
    case 'large_coin':
      return { coins: 5, isBag: false };
    case 'small_bag':
      return { coins: 10, isBag: true };
    case 'large_bag':
      return { coins: 25, isBag: true };
    case 'treasure_bag':
      return { coins: 50, isBag: true };
  }
}

interface WorldAssetPool {
  geos: THREE.BufferGeometry[];
  mats: THREE.Material[];
  coinGeo: THREE.CylinderGeometry;
  largeCoinGeo: THREE.CylinderGeometry;
  haloGeo: THREE.TorusGeometry;
  coinRimMat: THREE.MeshStandardMaterial;
  largeCoinRimMat: THREE.MeshStandardMaterial;
  coinFaceMat: THREE.MeshStandardMaterial;
  haloMat: THREE.MeshBasicMaterial;
  drumGeo: THREE.CylinderGeometry;
  drumRimGeo: THREE.TorusGeometry;
  drumMat: THREE.MeshStandardMaterial;
  drumRimMat: THREE.MeshStandardMaterial;
  crateGeo: THREE.BoxGeometry;
  crateMat: THREE.MeshStandardMaterial;
  hazardMat: THREE.MeshStandardMaterial;
  redWhiteMat: THREE.MeshStandardMaterial;
  darkSlateMat: THREE.MeshStandardMaterial;
  coneBaseGeo: THREE.BoxGeometry;
  coneBodyGeo: THREE.ConeGeometry;
  coneStripeGeo: THREE.CylinderGeometry;
  coneOrangeMat: THREE.MeshStandardMaterial;
  whiteMat: THREE.MeshStandardMaterial;
  brickWallGeo: THREE.BoxGeometry;
  brickCapGeo: THREE.BoxGeometry;
  brickWallMat: THREE.MeshStandardMaterial;
  concreteCapMat: THREE.MeshStandardMaterial;
}

const poolMap = new WeakMap<GameTextures, WorldAssetPool>();

function getPool(textures: GameTextures): WorldAssetPool {
  const existing = poolMap.get(textures);
  if (existing) return existing;

  const coinGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16);
  const largeCoinGeo = new THREE.CylinderGeometry(0.56, 0.56, 0.12, 18);
  const haloGeo = new THREE.TorusGeometry(0.68, 0.035, 6, 18);
  const coinRimMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x78350f,
    emissiveIntensity: 0.15,
    roughness: 0.22,
    metalness: 0.85,
  });
  const largeCoinRimMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    roughness: 0.22,
    metalness: 0.85,
  });
  const coinFaceMat = new THREE.MeshStandardMaterial({
    map: textures.coinFace,
    roughness: 0.25,
    metalness: 0.78,
  });
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.7,
  });

  const drumGeo = new THREE.CylinderGeometry(0.46, 0.46, 1.08, 14);
  const drumRimGeo = new THREE.TorusGeometry(0.46, 0.035, 6, 14);
  const drumMat = new THREE.MeshStandardMaterial({
    map: textures.drumLabel,
    roughness: 0.38,
    metalness: 0.45,
  });
  const drumRimMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    roughness: 0.4,
    metalness: 0.6,
  });

  const crateGeo = new THREE.BoxGeometry(1.18, 1.05, 1.18);
  const crateMat = new THREE.MeshStandardMaterial({
    map: textures.crateWood,
    roughness: 0.78,
    metalness: 0.05,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    map: textures.hazardStripe,
    roughness: 0.45,
  });
  const redWhiteMat = new THREE.MeshStandardMaterial({
    map: textures.redWhiteStripe,
    roughness: 0.45,
  });
  const darkSlateMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.65,
  });
  const coneBaseGeo = new THREE.BoxGeometry(0.82, 0.08, 0.82);
  const coneBodyGeo = new THREE.ConeGeometry(0.35, 0.92, 12);
  const coneStripeGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.2, 12);
  const coneOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.45,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.35,
  });
  const brickWallGeo = new THREE.BoxGeometry(1.85, 0.82, 0.56);
  const brickCapGeo = new THREE.BoxGeometry(1.94, 0.14, 0.64);
  const brickWallMat = new THREE.MeshStandardMaterial({
    map: textures.brickWall,
    roughness: 0.82,
    metalness: 0.04,
  });
  const concreteCapMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.72,
  });

  const pool: WorldAssetPool = {
    geos: [
      coinGeo,
      largeCoinGeo,
      haloGeo,
      drumGeo,
      drumRimGeo,
      crateGeo,
      coneBaseGeo,
      coneBodyGeo,
      coneStripeGeo,
      brickWallGeo,
      brickCapGeo,
    ],
    mats: [
      coinRimMat,
      largeCoinRimMat,
      coinFaceMat,
      haloMat,
      drumMat,
      drumRimMat,
      crateMat,
      hazardMat,
      redWhiteMat,
      darkSlateMat,
      coneOrangeMat,
      whiteMat,
      brickWallMat,
      concreteCapMat,
    ],
    coinGeo,
    largeCoinGeo,
    haloGeo,
    coinRimMat,
    largeCoinRimMat,
    coinFaceMat,
    haloMat,
    drumGeo,
    drumRimGeo,
    drumMat,
    drumRimMat,
    crateGeo,
    crateMat,
    hazardMat,
    redWhiteMat,
    darkSlateMat,
    coneBaseGeo,
    coneBodyGeo,
    coneStripeGeo,
    coneOrangeMat,
    whiteMat,
    brickWallGeo,
    brickCapGeo,
    brickWallMat,
    concreteCapMat,
  };
  poolMap.set(textures, pool);
  return pool;
}

export function disposeWorldAssets(textures: GameTextures): void {
  const pool = poolMap.get(textures);
  if (!pool) return;
  for (const g of pool.geos) g.dispose();
  for (const m of pool.mats) m.dispose();
  poolMap.delete(textures);
}

export function buildCollectibleMesh(
  kind: CollectibleKind,
  textures: GameTextures
): THREE.Group {
  const group = new THREE.Group();
  const pool = getPool(textures);

  if (kind === 'coin' || kind === 'large_coin') {
    const isLarge = kind === 'large_coin';
    const rimMat = isLarge ? pool.largeCoinRimMat : pool.coinRimMat;
    const disc = new THREE.Mesh(isLarge ? pool.largeCoinGeo : pool.coinGeo, [
      rimMat,
      pool.coinFaceMat,
      pool.coinFaceMat,
    ]);
    disc.rotation.x = Math.PI / 2;
    group.add(disc);

    if (isLarge) {
      const halo = new THREE.Mesh(pool.haloGeo, pool.haloMat);
      group.add(halo);
    }
    return group;
  }

  // Money bags (small_bag, large_bag) or Open Wooden & Gold Treasure Chest (treasure_bag)
  if (kind === 'treasure_bag') {
    const chestWoodMat = new THREE.MeshStandardMaterial({
      map: textures.crateWood,
      color: 0xd97706,
      roughness: 0.55,
      metalness: 0.15,
    });
    const goldBandMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.85,
    });

    // Chest base box
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.68), chestWoodMat);
    base.position.y = 0.26;
    base.castShadow = true;
    group.add(base);

    // Gold trim straps & front lock clasp
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.74), goldBandMat);
    clasp.position.y = 0.36;
    group.add(clasp);

    // Tilted open curved lid
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.96, 10, 1, false, 0, Math.PI),
      chestWoodMat
    );
    lid.rotation.z = Math.PI / 2;
    lid.rotation.x = -0.58;
    lid.position.set(0, 0.58, -0.18);
    group.add(lid);

    // Mound of shining gold coins inside open chest!
    for (let cx = -0.26; cx <= 0.26; cx += 0.17) {
      const coinPile = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), goldBandMat);
      coinPile.position.set(cx, 0.55, 0.04);
      group.add(coinPile);
    }
    return group;
  }

  const scale = kind === 'small_bag' ? 0.88 : 1.16;
  const sackMat = new THREE.MeshStandardMaterial({
    map: textures.burlapBag,
    color: kind === 'large_bag' ? 0xfef08a : 0xffffff,
    roughness: 0.72,
    metalness: 0.06,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.38 * scale, 12, 10), sackMat);
  body.scale.set(1, 1.12, 0.92);
  body.rotation.y = -Math.PI / 2;
  body.position.y = 0.38 * scale;
  body.castShadow = true;
  group.add(body);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14 * scale, 0.2 * scale, 0.18 * scale, 10),
    sackMat
  );
  neck.position.y = 0.74 * scale;
  group.add(neck);

  const tieMat = new THREE.MeshStandardMaterial({
    color: 0xa16207,
    roughness: 0.5,
  });
  const tie = new THREE.Mesh(new THREE.TorusGeometry(0.15 * scale, 0.03 * scale, 6, 10), tieMat);
  tie.rotation.x = Math.PI / 2;
  tie.position.y = 0.68 * scale;
  group.add(tie);

  return group;
}

export function buildPowerUpMesh(type: PowerUpType): THREE.Group {
  const group = new THREE.Group();

  const colorMap: Record<PowerUpType, number> = {
    magnet: 0xef4444,
    double: 0xfacc15,
    speed: 0x38bdf8,
    shield: 0x3b82f6,
    multiplier: 0xf59e0b,
    freeze: 0x67e8f9,
    superjump: 0x4ade80,
  };

  const mainColor = colorMap[type];

  // Outer glowing energy ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.56, 0.055, 10, 24),
    new THREE.MeshStandardMaterial({
      color: mainColor,
      emissive: mainColor,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.5,
    })
  );
  ring.position.y = 0.75;
  group.add(ring);

  const iconGroup = new THREE.Group();
  iconGroup.position.y = 0.75;
  group.add(iconGroup);

  const shiny = (hex: number) =>
    new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.6,
    });

  if (type === 'magnet') {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.085, 10, 18, Math.PI),
      shiny(0xef4444)
    );
    iconGroup.add(arch);
    for (const sx of [-0.24, 0.24]) {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 10), shiny(0xe2e8f0));
      tip.position.set(sx, -0.08, 0);
      iconGroup.add(tip);
    }
  } else if (type === 'shield') {
    const shield = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 1), shiny(0x3b82f6));
    shield.scale.set(0.95, 1.15, 0.45);
    iconGroup.add(shield);
  } else if (type === 'double') {
    const star = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 16), shiny(0xfacc15));
    star.rotation.x = Math.PI / 2;
    iconGroup.add(star);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), shiny(0xa855f7));
    iconGroup.add(core);
  } else if (type === 'multiplier') {
    // Bold 3D Golden Lightning Bolt
    const topBolt = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.1), shiny(0xfacc15));
    topBolt.position.set(0.05, 0.1, 0);
    topBolt.rotation.z = -0.35;
    const botBolt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.1), shiny(0xf59e0b));
    botBolt.position.set(-0.04, -0.1, 0);
    botBolt.rotation.z = -0.45;
    iconGroup.add(topBolt, botBolt);
  } else if (type === 'speed') {
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 12), shiny(0xef4444));
    body.rotation.z = -Math.PI / 4;
    iconGroup.add(body);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.22), shiny(0x38bdf8));
    iconGroup.add(fin);
  } else if (type === 'freeze') {
    for (let i = 0; i < 3; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.09), shiny(0x67e8f9));
      bar.rotation.z = (i * Math.PI) / 3;
      iconGroup.add(bar);
    }
  } else if (type === 'superjump') {
    // Red & White 3D Winged Running Sneaker matching sheet icon
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.52), shiny(0xffffff));
    sole.position.y = -0.1;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.22, 0.42), shiny(0xef4444));
    upper.position.set(0, 0.04, 0.02);
    const swoosh = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.06, 0.28), shiny(0xbae6fd));
    swoosh.position.set(0, 0.03, 0.05);
    iconGroup.add(sole, upper, swoosh);
  }

  return group;
}

export interface ObstacleInstance {
  group: THREE.Group;
  kind: ObstacleKind;
  lane: number;
  z: number;
  width: number;
  height: number;
  canSlideUnder: boolean;
  canJumpOver: boolean;
  passed: boolean;
}

export function buildObstacleMesh(
  kind: ObstacleKind,
  textures: GameTextures
): { group: THREE.Group; width: number; height: number; canSlideUnder: boolean; canJumpOver: boolean } {
  const group = new THREE.Group();
  const pool = getPool(textures);

  if (kind === 'drum') {
    const drum = new THREE.Mesh(pool.drumGeo, pool.drumMat);
    drum.position.y = 0.54;
    drum.castShadow = true;
    drum.receiveShadow = true;
    group.add(drum);

    for (const ry of [0.06, 1.04]) {
      const rim = new THREE.Mesh(pool.drumRimGeo, pool.drumRimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = ry;
      group.add(rim);
    }
    return { group, width: 1.0, height: 1.08, canSlideUnder: false, canJumpOver: true };
  }

  if (kind === 'cone') {
    const base = new THREE.Mesh(pool.coneBaseGeo, pool.darkSlateMat);
    base.position.y = 0.04;
    group.add(base);

    const cone = new THREE.Mesh(pool.coneBodyGeo, pool.coneOrangeMat);
    cone.position.y = 0.52;
    cone.castShadow = true;
    group.add(cone);

    const stripe = new THREE.Mesh(pool.coneStripeGeo, pool.whiteMat);
    stripe.position.y = 0.54;
    group.add(stripe);
    return { group, width: 0.85, height: 0.98, canSlideUnder: false, canJumpOver: true };
  }

  if (kind === 'box') {
    const crate = new THREE.Mesh(pool.crateGeo, pool.crateMat);
    crate.position.y = 0.525;
    crate.castShadow = true;
    crate.receiveShadow = true;
    group.add(crate);
    return { group, width: 1.18, height: 1.05, canSlideUnder: false, canJumpOver: true };
  }

  if (kind === 'barricade_low') {
    for (const sx of [-0.75, 0.75]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.65), pool.darkSlateMat);
      leg.position.set(sx, 0.475, 0);
      leg.castShadow = true;
      group.add(leg);
    }
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.42, 0.14), pool.redWhiteMat);
    board.position.y = 0.78;
    board.castShadow = true;
    group.add(board);
    return { group, width: 1.85, height: 1.0, canSlideUnder: false, canJumpOver: true };
  }

  if (kind === 'barricade_lights') {
    // Yellow-black hazard barricade with twin glowing amber warning beacons on top!
    for (const sx of [-0.75, 0.75]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.95, 0.65), pool.darkSlateMat);
      leg.position.set(sx, 0.475, 0);
      leg.castShadow = true;
      group.add(leg);

      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.11, 0.18, 8),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xf59e0b,
          emissiveIntensity: 1.0,
        })
      );
      beacon.position.set(sx, 1.08, 0);
      group.add(beacon);
    }
    const board = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.44, 0.16), pool.hazardMat);
    board.position.y = 0.76;
    board.castShadow = true;
    group.add(board);
    return { group, width: 1.85, height: 1.12, canSlideUnder: false, canJumpOver: true };
  }

  if (kind === 'spiked_log') {
    // Wooden spiked log obstacle from sheet
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 1.85, 12),
      new THREE.MeshStandardMaterial({ map: textures.woodGrain, roughness: 0.72 })
    );
    log.rotation.z = Math.PI / 2;
    log.position.y = 0.38;
    log.castShadow = true;
    group.add(log);

    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.75,
      roughness: 0.25,
    });
    const spikeGeo = new THREE.ConeGeometry(0.08, 0.28, 6);
    for (let sx = -0.68; sx <= 0.68; sx += 0.34) {
      for (const ang of [0, 0.85, -0.85]) {
        const sp = new THREE.Mesh(spikeGeo, spikeMat);
        sp.position.set(sx, 0.38 + Math.cos(ang) * 0.46, Math.sin(ang) * 0.46);
        sp.rotation.x = ang;
        group.add(sp);
      }
    }
    return { group, width: 1.85, height: 0.96, canSlideUnder: false, canJumpOver: true };
  }

  if (kind === 'barricade_high') {
    // Tall overhead construction sign — player can SLIDE under or switch lanes!
    const postMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.5 });
    for (const sx of [-0.9, 0.9]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.35, 10), postMat);
      post.position.set(sx, 1.175, 0);
      post.castShadow = true;
      group.add(post);
    }
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(2.05, 0.75, 0.22),
      new THREE.MeshStandardMaterial({ map: textures.hazardStripe, roughness: 0.4 })
    );
    beam.position.y = 1.85;
    beam.castShadow = true;
    group.add(beam);

    // Downward slide hint strip
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.16, 0.25),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.35 })
    );
    strip.position.y = 1.42;
    group.add(strip);

    return { group, width: 1.95, height: 2.35, canSlideUnder: true, canJumpOver: false };
  }

  if (kind === 'brick_wall') {
    const wall = new THREE.Mesh(pool.brickWallGeo, pool.brickWallMat);
    wall.position.y = 0.41;
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);

    const cap = new THREE.Mesh(pool.brickCapGeo, pool.concreteCapMat);
    cap.position.y = 0.89;
    cap.castShadow = true;
    group.add(cap);
    return { group, width: 1.85, height: 0.96, canSlideUnder: false, canJumpOver: true };
  }

  if (kind === 'construction') {
    const barrier = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.95, 0.55),
      new THREE.MeshStandardMaterial({ map: textures.redWhiteStripe, roughness: 0.5 })
    );
    barrier.position.y = 0.475;
    barrier.castShadow = true;
    barrier.receiveShadow = true;
    group.add(barrier);
    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.22, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })
    );
    foot.position.y = 0.11;
    group.add(foot);
    return { group, width: 1.85, height: 0.98, canSlideUnder: false, canJumpOver: true };
  }

  // 'roadblock' — tall unjumpable blue/white block (must change lane)
  const blockBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 1.95, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45, metalness: 0.15 })
  );
  blockBody.position.y = 0.975;
  blockBody.castShadow = true;
  group.add(blockBody);
  const signFace = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 0.9, 0.76),
    new THREE.MeshStandardMaterial({ map: textures.redWhiteStripe, roughness: 0.4 })
  );
  signFace.position.y = 1.32;
  group.add(signFace);
  return { group, width: 1.85, height: 1.95, canSlideUnder: false, canJumpOver: false };
}

export type RoadBiome = 'city' | 'welcome' | 'village' | 'bridge' | 'forest' | 'beach';

const BIOME_CYCLE: RoadBiome[] = ['city', 'welcome', 'village', 'bridge', 'forest', 'beach'];

export function getBiomeForSegment(segmentIndex: number): RoadBiome {
  const safeIdx = Math.max(0, segmentIndex);
  return BIOME_CYCLE[Math.floor(safeIdx / 6) % BIOME_CYCLE.length];
}

function addWoodenFence(seg: THREE.Group, textures: GameTextures, side: -1 | 1): void {
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.woodGrain, color: 0xf59e0b, roughness: 0.78 });
  const fx = side * 4.45;
  for (let p = -7.5; p <= 7.5; p += 3.0) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.16), woodMat);
    post.position.set(fx, 0.52, p);
    seg.add(post);
  }
  for (const ry of [0.38, 0.78]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, SEGMENT_LENGTH), woodMat);
    rail.position.set(fx, ry, 0);
    seg.add(rail);
  }
}

function addBridgeRailing(seg: THREE.Group, side: -1 | 1): void {
  const redMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42, metalness: 0.25 });
  const rx = side * 4.28;
  for (let p = -7.5; p <= 7.5; p += 3.0) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.18, 0.16), redMat);
    post.position.set(rx, 0.59, p);
    seg.add(post);
  }
  for (const ry of [0.55, 1.08]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, SEGMENT_LENGTH), redMat);
    bar.position.set(rx, ry, 0);
    seg.add(bar);
  }
}

function addPalmTree(seg: THREE.Group, x: number, z: number, height = 4.2, tilt = 0.08): void {
  const palmGroup = new THREE.Group();
  palmGroup.position.set(x, 0.12, z);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.28, height, 7),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 })
  );
  trunk.position.y = height * 0.5;
  trunk.rotation.z = tilt;
  palmGroup.add(trunk);

  const topX = -Math.sin(tilt) * height * 0.45;
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.62 });
  for (let f = 0; f < 6; f++) {
    const frond = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 0.44), frondMat);
    const ang = (f / 6) * Math.PI * 2;
    frond.position.set(topX + Math.cos(ang) * 0.85, height, Math.sin(ang) * 0.85);
    frond.rotation.y = -ang;
    frond.rotation.z = -0.35;
    palmGroup.add(frond);
  }
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });
  for (let c = 0; c < 3; c++) {
    const ang = (c / 3) * Math.PI * 2;
    const coco = new THREE.Mesh(new THREE.SphereGeometry(0.15, 6, 6), coconutMat);
    coco.position.set(topX + Math.cos(ang) * 0.22, height - 0.16, Math.sin(ang) * 0.22);
    palmGroup.add(coco);
  }
  seg.add(palmGroup);
}

function addPineTree(seg: THREE.Group, x: number, z: number, scale = 1): void {
  const tree = new THREE.Group();
  tree.position.set(x, 0.05, z);
  tree.scale.setScalar(scale);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.3, 2.2, 7),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 })
  );
  trunk.position.y = 1.1;
  tree.add(trunk);
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72 });
  for (let tier = 0; tier < 4; tier++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45 - tier * 0.26, 1.55, 8), pineMat);
    cone.position.y = 2.15 + tier * 0.9;
    tree.add(cone);
  }
  seg.add(tree);
}

function addBlueStreetLamp(seg: THREE.Group, side: -1 | 1, z = 0): void {
  const poleGroup = new THREE.Group();
  poleGroup.position.set(side * 4.55, 0.18, z);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.36, metalness: 0.65 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 5.1, 8), poleMat);
  pole.position.y = 2.55;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.1), poleMat);
  arm.position.set(-side * 0.5, 5.1, 0);
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.95 })
  );
  lamp.scale.set(1.25, 0.5, 1);
  lamp.position.set(-side * 0.95, 5.02, 0);
  poleGroup.add(pole, arm, lamp);
  seg.add(poleGroup);
}

function addFlowerBush(
  seg: THREE.Group,
  x: number,
  z: number,
  seed: number,
  withBench = false,
  textures?: GameTextures,
  side: -1 | 1 = 1
): void {
  const bushGroup = new THREE.Group();
  bushGroup.position.set(x, 0.16, z);
  const bush = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 })
  );
  bush.scale.set(1.25, 0.8, 1.25);
  bush.position.y = 0.38;
  bushGroup.add(bush);
  const flowerColors = [0xf43f5e, 0xf472b6, 0xfacc15];
  for (let f = 0; f < 6; f++) {
    const fl = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 6, 6),
      new THREE.MeshStandardMaterial({ color: flowerColors[(f + seed) % 3], roughness: 0.4 })
    );
    fl.position.set(Math.cos(f * 1.1) * 0.46, 0.56 + (f % 2) * 0.12, Math.sin(f * 1.1) * 0.46);
    bushGroup.add(fl);
  }
  if (withBench && textures) {
    const benchMat = new THREE.MeshStandardMaterial({ map: textures.woodGrain, roughness: 0.7 });
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 1.6), benchMat);
    seat.position.set(-side * 0.65, 0.44, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.45, 1.6), benchMat);
    back.position.set(-side * 0.34, 0.72, 0);
    bushGroup.add(seat, back);
  }
  seg.add(bushGroup);
}

export function buildRoadSegment(
  segmentIndex: number,
  textures: GameTextures,
  biomeOverride?: RoadBiome
): THREE.Group {
  const seg = new THREE.Group();
  const biome = biomeOverride ?? getBiomeForSegment(segmentIndex);
  const isDirtRoad = biome === 'village' || biome === 'forest';

  // 1. Straight 3-Lane Road Surface (Asphalt or Warm Golden Dirt Trail)
  const roadMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(7.8, SEGMENT_LENGTH),
    new THREE.MeshStandardMaterial({
      map: isDirtRoad ? textures.dirtRoad : textures.road,
      roughness: isDirtRoad ? 0.92 : 0.86,
      metalness: isDirtRoad ? 0.01 : 0.05,
    })
  );
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.receiveShadow = true;
  seg.add(roadMesh);

  // 2. Curbs, Sidewalks & Outer Biome Ground (Water, Beach Sand, Grass Park, or Dirt Shoulder)
  const curbMat = new THREE.MeshStandardMaterial({ map: textures.curb, roughness: 0.72 });
  const swMat = new THREE.MeshStandardMaterial({ map: textures.sidewalk, roughness: 0.82 });
  const dirtShoulderMat = new THREE.MeshStandardMaterial({ map: textures.dirtRoad, roughness: 0.9 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.9 });
  const sandMat = new THREE.MeshStandardMaterial({ map: textures.sandGround, roughness: 0.88 });
  const waterMat = new THREE.MeshStandardMaterial({
    map: textures.waterTex,
    roughness: 0.22,
    metalness: 0.18,
  });

  if (biome === 'bridge') {
    // Suspension Bridge spans over wide blue sea/river!
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(58, SEGMENT_LENGTH), waterMat);
    sea.rotation.x = -Math.PI / 2;
    sea.position.y = -1.65;
    seg.add(sea);

    const deckEdgeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.24, SEGMENT_LENGTH), curbMat);
      curb.position.set(side * 4.12, 0.12, 0);
      seg.add(curb);

      const bridgeSidewalk = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, SEGMENT_LENGTH), deckEdgeMat);
      bridgeSidewalk.position.set(side * 4.8, 0.02, 0);
      seg.add(bridgeSidewalk);

      addBridgeRailing(seg, side as -1 | 1);
      addBlueStreetLamp(seg, side as -1 | 1, 0);
    }

    // Iconic Tall White Twin-Tower Suspension Bridge Pylon + Steel Cables!
    if (segmentIndex % 3 === 1) {
      const whiteTowerMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48, metalness: 0.15 });
      const cableMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.6 });
      for (const side of [-1, 1]) {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 11.5, 1.15), whiteTowerMat);
        pylon.position.set(side * 5.0, 5.75, 0);
        seg.add(pylon);

        // Diagonal suspension cables sweeping down to deck
        for (const zDir of [-1, 1]) {
          const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 10.6, 6), cableMat);
          cable.position.set(side * 4.75, 5.6, zDir * 4.1);
          cable.rotation.x = zDir * 0.78;
          seg.add(cable);
        }
      }
      for (const cy of [6.8, 9.9]) {
        const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.72, 0.85), whiteTowerMat);
        crossBeam.position.set(0, cy, 0);
        seg.add(crossBeam);
      }
    }
    return seg;
  }

  for (const side of [-1, 1]) {
    if (!isDirtRoad) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, SEGMENT_LENGTH), curbMat);
      curb.position.set(side * 4.08, 0.1, 0);
      curb.receiveShadow = true;
      seg.add(curb);
    } else {
      // Soft mossy stone shoulder curbing dirt trail
      const stoneEdge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, SEGMENT_LENGTH), grassMat);
      stoneEdge.position.set(side * 4.12, 0.07, 0);
      seg.add(stoneEdge);
    }

    const sw = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.16, SEGMENT_LENGTH),
      biome === 'beach' ? sandMat : isDirtRoad ? dirtShoulderMat : swMat
    );
    sw.position.set(side * 5.95, 0.08, 0);
    sw.receiveShadow = true;
    seg.add(sw);

    // Extended outer terrain matching the biome (Beach Ocean / Forest Grass / City Park)
    if (biome === 'beach') {
      const beachSand = new THREE.Mesh(new THREE.PlaneGeometry(7.5, SEGMENT_LENGTH), sandMat);
      beachSand.rotation.x = -Math.PI / 2;
      beachSand.position.set(side * 11.4, 0.04, 0);
      seg.add(beachSand);

      const ocean = new THREE.Mesh(new THREE.PlaneGeometry(24, SEGMENT_LENGTH), waterMat);
      ocean.rotation.x = -Math.PI / 2;
      ocean.position.set(side * 27, 0.01, 0);
      seg.add(ocean);
    } else {
      const outerGrass = new THREE.Mesh(new THREE.PlaneGeometry(26, SEGMENT_LENGTH), grassMat);
      outerGrass.rotation.x = -Math.PI / 2;
      outerGrass.position.set(side * 20.6, 0.02, 0);
      seg.add(outerGrass);
    }
  }

  // 3. Biome-Specific Roadside Architecture, Fences, Trees, Lamps & Props
  const buildingColors = [0xf472b6, 0xfbbf24, 0x38bdf8, 0xfb7185, 0x34d399, 0xa78bfa, 0xfb923c];
  const awningColors = [0xef4444, 0x2563eb, 0x16a34a, 0xf97316];
  const terracottaRoofMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.72 });

  if (biome === 'city' || biome === 'welcome') {
    for (const side of [-1, 1]) {
      for (let b = 0; b < 2; b++) {
        const seed = segmentIndex * 13 + (side > 0 ? 7 : 0) + b * 3;
        const bColor = buildingColors[seed % buildingColors.length];
        const h = 6.6 + (seed % 5) * 2.1;
        const w = 4.6 + (seed % 2) * 0.8;
        const d = 7.4;

        const bGroup = new THREE.Group();
        bGroup.position.set(side * (10.1 + w * 0.5 - 1.2), 0, -4.5 + b * 9);
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          new THREE.MeshStandardMaterial({
            color: bColor,
            map: seed % 2 === 0 ? textures.buildingWinWarm : textures.buildingWinCool,
            roughness: 0.72,
          })
        );
        wall.position.y = h * 0.5;
        wall.receiveShadow = true;
        bGroup.add(wall);

        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(w + 0.35, 0.42, d + 0.35),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
        );
        roof.position.y = h + 0.15;
        bGroup.add(roof);

        const balcony = new THREE.Mesh(
          new THREE.BoxGeometry(0.7, 0.42, d * 0.72),
          new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 })
        );
        balcony.position.set(-side * (w * 0.5 + 0.3), 4.15, 0);
        bGroup.add(balcony);

        const awning = new THREE.Mesh(
          new THREE.BoxGeometry(1.15, 0.25, d * 0.75),
          new THREE.MeshStandardMaterial({
            color: awningColors[(seed + b) % awningColors.length],
            roughness: 0.55,
          })
        );
        awning.position.set(-side * (w * 0.5 + 0.45), 2.75, 0);
        awning.rotation.z = side * 0.32;
        bGroup.add(awning);

        seg.add(bGroup);
      }

      // Lush City Trees & Flower Planters / Benches
      const treeGroup = new THREE.Group();
      treeGroup.position.set(side * 6.85, 0.18, -3.5);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.26, 2.0, 8),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88 })
      );
      trunk.position.y = 1.0;
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.72 });
      const crown1 = new THREE.Mesh(new THREE.SphereGeometry(1.18, 8, 6), leafMat);
      crown1.position.y = 2.75;
      const crown2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.86, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 })
      );
      crown2.position.set(side * 0.35, 3.4, 0.2);
      treeGroup.add(trunk, crown1, crown2);
      seg.add(treeGroup);

      addFlowerBush(seg, side * 6.65, 4.2, segmentIndex, segmentIndex % 2 === 0, textures, side as -1 | 1);
      addBlueStreetLamp(seg, side as -1 | 1, 0);

      // Menu showcase wooden picket fence + flowers on early City segments matching Image 1!
      if (segmentIndex <= 2) {
        addWoodenFence(seg, textures, side as -1 | 1);
      }
    }

    if (biome === 'city' && segmentIndex === 1) {
      // Wooden "RUN FAST!" signpost matching Image 1!
      const sign = new THREE.Group();
      sign.position.set(-4.65, 0.16, 2.5);
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.1, 2.4, 7),
        new THREE.MeshStandardMaterial({ map: textures.woodGrain, roughness: 0.75 })
      );
      post.position.y = 1.2;
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 0.78, 0.12),
        new THREE.MeshStandardMaterial({ map: textures.runFastSign, roughness: 0.55 })
      );
      board.position.set(0.18, 2.15, 0);
      board.rotation.y = 0.22;
      sign.add(post, board);
      seg.add(sign);
    }

    if (biome === 'city' && segmentIndex % 6 === 3) {
      // Grand Heritage Mosque Archway spanning across the 3-lane road (Image 1 centerpiece!)
      const arch = new THREE.Group();
      const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.58 });
      const domeGreenMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.36, metalness: 0.15 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.75 });
      for (const side of [-1, 1]) {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(1.5, 6.2, 1.5), creamMat);
        tower.position.set(side * 5.05, 3.1, 0);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 10), domeGreenMat);
        dome.scale.set(1, 1.22, 1);
        dome.position.set(side * 5.05, 6.75, 0);
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.55, 6), goldMat);
        finial.position.set(side * 5.05, 7.85, 0);
        arch.add(tower, dome, finial);
      }
      const span = new THREE.Mesh(new THREE.BoxGeometry(10.6, 1.45, 1.35), creamMat);
      span.position.set(0, 5.75, 0);
      const centerDome = new THREE.Mesh(new THREE.SphereGeometry(1.35, 14, 12), domeGreenMat);
      centerDome.scale.set(1, 1.25, 1);
      centerDome.position.set(0, 7.3, 0);
      const centerFinial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 6), goldMat);
      centerFinial.position.set(0, 9.1, 0);
      arch.add(span, centerDome, centerFinial);
      seg.add(arch);
    }

    if (biome === 'welcome' && segmentIndex % 6 === 1) {
      // Purple & Gold "WELCOME" Arch spanning over the city street (Panel 6!)
      const welcomeArch = new THREE.Group();
      const purpleMat = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.42, metalness: 0.2 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.72 });
      for (const side of [-1, 1]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(1.05, 5.6, 1.05), purpleMat);
        col.position.set(side * 4.85, 2.8, 0);
        const lantern = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.2, 0.45, 8),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.0 })
        );
        lantern.position.set(side * 4.45, 4.4, 0.55);
        welcomeArch.add(col, lantern);
      }
      const header = new THREE.Mesh(new THREE.BoxGeometry(10.4, 1.65, 1.05), purpleMat);
      header.position.set(0, 5.75, 0);
      const signFace = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 1.4, 0.14),
        new THREE.MeshStandardMaterial({ map: textures.welcomeSign, roughness: 0.35 })
      );
      signFace.position.set(0, 5.75, 0.56);
      const topStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), goldMat);
      topStar.position.set(0, 6.95, 0);
      welcomeArch.add(header, signFace, topStar);
      seg.add(welcomeArch);
    }
  } else if (biome === 'village') {
    // Panel 2: Golden Dirt Road, Wooden Picket Fences, Red-Roof Village Cottages, Palms & Wooden Gate
    for (const side of [-1, 1]) {
      addWoodenFence(seg, textures, side as -1 | 1);
      for (let b = 0; b < 2; b++) {
        const seed = segmentIndex * 7 + (side > 0 ? 5 : 0) + b * 2;
        const h = 3.8 + (seed % 2) * 0.7;
        const w = 4.6;
        const d = 6.6;
        const house = new THREE.Group();
        house.position.set(side * 9.5, 0, -4.4 + b * 8.8);

        const wallMat =
          seed % 2 === 0
            ? new THREE.MeshStandardMaterial({ color: 0xfef3c7, map: textures.buildingWinWarm, roughness: 0.8 })
            : new THREE.MeshStandardMaterial({ map: textures.brickWall, roughness: 0.82 });
        const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
        wall.position.y = h * 0.5;
        house.add(wall);

        const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.1, w * 0.78, 2.35, 4), terracottaRoofMat);
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1, 1, d / (w * 1.05));
        roof.position.y = h + 1.1;
        house.add(roof);
        seg.add(house);
      }

      addPalmTree(seg, side * 6.35, -3.2, 4.5, side * -0.1);
      addFlowerBush(seg, side * 5.85, 4.2, segmentIndex + side);
    }

    if (segmentIndex % 6 === 2) {
      // Rustic Timber Village Archway spanning across the dirt road (Panel 2!)
      const gate = new THREE.Group();
      const timberMat = new THREE.MeshStandardMaterial({ map: textures.woodGrain, color: 0xd97706, roughness: 0.78 });
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.4, 0.65), timberMat);
        post.position.set(side * 4.55, 2.7, 0);
        gate.add(post);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.85, 0.75), timberMat);
      beam.position.set(0, 5.2, 0);
      gate.add(beam);
      seg.add(gate);
    }
  } else if (biome === 'forest') {
    // Panel 4: Golden Forest Dirt Trail, Wooden Picket Fences, Dense Pine Trees, Boulders & Flowers
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
    for (const side of [-1, 1]) {
      addWoodenFence(seg, textures, side as -1 | 1);
      addPineTree(seg, side * 6.6, -5.2, 1.15);
      addPineTree(seg, side * 7.2, 3.4, 1.0 + ((segmentIndex + (side > 0 ? 1 : 0)) % 2) * 0.25);
      addPineTree(seg, side * 11.4, -0.8, 1.35);

      const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.65, 0), rockMat);
      boulder.scale.set(1.2, 0.75, 1.0);
      boulder.position.set(side * 5.65, 0.35, 0.4);
      seg.add(boulder);

      addFlowerBush(seg, side * 5.6, -1.6, segmentIndex + side);
    }
  } else if (biome === 'beach') {
    // Panel 5: Coastal Beach Highway, Wooden Fences, Palms, Beach Umbrellas & Red-White Lighthouse
    const umbrellaColors = [0xef4444, 0xfacc15, 0x38bdf8, 0xec4899];
    for (const side of [-1, 1]) {
      addWoodenFence(seg, textures, side as -1 | 1);
      addPalmTree(seg, side * 6.3, -4.2, 4.6, side * -0.12);
      addPalmTree(seg, side * 8.4, 4.4, 4.0, side * 0.08);

      // Colorful Striped Beach Umbrella on golden sand
      const umb = new THREE.Group();
      umb.position.set(side * 7.8, 0.08, -0.2);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 2.3, 6),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
      );
      pole.position.y = 1.15;
      const canopy = new THREE.Mesh(
        new THREE.ConeGeometry(1.45, 0.65, 8),
        new THREE.MeshStandardMaterial({
          color: umbrellaColors[(segmentIndex + (side > 0 ? 1 : 0)) % umbrellaColors.length],
          roughness: 0.55,
        })
      );
      canopy.position.y = 2.3;
      umb.add(pole, canopy);
      seg.add(umb);
    }

    if (segmentIndex % 6 === 2) {
      // Iconic Red & White Striped Coastal Lighthouse on right side (Panel 5!)
      const lh = new THREE.Group();
      lh.position.set(9.4, 0.08, 0);
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 1.45, 8.6, 12),
        new THREE.MeshStandardMaterial({ map: textures.lighthouseStripe, roughness: 0.55 })
      );
      tower.position.y = 4.3;
      const beacon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.75, 1.1, 10),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 1.0 })
      );
      beacon.position.y = 9.05;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.1, 10), terracottaRoofMat);
      cap.position.y = 10.1;
      lh.add(tower, beacon, cap);
      seg.add(lh);
    }
  }

  return seg;
}

export function buildSkylineBackdrop(): THREE.Group {
  const skyline = new THREE.Group();
  const towerColors = [0x60a5fa, 0x38bdf8, 0x818cf8, 0x7dd3fc, 0x93c5fd];
  for (let i = -8; i <= 8; i++) {
    if (Math.abs(i) <= 1) continue; // Keep road vanishing point open & bright!
    const h = 16 + ((i * 7 + 19) % 5) * 6;
    const w = 5.5 + (Math.abs(i) % 3) * 1.5;
    const tower = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, 5),
      new THREE.MeshStandardMaterial({
        color: towerColors[Math.abs(i) % towerColors.length],
        roughness: 0.85,
      })
    );
    tower.position.set(i * 6.5, h * 0.5 - 1, -118 - (Math.abs(i) % 2) * 8);
    skyline.add(tower);
  }
  return skyline;
}
