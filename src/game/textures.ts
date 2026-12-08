import * as THREE from 'three';

export interface GameTextures {
  road: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  curb: THREE.CanvasTexture;
  coinFace: THREE.CanvasTexture;
  hazardStripe: THREE.CanvasTexture;
  redWhiteStripe: THREE.CanvasTexture;
  drumLabel: THREE.CanvasTexture;
  crateWood: THREE.CanvasTexture;
  buildingWinWarm: THREE.CanvasTexture;
  buildingWinCool: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  burlapBag: THREE.CanvasTexture;
  purpleSari: THREE.CanvasTexture;
  greenSari: THREE.CanvasTexture;
  sandGround: THREE.CanvasTexture;
  woodGrain: THREE.CanvasTexture;
  brickWall: THREE.CanvasTexture;
  dirtRoad: THREE.CanvasTexture;
  waterTex: THREE.CanvasTexture;
  welcomeSign: THREE.CanvasTexture;
  runFastSign: THREE.CanvasTexture;
  lighthouseStripe: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

export function createGameTextures(maxAnisotropy: number): GameTextures {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. 3-lane straight asphalt road with crisp white dashed lane dividers
  const [roadC, rCtx] = makeCanvas(512, 512);
  rCtx.fillStyle = '#3b4254';
  rCtx.fillRect(0, 0, 512, 512);
  // Subtle asphalt grain
  for (let i = 0; i < 3200; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    rCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.09)';
    rCtx.fillRect(x, y, 2, 2);
  }
  // Outer white road edge lines
  rCtx.fillStyle = '#e2e8f0';
  rCtx.fillRect(14, 0, 10, 512);
  rCtx.fillRect(488, 0, 10, 512);
  // Two white dashed lane dividers separating Left / Middle / Right lanes
  rCtx.fillStyle = '#ffffff';
  const lane1X = Math.round(512 / 3) - 6;
  const lane2X = Math.round((512 * 2) / 3) - 6;
  for (let y = 20; y < 512; y += 128) {
    rCtx.fillRect(lane1X, y, 12, 72);
    rCtx.fillRect(lane2X, y, 12, 72);
  }
  const road = finalizeTexture(roadC, aniso, 1, 1);

  // 2. Sidewalk tiles
  const [swC, swCtx] = makeCanvas(256, 256);
  swCtx.fillStyle = '#cbd5e1';
  swCtx.fillRect(0, 0, 256, 256);
  swCtx.strokeStyle = '#94a3b8';
  swCtx.lineWidth = 4;
  for (let x = 0; x <= 256; x += 64) {
    swCtx.beginPath();
    swCtx.moveTo(x, 0);
    swCtx.lineTo(x, 256);
    swCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    swCtx.beginPath();
    swCtx.moveTo(0, y);
    swCtx.lineTo(256, y);
    swCtx.stroke();
  }
  const sidewalk = finalizeTexture(swC, aniso, 1, 2);

  // 3. Yellow & black curb stripes
  const [curbC, cCtx] = makeCanvas(64, 256);
  for (let i = 0; i < 4; i++) {
    cCtx.fillStyle = i % 2 === 0 ? '#facc15' : '#1e293b';
    cCtx.fillRect(0, i * 64, 64, 64);
  }
  const curb = finalizeTexture(curbC, aniso, 1, 2);

  // 4. Gold coin face with '$' emblem
  const [coinC, coinCtx] = makeCanvas(256, 256);
  const grad = coinCtx.createRadialGradient(128, 128, 20, 128, 128, 124);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.7, '#f59e0b');
  grad.addColorStop(1, '#b45309');
  coinCtx.fillStyle = grad;
  coinCtx.fillRect(0, 0, 256, 256);
  coinCtx.strokeStyle = '#fef9c3';
  coinCtx.lineWidth = 14;
  coinCtx.beginPath();
  coinCtx.arc(128, 128, 102, 0, Math.PI * 2);
  coinCtx.stroke();
  coinCtx.fillStyle = '#92400e';
  coinCtx.font = 'bold 136px sans-serif';
  coinCtx.textAlign = 'center';
  coinCtx.textBaseline = 'middle';
  coinCtx.fillText('$', 132, 136);
  coinCtx.fillStyle = '#fef08a';
  coinCtx.fillText('$', 126, 130);
  const coinFace = finalizeTexture(coinC, aniso);

  // 5. Yellow-black hazard stripe (barricades)
  const [hazC, hCtx] = makeCanvas(256, 64);
  hCtx.fillStyle = '#facc15';
  hCtx.fillRect(0, 0, 256, 64);
  hCtx.fillStyle = '#1e293b';
  for (let x = -64; x < 320; x += 48) {
    hCtx.beginPath();
    hCtx.moveTo(x, 0);
    hCtx.lineTo(x + 24, 0);
    hCtx.lineTo(x - 16, 64);
    hCtx.lineTo(x - 40, 64);
    hCtx.closePath();
    hCtx.fill();
  }
  const hazardStripe = finalizeTexture(hazC, aniso, 2, 1);

  // 6. Red-white barrier stripe
  const [rwC, rwCtx] = makeCanvas(256, 64);
  rwCtx.fillStyle = '#f8fafc';
  rwCtx.fillRect(0, 0, 256, 64);
  rwCtx.fillStyle = '#ef4444';
  for (let x = -64; x < 320; x += 48) {
    rwCtx.beginPath();
    rwCtx.moveTo(x, 0);
    rwCtx.lineTo(x + 24, 0);
    rwCtx.lineTo(x - 16, 64);
    rwCtx.lineTo(x - 40, 64);
    rwCtx.closePath();
    rwCtx.fill();
  }
  const redWhiteStripe = finalizeTexture(rwC, aniso, 2, 1);

  // 7. Red Hazard Drum label with yellow '!' warning triangle
  const [drumC, dCtx] = makeCanvas(256, 256);
  dCtx.fillStyle = '#dc2626';
  dCtx.fillRect(0, 0, 256, 256);
  dCtx.fillStyle = '#991b1b';
  dCtx.fillRect(0, 74, 256, 14);
  dCtx.fillRect(0, 168, 256, 14);
  dCtx.fillStyle = '#facc15';
  dCtx.strokeStyle = '#1e293b';
  dCtx.lineWidth = 6;
  dCtx.beginPath();
  dCtx.moveTo(128, 92);
  dCtx.lineTo(164, 158);
  dCtx.lineTo(92, 158);
  dCtx.closePath();
  dCtx.fill();
  dCtx.stroke();
  dCtx.fillStyle = '#1e293b';
  dCtx.fillRect(124, 114, 8, 24);
  dCtx.fillRect(124, 144, 8, 8);
  const drumLabel = finalizeTexture(drumC, aniso);

  // 8. Wooden crate texture
  const [woodC, wCtx] = makeCanvas(256, 256);
  wCtx.fillStyle = '#c27834';
  wCtx.fillRect(0, 0, 256, 256);
  wCtx.strokeStyle = '#78350f';
  wCtx.lineWidth = 18;
  wCtx.strokeRect(9, 9, 238, 238);
  wCtx.beginPath();
  wCtx.moveTo(12, 12);
  wCtx.lineTo(244, 244);
  wCtx.moveTo(244, 12);
  wCtx.lineTo(12, 244);
  wCtx.stroke();
  wCtx.lineWidth = 4;
  for (let y = 52; y < 220; y += 50) {
    wCtx.beginPath();
    wCtx.moveTo(18, y);
    wCtx.lineTo(238, y);
    wCtx.stroke();
  }
  const crateWood = finalizeTexture(woodC, aniso);

  // 9. Building window textures
  const makeWinTex = (paneColor: string, frameColor: string) => {
    const [bC, bCtx] = makeCanvas(256, 256);
    bCtx.fillStyle = frameColor;
    bCtx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const wx = 22 + col * 78;
        const wy = 18 + row * 60;
        bCtx.fillStyle = '#1e293b';
        bCtx.fillRect(wx - 3, wy - 3, 56, 42);
        bCtx.fillStyle = (row + col) % 3 === 0 ? '#fef08a' : paneColor;
        bCtx.fillRect(wx, wy, 50, 36);
        bCtx.fillStyle = 'rgba(255,255,255,0.28)';
        bCtx.fillRect(wx + 4, wy + 4, 18, 28);
      }
    }
    return finalizeTexture(bC, aniso, 1, 2);
  };
  const buildingWinWarm = makeWinTex('#7dd3fc', '#f8fafc');
  const buildingWinCool = makeWinTex('#93c5fd', '#e2e8f0');

  // 10. Soft radial contact shadow
  const [shC, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  shGrad.addColorStop(0, 'rgba(15, 23, 42, 0.6)');
  shGrad.addColorStop(0.6, 'rgba(15, 23, 42, 0.25)');
  shGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = finalizeTexture(shC, aniso);

  // 11. Burlap Money Bag texture with crisp '$' emblem
  const [bagC, bagCtx] = makeCanvas(256, 256);
  bagCtx.fillStyle = '#d4a359';
  bagCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    bagCtx.fillStyle = y % 8 === 0 ? 'rgba(120, 53, 15, 0.14)' : 'rgba(255, 251, 235, 0.1)';
    bagCtx.fillRect(0, y, 256, 2);
  }
  for (let x = 0; x < 256; x += 6) {
    bagCtx.fillStyle = 'rgba(120, 53, 15, 0.08)';
    bagCtx.fillRect(x, 0, 2, 256);
  }
  bagCtx.fillStyle = '#3f230e';
  bagCtx.font = '900 120px Georgia, serif';
  bagCtx.textAlign = 'center';
  bagCtx.textBaseline = 'middle';
  bagCtx.fillText('$', 128, 134);
  const burlapBag = finalizeTexture(bagC, aniso);

  // 12. Dadi Royal Purple Saree with golden floral motifs & crimson/gold border
  const [sariC, sariCtx] = makeCanvas(256, 256);
  sariCtx.fillStyle = '#5b21b6';
  sariCtx.fillRect(0, 0, 256, 256);
  // Subtle silk sheen stripes
  for (let y = 0; y < 256; y += 8) {
    sariCtx.fillStyle = y % 16 === 0 ? 'rgba(139, 92, 246, 0.22)' : 'rgba(46, 16, 101, 0.18)';
    sariCtx.fillRect(0, y, 256, 4);
  }
  // Golden floral motifs
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const fx = 32 + col * 64 + (row % 2) * 32;
      const fy = 28 + row * 48;
      sariCtx.fillStyle = '#f59e0b';
      for (let p = 0; p < 6; p++) {
        const ang = (p / 6) * Math.PI * 2;
        sariCtx.beginPath();
        sariCtx.arc(fx + Math.cos(ang) * 7, fy + Math.sin(ang) * 7, 3.3, 0, Math.PI * 2);
        sariCtx.fill();
      }
      sariCtx.fillStyle = '#fde047';
      sariCtx.beginPath();
      sariCtx.arc(fx, fy, 3.2, 0, Math.PI * 2);
      sariCtx.fill();
    }
  }
  // Crimson + Gold lower ornamental border
  sariCtx.fillStyle = '#be185d';
  sariCtx.fillRect(0, 212, 256, 44);
  sariCtx.fillStyle = '#f59e0b';
  sariCtx.fillRect(0, 214, 256, 6);
  sariCtx.fillRect(0, 244, 256, 6);
  for (let x = 10; x < 256; x += 22) {
    sariCtx.beginPath();
    sariCtx.arc(x, 232, 6, 0, Math.PI * 2);
    sariCtx.fill();
  }
  const purpleSari = finalizeTexture(sariC, aniso);

  // 13. Emerald Green Saree with orange-gold floral border (for Dadi Special / Classic Green Dadi)
  const [gsC, gsCtx] = makeCanvas(256, 256);
  gsCtx.fillStyle = '#16a34a';
  gsCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 8) {
    gsCtx.fillStyle = y % 16 === 0 ? 'rgba(74, 222, 128, 0.22)' : 'rgba(20, 83, 45, 0.2)';
    gsCtx.fillRect(0, y, 256, 4);
  }
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const fx = 32 + col * 64 + (row % 2) * 32;
      const fy = 28 + row * 48;
      gsCtx.fillStyle = '#facc15';
      gsCtx.beginPath();
      gsCtx.arc(fx, fy, 4.5, 0, Math.PI * 2);
      gsCtx.fill();
    }
  }
  gsCtx.fillStyle = '#ea580c';
  gsCtx.fillRect(0, 212, 256, 44);
  gsCtx.fillStyle = '#fde047';
  gsCtx.fillRect(0, 214, 256, 6);
  gsCtx.fillRect(0, 244, 256, 6);
  const greenSari = finalizeTexture(gsC, aniso);

  // 14. Warm Golden Beach Sand texture
  const [sandC, sandCtx] = makeCanvas(256, 256);
  sandCtx.fillStyle = '#fde68a';
  sandCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    sandCtx.fillStyle = i % 2 === 0 ? 'rgba(217, 119, 6, 0.14)' : 'rgba(255, 255, 255, 0.25)';
    sandCtx.fillRect((i * 53) % 256, (i * 97) % 256, 3, 2);
  }
  const sandGround = finalizeTexture(sandC, aniso, 2, 2);

  // 15. Polished Wood Grain texture for Dadi's lathi stick & log obstacle
  const [woodStickC, wsCtx] = makeCanvas(128, 128);
  wsCtx.fillStyle = '#92400e';
  wsCtx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 6) {
    wsCtx.fillStyle = x % 12 === 0 ? '#78350f' : '#b45309';
    wsCtx.fillRect(x, 0, 3, 128);
  }
  const woodGrain = finalizeTexture(woodStickC, aniso);

  // 16. Red terracotta brick wall texture (for brick barriers & South Asian homes)
  const [brickC, brCtx] = makeCanvas(256, 128);
  brCtx.fillStyle = '#e2e8f0';
  brCtx.fillRect(0, 0, 256, 128);
  const brickPalette = ['#dc2626', '#ea580c', '#c2410c', '#b91c1c'];
  for (let row = 0; row < 4; row++) {
    const y = row * 32 + 3;
    const offset = row % 2 === 0 ? 0 : 32;
    for (let col = -1; col < 5; col++) {
      const x = col * 64 + offset + 3;
      brCtx.fillStyle = brickPalette[(row + Math.abs(col)) % brickPalette.length];
      brCtx.fillRect(x, y, 58, 26);
    }
  }
  const brickWall = finalizeTexture(brickC, aniso, 2, 1);

  // 17. Warm golden-ochre dirt road texture with wheel tracks, pebbles & subtle grass edge
  const [dirtC, dirtCtx] = makeCanvas(512, 512);
  dirtCtx.fillStyle = '#e3a54c';
  dirtCtx.fillRect(0, 0, 512, 512);
  // Subtle sandy lane strips for clear 3-lane readability
  dirtCtx.fillStyle = 'rgba(180, 108, 30, 0.22)';
  dirtCtx.fillRect(58, 0, 86, 512);
  dirtCtx.fillRect(213, 0, 86, 512);
  dirtCtx.fillRect(368, 0, 86, 512);
  // Grassy/mossy border edges
  dirtCtx.fillStyle = '#65a30d';
  dirtCtx.fillRect(0, 0, 14, 512);
  dirtCtx.fillRect(498, 0, 14, 512);
  // Pebbles & earth speckles
  for (let i = 0; i < 420; i++) {
    const px = (i * 89 + 17) % 480 + 16;
    const py = (i * 157 + 29) % 512;
    const pr = 2 + (i % 4);
    dirtCtx.fillStyle = i % 3 === 0 ? '#92400e' : i % 3 === 1 ? '#b45309' : '#fde68a';
    dirtCtx.beginPath();
    dirtCtx.arc(px, py, pr, 0, Math.PI * 2);
    dirtCtx.fill();
  }
  const dirtRoad = finalizeTexture(dirtC, aniso, 1, 1);

  // 18. Vibrant ocean/river water texture with sunlit wave highlights
  const [watC, watCtx] = makeCanvas(256, 256);
  watCtx.fillStyle = '#0284c7';
  watCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 42; i++) {
    const wx = (i * 61) % 230;
    const wy = (i * 43) % 246;
    watCtx.fillStyle = i % 2 === 0 ? 'rgba(125, 211, 252, 0.45)' : 'rgba(255, 255, 255, 0.3)';
    watCtx.fillRect(wx, wy, 26 + (i % 18), 4);
  }
  const waterTex = finalizeTexture(watC, aniso, 3, 2);

  // 19. Festive Purple & Gold "WELCOME" Arch Banner
  const [welC, welCtx] = makeCanvas(512, 128);
  const welGrad = welCtx.createLinearGradient(0, 0, 0, 128);
  welGrad.addColorStop(0, '#7c3aed');
  welGrad.addColorStop(1, '#4c1d95');
  welCtx.fillStyle = welGrad;
  welCtx.fillRect(0, 0, 512, 128);
  welCtx.strokeStyle = '#facc15';
  welCtx.lineWidth = 10;
  welCtx.strokeRect(5, 5, 502, 118);
  welCtx.font = '900 72px sans-serif';
  welCtx.textAlign = 'center';
  welCtx.textBaseline = 'middle';
  welCtx.strokeStyle = '#3b0764';
  welCtx.lineWidth = 10;
  welCtx.strokeText('WELCOME', 256, 66);
  welCtx.fillStyle = '#fde047';
  welCtx.fillText('WELCOME', 256, 66);
  const welcomeSign = finalizeTexture(welC, aniso);

  // 20. Wooden "Run Fast!" Road Sign Texture
  const [rfC, rfCtx] = makeCanvas(256, 128);
  rfCtx.fillStyle = '#92400e';
  rfCtx.fillRect(0, 0, 256, 128);
  rfCtx.strokeStyle = '#facc15';
  rfCtx.lineWidth = 8;
  rfCtx.strokeRect(4, 4, 248, 120);
  rfCtx.font = '900 44px sans-serif';
  rfCtx.textAlign = 'center';
  rfCtx.textBaseline = 'middle';
  rfCtx.strokeStyle = '#451a03';
  rfCtx.lineWidth = 6;
  rfCtx.strokeText('RUN FAST!', 128, 66);
  rfCtx.fillStyle = '#fef08a';
  rfCtx.fillText('RUN FAST!', 128, 66);
  const runFastSign = finalizeTexture(rfC, aniso);

  // 21. Red & White Coastal Lighthouse Bands
  const [lhC, lhCtx] = makeCanvas(128, 256);
  for (let i = 0; i < 6; i++) {
    lhCtx.fillStyle = i % 2 === 0 ? '#dc2626' : '#f8fafc';
    lhCtx.fillRect(0, i * 43, 128, 43);
  }
  const lighthouseStripe = finalizeTexture(lhC, aniso);

  return {
    road,
    sidewalk,
    curb,
    coinFace,
    hazardStripe,
    redWhiteStripe,
    drumLabel,
    crateWood,
    buildingWinWarm,
    buildingWinCool,
    contactShadow,
    burlapBag,
    purpleSari,
    greenSari,
    sandGround,
    woodGrain,
    brickWall,
    dirtRoad,
    waterTex,
    welcomeSign,
    runFastSign,
    lighthouseStripe,
    dispose: () => {
      road.dispose();
      sidewalk.dispose();
      curb.dispose();
      coinFace.dispose();
      hazardStripe.dispose();
      redWhiteStripe.dispose();
      drumLabel.dispose();
      crateWood.dispose();
      buildingWinWarm.dispose();
      buildingWinCool.dispose();
      contactShadow.dispose();
      burlapBag.dispose();
      purpleSari.dispose();
      greenSari.dispose();
      sandGround.dispose();
      woodGrain.dispose();
      brickWall.dispose();
      dirtRoad.dispose();
      waterTex.dispose();
      welcomeSign.dispose();
      runFastSign.dispose();
      lighthouseStripe.dispose();
    },
  };
}
