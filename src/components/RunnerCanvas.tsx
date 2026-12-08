import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { soundEngine } from '../game/audio';
import {
  animateDadiChase,
  animateDaduRun,
  buildDadiModel,
  buildDaduModel,
  CharacterRig,
} from '../game/models';
import { createGameTextures, GameTextures } from '../game/textures';
import {
  CHARACTERS,
  CharacterId,
  GamePhase,
  HudState,
  POWERUP_DEFS,
  PowerUpType,
  RunSummary,
} from '../game/types';
import {
  buildCollectibleMesh,
  buildObstacleMesh,
  buildPowerUpMesh,
  buildRoadSegment,
  buildSkylineBackdrop,
  CollectibleKind,
  disposeWorldAssets,
  getBiomeForSegment,
  getCollectibleValue,
  LANE_X,
  ObstacleInstance,
  ObstacleKind,
  SEGMENT_COUNT,
  SEGMENT_LENGTH,
} from '../game/worldProps';

interface CollectibleItem {
  group: THREE.Group;
  kind: CollectibleKind;
  lane: number;
  x: number;
  y: number;
  z: number;
  collected: boolean;
}

interface PowerUpItem {
  group: THREE.Group;
  type: PowerUpType;
  lane: number;
  z: number;
  collected: boolean;
}

interface Particle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  active: boolean;
}

export interface RunnerCanvasProps {
  phase: GamePhase;
  selectedCharacter: CharacterId;
  runId: number;
  reviveToken: number;
  initialPowerUps: PowerUpType[];
  onHudUpdate: (hud: HudState) => void;
  onGameOver: (summary: RunSummary) => void;
  onTogglePause: () => void;
}

const POWERUP_POOL: PowerUpType[] = [
  'magnet',
  'double',
  'speed',
  'shield',
  'multiplier',
  'freeze',
  'superjump',
];

export const RunnerCanvas: React.FC<RunnerCanvasProps> = ({
  phase,
  selectedCharacter,
  runId,
  reviveToken,
  initialPowerUps,
  onHudUpdate,
  onGameOver,
  onTogglePause,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Refs so React prop changes never tear down the WebGLRenderer
  const phaseRef = useRef<GamePhase>(phase);
  const selectedCharRef = useRef<CharacterId>(selectedCharacter);
  const initialPowerUpsRef = useRef<PowerUpType[]>(initialPowerUps);
  const onHudUpdateRef = useRef(onHudUpdate);
  const onGameOverRef = useRef(onGameOver);
  const onTogglePauseRef = useRef(onTogglePause);

  phaseRef.current = phase;
  selectedCharRef.current = selectedCharacter;
  initialPowerUpsRef.current = initialPowerUps;
  onHudUpdateRef.current = onHudUpdate;
  onGameOverRef.current = onGameOver;
  onTogglePauseRef.current = onTogglePause;

  // Imperative hooks into the running Three.js simulation
  const simApiRef = useRef<{
    resetRun: () => void;
    reviveRun: () => void;
    rebuildDadu: (charId: CharacterId) => void;
  } | null>(null);

  const prevRunIdRef = useRef(runId);
  const prevReviveRef = useRef(reviveToken);
  const prevCharRef = useRef(selectedCharacter);

  useEffect(() => {
    if (prevCharRef.current !== selectedCharacter) {
      prevCharRef.current = selectedCharacter;
      simApiRef.current?.rebuildDadu(selectedCharacter);
    }
  }, [selectedCharacter]);

  useEffect(() => {
    if (prevRunIdRef.current !== runId) {
      prevRunIdRef.current = runId;
      simApiRef.current?.resetRun();
    }
  }, [runId]);

  useEffect(() => {
    if (prevReviveRef.current !== reviveToken && reviveToken > 0) {
      prevReviveRef.current = reviveToken;
      simApiRef.current?.reviveRun();
    }
  }, [reviveToken]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Software WebGL detection
    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Scene, Camera (Third-person rear camera looking down -Z toward top-center vanishing point)
    const scene = new THREE.Scene();
    const normalSkyColor = new THREE.Color(0x60b6fb);
    const freezeSkyColor = new THREE.Color(0xa5f3fc);
    scene.background = normalSkyColor.clone();
    scene.fog = new THREE.Fog(0x7dd3fc, 48, 128);

    const getPortraitFraming = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      const baseFov =
        aspect < 0.52
          ? THREE.MathUtils.clamp(56 * (0.5625 / Math.max(0.42, aspect)) * 0.94, 56, 68)
          : 56;
      const camZ = aspect < 0.5 ? 8.3 : 7.6;
      return { aspect, baseFov, camZ };
    };

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 800;
    const initialFraming = getPortraitFraming(width, height);
    let currentBaseFov = initialFraming.baseFov;
    let currentCamZ = initialFraming.camZ;

    const camera = new THREE.PerspectiveCamera(currentBaseFov, initialFraming.aspect, 0.2, 160);
    camera.position.set(0, 4.4, currentCamZ);
    camera.lookAt(0, 1.55, -18);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    // Cap DPR at 1.5 (~44% fewer shaded pixels than 2.0 on 1080x2400 AMOLED, razor sharp & cool)
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // 3. Studio Environment Reflection + Warm/Cool 3-Point Lighting
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x334155, 0.78);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.65);
    sunLight.position.set(12, 22, 14);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.set(512, 512);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 42;
    sunLight.shadow.camera.left = -9;
    sunLight.shadow.camera.right = 9;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
    rimLight.position.set(-10, 8, -16);
    scene.add(rimLight);

    // 4. Procedural Textures & Endless Road Segments
    const textures: GameTextures = createGameTextures(renderer.capabilities.getMaxAnisotropy());

    const segments: THREE.Group[] = [];
    let nextSegmentIndex = SEGMENT_COUNT;
    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = buildRoadSegment(i, textures);
      seg.position.z = -i * SEGMENT_LENGTH;
      scene.add(seg);
      segments.push(seg);
    }

    const skyline = buildSkylineBackdrop();
    scene.add(skyline);

    // 5. Characters (Dadu + Dadi) + Contact Shadows
    let daduRig: CharacterRig = buildDaduModel(selectedCharRef.current, textures);
    scene.add(daduRig.root);

    const dadiRig: CharacterRig = buildDadiModel(textures);
    dadiRig.root.position.set(0, 0, 2.45);
    scene.add(dadiRig.root);

    const shadowGeo = new THREE.PlaneGeometry(1.45, 1.45);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.52,
    });
    const daduShadow = new THREE.Mesh(shadowGeo, shadowMat);
    daduShadow.rotation.x = -Math.PI / 2;
    daduShadow.position.y = 0.03;
    scene.add(daduShadow);

    const dadiShadow = new THREE.Mesh(shadowGeo, shadowMat);
    dadiShadow.rotation.x = -Math.PI / 2;
    dadiShadow.position.y = 0.03;
    scene.add(dadiShadow);

    // 6. Pre-allocated Fixed Particle Pool (Zero runtime allocations / GC spikes)
    const PARTICLE_POOL_SIZE = 40;
    const particles: Particle[] = [];
    const particleGeo = new THREE.SphereGeometry(0.11, 5, 5);
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(particleGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      particles.push({
        mesh,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0.5,
        active: false,
      });
    }
    let particleCursor = 0;
    const spawnBurst = (x: number, y: number, z: number, color: number, count = 10) => {
      for (let i = 0; i < count; i++) {
        // Find free slot or recycle oldest slot
        let pt: Particle | null = null;
        for (let k = 0; k < PARTICLE_POOL_SIZE; k++) {
          const idx = (particleCursor + k) % PARTICLE_POOL_SIZE;
          if (!particles[idx].active) {
            pt = particles[idx];
            particleCursor = (idx + 1) % PARTICLE_POOL_SIZE;
            break;
          }
        }
        if (!pt) {
          pt = particles[particleCursor];
          particleCursor = (particleCursor + 1) % PARTICLE_POOL_SIZE;
        }
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const speed = 2.5 + Math.random() * 3.5;
        pt.active = true;
        pt.vx = Math.cos(angle) * speed;
        pt.vy = 2.2 + Math.random() * 3.8;
        pt.vz = Math.sin(angle) * speed;
        pt.life = 0;
        pt.maxLife = 0.45 + Math.random() * 0.25;
        pt.mesh.position.set(x, y, z);
        pt.mesh.scale.setScalar(1);
        pt.mesh.visible = true;
        const mat = pt.mesh.material as THREE.MeshBasicMaterial;
        mat.color.setHex(color);
        mat.opacity = 1;
      }
    };

    // 7. Dynamic Entities & Gameplay Simulation State
    const collectibles: CollectibleItem[] = [];
    const obstacles: ObstacleInstance[] = [];
    const powerUps: PowerUpItem[] = [];

    const sim = {
      lane: 0, // -1, 0, 1
      x: 0,
      y: 0,
      vy: 0,
      isJumping: false,
      isSliding: false,
      slideTimer: 0,
      baseSpeed: 15.5,
      distance: 0,
      coins: 0,
      bags: 0,
      score: 0,
      obstaclesAvoided: 0,
      runPhase: 0,
      footstepAccum: 0,
      spawnCursorZ: -26,
      hitstopTimer: 0,
      shakeIntensity: 0,
      invincibleTimer: 0,
      fallTimer: 0,
      dadiZ: 2.45,
      dadiX: 0,
      powerTimers: new Map<PowerUpType, number>(),
      hudSyncAccum: 0,
      gameOverNotified: false,
    };

    const clearEntities = () => {
      for (const c of collectibles) scene.remove(c.group);
      collectibles.length = 0;
      for (const o of obstacles) scene.remove(o.group);
      obstacles.length = 0;
      for (const p of powerUps) scene.remove(p.group);
      powerUps.length = 0;
    };

    const activatePowerUp = (type: PowerUpType) => {
      const def = POWERUP_DEFS[type];
      sim.powerTimers.set(type, def.duration);
      soundEngine.playPowerUp();
    };

    const spawnRowAt = (zPos: number) => {
      // Pick 1 or 2 lanes for obstacles (never block all 3 lanes with unjumpable blocks!)
      const difficulty = Math.min(1, sim.distance / 1800);
      const obstacleTypes: ObstacleKind[] = [
        'drum',
        'cone',
        'box',
        'barricade_low',
        'barricade_lights',
        'barricade_high',
        'construction',
        'roadblock',
        'spiked_log',
        'brick_wall',
      ];

      const numObs = Math.random() < 0.35 + difficulty * 0.35 ? 2 : 1;
      const lanes = [0, 1, 2];
      // Shuffle lanes
      for (let i = lanes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
      }

      const blockedLanes = new Set<number>();
      for (let k = 0; k < numObs; k++) {
        const laneIdx = lanes[k];
        blockedLanes.add(laneIdx);
        const kind = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
        const built = buildObstacleMesh(kind, textures);
        built.group.position.set(LANE_X[laneIdx], 0, zPos);
        scene.add(built.group);
        obstacles.push({
          group: built.group,
          kind,
          lane: laneIdx,
          z: zPos,
          width: built.width,
          height: built.height,
          canSlideUnder: built.canSlideUnder,
          canJumpOver: built.canJumpOver,
          passed: false,
        });
      }

      // Free lane for coins / money bags / power-up
      const freeLane = lanes[numObs] ?? 1;
      const freeX = LANE_X[freeLane];

      // Spawn a ribbon of coins or money bags in the free lane (and sometimes an arc over a low obstacle)
      const roll = Math.random();
      if (roll < 0.14) {
        // Spawn one of the 7 Power-ups!
        const pType = POWERUP_POOL[Math.floor(Math.random() * POWERUP_POOL.length)];
        const pMesh = buildPowerUpMesh(pType);
        pMesh.position.set(freeX, 0, zPos - 2);
        scene.add(pMesh);
        powerUps.push({ group: pMesh, type: pType, lane: freeLane, z: zPos - 2, collected: false });
      } else if (roll < 0.38) {
        // Spawn Money Bag (small, large, or golden treasure bag)
        const bagRoll = Math.random();
        const bagKind: CollectibleKind =
          bagRoll < 0.16 ? 'treasure_bag' : bagRoll < 0.52 ? 'large_bag' : 'small_bag';
        const bMesh = buildCollectibleMesh(bagKind, textures);
        bMesh.position.set(freeX, 0.15, zPos);
        scene.add(bMesh);
        collectibles.push({
          group: bMesh,
          kind: bagKind,
          lane: freeLane,
          x: freeX,
          y: 0.15,
          z: zPos,
          collected: false,
        });
      } else {
        // Spawn 4-coin streak
        const isLargeStreak = Math.random() < 0.22;
        const cKind: CollectibleKind = isLargeStreak ? 'large_coin' : 'coin';
        for (let c = 0; c < 4; c++) {
          const cz = zPos + 3 - c * 2.1;
          const cy = 0.65;
          const cMesh = buildCollectibleMesh(cKind, textures);
          cMesh.position.set(freeX, cy, cz);
          scene.add(cMesh);
          collectibles.push({
            group: cMesh,
            kind: cKind,
            lane: freeLane,
            x: freeX,
            y: cy,
            z: cz,
            collected: false,
          });
        }
      }

      // Bonus high coin arc over jumpable obstacle
      if (numObs === 1 && obstacles[obstacles.length - 1]?.canJumpOver && Math.random() < 0.45) {
        const obs = obstacles[obstacles.length - 1];
        const ox = LANE_X[obs.lane];
        for (let a = -1; a <= 1; a++) {
          const cy = a === 0 ? 2.15 : 1.55;
          const cz = zPos + a * 1.6;
          const cMesh = buildCollectibleMesh('coin', textures);
          cMesh.position.set(ox, cy, cz);
          scene.add(cMesh);
          collectibles.push({
            group: cMesh,
            kind: 'coin',
            lane: obs.lane,
            x: ox,
            y: cy,
            z: cz,
            collected: false,
          });
        }
      }
    };

    const resetRun = () => {
      clearEntities();
      sim.lane = 0;
      sim.x = 0;
      sim.y = 0;
      sim.vy = 0;
      sim.isJumping = false;
      sim.isSliding = false;
      sim.slideTimer = 0;
      sim.baseSpeed = 15.5;
      sim.distance = 0;
      sim.coins = 0;
      sim.bags = 0;
      sim.score = 0;
      sim.obstaclesAvoided = 0;
      sim.runPhase = 0;
      sim.footstepAccum = 0;
      sim.spawnCursorZ = -28;
      sim.hitstopTimer = 0;
      sim.shakeIntensity = 0;
      sim.invincibleTimer = 0;
      sim.fallTimer = 0;
      sim.dadiZ = 2.45;
      sim.dadiX = 0;
      sim.powerTimers.clear();
      sim.gameOverNotified = false;

      daduRig.root.position.set(0, 0, 0);
      daduRig.root.rotation.set(0, 0, 0);
      daduRig.root.visible = true;
      daduRig.bodyPivot.rotation.set(0, 0, 0);
      if (daduRig.shieldBubble) daduRig.shieldBubble.visible = false;

      dadiRig.root.position.set(0, 0, sim.dadiZ);
      dadiRig.root.rotation.set(0, 0, 0);

      // Character innate bonus or purchased headstart items
      const charDef = CHARACTERS.find((c) => c.id === selectedCharRef.current);
      if (charDef?.startShield) {
        sim.powerTimers.set('shield', POWERUP_DEFS.shield.duration);
      }
      for (const p of initialPowerUpsRef.current) {
        sim.powerTimers.set(p, POWERUP_DEFS[p].duration);
      }

      // Pre-populate ahead road
      while (sim.spawnCursorZ > -115) {
        spawnRowAt(sim.spawnCursorZ);
        sim.spawnCursorZ -= 18;
      }

      // Reset road segments cleanly back to segment 0 (City + Heritage Gate vista)
      for (let i = 0; i < segments.length; i++) {
        const oldSeg = segments[i];
        scene.remove(oldSeg);
        disposeRigTree(oldSeg);
        const fresh = buildRoadSegment(i, textures);
        fresh.position.z = -i * SEGMENT_LENGTH;
        scene.add(fresh);
        segments[i] = fresh;
      }
      nextSegmentIndex = SEGMENT_COUNT;
      skyline.visible = true;

      onHudUpdateRef.current({
        coins: 0,
        bags: 0,
        distance: 0,
        score: 0,
        obstaclesAvoided: 0,
        activePowerUps: [],
        dadiProximity: 0.4,
        speedKmh: Math.round(sim.baseSpeed * 2.2),
      });
    };

    const reviveRun = () => {
      // Remove obstacles near Dadu so he doesn't collide immediately
      for (let i = obstacles.length - 1; i >= 0; i--) {
        if (obstacles[i].z > -24) {
          scene.remove(obstacles[i].group);
          obstacles.splice(i, 1);
        }
      }
      sim.y = 0;
      sim.vy = 0;
      sim.isJumping = false;
      sim.isSliding = false;
      sim.fallTimer = 0;
      sim.invincibleTimer = 2.6;
      sim.dadiZ = 2.75;
      sim.gameOverNotified = false;
      daduRig.root.rotation.set(0, 0, 0);
      daduRig.root.position.y = 0;
      daduRig.bodyPivot.rotation.set(0, 0, 0);
      soundEngine.playPowerUp();
    };

    function disposeRigTree(root: THREE.Object3D) {
      root.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry.dispose();
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) m.dispose();
        }
      });
    }

    const rebuildDadu = (charId: CharacterId) => {
      const prevPos = daduRig.root.position.clone();
      scene.remove(daduRig.root);
      disposeRigTree(daduRig.root);
      daduRig = buildDaduModel(charId, textures);
      daduRig.root.position.copy(prevPos);
      scene.add(daduRig.root);
    };

    simApiRef.current = { resetRun, reviveRun, rebuildDadu };
    resetRun();

    // 8. Responsive Input Handlers (Touch Swipe, Mouse Drag Swipe, Keyboard)
    const doMoveLeft = () => {
      if (phaseRef.current !== 'playing') return;
      if (sim.lane > -1) {
        sim.lane -= 1;
        soundEngine.playLaneSwitch();
      }
    };
    const doMoveRight = () => {
      if (phaseRef.current !== 'playing') return;
      if (sim.lane < 1) {
        sim.lane += 1;
        soundEngine.playLaneSwitch();
      }
    };
    const doJump = () => {
      if (phaseRef.current !== 'playing') return;
      if (!sim.isJumping) {
        const isSuper = sim.powerTimers.has('superjump');
        sim.vy = isSuper ? 16.4 : 11.8;
        sim.isJumping = true;
        sim.isSliding = false;
        sim.slideTimer = 0;
        soundEngine.playJump(isSuper);
      }
    };
    const doSlide = () => {
      if (phaseRef.current !== 'playing') return;
      if (sim.isJumping) {
        // Fast-drop slam into slide
        sim.vy = Math.min(sim.vy, -18);
      }
      sim.isSliding = true;
      sim.slideTimer = 0.7;
      soundEngine.playSlide();
    };

    let touchStartX = 0;
    let touchStartY = 0;
    let touchHandled = false;

    const onTouchStart = (e: TouchEvent) => {
      soundEngine.unlock();
      if (phaseRef.current !== 'playing') return;
      const t = e.touches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      touchHandled = false;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (phaseRef.current !== 'playing' || touchHandled) return;
      const t = e.touches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      const threshold = 24;
      if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
        touchHandled = true;
        if (Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) doMoveLeft();
          else doMoveRight();
        } else {
          if (dy < 0) doJump();
          else doSlide();
        }
      }
    };

    let pointerDown = false;
    let ptrX = 0;
    let ptrY = 0;
    let ptrHandled = false;

    const onPointerDown = (e: PointerEvent) => {
      soundEngine.unlock();
      if (e.pointerType === 'touch' || phaseRef.current !== 'playing') return;
      pointerDown = true;
      ptrX = e.clientX;
      ptrY = e.clientY;
      ptrHandled = false;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!pointerDown || ptrHandled || phaseRef.current !== 'playing') return;
      const dx = e.clientX - ptrX;
      const dy = e.clientY - ptrY;
      if (Math.abs(dx) > 26 || Math.abs(dy) > 26) {
        ptrHandled = true;
        if (Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) doMoveLeft();
          else doMoveRight();
        } else {
          if (dy < 0) doJump();
          else doSlide();
        }
      }
    };
    const onPointerUp = () => {
      pointerDown = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      soundEngine.unlock();
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        if (phaseRef.current === 'playing' || phaseRef.current === 'paused') {
          onTogglePauseRef.current();
        }
        return;
      }
      if (phaseRef.current !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        doMoveLeft();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        doMoveRight();
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        doJump();
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        doSlide();
      }
    };

    const el = renderer.domElement;
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: true });
    el.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKeyDown);

    // 9. Resize handling (adapts FOV & camera distance for 20:9 Redmi Note 10 Pro screens)
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 800;
      const framing = getPortraitFraming(w, h);
      currentBaseFov = framing.baseFov;
      currentCamZ = framing.camZ;
      camera.aspect = framing.aspect;
      camera.fov = currentBaseFov;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    // Pre-warm shaders on real GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 10. Main Simulation & 60 FPS Paced Render Loop
    const _targetCamPos = new THREE.Vector3();
    const _lookTarget = new THREE.Vector3();
    let frameId = 0;
    let disposed = false;
    let pageHidden = document.hidden;
    let lastRenderMs = 0;
    let lastSimMs = performance.now();
    let menuElapsed = 0;
    const TARGET_FRAME_MS = 15.2; // Caps 120Hz AMOLED displays cleanly at 60 FPS to save battery & thermals

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const triggerObstacleHit = (obs: ObstacleInstance) => {
      // Speed Boost smashes obstacles out of the way!
      if (sim.powerTimers.has('speed')) {
        spawnBurst(obs.group.position.x, 0.8, obs.z, 0x38bdf8, 14);
        scene.remove(obs.group);
        obs.z = 999;
        sim.shakeIntensity = 0.18;
        soundEngine.playShieldBreak();
        return;
      }

      // Shield absorbs 1 hit!
      if (sim.powerTimers.has('shield')) {
        sim.powerTimers.delete('shield');
        sim.invincibleTimer = 1.25;
        sim.hitstopTimer = 0.05;
        sim.shakeIntensity = 0.35;
        spawnBurst(sim.x, 1.0, 0, 0x38bdf8, 18);
        scene.remove(obs.group);
        obs.z = 999;
        soundEngine.playShieldBreak();
        return;
      }

      // Otherwise: Crash -> Funny falling animation & Dadi catches Dadu!
      sim.hitstopTimer = 0.065;
      sim.shakeIntensity = 0.55;
      sim.fallTimer = 0;
      spawnBurst(sim.x, 0.9, 0, 0xf97316, 16);
      soundEngine.playCrash();
      phaseRef.current = 'falling';
    };

    const tick = (nowArg?: number) => {
      if (disposed || pageHidden) return;
      const now = typeof nowArg === 'number' ? nowArg : performance.now();

      if (!isSoftwareGl) {
        if (lastRenderMs > 0 && now - lastRenderMs < TARGET_FRAME_MS) {
          frameId = requestAnimationFrame(tick);
          return;
        }
        lastRenderMs = now;
      }

      const rawDt = (now - lastSimMs) / 1000;
      lastSimMs = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      menuElapsed += dt;
      const curPhase = phaseRef.current;

      // Update Pooled Particles regardless of hitstop
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        const pt = particles[i];
        if (!pt.active) continue;
        pt.life += dt;
        if (pt.life >= pt.maxLife) {
          pt.active = false;
          pt.mesh.visible = false;
          continue;
        }
        pt.vy -= 14 * dt;
        pt.mesh.position.x += pt.vx * dt;
        pt.mesh.position.y += pt.vy * dt;
        pt.mesh.position.z += pt.vz * dt;
        const alpha = 1 - pt.life / pt.maxLife;
        (pt.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
        pt.mesh.scale.setScalar(alpha);
      }

      if (curPhase === 'menu') {
        // Live atmospheric chase preview behind Main Menu!
        const menuSpeed = 9.5;
        sim.runPhase += dt * 11;
        for (const seg of segments) {
          seg.position.z += menuSpeed * dt;
          if (seg.position.z > SEGMENT_LENGTH) {
            seg.position.z -= SEGMENT_COUNT * SEGMENT_LENGTH;
          }
        }
        const swayX = Math.sin(menuElapsed * 0.85) * 1.4;
        daduRig.root.position.set(swayX, 0, 0);
        daduShadow.position.set(swayX, 0.03, 0);
        animateDaduRun(daduRig, sim.runPhase, false, false, 0, dt);

        dadiRig.root.position.set(swayX * 0.9, 0, 2.35);
        dadiShadow.position.set(swayX * 0.9, 0.03, 2.35);
        animateDadiChase(dadiRig, sim.runPhase + 0.6);

        camera.position.set(swayX * 0.35, 4.1, currentCamZ - 0.3);
        camera.lookAt(swayX * 0.2, 1.5, -16);
      } else if (curPhase === 'playing') {
        if (sim.hitstopTimer > 0) {
          sim.hitstopTimer -= dt;
        } else {
          // Power-up countdowns
          for (const [pType, rem] of sim.powerTimers.entries()) {
            const next = rem - dt;
            if (next <= 0) sim.powerTimers.delete(pType);
            else sim.powerTimers.set(pType, next);
          }

          const hasSpeed = sim.powerTimers.has('speed');
          const hasFreeze = sim.powerTimers.has('freeze');
          const hasMagnet = sim.powerTimers.has('magnet');
          const hasShield = sim.powerTimers.has('shield');
          const hasDouble = sim.powerTimers.has('double');
          const hasMult = sim.powerTimers.has('multiplier');

          if (daduRig.shieldBubble) {
            daduRig.shieldBubble.visible = hasShield;
            if (hasShield) {
              daduRig.shieldBubble.rotation.y += dt * 1.8;
            }
          }

          // Smooth sky & fog transition during Time Freeze
          const targetSky = hasFreeze ? freezeSkyColor : normalSkyColor;
          (scene.background as THREE.Color).lerp(targetSky, dt * 4);
          if (scene.fog instanceof THREE.Fog) {
            scene.fog.color.lerp(targetSky, dt * 4);
          }

          // Speed progression
          sim.baseSpeed = Math.min(30, 15.5 + sim.distance * 0.0085);
          const worldSpeed =
            sim.baseSpeed * (hasSpeed ? 1.65 : 1) * (hasFreeze ? 0.44 : 1);

          // Dynamic FOV kick on Speed Boost (relative to adaptive 20:9 portrait baseFov)
          const targetFov = hasSpeed ? currentBaseFov + 8 : currentBaseFov;
          if (Math.abs(camera.fov - targetFov) > 0.05) {
            camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, dt);
            camera.updateProjectionMatrix();
          }

          const dz = worldSpeed * dt;
          sim.distance += dz;
          const scoreMult = hasMult ? 5 : hasDouble ? 2 : 1;
          sim.score += dz * 2.5 * scoreMult;

          // Scroll Road Segments straight from top vanishing point (-Z) toward camera (+Z)
          // and dynamically transform recycled segments into the next road biome!
          for (let sIdx = 0; sIdx < segments.length; sIdx++) {
            const seg = segments[sIdx];
            seg.position.z += dz;
            if (seg.position.z > SEGMENT_LENGTH) {
              const newZ = seg.position.z - SEGMENT_COUNT * SEGMENT_LENGTH;
              scene.remove(seg);
              disposeRigTree(seg);
              const fresh = buildRoadSegment(nextSegmentIndex, textures);
              fresh.position.z = newZ;
              scene.add(fresh);
              segments[sIdx] = fresh;
              nextSegmentIndex += 1;
            }
          }
          const aheadBiome = getBiomeForSegment(Math.max(0, nextSegmentIndex - 2));
          skyline.visible = aheadBiome !== 'bridge' && aheadBiome !== 'beach';

          // Spawn new obstacles, coins, money bags, and power-ups far ahead
          sim.spawnCursorZ += dz;
          while (sim.spawnCursorZ > -115) {
            sim.spawnCursorZ -= 17.5 + Math.random() * 4.5;
            spawnRowAt(sim.spawnCursorZ);
          }

          // Smooth Dadu Lane Switch
          const targetX = LANE_X[sim.lane + 1];
          const prevX = sim.x;
          sim.x = THREE.MathUtils.damp(sim.x, targetX, 15, dt);
          const leanX = THREE.MathUtils.clamp((prevX - sim.x) * 6, -1, 1);

          // Jump / Gravity
          if (sim.isJumping) {
            sim.vy -= 30.5 * dt;
            sim.y += sim.vy * dt;
            if (sim.y <= 0) {
              sim.y = 0;
              sim.vy = 0;
              sim.isJumping = false;
              soundEngine.playFootstep();
            }
          }

          // Slide timer
          if (sim.isSliding) {
            sim.slideTimer -= dt;
            if (sim.slideTimer <= 0) {
              sim.isSliding = false;
            }
          }

          // Invincibility blink after Revive or Shield Break
          if (sim.invincibleTimer > 0) {
            sim.invincibleTimer -= dt;
            daduRig.root.visible = Math.floor(sim.invincibleTimer * 18) % 2 === 0;
          } else {
            daduRig.root.visible = true;
          }

          // Animate Dadu & footsteps
          sim.runPhase += dt * (worldSpeed * 0.72);
          if (!sim.isJumping && !sim.isSliding) {
            sim.footstepAccum += dt * (worldSpeed * 0.22);
            if (sim.footstepAccum >= 1) {
              sim.footstepAccum = 0;
              soundEngine.playFootstep();
            }
          }
          daduRig.root.position.set(sim.x, sim.y, 0);
          animateDaduRun(daduRig, sim.runPhase, sim.isJumping, sim.isSliding, leanX, dt);

          daduShadow.position.set(sim.x, 0.03, 0);
          const shadowScale = Math.max(0.45, 1 - sim.y * 0.16);
          daduShadow.scale.setScalar(shadowScale);

          // Dadi continuously chases Dadu from behind!
          const targetDadiZ = hasSpeed ? 4.2 : 2.25;
          sim.dadiZ = THREE.MathUtils.damp(sim.dadiZ, targetDadiZ, 3, dt);
          sim.dadiX = THREE.MathUtils.damp(sim.dadiX, sim.x * 0.88, 6.5, dt);
          dadiRig.root.position.set(sim.dadiX, 0, sim.dadiZ);
          dadiShadow.position.set(sim.dadiX, 0.03, sim.dadiZ);
          animateDadiChase(dadiRig, sim.runPhase * 0.95 + 0.5);

          // Update & Collide Collectibles (Coins & Money Bags)
          const charDef = CHARACTERS.find((c) => c.id === selectedCharRef.current) ?? CHARACTERS[0];
          const coinMult =
            (hasMult ? 5 : hasDouble ? 2 : 1) * charDef.coinBonusMult;

          for (let i = collectibles.length - 1; i >= 0; i--) {
            const c = collectibles[i];
            c.z += dz;
            c.group.rotation.y += dt * 3.2;

            // Coin Magnet attraction!
            if (hasMagnet && !c.collected && c.z > -16 && c.z < 2.2) {
              c.x = THREE.MathUtils.damp(c.x, sim.x, 12, dt);
              c.y = THREE.MathUtils.damp(c.y, sim.y + 0.9, 12, dt);
              c.z = THREE.MathUtils.damp(c.z, 0, 10, dt);
            }

            c.group.position.set(c.x, c.y + Math.sin(sim.runPhase * 0.5 + i) * 0.08, c.z);

            if (
              !c.collected &&
              Math.abs(c.z) < 0.95 &&
              Math.abs(c.x - sim.x) < 0.95 &&
              Math.abs(c.y - (sim.y + 0.75)) < 1.25
            ) {
              c.collected = true;
              const val = getCollectibleValue(c.kind);
              const gained = Math.max(1, Math.round(val.coins * coinMult));
              sim.coins += gained;
              if (val.isBag) sim.bags += 1;
              sim.score += gained * 12;
              soundEngine.playCoin(val.isBag);
              spawnBurst(c.x, c.y + 0.3, 0, val.isBag ? 0x22c55e : 0xfacc15, val.isBag ? 12 : 6);
              scene.remove(c.group);
              collectibles.splice(i, 1);
              continue;
            }

            if (c.z > 10) {
              scene.remove(c.group);
              collectibles.splice(i, 1);
            }
          }

          // Update & Collide Power-Ups
          for (let i = powerUps.length - 1; i >= 0; i--) {
            const p = powerUps[i];
            p.z += dz;
            p.group.position.z = p.z;
            p.group.rotation.y += dt * 2.5;
            p.group.position.y = Math.sin(sim.runPhase * 0.4) * 0.14;

            if (
              !p.collected &&
              Math.abs(p.z) < 1.0 &&
              Math.abs(LANE_X[p.lane] - sim.x) < 1.0 &&
              sim.y < 1.8
            ) {
              p.collected = true;
              activatePowerUp(p.type);
              spawnBurst(LANE_X[p.lane], 0.9, 0, 0x38bdf8, 14);
              scene.remove(p.group);
              powerUps.splice(i, 1);
              continue;
            }

            if (p.z > 10) {
              scene.remove(p.group);
              powerUps.splice(i, 1);
            }
          }

          // Update & Collide Obstacles
          const daduHeight = sim.isSliding ? 0.72 : 1.65;
          const daduBottom = sim.y;
          const daduTop = daduBottom + daduHeight;

          for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.z += dz;
            obs.group.position.z = obs.z;

            if (!obs.passed && obs.z > 1.2) {
              obs.passed = true;
              sim.obstaclesAvoided += 1;
            }

            if (obs.z > 12) {
              scene.remove(obs.group);
              obstacles.splice(i, 1);
              continue;
            }

            if (sim.invincibleTimer <= 0 && Math.abs(obs.z) < 0.68) {
              const ox = LANE_X[obs.lane];
              const hitX = Math.abs(sim.x - ox) < obs.width * 0.45 + 0.34;
              if (hitX) {
                let hitY = true;
                if (obs.canSlideUnder) {
                  // High overhead sign: clearance from y = 0..1.18
                  hitY = daduTop > 1.22;
                } else if (obs.canJumpOver) {
                  // Low obstacle: clearance if feet are above obs.height - 0.18
                  hitY = daduBottom < obs.height - 0.16;
                }
                if (hitY) {
                  triggerObstacleHit(obs);
                  break;
                }
              }
            }
          }

          // Smooth Camera Follow + Shake
          if (sim.shakeIntensity > 0) {
            sim.shakeIntensity = Math.max(0, sim.shakeIntensity - dt * 2.2);
          }
          const shakeX = (Math.random() - 0.5) * sim.shakeIntensity;
          const shakeY = (Math.random() - 0.5) * sim.shakeIntensity;

          _targetCamPos.set(sim.x * 0.46 + shakeX, 4.35 + sim.y * 0.32 + shakeY, currentCamZ);
          camera.position.lerp(_targetCamPos, 1 - Math.exp(-8 * dt));
          _lookTarget.set(sim.x * 0.3, 1.55 + sim.y * 0.25, -18);
          camera.lookAt(_lookTarget);

          // Throttled HUD sync (~15Hz) so React never slows down WebGL
          sim.hudSyncAccum += dt;
          if (sim.hudSyncAccum >= 0.065) {
            sim.hudSyncAccum = 0;
            const activeList = Array.from(sim.powerTimers.entries()).map(([type, remaining]) => ({
              type,
              remaining,
              duration: POWERUP_DEFS[type].duration,
            }));
            onHudUpdateRef.current({
              coins: sim.coins,
              bags: sim.bags,
              distance: Math.floor(sim.distance),
              score: Math.floor(sim.score),
              obstaclesAvoided: sim.obstaclesAvoided,
              activePowerUps: activeList,
              dadiProximity: THREE.MathUtils.clamp(1 - (sim.dadiZ - 1.5) / 3, 0.2, 1),
              speedKmh: Math.round(worldSpeed * 2.2),
            });
          }
        }
      } else if (curPhase === 'falling') {
        // Funny falling animation + Dadi sprints up and catches Dadu!
        if (sim.hitstopTimer > 0) {
          sim.hitstopTimer -= dt;
        } else {
          sim.fallTimer += dt;
          const t = Math.min(1, sim.fallTimer / 1.15);

          // Dadu falls flat onto the asphalt spinning comically
          daduRig.root.position.y = Math.max(0.28, sim.y * (1 - t));
          daduRig.root.rotation.x = THREE.MathUtils.lerp(0, -Math.PI / 2, Math.min(1, t * 1.4));
          daduRig.root.rotation.z = Math.sin(t * Math.PI) * 0.35;
          daduRig.bodyPivot.rotation.set(0, 0, 0);

          // Dadi charges forward right up to Dadu & waves rolling pin!
          sim.dadiZ = THREE.MathUtils.lerp(sim.dadiZ, 0.72, Math.min(1, t * 1.6));
          sim.dadiX = THREE.MathUtils.lerp(sim.dadiX, sim.x + 0.38, Math.min(1, t * 1.6));
          dadiRig.root.position.set(sim.dadiX, 0, sim.dadiZ);
          dadiShadow.position.set(sim.dadiX, 0.03, sim.dadiZ);
          animateDadiChase(dadiRig, sim.fallTimer * 16, true);

          // Camera swoops slightly closer for comic punchline
          _targetCamPos.set(sim.x * 0.6, 3.3, 5.4);
          camera.position.lerp(_targetCamPos, 1 - Math.exp(-5 * dt));
          _lookTarget.set(sim.x * 0.8, 0.9, -2);
          camera.lookAt(_lookTarget);

          if (sim.fallTimer >= 1.25 && !sim.gameOverNotified) {
            sim.gameOverNotified = true;
            onGameOverRef.current({
              distance: Math.floor(sim.distance),
              coins: sim.coins,
              bags: sim.bags,
              score: Math.floor(sim.score),
              obstaclesAvoided: sim.obstaclesAvoided,
              isNewBestScore: false,
              isNewBestDistance: false,
            });
          }
        }
      }

      renderer.render(scene, camera);

      if (!pageHidden) {
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    };

    const handleVisibilityChange = () => {
      pageHidden = document.hidden;
      if (pageHidden) {
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
      } else if (!disposed) {
        lastRenderMs = 0;
        lastSimMs = performance.now();
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    if (!pageHidden) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      resizeObs.disconnect();
      window.removeEventListener('resize', handleResize);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);

      clearEntities();
      for (const pt of particles) {
        (pt.mesh.material as THREE.Material).dispose();
      }
      disposeRigTree(daduRig.root);
      disposeRigTree(dadiRig.root);
      for (const seg of segments) disposeRigTree(seg);
      disposeRigTree(skyline);
      disposeWorldAssets(textures);
      textures.dispose();
      envTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      particleGeo.dispose();
      renderer.dispose();
      if (el.parentNode === container) {
        container.removeChild(el);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full touch-none select-none overflow-hidden"
      aria-label="Dadu Dadi Run 3D Game Viewport"
    />
  );
};
