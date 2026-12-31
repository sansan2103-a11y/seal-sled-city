import * as THREE from './libs/three.module.min.js';

(() => {
  'use strict';

  const SAVE_KEY = 'seal_sled_city_save_v1';

  // --- 同梱アセット（新モフモフ赤ちゃんアザラシ6ポーズ含む） ---
  const ASSET_PATHS = {
    skyline: 'assets/bg_skyline.webp',
    vending: 'assets/prop_vending.webp',
    sakura: 'assets/prop_sakura.webp',
    coin: 'assets/item_coin.webp',
    diamond: 'assets/item_diamond.webp',
    fish: 'assets/item_fish.webp',
    sealBack: 'assets/seal_3d_back.webp',
    sealWave: 'assets/seal_3d_wave.webp',
    sealBanzai: 'assets/seal_3d_banzai.webp',
    sealBrace: 'assets/seal_3d_brace.webp',
    sealFront: 'assets/seal_3d_front.webp',
    sealSide: 'assets/seal_3d_side.webp'
  };

  // --- 4つの晴天・街中コース（雪なし） ---
  const COURSES = [
    {
      name: '渋谷・道玄坂',
      desc: '晴れ渡る大通り・巨大ガラスビルと踏切',
      slope: 0.078,
      hillAmp: 1.55,
      skyTop: 0x3b9eff,
      skyBot: 0xd4efff,
      fogColor: 0xcfeaff,
      asphalt: 0x525b68,
      plaza: 0xe2dcd0,
      hill: 0x7f9a78,
      buildingPalette: [0xeadbc4, 0xf2e7d7, 0xd8e3ee, 0xf2d7c8],
      awningPalette: [0xe6534b, 0x2f9a66, 0x2d82d6, 0xf0932b]
    },
    {
      name: '京都・三年坂',
      desc: '夕暮れの石畳・町家通りと観覧車',
      slope: 0.080,
      hillAmp: 1.75,
      skyTop: 0x558cd8,
      skyBot: 0xffd9b5,
      fogColor: 0xf8ddc4,
      asphalt: 0x5d5a62,
      plaza: 0xdfd2be,
      hill: 0x899770,
      buildingPalette: [0xdfd0ba, 0xcab59c, 0xe8ddc9, 0xd5c0a6],
      awningPalette: [0xa63939, 0x395e7a, 0x52754e, 0xb86d28]
    },
    {
      name: '横浜・ベイサイド坂',
      desc: '快晴の赤レンガ大通り・ハイスピード',
      slope: 0.084,
      hillAmp: 1.35,
      skyTop: 0x2a90f2,
      skyBot: 0xcbf2ff,
      fogColor: 0xcdf0ff,
      asphalt: 0x4d5c6a,
      plaza: 0xdcc6b5,
      hill: 0x749976,
      buildingPalette: [0xd99b82, 0xeae1d8, 0xd5e4ef, 0xe3c9b4],
      awningPalette: [0x2478cc, 0xd94e4e, 0xf0a62b, 0x26997a]
    },
    {
      name: '長崎・オランダ坂',
      desc: '朝焼けの坂の街・大ジャンプ連発',
      slope: 0.086,
      hillAmp: 1.95,
      skyTop: 0x5d99ee,
      skyBot: 0xffe6d6,
      fogColor: 0xfbe5da,
      asphalt: 0x595865,
      plaza: 0xe5dacd,
      hill: 0x7e9975,
      buildingPalette: [0xf0e4d2, 0xe2e8dc, 0xf2d9d0, 0xdae4f0],
      awningPalette: [0xe06d53, 0x3b8ea5, 0x56a36b, 0xe5a93c]
    }
  ];

  // --- セーブデータ（広告・課金壁・進行リセット完全なし） ---
  const defaultSave = {
    stage: 1,
    coins: 0,
    diamonds: 5,
    upgrades: { slingshot: 1, sled: 1, income: 1, rocket: 1 },
    courseIdx: 0,
    rivalMode: false,
    sound: true,
    bestByStage: {}
  };

  let save = loadSave();
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return structuredClone(defaultSave);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaultSave),
        ...parsed,
        courseIdx: Math.min(COURSES.length - 1, Math.max(0, parsed.courseIdx || 0)),
        upgrades: { ...defaultSave.upgrades, ...(parsed.upgrades || {}) },
        bestByStage: { ...(parsed.bestByStage || {}) }
      };
    } catch {
      return structuredClone(defaultSave);
    }
  }
  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
  }

  // --- Web Audio（iPhone初回タップ解除） ---
  let audioCtx = null;
  function unlockAudio() {
    if (!save.sound) return;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  }
  function tone(freq, dur = 0.08, type = 'sine', vol = 0.08, slide = 0, delay = 0) {
    if (!save.sound || !audioCtx) return;
    const t = audioCtx.currentTime + delay;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(40, freq), t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function playFanfare(kind) {
    if (kind === 'goal') {
      tone(523, 0.12, 'triangle', 0.09, 0, 0.0);
      tone(659, 0.12, 'triangle', 0.09, 0, 0.10);
      tone(784, 0.16, 'triangle', 0.09, 0, 0.20);
      tone(1047, 0.34, 'triangle', 0.10, 40, 0.32);
    } else if (kind === 'upgrade') {
      tone(520, 0.09, 'triangle', 0.09, 80, 0.0);
      tone(740, 0.12, 'triangle', 0.09, 180, 0.07);
    } else if (kind === 'evolve') {
      tone(523, 0.1, 'triangle', 0.09, 0, 0.0);
      tone(659, 0.1, 'triangle', 0.09, 0, 0.08);
      tone(784, 0.12, 'triangle', 0.09, 0, 0.16);
      tone(1047, 0.25, 'sine', 0.1, 120, 0.24);
    } else if (kind === 'diamond') {
      tone(988, 0.08, 'sine', 0.08, 120, 0.0);
      tone(1319, 0.14, 'sine', 0.08, 220, 0.05);
    } else if (kind === 'fish') {
      tone(540, 0.07, 'triangle', 0.09, 180, 0.0);
      tone(840, 0.11, 'sine', 0.09, 260, 0.06);
    } else if (kind === 'gate' || kind === 'best') {
      tone(660, 0.09, 'triangle', 0.08, 0, 0.0);
      tone(880, 0.11, 'triangle', 0.08, 0, 0.08);
      tone(1175, 0.18, 'triangle', 0.09, 60, 0.16);
    }
  }

  // --- DOM ---
  const gameCanvas = document.getElementById('gameCanvas');
  const fxCanvas = document.getElementById('fxCanvas');
  const fxCtx = fxCanvas.getContext('2d');
  const homeHud = document.getElementById('homeHud');
  const rocketSlot = document.getElementById('rocketSlot');
  const launchHint = document.getElementById('launchHint');
  const quickLaunchBtn = document.getElementById('quickLaunchBtn');
  const upgradeBar = document.getElementById('upgradeBar');
  const playHud = document.getElementById('playHud');
  const stageNumEl = document.getElementById('stageNum');
  const courseBtn = document.getElementById('courseBtn');
  const rivalBtn = document.getElementById('rivalBtn');
  const soundBtn = document.getElementById('soundBtn');
  const playSoundBtn = document.getElementById('playSoundBtn');
  const playRetryBtn = document.getElementById('playRetryBtn');
  const coinCountEl = document.getElementById('coinCount');
  const diamondCountEl = document.getElementById('diamondCount');
  const distTextEl = document.getElementById('distText');
  const progressFillEl = document.getElementById('progressFill');
  const progressKnobEl = document.getElementById('progressKnob');
  const progressPctEl = document.getElementById('progressPct');
  const bestMarkerEl = document.getElementById('bestMarker');
  const speedBadgeEl = document.getElementById('speedBadge');
  const rankBadgeEl = document.getElementById('rankBadge');
  const comboBadgeEl = document.getElementById('comboBadge');
  const powerToast = document.getElementById('powerToast');
  const powerLabel = document.getElementById('powerLabel');
  const powerBar = document.getElementById('powerBar');
  const stallHint = document.getElementById('stallHint');
  const boostBtn = document.getElementById('boostBtn');
  const boostRing = document.getElementById('boostRing');
  const courseModal = document.getElementById('courseModal');
  const courseList = document.getElementById('courseList');
  const closeCourseBtn = document.getElementById('closeCourseBtn');
  const resetSaveBtn = document.getElementById('resetSaveBtn');
  const resultModal = document.getElementById('resultModal');
  const resultSealImg = document.getElementById('resultSealImg');
  const newBestBadge = document.getElementById('newBestBadge');
  const resultTitle = document.getElementById('resultTitle');
  const resultSub = document.getElementById('resultSub');
  const resDist = document.getElementById('resDist');
  const resCoins = document.getElementById('resCoins');
  const resDias = document.getElementById('resDias');
  const resFish = document.getElementById('resFish');
  const resRankRow = document.getElementById('resRankRow');
  const resRank = document.getElementById('resRank');
  const nextBtn = document.getElementById('nextBtn');
  const retryBtn = document.getElementById('retryBtn');

  // --- 5マス進化ゲージ & 4ティア計算 ---
  // Lv.1-5: Tier 1, Lv.6-10: Tier 2, Lv.11-15: Tier 3, Lv.16+: Tier 4
  const tierOf = (lv) => Math.min(4, Math.floor((lv - 1) / 5) + 1);
  const pipCountOf = (lv) => (lv >= 20 ? 5 : ((lv - 1) % 5) + 1);
  const TIER_NAMES = {
    slingshot: ['木製', '鉄製', 'サイバー', '黄金'],
    sled: ['木製ソリ', 'スポーツボード', 'エアロソリ', '滑空機ソリ'],
    income: ['基本', '星ピン', 'ミニ王冠', '黄金王冠'],
    rocket: ['花火', 'ツインジェット', 'プラズマ', '銀河ワープ']
  };
  const costOf = (type) => {
    const lv = save.upgrades[type];
    if (type === 'slingshot') return Math.round(25 * Math.pow(1.30, lv - 1));
    if (type === 'sled') return Math.round(25 * Math.pow(1.32, lv - 1));
    if (type === 'income') return Math.round(35 * Math.pow(1.35, lv - 1));
    return Math.max(1, Math.round(1 + (lv - 1) * 1.15));
  };

  // Stage 1 = 1,000m（Lv.1無強化で ~165-220m 停止 → 強化＆魚・加速床・電車ジャンプで1,000m突破）
  const stats = () => {
    const sl = save.upgrades.slingshot;
    const sd = save.upgrades.sled;
    const inc = save.upgrades.income;
    const rk = save.upgrades.rocket;
    return {
      launchSpeed: 15.2 + (sl - 1) * 2.05,
      groundDrag: 1.48 / (1 + (sd - 1) * 0.165),
      airDrag: 0.18,
      maxSpeed: 21.5 + (sd - 1) * 2.4,
      jumpPower: 8.6 + (sd - 1) * 0.36,
      coinMult: 1 + (inc - 1) * 0.30,
      magnetRadius: 2.1 + (inc - 1) * 0.16,
      boostPower: 11.4 + (rk - 1) * 2.15,
      boostDuration: 1.2 + (rk - 1) * 0.38
    };
  };

  // --- Three.js セットアップ ---
  let W = window.innerWidth || 390;
  let H = window.innerHeight || 844;
  const renderer = new THREE.WebGLRenderer({
    canvas: gameCanvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.07;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(56, W / H, 0.2, 340);

  const hemiLight = new THREE.HemisphereLight(0xe2f3ff, 0x7f937a, 1.08);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff8e6, 1.35);
  sunLight.position.set(34, 72, 40);
  scene.add(sunLight);

  function resize() {
    W = window.innerWidth || 390;
    H = window.innerHeight || 844;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();

    fxCanvas.width = Math.round(W * dpr);
    fxCanvas.height = Math.round(H * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // --- テクスチャ読み込み ---
  const texLoader = new THREE.TextureLoader();
  const textures = {};
  Object.entries(ASSET_PATHS).forEach(([key, src]) => {
    const tex = texLoader.load(src);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    textures[key] = tex;
  });

  // --- プロシージャル都市テクスチャ ---
  function makeUrbanGroundTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(0,0,0,0.065)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    for (let i = 0; i < 800; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
      g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(20, 260);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeBuildingFacadeTexture(wallHex, awningHex, floors, isKonbini = false) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = `#${wallHex.toString(16).padStart(6, '0')}`;
    g.fillRect(0, 0, 256, 256);

    g.strokeStyle = 'rgba(65,55,45,0.10)';
    g.lineWidth = 1;
    for (let y = 0; y < 256; y += 16) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    for (let x = 0; x < 256; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }

    if (isKonbini) {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 70);
      g.fillStyle = '#189c52'; g.fillRect(0, 12, 256, 14);
      g.fillStyle = '#2095e8'; g.fillRect(0, 28, 256, 14);
      g.fillStyle = '#f28b24'; g.fillRect(0, 44, 256, 10);
      g.fillStyle = '#c8f0ff'; g.fillRect(18, 92, 220, 146);
      g.strokeStyle = '#5c7a8f'; g.lineWidth = 5; g.strokeRect(18, 92, 220, 146);
    } else {
      const topH = 178;
      const rows = Math.max(1, floors - 1);
      const rowH = topH / rows;
      for (let r = 0; r < rows; r++) {
        const wy = 14 + r * rowH;
        for (let col = 0; col < 3; col++) {
          const wx = 18 + col * 78;
          g.fillStyle = '#3f5a73';
          g.fillRect(wx, wy, 56, Math.min(34, rowH * 0.56));
          g.fillStyle = 'rgba(195,232,255,0.55)';
          g.fillRect(wx + 4, wy + 4, 22, Math.min(26, rowH * 0.42));
          g.strokeStyle = '#e8e4da'; g.lineWidth = 3;
          g.strokeRect(wx, wy, 56, Math.min(34, rowH * 0.56));
        }
        g.fillStyle = 'rgba(60,68,78,0.30)';
        g.fillRect(10, wy + Math.min(36, rowH * 0.62), 236, 7);
      }
      g.fillStyle = `#${awningHex.toString(16).padStart(6, '0')}`;
      g.fillRect(0, 178, 256, 22);
      g.fillStyle = 'rgba(255,255,255,0.38)';
      for (let sx = 0; sx < 256; sx += 32) g.fillRect(sx, 178, 14, 22);
      g.fillStyle = '#ffe9b8'; g.fillRect(20, 206, 148, 46);
      g.fillStyle = '#735a44'; g.fillRect(184, 204, 52, 52);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeGlassTowerTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 256, 0);
    grd.addColorStop(0, '#55a8df');
    grd.addColorStop(0.35, '#99dcff');
    grd.addColorStop(0.65, '#6cbdf0');
    grd.addColorStop(1, '#4b98cf');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 512);
    // 縦の白アルミ柱＋各階ガラス帯（本家2枚目スクショの曲面高層ガラスビル風）
    g.fillStyle = '#e5edf4';
    for (let x = 0; x < 256; x += 64) g.fillRect(x, 0, 10, 512);
    g.fillStyle = 'rgba(235, 244, 252, 0.85)';
    for (let y = 0; y < 512; y += 36) g.fillRect(0, y, 256, 9);
    // 1階ロビー
    g.fillStyle = '#2d4760';
    g.fillRect(0, 456, 256, 56);
    g.fillStyle = '#ffeab8';
    g.fillRect(24, 468, 208, 44);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.repeat.set(2, 1);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeRampTexture(hazard = false) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    if (hazard) {
      // 踏切前・電車飛び越え用の黄色×黒ストライプジャンプ台！
      g.fillStyle = '#ffd426';
      g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#222831';
      for (let y = -256; y < 512; y += 44) {
        g.beginPath();
        g.moveTo(0, y); g.lineTo(256, y + 60); g.lineTo(256, y + 82); g.lineTo(0, y + 22);
        g.closePath(); g.fill();
      }
      g.strokeStyle = '#ffffff';
      g.lineWidth = 14;
      g.lineCap = 'round'; g.lineJoin = 'round';
      [96, 178].forEach((cy) => {
        g.beginPath(); g.moveTo(64, cy); g.lineTo(128, cy - 42); g.lineTo(192, cy); g.stroke();
      });
    } else {
      g.fillStyle = '#c98643';
      g.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 32) {
        g.fillStyle = (x / 32) % 2 === 0 ? 'rgba(95,52,18,0.18)' : 'rgba(255,220,170,0.12)';
        g.fillRect(x, 0, 28, 256);
      }
      g.strokeStyle = '#fff066';
      g.lineWidth = 18;
      g.lineCap = 'round'; g.lineJoin = 'round';
      [76, 148, 220].forEach((cy) => {
        g.beginPath(); g.moveTo(56, cy); g.lineTo(128, cy - 46); g.lineTo(200, cy); g.stroke();
      });
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeSpeedStripTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 128, 0);
    grd.addColorStop(0, 'rgba(90, 215, 255, 0.25)');
    grd.addColorStop(0.5, 'rgba(170, 245, 255, 0.80)');
    grd.addColorStop(1, 'rgba(90, 215, 255, 0.25)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 256);
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 10;
    g.lineCap = 'round'; g.lineJoin = 'round';
    [68, 152, 236].forEach((y) => {
      g.beginPath(); g.moveTo(30, y); g.lineTo(64, y - 34); g.lineTo(98, y); g.stroke();
    });
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 5);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeCheckerTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const g = c.getContext('2d');
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 8; x++) {
        g.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#1f2630';
        g.fillRect(x * 32, y * 32, 32, 32);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeBannerTexture(text, bg1, bg2, textColor = '#ffffff') {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 512, 128);
    grd.addColorStop(0, bg1);
    grd.addColorStop(1, bg2);
    g.fillStyle = grd;
    g.fillRect(0, 0, 512, 128);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 10;
    g.strokeRect(5, 5, 502, 118);
    g.fillStyle = textColor;
    g.font = '900 58px -apple-system, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 256, 66);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeSignTexture(label, bgCol, textCol = '#ffffff', octagon = false) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    g.fillStyle = bgCol;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 8;
    g.beginPath();
    if (octagon) {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + Math.PI / 8;
        const px = 64 + Math.cos(a) * 56;
        const py = 64 + Math.sin(a) * 56;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
    } else {
      g.arc(64, 64, 54, 0, Math.PI * 2);
    }
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = textCol;
    g.font = '900 32px -apple-system, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, 64, 66);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeSkyGradientTexture(topHex, botHex) {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, `#${topHex.toString(16).padStart(6, '0')}`);
    grd.addColorStop(0.58, `#${botHex.toString(16).padStart(6, '0')}`);
    grd.addColorStop(1, `#${botHex.toString(16).padStart(6, '0')}`);
    g.fillStyle = grd;
    g.fillRect(0, 0, 32, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const groundDetailTex = makeUrbanGroundTexture();
  const glassTowerTex = makeGlassTowerTexture();
  const rampTex = makeRampTexture(false);
  const hazardRampTex = makeRampTexture(true);
  const speedStripTex = makeSpeedStripTexture();
  const checkerTex = makeCheckerTexture();
  const stopSignTex = makeSignTexture('STOP', '#d92d20', '#ffffff', true);
  const cautionSignTex = makeSignTexture('注意', '#ffd426', '#1e293b', false);

  // --- 地形計算（有効幅 ±16.5m＋外側の緩やかなすり鉢バンク・1,000mスケール） ---
  let stageGoalM = 1000;
  let courseSeed = 17;
  const COURSE_HALF_W = 16.5;

  function seededRand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function getTerrainY(x, dist) {
    const c = COURSES[save.courseIdx];
    const d = Math.max(-28, dist);
    const baseSlope = -Math.max(0, d) * c.slope;
    const hillFade = Math.min(1, Math.max(0, (d - 10) / 24));
    // 交差点(390m)と踏切(660m)付近はフラットにならしてギミックが美しく接地するようにする
    const flatZone =
      Math.exp(-Math.pow((d - 390) / 36, 2)) +
      Math.exp(-Math.pow((d - 660) / 34, 2));
    const ampScale = Math.max(0.12, 1 - flatZone * 0.88);
    const hills = (
      Math.sin(d * 0.028 + courseSeed * 0.13) * c.hillAmp +
      Math.cos(d * 0.013 + 0.9 + courseSeed * 0.07) * (c.hillAmp * 0.6)
    ) * hillFade * ampScale;

    // 外側の緩やかなすり鉢バンク（±16.5m外で滑らかに立ち上がり、高さ4.2mの丘台地へ馴染む）
    const bankExcess = Math.max(0, Math.abs(x) - COURSE_HALF_W);
    const bankRise = 4.2 * (1 - Math.exp(-(bankExcess * bankExcess) / 48));
    return baseSlope + hills + bankRise;
  }

  function getSlopeDZ(x, dist) {
    return (getTerrainY(x, dist - 0.7) - getTerrainY(x, dist + 0.7)) / 1.4;
  }

  // --- アザラシアバター管理モジュール（将来の assets/models/baby_seal.glb + GLTFLoader 差し替え分離設計） ---
  function createSealAvatar(texMap) {
    const group = new THREE.Group();
    const spriteW = 1.42;
    const spriteH = spriteW * (510 / 560); // 統一ベースライン560x510に一致
    const mat = new THREE.MeshBasicMaterial({
      map: texMap.sealFront,
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(spriteW, spriteH), mat);
    // お腹・足先がソリ天板に自然に乗るYオフセット
    plane.position.set(0, spriteH * 0.5, 0);
    group.add(plane);

    const accGroup = new THREE.Group();
    group.add(accGroup);
    let currentPose = 'front';
    let spinAcc = null;

    // ポーズ別のゴーグル上部アンカー（共通クロップ実測値）
    const headAnchor = {
      front: { x: 0.0, y: spriteH * 0.93 },
      back: { x: 0.0, y: spriteH * 0.93 },
      wave: { x: 0.21, y: spriteH * 0.94 },
      banzai: { x: 0.21, y: spriteH * 0.97 },
      brace: { x: 0.22, y: spriteH * 0.93 },
      side: { x: -0.18, y: spriteH * 0.88 }
    };

    const poseTex = {
      front: texMap.sealFront,
      back: texMap.sealBack,
      wave: texMap.sealWave,
      banzai: texMap.sealBanzai,
      brace: texMap.sealBrace,
      side: texMap.sealSide
    };

    function setPose(poseKey) {
      const next = poseTex[poseKey] ? poseKey : 'back';
      if (currentPose !== next) {
        currentPose = next;
        mat.map = poseTex[next];
        mat.needsUpdate = true;
      }
      const ha = headAnchor[currentPose] || headAnchor.back;
      accGroup.position.set(ha.x, ha.y, 0.06);
    }

    function setIncomeTier(incomeTier) {
      while (accGroup.children.length) accGroup.remove(accGroup.children[0]);
      spinAcc = null;
      if (incomeTier === 2) {
        const star = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.14, 0),
          new THREE.MeshStandardMaterial({ color: 0xffe14a, emissive: 0xffa600, emissiveIntensity: 0.45, metalness: 0.4, roughness: 0.25 })
        );
        star.position.set(0, 0.08, 0);
        star.scale.set(1.1, 1.1, 0.45);
        accGroup.add(star);
        spinAcc = star;
      } else if (incomeTier >= 3) {
        const crown = new THREE.Group();
        const goldMat = new THREE.MeshStandardMaterial({
          color: incomeTier === 4 ? 0xffdb3b : 0xffbe33,
          emissive: 0xd67e00,
          emissiveIntensity: incomeTier === 4 ? 0.35 : 0.18,
          metalness: 0.72,
          roughness: 0.22
        });
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.15, 8), goldMat);
        base.position.y = 0.06;
        crown.add(base);
        for (let i = 0; i < 5; i++) {
          const ang = (i / 5) * Math.PI * 2;
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 5), goldMat);
          spike.position.set(Math.cos(ang) * 0.15, 0.19, Math.sin(ang) * 0.15);
          crown.add(spike);
        }
        const gem = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.06, 0),
          new THREE.MeshBasicMaterial({ color: incomeTier === 4 ? 0x55eeff : 0xff4f6d })
        );
        gem.position.set(0, 0.08, 0.17);
        crown.add(gem);
        accGroup.add(crown);

        if (incomeTier === 4) {
          const halo = new THREE.Mesh(
            new THREE.TorusGeometry(0.29, 0.032, 8, 24),
            new THREE.MeshBasicMaterial({ color: 0xffe96b })
          );
          halo.rotation.x = Math.PI / 2;
          halo.position.set(0, 0.34, 0);
          accGroup.add(halo);
          spinAcc = halo;
        }
      }
      setPose(currentPose);
    }

    // カメラが正面→背後へ回り込む間も板が薄くならないよう水平方向でカメラに向ける
    function orientToCamera(camPos, parentWorldPos, parentYaw) {
      const dx = camPos.x - parentWorldPos.x;
      const dz = camPos.z - parentWorldPos.z;
      const worldYaw = Math.atan2(dx, dz);
      group.rotation.y = worldYaw - parentYaw;
    }

    function updateAnim(dt) {
      if (spinAcc) spinAcc.rotation.y += dt * 2.4;
    }

    return { group, setPose, setIncomeTier, orientToCamera, updateAnim };
  }

  // --- シーングループ ---
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const backdropGroup = new THREE.Group();
  scene.add(backdropGroup);

  function buildBackdrop() {
    while (backdropGroup.children.length) backdropGroup.remove(backdropGroup.children[0]);
    const c = COURSES[save.courseIdx];
    scene.fog = new THREE.Fog(c.fogColor, 95, 290);

    const skySphere = new THREE.Mesh(
      new THREE.SphereGeometry(300, 24, 16),
      new THREE.MeshBasicMaterial({ map: makeSkyGradientTexture(c.skyTop, c.skyBot), side: THREE.BackSide, fog: false, depthWrite: false })
    );
    backdropGroup.add(skySphere);

    // 遠景スカイライン（上下アルファフェードで空へ溶け込み）
    const fadeCanvas = document.createElement('canvas');
    fadeCanvas.width = 16; fadeCanvas.height = 256;
    const fg = fadeCanvas.getContext('2d');
    const fGrd = fg.createLinearGradient(0, 0, 0, 256);
    fGrd.addColorStop(0.0, '#000000');
    fGrd.addColorStop(0.30, '#ffffff');
    fGrd.addColorStop(0.84, '#ffffff');
    fGrd.addColorStop(1.0, '#000000');
    fg.fillStyle = fGrd; fg.fillRect(0, 0, 16, 256);
    const skyAlphaMap = new THREE.CanvasTexture(fadeCanvas);

    const arcMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(220, 220, 95, 36, 1, true, Math.PI * 0.54, Math.PI * 0.92),
      new THREE.MeshBasicMaterial({
        map: textures.skyline,
        alphaMap: skyAlphaMap,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.92,
        fog: false,
        depthWrite: false
      })
    );
    arcMesh.position.set(0, 14, 0);
    backdropGroup.add(arcMesh);

    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, fog: false });
    const sphereGeo = new THREE.SphereGeometry(1, 10, 8);
    for (let i = 0; i < 16; i++) {
      const cg = new THREE.Group();
      for (let p = 0; p < 3 + (i % 2); p++) {
        const m = new THREE.Mesh(sphereGeo, cloudMat);
        m.scale.set(6 + p * 1.6, 3.0 + (p % 2), 4.0);
        m.position.set((p - 1.1) * 4.8, (p % 2) * 1.3, (p % 3 - 1) * 1.4);
        cg.add(m);
      }
      cg.position.set((seededRand(i * 7 + 1) - 0.5) * 230, 44 + seededRand(i * 11) * 32, -95 - seededRand(i * 19) * 130);
      backdropGroup.add(cg);
    }
  }

  // --- プレイヤー（3D進化ソリ4段階＋ツインロケット＋モフモフ赤ちゃんアザラシ） ---
  const playerGroup = new THREE.Group();
  scene.add(playerGroup);

  const playerShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 24),
    new THREE.MeshBasicMaterial({ color: 0x101c2a, transparent: true, opacity: 0.34, depthWrite: false })
  );
  playerShadow.rotation.x = -Math.PI / 2;
  scene.add(playerShadow);

  const sledVisualGroup = new THREE.Group();
  const rocketVisualGroup = new THREE.Group();
  const sealAvatar = createSealAvatar(textures);
  sealAvatar.group.position.set(0, 0.28, 0.02); // 3Dソリ天板の上にお腹を自然接地

  const magnetRingMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.25, 1.48, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe45c, side: THREE.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false })
  );
  magnetRingMesh.rotation.x = -Math.PI / 2;
  magnetRingMesh.position.y = 0.06;

  playerGroup.add(sledVisualGroup, rocketVisualGroup, sealAvatar.group, magnetRingMesh);

  let flameCones = [];
  let sledPropeller = null;

  function clearGroup(grp) {
    while (grp.children.length) grp.remove(grp.children[0]);
  }

  // 4段階の3Dソリ＋ロケット＋頭上アクセ進化（本家スクショ準拠！）
  function rebuildPlayerUpgrades() {
    const sledTier = tierOf(save.upgrades.sled);
    const rocketTier = tierOf(save.upgrades.rocket);
    const incomeTier = tierOf(save.upgrades.income);

    clearGroup(sledVisualGroup);
    sledPropeller = null;

    if (sledTier === 1) {
      // Tier 1：木製ソリ
      const woodDark = new THREE.MeshStandardMaterial({ color: 0x6f3f1c, roughness: 0.78 });
      const woodLight = new THREE.MeshStandardMaterial({ color: 0xc98443, roughness: 0.68 });
      [-0.58, 0.58].forEach((rx) => {
        const runner = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 1.65), woodDark);
        runner.position.set(rx, 0.08, 0.05);
        sledVisualGroup.add(runner);
        const curl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.45), woodDark);
        curl.position.set(rx, 0.22, -0.84);
        curl.rotation.x = 0.62;
        sledVisualGroup.add(curl);
      });
      for (let i = 0; i < 4; i++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.09, 0.28), woodLight);
        slat.position.set(0, 0.24, -0.48 + i * 0.34);
        sledVisualGroup.add(slat);
      }
      sealAvatar.group.position.set(0, 0.27, 0.02);
    } else if (sledTier === 2) {
      // Tier 2：スポーティなチューブ／レーシングボード（本家2・3枚目スクショの青いチューブソリ風！）
      const tubeMat = new THREE.MeshStandardMaterial({ color: 0x249bff, roughness: 0.25, metalness: 0.15 });
      const rimMat = new THREE.MeshStandardMaterial({ color: 0x8be2ff, roughness: 0.25, metalness: 0.25 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.24, 14, 28), tubeMat);
      ring.rotation.x = Math.PI / 2;
      ring.scale.set(1.05, 1.18, 0.85);
      ring.position.set(0, 0.22, 0.04);
      sledVisualGroup.add(ring);

      const floor = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.14, 20), rimMat);
      floor.scale.set(1.0, 1, 1.14);
      floor.position.set(0, 0.18, 0.04);
      sledVisualGroup.add(floor);

      // フロント保護バンパー（パイロン突破の説得力）
      const bumper = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 8, 16, Math.PI), rimMat);
      bumper.rotation.x = Math.PI / 2;
      bumper.rotation.z = Math.PI;
      bumper.position.set(0, 0.25, -0.78);
      sledVisualGroup.add(bumper);
      sealAvatar.group.position.set(0, 0.26, 0.02);
    } else if (sledTier === 3) {
      // Tier 3：左右に小型ブースター付きのエアロソリ
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.55, roughness: 0.24 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f7ff, metalness: 0.35, roughness: 0.28 });
      const neonMat = new THREE.MeshBasicMaterial({ color: 0x3ef2ff });

      const hull = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.20, 1.85), bodyMat);
      hull.position.set(0, 0.24, 0.02);
      sledVisualGroup.add(hull);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.72, 4), whiteMat);
      nose.rotation.x = -Math.PI / 2;
      nose.rotation.y = Math.PI / 4;
      nose.scale.set(1.3, 1.0, 0.35);
      nose.position.set(0, 0.24, -1.24);
      sledVisualGroup.add(nose);

      // 左右の小型サイドブースター＋ネオンライン
      [-0.88, 0.88].forEach((sx) => {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.05, 10), whiteMat);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(sx, 0.26, 0.18);
        sledVisualGroup.add(pod);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.4), neonMat);
        strip.position.set(sx * 0.82, 0.16, 0.02);
        sledVisualGroup.add(strip);
      });
      sealAvatar.group.position.set(0, 0.32, 0.0);
    } else {
      // Tier 4：本家1枚目スクショのような左右の翼・後部プロペラ・ツインサイドロケット付き滑空機ソリ！
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x16c77c, metalness: 0.32, roughness: 0.26 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffcf33, metalness: 0.72, roughness: 0.22 });
      const noseMat = new THREE.MeshStandardMaterial({ color: 0xff5a47, metalness: 0.45, roughness: 0.28 });

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 1.9, 12), wingMat);
      body.rotation.x = Math.PI / 2;
      body.scale.set(1.35, 1, 0.46);
      body.position.set(0, 0.26, 0.02);
      sledVisualGroup.add(body);

      // 左右の大きな翼（滑空機）
      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.10, 0.92), wingMat);
        wing.position.set(side * 0.98, 0.28, 0.14);
        wing.rotation.y = side * -0.26;
        wing.rotation.z = side * 0.08;
        sledVisualGroup.add(wing);

        // 翼端のツインサイドロケット
        const tipPod = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.86, 10), noseMat);
        tipPod.rotation.x = Math.PI / 2;
        tipPod.position.set(side * 1.54, 0.32, 0.26);
        sledVisualGroup.add(tipPod);
        const tipNose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 10), goldMat);
        tipNose.rotation.x = -Math.PI / 2;
        tipNose.position.set(side * 1.54, 0.32, -0.28);
        sledVisualGroup.add(tipNose);
      });

      // 後部の回転する3枚プロペラ（本家1枚目スクショ準拠！）
      const propHub = new THREE.Group();
      propHub.position.set(0, 0.34, 1.02);
      const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 10), goldMat);
      spinner.rotation.x = Math.PI / 2;
      propHub.add(spinner);
      for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.03), i === 0 ? goldMat : new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
        blade.rotation.z = (i / 3) * Math.PI * 2;
        blade.position.set(Math.cos((i / 3) * Math.PI * 2 + Math.PI / 2) * 0.22, Math.sin((i / 3) * Math.PI * 2 + Math.PI / 2) * 0.22, 0);
        propHub.add(blade);
      }
      sledVisualGroup.add(propHub);
      sledPropeller = propHub;
      sealAvatar.group.position.set(0, 0.34, -0.02);
    }

    // 2) ツインサイドロケット＆長い2本のジェット炎（全ティアで左右ツイン炎に進化）
    clearGroup(rocketVisualGroup);
    flameCones = [];
    const wingX = sledTier === 4 ? 1.54 : sledTier === 3 ? 0.94 : 0.78;
    const rocketStyles = [
      { body: 0xff5a4a, nose: 0xffd147, flameIn: 0xfff8b5, flameOut: 0xff7e1c, len: 3.4 },
      { body: 0xe2eaf4, nose: 0xff4747, flameIn: 0xffffff, flameOut: 0xff8c22, len: 4.4 },
      { body: 0x1d4ed8, nose: 0x38f2ff, flameIn: 0xe8ffff, flameOut: 0x1ac2ff, len: 5.2 },
      { body: 0xf5b301, nose: 0xff59d6, flameIn: 0xffffff, flameOut: 0xff58c8, len: 6.2 }
    ][rocketTier - 1];

    const podMat = new THREE.MeshStandardMaterial({ color: rocketStyles.body, metalness: 0.5, roughness: 0.3 });
    const tipMat = new THREE.MeshStandardMaterial({ color: rocketStyles.nose, metalness: 0.4, roughness: 0.25 });

    [-wingX, wingX].forEach((ox) => {
      const pod = new THREE.Group();
      pod.position.set(ox, 0.34, 0.32);

      if (sledTier < 4) {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.68, 10), podMat);
        tube.rotation.x = Math.PI / 2;
        pod.add(tube);
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 10), tipMat);
        nose.rotation.x = -Math.PI / 2;
        nose.position.z = -0.44;
        pod.add(nose);
      }

      // 長い2本のジェット噴射炎（本家1枚目スクショのような迫力の後方ジェット！）
      const flameGrp = new THREE.Group();
      flameGrp.position.set(0, 0, 0.40);
      const outer = new THREE.Mesh(
        new THREE.ConeGeometry(0.26, rocketStyles.len, 10),
        new THREE.MeshBasicMaterial({ color: rocketStyles.flameOut, transparent: true, opacity: 0.78, depthWrite: false })
      );
      outer.rotation.x = Math.PI / 2;
      outer.position.z = rocketStyles.len * 0.5;

      const inner = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, rocketStyles.len * 0.68, 10),
        new THREE.MeshBasicMaterial({ color: rocketStyles.flameIn, transparent: true, opacity: 0.94, depthWrite: false })
      );
      inner.rotation.x = Math.PI / 2;
      inner.position.z = rocketStyles.len * 0.34;

      flameGrp.add(outer, inner);
      flameGrp.visible = false;
      pod.add(flameGrp);
      flameCones.push(flameGrp);
      rocketVisualGroup.add(pod);
    });

    // 3) コインUP 頭上アクセ＆マグネット輪
    sealAvatar.setIncomeTier(incomeTier);
    magnetRingMesh.visible = incomeTier >= 3;
    magnetRingMesh.material.color.setHex(incomeTier >= 4 ? 0xffe45c : 0x70e4ff);
  }

  // --- 本家ホーム画面準拠：左右支柱＋背後を張るゴム紐（キャラを隠さない構図） ---
  const slingshotGroup = new THREE.Group();
  scene.add(slingshotGroup);
  let slingBandL = null;
  let slingBandR = null;
  const POST_L = new THREE.Vector3(-3.3, 1.35, -0.8);
  const POST_R = new THREE.Vector3(3.3, 1.35, -0.8);

  function rebuildSlingshotVisual() {
    clearGroup(slingshotGroup);
    const tier = tierOf(save.upgrades.slingshot);
    const baseY = getTerrainY(0, 0.8);

    const cfg = [
      { post: 0x8a5429, cap: 0x5c3618, band: 0x8d5b34, glow: 0x000000, r: 0.08 },
      { post: 0x627488, cap: 0xc2d4e8, band: 0x456688, glow: 0x102030, r: 0.095 },
      { post: 0x144166, cap: 0x3ef2ff, band: 0x00e0ff, glow: 0x00d5ff, r: 0.11 },
      { post: 0xc98f00, cap: 0xffe866, band: 0xffcc00, glow: 0xffb800, r: 0.125 }
    ][tier - 1];

    const postMat = new THREE.MeshStandardMaterial({
      color: cfg.post,
      metalness: tier >= 2 ? 0.55 : 0.12,
      roughness: tier >= 2 ? 0.3 : 0.78
    });
    const capMat = new THREE.MeshStandardMaterial({
      color: cfg.cap,
      metalness: 0.65,
      roughness: 0.25,
      emissive: tier >= 3 ? cfg.cap : 0x000000,
      emissiveIntensity: tier >= 3 ? 0.55 : 0
    });

    [-3.3, 3.3].forEach((px, idx) => {
      const py = getTerrainY(px, 0.8);
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.85, 10), postMat);
      pillar.position.set(px, py + 0.9, -0.8);
      slingshotGroup.add(pillar);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 16), capMat);
      ring.position.set(px, py + 1.38, -0.8);
      ring.rotation.y = Math.PI / 2;
      slingshotGroup.add(ring);

      if (idx === 0) POST_L.set(px, py + 1.38, -0.8);
      else POST_R.set(px, py + 1.38, -0.8);
    });

    const bandGeo = new THREE.CylinderGeometry(cfg.r, cfg.r, 1, 8);
    const bandMat = new THREE.MeshStandardMaterial({
      color: cfg.band,
      roughness: 0.45,
      emissive: tier >= 3 ? cfg.band : 0x000000,
      emissiveIntensity: tier >= 3 ? 0.5 : 0
    });
    slingBandL = new THREE.Mesh(bandGeo, bandMat);
    slingBandR = new THREE.Mesh(bandGeo, bandMat);
    slingshotGroup.add(slingBandL, slingBandR);

    // スタート台座のさりげないサークルマーク
    const padRing = new THREE.Mesh(
      new THREE.RingGeometry(1.75, 2.05, 32),
      new THREE.MeshBasicMaterial({ color: tier >= 3 ? cfg.cap : 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false })
    );
    padRing.rotation.x = -Math.PI / 2;
    padRing.position.set(0, baseY + 0.05, 0);
    slingshotGroup.add(padRing);
  }

  const tmpVecA = new THREE.Vector3();
  const tmpVecB = new THREE.Vector3();
  const tmpUp = new THREE.Vector3(0, 1, 0);
  function positionCylinderBetween(mesh, p1, p2) {
    tmpVecA.subVectors(p2, p1);
    const len = Math.max(0.05, tmpVecA.length());
    mesh.position.copy(p1).addScaledVector(tmpVecA, 0.5);
    mesh.scale.set(1, len, 1);
    mesh.quaternion.setFromUnitVectors(tmpUp, tmpVecB.copy(tmpVecA).normalize());
  }

  // --- 地面の濃い白い走行軌跡リボン（本家1・2枚目スクショ風） ---
  const TRAIL_POINTS = 54;
  const trailHistory = [];
  function createTrailRibbon() {
    const positions = new Float32Array(TRAIL_POINTS * 2 * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const indices = [];
    for (let i = 0; i < TRAIL_POINTS - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    geo.setIndex(indices);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false
    }));
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }
  const trailRibbonL = createTrailRibbon();
  const trailRibbonR = createTrailRibbon();

  function updateTrailMeshes() {
    if (trailHistory.length < 2) {
      trailRibbonL.visible = false;
      trailRibbonR.visible = false;
      return;
    }
    trailRibbonL.visible = true;
    trailRibbonR.visible = true;
    const isBoostTrail = boosting || fishBoostTimer > 0 || forwardSpeed > 26;
    const trailHex = boosting
      ? (tierOf(save.upgrades.rocket) >= 3 ? 0xc2f8ff : 0xffffff)
      : fishBoostTimer > 0
        ? 0xd6fcff
        : 0xf8fbff;
    trailRibbonL.material.color.setHex(trailHex);
    trailRibbonR.material.color.setHex(trailHex);
    trailRibbonL.material.opacity = isBoostTrail ? 0.84 : 0.60;
    trailRibbonR.material.opacity = isBoostTrail ? 0.84 : 0.60;

    const posL = trailRibbonL.geometry.attributes.position.array;
    const posR = trailRibbonR.geometry.attributes.position.array;
    const count = trailHistory.length;

    for (let i = 0; i < TRAIL_POINTS; i++) {
      const src = trailHistory[Math.min(count - 1, i)];
      const fade = 1 - i / (TRAIL_POINTS - 1);
      const halfW = (isBoostTrail ? 0.44 : 0.28) * Math.max(0.06, fade);
      const baseIdx = i * 6;
      const lx = src.x - 0.62;
      const rx = src.x + 0.62;
      posL[baseIdx] = lx - halfW; posL[baseIdx + 1] = src.y; posL[baseIdx + 2] = src.z;
      posL[baseIdx + 3] = lx + halfW; posL[baseIdx + 4] = src.y; posL[baseIdx + 5] = src.z;
      posR[baseIdx] = rx - halfW; posR[baseIdx + 1] = src.y; posR[baseIdx + 2] = src.z;
      posR[baseIdx + 3] = rx + halfW; posR[baseIdx + 4] = src.y; posR[baseIdx + 5] = src.z;
    }
    trailRibbonL.geometry.attributes.position.needsUpdate = true;
    trailRibbonR.geometry.attributes.position.needsUpdate = true;
  }

  // --- 3D 桜の花びらパーティクル ---
  const PETAL_COUNT = 110;
  const petalPositions = new Float32Array(PETAL_COUNT * 3);
  const petalVel = [];
  for (let i = 0; i < PETAL_COUNT; i++) {
    petalPositions[i * 3] = (Math.random() - 0.5) * 58;
    petalPositions[i * 3 + 1] = Math.random() * 18;
    petalPositions[i * 3 + 2] = -Math.random() * 90;
    petalVel.push({ vx: -1.3 - Math.random() * 1.6, vy: -1.1 - Math.random() * 1.3 });
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
  const petalPoints = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({ color: 0xffc0d4, size: 0.34, transparent: true, opacity: 0.82, depthWrite: false })
  );
  scene.add(petalPoints);

  // --- 3D 車両・ランドマークビルダー ---
  function createVehicle3D(kind) {
    const g = new THREE.Group();
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.8 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x3b5a78, metalness: 0.5, roughness: 0.2 });

    if (kind === 'police') {
      const lower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.72, 2.05), new THREE.MeshStandardMaterial({ color: 0x1d242e, roughness: 0.4 }));
      lower.position.y = 0.62;
      const upper = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.46, 2.0), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));
      upper.position.y = 1.18;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.72, 1.85), glassMat);
      cabin.position.set(-0.1, 1.68, 0);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 1.8), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      roof.position.set(-0.1, 2.06, 0);
      const siren = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.85), new THREE.MeshBasicMaterial({ color: 0xff2b38 }));
      siren.position.set(-0.1, 2.24, 0);
      g.add(lower, upper, cabin, roof, siren);
      g.userData.siren = siren;
    } else if (kind === 'fire') {
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.75, 2.35), new THREE.MeshStandardMaterial({ color: 0xe02828, roughness: 0.35 }));
      body.position.y = 1.25;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(5.86, 0.26, 2.38), new THREE.MeshStandardMaterial({ color: 0xffe44d }));
      stripe.position.y = 0.95;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.82, 2.2), glassMat);
      cab.position.set(1.95, 1.75, 0);
      const ladder = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.24, 0.85), new THREE.MeshStandardMaterial({ color: 0xd8e0e8, metalness: 0.7, roughness: 0.3 }));
      ladder.position.set(-0.5, 2.32, 0);
      ladder.rotation.z = 0.12;
      g.add(body, stripe, cab, ladder);
    } else {
      // 救急車（本家4枚目スクショ風）
      const body = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.75, 2.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 }));
      body.position.y = 1.22;
      const band = new THREE.Mesh(new THREE.BoxGeometry(5.04, 0.24, 2.24), new THREE.MeshStandardMaterial({ color: 0xe53935 }));
      band.position.y = 1.05;
      const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.22, 2.26), new THREE.MeshBasicMaterial({ color: 0xe53935 }));
      crossH.position.set(-0.5, 1.62, 0);
      const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.75, 2.26), new THREE.MeshBasicMaterial({ color: 0xe53935 }));
      crossV.position.set(-0.5, 1.62, 0);
      const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 2.05), glassMat);
      cab.position.set(1.85, 1.55, 0);
      g.add(body, band, crossH, crossV, cab);
    }

    [-1.45, 1.45].forEach((wx) => {
      [-1.05, 1.05].forEach((wz) => {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 10), wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.42, wz);
        g.add(w);
      });
    });
    return g;
  }

  function createCommuterTrain3D() {
    // 踏切を横切る3両編成の日本風通勤電車
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe8eef5, metalness: 0.35, roughness: 0.3 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xe8483c, roughness: 0.35 });
    const winMat = new THREE.MeshStandardMaterial({ color: 0x385878, metalness: 0.45, roughness: 0.2 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x7c8794, roughness: 0.6 });

    for (let c = -1; c <= 1; c++) {
      const car = new THREE.Group();
      car.position.x = c * 11.4;
      const box = new THREE.Mesh(new THREE.BoxGeometry(10.8, 3.2, 3.1), bodyMat);
      box.position.y = 1.9;
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(10.86, 0.55, 3.16), stripeMat);
      stripe.position.y = 1.55;
      const win = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.95, 3.14), winMat);
      win.position.y = 2.45;
      const roof = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.32, 2.8), roofMat);
      roof.position.y = 3.62;
      car.add(box, stripe, win, roof);
      g.add(car);
    }
    return g;
  }

  function createFerrisWheel3D() {
    const g = new THREE.Group();
    const standMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, roughness: 0.4 });
    [-4.5, 4.5].forEach((sx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 22, 8), standMat);
      leg.position.set(sx, 10, 0);
      leg.rotation.z = sx > 0 ? 0.22 : -0.22;
      g.add(leg);
    });
    const wheel = new THREE.Group();
    wheel.position.set(0, 20, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.45, 8, 32), standMat);
    wheel.add(rim);
    const gondolaCols = [0xff5a5f, 0xffd43b, 0x38d9ff, 0x51cf66, 0xff77c8, 0x9775fa];
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 27, 6), standMat);
      spoke.rotation.z = a;
      wheel.add(spoke);
      const pod = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 1.8, 1.6),
        new THREE.MeshStandardMaterial({ color: gondolaCols[i % gondolaCols.length], roughness: 0.35 })
      );
      pod.position.set(Math.cos(a) * 13.5, Math.sin(a) * 13.5, 0);
      wheel.add(pod);
    }
    g.add(wheel);
    return { group: g, rotor: wheel };
  }

  function createWindmill3D() {
    const g = new THREE.Group();
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 4.4, 16, 8),
      new THREE.MeshStandardMaterial({ color: 0xc9935b, roughness: 0.75 })
    );
    tower.position.y = 8;
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(2.7, 3.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x7c4a24, roughness: 0.7 })
    );
    cap.position.y = 17.5;
    g.add(tower, cap);

    const rotor = new THREE.Group();
    rotor.position.set(0, 14.5, 2.6);
    const sailMat = new THREE.MeshStandardMaterial({ color: 0xf4e8d4, roughness: 0.65 });
    const sparMat = new THREE.MeshStandardMaterial({ color: 0x6b3f1d, roughness: 0.8 });
    for (let i = 0; i < 4; i++) {
      const arm = new THREE.Group();
      arm.rotation.z = (i / 4) * Math.PI * 2;
      const spar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 11.5, 0.28), sparMat);
      spar.position.y = 5.6;
      const sail = new THREE.Mesh(new THREE.BoxGeometry(2.3, 8.8, 0.12), sailMat);
      sail.position.set(0.95, 6.2, 0.08);
      arm.add(spar, sail);
      rotor.add(arm);
    }
    g.add(rotor);
    return { group: g, rotor };
  }

  // --- コース要素データ ---
  let obstacles = [];
  let ramps = [];
  let cones = [];
  let pickups = [];
  let speedStrips = [];
  let distanceGates = [];
  let trainCrossings = [];
  let rotatingLandmarks = [];
  let flashingSirens = [];
  let flyingCones = [];
  let rivalEntities = [];
  let bestFlagObj = null;
  let passedBestThisRun = false;

  // --- 1,000m 4ゾーン大仕掛け街中ワールド構築 ---
  function buildWorld() {
    while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
    obstacles = [];
    ramps = [];
    cones = [];
    pickups = [];
    speedStrips = [];
    distanceGates = [];
    trainCrossings = [];
    rotatingLandmarks = [];
    flashingSirens = [];
    flyingCones = [];
    rivalEntities = [];
    bestFlagObj = null;

    stageGoalM = 1000 + (save.stage - 1) * 350;
    courseSeed = save.stage * 29 + save.courseIdx * 97;
    const c = COURSES[save.courseIdx];

    buildBackdrop();

    // 1. 立体3D起伏地形メッシュ（有効幅±16.5m＋すり鉢バンク・全長1,180m+）
    const totalLen = stageGoalM + 190;
    const startOffset = 34;
    const segX = 44;
    const segZ = Math.min(340, Math.round(totalLen / 3.4));
    const terrainGeo = new THREE.PlaneGeometry(92, totalLen, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const colAsph = new THREE.Color(c.asphalt);
    const colCurb = new THREE.Color(0xe0ddd5);
    const colPlaza = new THREE.Color(c.plaza);
    const colHill = new THREE.Color(c.hill);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const localZ = posAttr.getZ(i);
      // 上面法線(+Y)を維持する平行移動
      const worldZ = localZ - (totalLen * 0.5 - startOffset);
      const dist = -worldZ;
      const vy = getTerrainY(vx, dist);
      posAttr.setXYZ(i, vx, vy, worldZ);

      const ax = Math.abs(vx);
      const isIntersectionPlaza = Math.abs(dist - 390) < 38;
      if (isIntersectionPlaza && ax < 17.5) tmpCol.copy(colPlaza);
      else if (ax < 7.8) tmpCol.copy(colAsph);
      else if (ax < 8.6) tmpCol.copy(colCurb);
      else if (ax < 16.5) tmpCol.copy(colPlaza);
      else tmpCol.copy(colHill);

      const slp = getSlopeDZ(vx, dist);
      const shade = Math.max(0.86, Math.min(1.13, 1.0 + slp * 0.55));
      tmpCol.multiplyScalar(shade);
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    worldGroup.add(new THREE.Mesh(
      terrainGeo,
      new THREE.MeshLambertMaterial({ vertexColors: true, map: groundDetailTex })
    ));

    // 大通りの中央破線＆横断歩道
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xf4f7fa, transparent: true, opacity: 0.84, depthWrite: false });
    for (let d = 10; d < stageGoalM + 30; d += 15) {
      if (Math.abs(d - 390) < 30 || Math.abs(d - 660) < 12) continue;
      const y1 = getTerrainY(0, d - 3.0);
      const y2 = getTerrainY(0, d + 3.0);
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 6.0), lineMat);
      dash.position.set(0, (y1 + y2) * 0.5 + 0.06, -d);
      dash.rotation.x = -Math.PI / 2 + Math.atan2(y2 - y1, 6.0);
      worldGroup.add(dash);
    }

    // 2. 距離ゲート（250m / 500m / 750m ...）
    const gatePalettes = [
      ['#2ec4ff', '#1b6ef3'],
      ['#ff9f1c', '#ff595e'],
      ['#20c997', '#15803d'],
      ['#a855f7', '#ec4899']
    ];
    for (let gd = 250; gd < stageGoalM - 80; gd += 250) {
      const gy = getTerrainY(0, gd);
      const pal = gatePalettes[(Math.round(gd / 250) - 1) % gatePalettes.length];
      const gg = new THREE.Group();
      const span = 15.5;
      const pMat = new THREE.MeshStandardMaterial({ color: pal[1], roughness: 0.35 });
      [-span, span].forEach((px) => {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 10.5, 10), pMat);
        pil.position.set(px, 5.2, 0);
        gg.add(pil);
      });
      const sign = new THREE.Mesh(
        new THREE.BoxGeometry(span * 2 + 1.0, 2.5, 0.6),
        new THREE.MeshBasicMaterial({ map: makeBannerTexture(`${gd}m GATE`, pal[0], pal[1]) })
      );
      sign.position.set(0, 9.6, 0);
      gg.add(sign);
      gg.position.set(0, gy, -gd);
      worldGroup.add(gg);
      distanceGates.push({ dist: gd, passed: false });
    }

    // 3. 建物・街並みファサードキャッシュ
    const facadeCache = [];
    for (let k = 0; k < 8; k++) {
      const wCol = c.buildingPalette[k % c.buildingPalette.length];
      const aCol = c.awningPalette[k % c.awningPalette.length];
      const isKon = k === 7;
      const fl = isKon ? 1 : (k % 3 === 0 ? 4 : k % 3 === 1 ? 3 : 2);
      facadeCache.push({
        mat: new THREE.MeshLambertMaterial({ map: makeBuildingFacadeTexture(wCol, aCol, fl, isKon) }),
        roofMat: new THREE.MeshLambertMaterial({ color: isKon ? 0xeef3f7 : 0xb8b2a6 }),
        floors: fl,
        isKon
      });
    }

    // コース両脇の街並み建物＋遠景ビルシルエット＋木々（密度アップ＆単調さ解消）
    const silhouetteMat = new THREE.MeshLambertMaterial({ color: 0xaab9c7 });
    const treeTrunkMat = new THREE.MeshLambertMaterial({ color: 0x7c5434 });
    const treeLeafMat = new THREE.MeshLambertMaterial({ color: 0x6ba059 });
    const sakuraMat = new THREE.MeshBasicMaterial({ map: textures.sakura, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide });
    const planterMat = new THREE.MeshLambertMaterial({ color: 0x9aa3ad });

    for (let d = 16; d < stageGoalM + 40; d += 22) {
      [-1, 1].forEach((side) => {
        // 交差点・踏切・観覧車/風車の正面は空けて視界を広くする
        if (Math.abs(d - 390) < 28 && side === 1) return;
        if (Math.abs(d - 660) < 22) return;

        // 沿道の街中ビル（x = ±19..24）
        const bx = side * (19.5 + seededRand(courseSeed + d * 2 + side) * 4.5);
        const tpl = facadeCache[Math.floor(seededRand(courseSeed + d * 5 + side) * facadeCache.length)];
        const bw = tpl.isKon ? 8.0 : (6.0 + seededRand(d + side) * 3.2);
        const bd = tpl.isKon ? 6.2 : (6.0 + seededRand(d * 3 + side) * 3.2);
        const bh = tpl.isKon ? 4.4 : (tpl.floors * 3.4 + (d > 250 && d < 550 ? 6.0 : 1.0));
        const by = getTerrainY(bx, d);

        const bMesh = new THREE.Mesh(
          new THREE.BoxGeometry(bw, bh, bd),
          [tpl.mat, tpl.mat, tpl.roofMat, tpl.roofMat, tpl.mat, tpl.mat]
        );
        bMesh.position.set(bx, by + bh * 0.5 - 1.2, -d);
        worldGroup.add(bMesh);
        obstacles.push({ x: bx, dist: d, halfW: bw * 0.5, halfD: bd * 0.5, maxY: bh });

        // さらに外側の遠景高層ビルシルエット＆丘の木々
        const farX = side * (32 + seededRand(d * 7 + side) * 11);
        const farY = getTerrainY(farX, d);
        if (seededRand(d * 9 + side) > 0.35) {
          const fh = 14 + seededRand(d * 11 + side) * 24;
          const fb = new THREE.Mesh(new THREE.BoxGeometry(7.5, fh, 7.5), silhouetteMat);
          fb.position.set(farX, farY + fh * 0.5 - 2, -d);
          worldGroup.add(fb);
        } else {
          const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.45, 2.6, 6), treeTrunkMat);
          trunk.position.set(farX, farY + 1.0, -d);
          const crown = new THREE.Mesh(new THREE.ConeGeometry(2.6, 5.2, 7), treeLeafMat);
          crown.position.set(farX, farY + 4.4, -d);
          worldGroup.add(trunk, crown);
        }

        // 序盤(0〜250m)の商店街：自販機＆桜並木
        if (d < 260 && seededRand(d * 4 + side) > 0.42) {
          const sx = side * 12.2;
          const sy = getTerrainY(sx, d);
          const planter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 2.0), planterMat);
          planter.position.set(sx, sy + 0.14, -d);
          const tree = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.1), sakuraMat);
          tree.position.set(sx, sy + 3.0, -d);
          worldGroup.add(planter, tree);
        }
        if (d < 250 && d % 44 === 16) {
          const vx = side * 14.2;
          const vm = new THREE.Mesh(
            new THREE.PlaneGeometry(1.85, 1.8),
            new THREE.MeshBasicMaterial({ map: textures.vending, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
          );
          vm.position.set(vx, getTerrainY(vx, d) + 0.88, -d + 1.5);
          worldGroup.add(vm);
        }
      });
    }

    // 4. 序盤(0〜250m)：頭上のカラフル電飾ガーランド＆道路標識
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c6875, metalness: 0.5, roughness: 0.5 });
    const bulbCols = [0xff595e, 0xffca3a, 0x38d9ff, 0x8ac926, 0xff77c8];
    const bulbGeo = new THREE.SphereGeometry(0.28, 8, 6);
    for (let d = 24; d <= 235; d += 52) {
      const span = 14.0;
      const yL = getTerrainY(-span, d);
      const yR = getTerrainY(span, d);
      const h = 8.4;
      [-1, 1].forEach((s) => {
        const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, h, 8), poleMat);
        pil.position.set(s * span, (s < 0 ? yL : yR) + h * 0.5 - 0.3, -d);
        worldGroup.add(pil);
      });
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const wx = -span + t * span * 2;
        const wy = yL * (1 - t) + yR * t + h - 0.45 - Math.sin(t * Math.PI) * 1.55;
        pts.push(new THREE.Vector3(wx, wy, -d));
        if (i > 0 && i < 14) {
          const b = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: bulbCols[i % bulbCols.length] }));
          b.position.set(wx, wy - 0.25, -d);
          worldGroup.add(b);
        }
      }
      worldGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x2d3748 })));

      // 注意標識（本家1枚目右スクショ風）
      const signX = (d % 104 === 24 ? 1 : -1) * 9.5;
      const sy = getTerrainY(signX, d + 14);
      const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.8, 6), poleMat);
      sPole.position.set(signX, sy + 1.4, -(d + 14));
      const sBoard = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 1.4),
        new THREE.MeshBasicMaterial({ map: cautionSignTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
      );
      sBoard.position.set(signX, sy + 2.8, -(d + 14));
      worldGroup.add(sPole, sBoard);
    }

    // 5. 中盤①（250〜550m）：交差点＆巨大曲面高層ガラスビル＋パトカー・消防車・救急車！
    const towerD = 390;
    const towerY = getTerrainY(0, towerD);
    const towerGroup = new THREE.Group();
    const towerMain = new THREE.Mesh(
      new THREE.CylinderGeometry(4.8, 5.1, 44, 24),
      new THREE.MeshLambertMaterial({ map: glassTowerTex })
    );
    towerMain.position.y = 22;
    const towerCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4, 4.4, 10, 16),
      new THREE.MeshLambertMaterial({ map: glassTowerTex })
    );
    towerCrown.position.y = 48;
    const towerBase = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.8, 1.2, 24),
      new THREE.MeshLambertMaterial({ color: 0xd0d8e0 })
    );
    towerBase.position.y = 0.5;
    towerGroup.add(towerBase, towerMain, towerCrown);
    towerGroup.position.set(0, towerY, -towerD);
    worldGroup.add(towerGroup);
    // 左右に分岐して通り抜けられる中央ランドマーク当たり判定
    obstacles.push({ x: 0, dist: towerD, halfW: 5.1, halfD: 5.1, maxY: 50 });

    // 交差点に停まるパトカー・消防車・救急車＋STOP標識
    const vehicleSpecs = [
      { kind: 'police', x: 7.4, d: towerD - 14, rotY: 0.15 },
      { kind: 'fire', x: -8.6, d: towerD - 10, rotY: -0.22 },
      { kind: 'ambulance', x: -7.5, d: towerD + 26, rotY: 0.35 }
    ];
    vehicleSpecs.forEach((vs) => {
      const veh = createVehicle3D(vs.kind);
      veh.position.set(vs.x, getTerrainY(vs.x, vs.d), -vs.d);
      veh.rotation.y = vs.rotY;
      worldGroup.add(veh);
      if (veh.userData.siren) flashingSirens.push(veh.userData.siren);
      obstacles.push({ x: vs.x, dist: vs.d, halfW: 2.3, halfD: 1.5, maxY: 2.5 });
    });

    // STOP標識（本家2枚目スクショ風）
    const stopY = getTerrainY(0, towerD - 12);
    const stopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 6), poleMat);
    stopPole.position.set(0, stopY + 1.6, -(towerD - 12));
    const stopFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 1.6),
      new THREE.MeshBasicMaterial({ map: stopSignTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
    );
    stopFace.position.set(0, stopY + 3.2, -(towerD - 12));
    worldGroup.add(stopPole, stopFace);

    // 6. つるつるタイル加速床（全ゾーン＋巨大ビル左右の分岐ルート）
    const stripMat = new THREE.MeshBasicMaterial({ map: speedStripTex, transparent: true, opacity: 0.86, side: THREE.DoubleSide, depthWrite: false });
    const stripPlans = [
      { x: -9.5, d: 115, len: 26 },
      { x: 9.5, d: 205, len: 26 },
      { x: -10.5, d: 390, len: 42 },
      { x: 10.5, d: 390, len: 42 },
      { x: -8.0, d: 530, len: 28 },
      { x: 8.5, d: 790, len: 30 },
      { x: 0.0, d: 905, len: 34 }
    ];
    stripPlans.forEach((sp) => {
      if (sp.d > stageGoalM - 30) return;
      const geo = new THREE.PlaneGeometry(4.2, sp.len, 2, 12);
      geo.rotateX(-Math.PI / 2);
      const pa = geo.attributes.position;
      for (let i = 0; i < pa.count; i++) {
        const vx = sp.x + pa.getX(i);
        const vz = -(sp.d + pa.getZ(i));
        pa.setXYZ(i, vx, getTerrainY(vx, -vz) + 0.08, vz);
      }
      worldGroup.add(new THREE.Mesh(geo, stripMat));
      speedStrips.push({ x: sp.x, dStart: sp.d - sp.len * 0.5, dEnd: sp.d + sp.len * 0.5, halfW: 2.3 });
    });

    // 7. 3D ジャンプ台ビルダー（通常木製＆踏切前の黄色×黒ストライプ）
    function addRamp3D(rx, rd, halfW = 2.0, len = 5.0, height = 1.65, isTrainJump = false) {
      const rl = len * 0.5;
      const geo = new THREE.BufferGeometry();
      const verts = new Float32Array([
        -halfW, 0, rl,   halfW, 0, rl,   halfW, height, -rl,
        -halfW, 0, rl,   halfW, height, -rl, -halfW, height, -rl,
        -halfW, 0, -rl, -halfW, height, -rl, halfW, height, -rl,
        -halfW, 0, -rl,  halfW, height, -rl, halfW, 0, -rl,
        -halfW, 0, rl,  -halfW, height, -rl, -halfW, 0, -rl,
         halfW, 0, rl,   halfW, 0, -rl,   halfW, height, -rl
      ]);
      const uvs = new Float32Array([
        0, 0, 1, 0, 1, 1,  0, 0, 1, 1, 0, 1,
        0, 0, 0, 1, 1, 1,  0, 0, 1, 1, 1, 0,
        0, 0, 1, 1, 1, 0,  0, 0, 1, 0, 1, 1
      ]);
      geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: isTrainJump ? hazardRampTex : rampTex }));
      mesh.position.set(rx, getTerrainY(rx, rd) - 0.05, -rd);
      worldGroup.add(mesh);
      ramps.push({ x: rx, dist: rd, halfW: halfW + 0.65, isTrainJump, used: false });
    }

    // 8. 中盤②（550〜850m）：踏切＆横切る電車飛び越え＋くぐり抜け歩道橋＋回転観覧車＆風車！
    const trainDist = 660;
    const trainY = getTerrainY(0, trainDist);
    // 線路＋枕木＋踏切ゲート
    const railMat = new THREE.MeshStandardMaterial({ color: 0x454f5e, metalness: 0.7, roughness: 0.35 });
    [-1.1, 1.1].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(58, 0.16, 0.24), railMat);
      rail.position.set(0, trainY + 0.08, -(trainDist + rz));
      worldGroup.add(rail);
    });
    const gateMat = new THREE.MeshStandardMaterial({ color: 0xffd426, roughness: 0.4 });
    [-15.5, 15.5].forEach((gx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.6, 8), gateMat);
      post.position.set(gx, trainY + 1.8, -(trainDist - 2.6));
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2b38 }));
      light.position.set(gx, trainY + 3.5, -(trainDist - 2.6));
      flashingSirens.push(light);
      worldGroup.add(post, light);
    });

    // 電車本体（横切るアニメ付き）
    const trainMesh = createCommuterTrain3D();
    trainMesh.position.set(0, trainY, -trainDist);
    worldGroup.add(trainMesh);
    trainCrossings.push({ dist: trainDist, mesh: trainMesh, halfD: 1.9, height: 3.7, phase: 0.4, cleared: false });

    // 電車の手前に黄色×黒ストライプの大ジャンプ台（中央＋左右どこからでも飛び越えやすい！）
    addRamp3D(0, trainDist - 13.5, 4.4, 6.2, 2.2, true);
    addRamp3D(-10.5, trainDist - 13.5, 2.8, 5.8, 2.1, true);
    addRamp3D(10.5, trainDist - 13.5, 2.8, 5.8, 2.1, true);

    // くぐり抜けられる歩道橋（745m）
    const bridgeD = 745;
    const bridgeY = getTerrainY(0, bridgeD);
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xdce5ee, roughness: 0.45 });
    const bridgeGlass = new THREE.MeshStandardMaterial({ color: 0x60c6ff, transparent: true, opacity: 0.58 });
    [-16.2, 16.2].forEach((bx) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.2, 3.6), bridgeMat);
      pier.position.set(bx, bridgeY + 3.4, -bridgeD);
      worldGroup.add(pier);
    });
    const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(33.8, 0.85, 4.2), bridgeMat);
    bridgeDeck.position.set(0, bridgeY + 6.8, -bridgeD);
    const bridgeRailF = new THREE.Mesh(new THREE.BoxGeometry(33.4, 1.35, 0.2), bridgeGlass);
    bridgeRailF.position.set(0, bridgeY + 7.8, -(bridgeD - 2.0));
    const bridgeRailB = bridgeRailF.clone();
    bridgeRailB.position.z = -(bridgeD + 2.0);
    worldGroup.add(bridgeDeck, bridgeRailF, bridgeRailB);

    // 遠景ランドマーク：回転する観覧車（右丘 615m）＆回転する風車（左丘 780m・本家1枚目オマージュ！）
    const ferris = createFerrisWheel3D();
    ferris.group.position.set(29, getTerrainY(29, 615) - 0.6, -615);
    ferris.group.rotation.y = -0.35;
    worldGroup.add(ferris.group);
    rotatingLandmarks.push({ rotor: ferris.rotor, speed: 0.35 });

    const windmill = createWindmill3D();
    windmill.group.position.set(-28, getTerrainY(-28, 780) - 0.6, -780);
    windmill.group.rotation.y = 0.38;
    worldGroup.add(windmill.group);
    rotatingLandmarks.push({ rotor: windmill.rotor, speed: -0.9 });

    // 9. 通常木製ジャンプ台（各ゾーン＋終盤850m〜連続ジャンプ台！）
    const normalRampCoords = [
      { x: 0, d: 78 },
      { x: -6.5, d: 165 },
      { x: 7.5, d: 285 },
      { x: -8.5, d: 465 },
      { x: 4.0, d: 565 },
      { x: 0, d: 845 },
      { x: -5.5, d: 895 },
      { x: 5.5, d: 940 }
    ];
    normalRampCoords.forEach((rc) => {
      if (rc.d < stageGoalM - 24) addRamp3D(rc.x, rc.d, 2.2, 5.0, 1.65, false);
    });
    // Stage 2以降の延長区間（1,000m〜）にも追加ジャンプ台
    for (let d = 1040; d < stageGoalM - 30; d += 85) {
      addRamp3D((seededRand(courseSeed + d) - 0.5) * 18, d, 2.2, 5.0, 1.65, false);
    }

    // 10. 終盤（850m〜ゴール）：祝祭フラッグ並木＆遠くから見える巨大ゴールゲート！
    const flagCols = [0xff595e, 0xffca3a, 0x38d9ff, 0x2ec4b6, 0xff77c8];
    for (let d = Math.max(845, stageGoalM - 155); d < stageGoalM - 12; d += 18) {
      [-14.5, 14.5].forEach((fx, fi) => {
        const fy = getTerrainY(fx, d);
        const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.2, 6), poleMat);
        fp.position.set(fx, fy + 2.6, -d);
        const pennant = new THREE.Mesh(
          new THREE.ConeGeometry(0.75, 2.0, 3),
          new THREE.MeshBasicMaterial({ color: flagCols[(Math.round(d / 18) + fi) % flagCols.length], side: THREE.DoubleSide })
        );
        pennant.rotation.z = fx > 0 ? Math.PI / 2 : -Math.PI / 2;
        pennant.position.set(fx + (fx > 0 ? -1.0 : 1.0), fy + 4.4, -d);
        worldGroup.add(fp, pennant);
      });
    }

    // 巨大チェッカーゴールゲート（遠くからでも圧巻の存在感）
    const goalY = getTerrainY(0, stageGoalM);
    const goalArch = new THREE.Group();
    const gSpan = 16.0;
    const gPillarMat = new THREE.MeshStandardMaterial({ color: 0xff4757, roughness: 0.3 });
    [-gSpan, gSpan].forEach((px) => {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 16.5, 12), gPillarMat);
      pil.position.set(px, 8.2, 0);
      goalArch.add(pil);
    });
    const gChecker = new THREE.Mesh(
      new THREE.BoxGeometry(gSpan * 2 + 2.0, 3.2, 0.9),
      new THREE.MeshBasicMaterial({ map: checkerTex })
    );
    gChecker.position.set(0, 15.0, 0);
    const gBanner = new THREE.Mesh(
      new THREE.BoxGeometry(16, 2.8, 1.0),
      new THREE.MeshBasicMaterial({ map: makeBannerTexture('GOAL!', '#ff7e57', '#ff3b47') })
    );
    gBanner.position.set(0, 18.2, 0);
    const finishStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(36, 4.4),
      new THREE.MeshBasicMaterial({ map: checkerTex, side: THREE.DoubleSide })
    );
    finishStrip.rotation.x = -Math.PI / 2;
    finishStrip.position.set(0, 0.12, 0);
    goalArch.add(gChecker, gBanner, finishStrip);
    goalArch.position.set(0, goalY, -stageGoalM);
    worldGroup.add(goalArch);

    // 11. 3D パイロン（ソリLv.3未満減速／Lv.3以上で3D吹き飛ばし突破）
    const coneOrangeMat = new THREE.MeshStandardMaterial({ color: 0xff4b24, roughness: 0.4 });
    const coneWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    const coneBaseMat = new THREE.MeshStandardMaterial({ color: 0x20262e, roughness: 0.7 });
    for (let d = 38; d < stageGoalM - 25; d += 28) {
      if (Math.abs(d - 390) < 20 || Math.abs(d - 660) < 22) continue;
      const cx = (seededRand(courseSeed + d * 9) - 0.5) * 24;
      if (ramps.some((rp) => Math.abs(cx - rp.x) < 4.5 && Math.abs(d - rp.dist) < 7)) continue;
      const cy = getTerrainY(cx, d);
      const cg = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 1.1), coneBaseMat);
      base.position.y = 0.08;
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.32, 10), coneOrangeMat);
      body.position.y = 0.78;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.34, 10), coneWhiteMat);
      band.position.y = 0.94;
      cg.add(base, body, band);
      cg.position.set(cx, cy, -d);
      worldGroup.add(cg);
      cones.push({ x: cx, dist: d, mesh: cg, hit: false });
    }

    // 12. コイン・ダイヤ・落ちている「魚」（加速ピックアップ）配置
    function addPickup(type, px, pd, extraY = 0) {
      if (obstacles.some((o) => Math.abs(px - o.x) < o.halfW + 1.4 && Math.abs(pd - o.dist) < o.halfD + 1.4)) return;
      const py = getTerrainY(px, pd) + (type === 'fish' ? 0.72 : 1.05) + extraY;
      const sz = type === 'fish' ? [1.75, 1.2] : type === 'diamond' ? [1.35, 1.2] : [1.15, 1.15];
      const sp = new THREE.Mesh(
        new THREE.PlaneGeometry(sz[0], sz[1]),
        new THREE.MeshBasicMaterial({ map: textures[type], transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
      );
      sp.position.set(px, py, -pd);
      worldGroup.add(sp);

      let halo = null;
      if (type === 'fish' || type === 'diamond') {
        halo = new THREE.Mesh(
          new THREE.RingGeometry(0.65, 0.92, 20),
          new THREE.MeshBasicMaterial({
            color: type === 'fish' ? 0x4ef0ff : 0x70cfff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.65,
            depthWrite: false
          })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.set(px, getTerrainY(px, pd) + 0.08, -pd);
        worldGroup.add(halo);
      }
      pickups.push({ type, x: px, y: py, baseY: py, dist: pd, mesh: sp, halo, taken: false, phase: Math.random() * Math.PI * 2 });
    }

    for (let d = 18; d < stageGoalM - 12; d += 12) {
      let laneX = Math.sin(d * 0.032 + courseSeed) * 10.5;
      if (Math.abs(d - 390) < 26) laneX = laneX >= 0 ? 10.5 : -10.5;
      const isDia = (d % 84 === 18);
      addPickup(isDia ? 'diamond' : 'coin', laneX, d);
      if (d % 24 === 6) addPickup('coin', -laneX * 0.8, d);
    }

    // 落ちている魚（約66mごとに街中に配置・拾うと気持ちよいミニ加速）
    for (let d = 54; d < stageGoalM - 30; d += 66) {
      let fx = (seededRand(courseSeed + d * 13.7) - 0.5) * 22;
      if (Math.abs(d - 390) < 24) fx = fx >= 0 ? 10.5 : -10.5;
      addPickup('fish', fx, d);
    }

    // 13. 自己ベスト旗（BEST xxxm）
    const bestM = save.bestByStage[save.stage] || 0;
    if (bestM >= 25 && bestM < stageGoalM - 10) {
      const bf = new THREE.Group();
      const bx = 9.2;
      const by = getTerrainY(bx, bestM);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.12, 5.2, 8),
        new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.7, roughness: 0.25 })
      );
      pole.position.y = 2.6;
      const flag = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 1.5),
        new THREE.MeshBasicMaterial({ map: makeBannerTexture(`BEST ${Math.round(bestM)}m`, '#ffe359', '#ff9f1c', '#4a2100'), side: THREE.DoubleSide })
      );
      flag.position.set(2.2, 4.4, 0);
      bf.add(pole, flag);
      bf.position.set(bx, by, -bestM);
      worldGroup.add(bf);
      bestFlagObj = { dist: bestM, group: bf };
    }

    // 14. ライバルアザラシ（新モフモフ赤ちゃんアザラシ背後素材を使用）
    const rivalDefs = [
      { name: 'しろまる', x: -3.2, dist: 4.5, baseSpeed: 15.5 + save.stage * 1.6, phase: 0.3, tint: 0xc8f0ff },
      { name: 'ももたん', x: 3.2, dist: 3.5, baseSpeed: 17.0 + save.stage * 1.7, phase: 2.1, tint: 0xffd2eb }
    ];
    rivalDefs.forEach((rd) => {
      const rg = new THREE.Group();
      const rm = new THREE.Mesh(
        new THREE.PlaneGeometry(1.42, 1.3),
        new THREE.MeshBasicMaterial({ map: textures.sealBack, color: rd.tint, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
      );
      rm.position.y = 0.85;
      rg.add(rm);
      rg.visible = save.rivalMode;
      worldGroup.add(rg);
      rivalEntities.push({ ...rd, group: rg });
    });

    rebuildSlingshotVisual();
    rebuildPlayerUpgrades();
  }

  // --- ゲーム状態（速度連動カービング物理＋カメラ回り込み演出） ---
  let state = 'idle'; // idle | aiming | playing | result
  let playerX = 0;
  let playerDist = 0;
  let playerY = 0;
  let forwardSpeed = 0; // スカラー進行速度（m/s）
  let heading = 0;      // 進行角（rad、最大 ±0.52 ≈ ±30°）
  let vy = 0;
  let pullRatio = 0;
  let aimAngle = 0;
  let launchOrbit = 0;  // 0 = 正面ホームカメラ → 1 = 背後追従カメラ
  let boostFuel = 1;
  let boosting = false;
  let fishBoostTimer = 0;
  let onSpeedStrip = false;
  let reaction = 'front';
  let reactionTimer = 0;
  let emote = '';
  let emoteTimer = 0;
  let squash = 0;
  let bouncePop = 0;
  let shake = 0;
  let runCoins = 0;
  let runDias = 0;
  let runFish = 0;
  let coinCombo = 0;
  let coinComboTimer = 0;
  let runTime = 0;
  let stallTime = 0;
  let elapsed = 0;
  let clearedStage = false;
  let lastPoseTime = 0;
  let lastBumpTime = -10;
  let boostSoundTick = 0;
  let trailSampleTick = 0;
  let floatTexts = [];
  let burst2D = [];

  function getPlayerRank() {
    let ahead = 0;
    rivalEntities.forEach((r) => { if (r.dist > playerDist) ahead += 1; });
    return ahead + 1;
  }

  function showHomeUI(visible) {
    homeHud.classList.toggle('hidden', !visible);
    rocketSlot.classList.toggle('hidden', !visible);
    launchHint.classList.toggle('hidden', !visible);
    upgradeBar.classList.toggle('hidden', !visible);
  }

  function resetRun(keepStage = true) {
    if (!keepStage) save.stage += 1;
    buildWorld();
    playerX = 0;
    playerDist = 0;
    playerY = 0;
    forwardSpeed = 0;
    heading = 0;
    vy = 0;
    pullRatio = 0;
    aimAngle = 0;
    launchOrbit = 0;
    boostFuel = 1;
    boosting = false;
    fishBoostTimer = 0;
    onSpeedStrip = false;
    reaction = 'front';
    reactionTimer = 0;
    emote = '';
    emoteTimer = 0;
    runCoins = 0;
    runDias = 0;
    runFish = 0;
    coinCombo = 0;
    coinComboTimer = 0;
    runTime = 0;
    stallTime = 0;
    clearedStage = false;
    passedBestThisRun = false;
    state = 'idle';
    trailHistory.length = 0;
    flyingCones.length = 0;
    floatTexts = [];
    burst2D = [];

    showHomeUI(true);
    playHud.classList.add('hidden');
    powerToast.classList.add('hidden');
    stallHint.classList.add('hidden');
    resultModal.classList.add('hidden');

    // 正面ホームカメラへ即配置（アザラシの正面笑顔＋進化ソリを中央に見せる構図）
    const gY = getTerrainY(0, 0);
    camera.position.set(0, gY + 2.25, -5.8);
    camera.lookAt(0, gY + 0.85, 0.4);
    camera.fov = 52;
    camera.updateProjectionMatrix();
    updateHUD();
  }

  function updateHUD() {
    stageNumEl.textContent = save.stage;
    courseBtn.textContent = `🗺 ${COURSES[save.courseIdx].name} ▾`;
    rivalBtn.textContent = `🏁 ライバル: ${save.rivalMode ? 'ON' : 'OFF'}`;
    rivalBtn.classList.toggle('active', save.rivalMode);
    soundBtn.textContent = save.sound ? '🔊' : '🔇';
    playSoundBtn.textContent = save.sound ? '🔊' : '🔇';
    coinCountEl.textContent = save.coins.toLocaleString();
    diamondCountEl.textContent = save.diamonds.toLocaleString();

    const distM = Math.max(0, Math.round(playerDist));
    const pct = Math.min(100, (distM / Math.max(1, stageGoalM)) * 100);
    distTextEl.textContent = `${distM}m`;
    progressFillEl.style.height = `${pct}%`;
    progressKnobEl.style.bottom = `${pct}%`;
    progressPctEl.textContent = `${Math.round(pct)}%`;

    const bestM = save.bestByStage[save.stage] || 0;
    if (bestM >= 15 && bestM < stageGoalM) {
      const bestPct = Math.min(98, (bestM / stageGoalM) * 100);
      bestMarkerEl.classList.remove('hidden');
      bestMarkerEl.style.bottom = `${bestPct}%`;
    } else {
      bestMarkerEl.classList.add('hidden');
    }

    speedBadgeEl.textContent = `${Math.round(forwardSpeed * 3.6)} km/h`;

    if (save.rivalMode && state === 'playing') {
      rankBadgeEl.classList.remove('hidden');
      rankBadgeEl.textContent = `${getPlayerRank()}位 / ${rivalEntities.length + 1}`;
    } else {
      rankBadgeEl.classList.add('hidden');
    }

    if (coinCombo >= 2 && coinComboTimer > 0 && state === 'playing') {
      comboBadgeEl.classList.remove('hidden');
      comboBadgeEl.textContent = `🔥 x${coinCombo}`;
    } else {
      comboBadgeEl.classList.add('hidden');
    }

    const dashOffset = 276.46 * (1 - boostFuel);
    boostRing.style.strokeDashoffset = `${dashOffset}`;
    boostBtn.classList.toggle('ready', boostFuel > 0.15 && !boosting);

    // 各強化カード（レベルバッジ・ティア名・5マス進化ゲージ・コスト）更新
    ['slingshot', 'sled', 'income', 'rocket'].forEach((t) => {
      const lv = save.upgrades[t];
      const tier = tierOf(lv);
      const pips = pipCountOf(lv);
      const c = costOf(t);
      const isDia = t === 'rocket';
      document.getElementById(`lv-${t}`).textContent = `${lv}`;
      document.getElementById(`cost-${t}`).textContent = `${c}`;
      document.getElementById(`tier-${t}`).textContent = TIER_NAMES[t][tier - 1];
      const pipNodes = document.querySelectorAll(`#pips-${t} i`);
      pipNodes.forEach((el, idx) => el.classList.toggle('filled', idx < pips));
      const card = document.querySelector(`.upg-card[data-type="${t}"]`);
      card.classList.remove('tier-1', 'tier-2', 'tier-3', 'tier-4');
      card.classList.add(`tier-${tier}`);
      const afford = isDia ? save.diamonds >= c : save.coins >= c;
      card.classList.toggle('disabled', !afford);
    });
  }

  function addFloat(x, y, text, color = '#fff') {
    floatTexts.push({ x, y, text, color, vy: -52, life: 0.95, maxLife: 0.95 });
  }
  function spawnBurst2D(x, y, color, count = 16) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 55 + Math.random() * 190;
      burst2D.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 45,
        r: 2.6 + Math.random() * 4.2,
        life: 0.34 + Math.random() * 0.34,
        maxLife: 0.68,
        color
      });
    }
  }
  function showEmote(txt, dur = 0.7) {
    emote = txt;
    emoteTimer = dur;
  }

  // --- コース選択モーダル ---
  function renderCourseModal() {
    courseList.innerHTML = '';
    COURSES.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `course-item ${idx === save.courseIdx ? 'selected' : ''}`;
      btn.innerHTML = `<div><strong>${c.name}</strong><small>${c.desc}</small></div><span class="course-badge">${idx === save.courseIdx ? '選択中' : 'えらぶ'}</span>`;
      btn.addEventListener('click', () => {
        unlockAudio();
        save.courseIdx = idx;
        persist();
        if (state === 'idle' || state === 'result') buildWorld();
        renderCourseModal();
        updateHUD();
        tone(560, 0.08, 'triangle', 0.07, 140);
      });
      courseList.appendChild(btn);
    });
  }

  // --- 強化カードイベント（5マス満タンで次ティア進化！） ---
  document.querySelectorAll('.upg-card').forEach((card) => {
    card.addEventListener('click', () => {
      unlockAudio();
      if (state !== 'idle') return;
      const t = card.dataset.type;
      const c = costOf(t);
      if (t === 'rocket') {
        if (save.diamonds < c) {
          addFloat(W * 0.5, H * 0.52, 'ダイヤが足りないよ', '#7ce7ff');
          return tone(200, 0.1, 'sawtooth', 0.05);
        }
        save.diamonds -= c;
      } else {
        if (save.coins < c) {
          addFloat(W * 0.5, H * 0.52, 'コインが足りないよ', '#ffd85a');
          return tone(200, 0.1, 'sawtooth', 0.05);
        }
        save.coins -= c;
      }
      const prevTier = tierOf(save.upgrades[t]);
      save.upgrades[t] += 1;
      const newTier = tierOf(save.upgrades[t]);
      const evolved = newTier > prevTier;

      rebuildSlingshotVisual();
      rebuildPlayerUpgrades();
      bouncePop = 1.0;
      reaction = 'banzai';
      reactionTimer = 1.0;
      showEmote(evolved ? '🌟' : '✨', 0.95);
      spawnBurst2D(W * 0.5, H * 0.48, evolved ? '#ffe852' : '#7ae8ff', evolved ? 34 : 20);
      addFloat(
        W * 0.5,
        H * 0.24,
        evolved ? `✨ 進化！${TIER_NAMES[t][newTier - 1]}！` : `${TIER_NAMES[t][newTier - 1]} Lv.${save.upgrades[t]}!`,
        evolved ? '#ffe659' : '#fff49c'
      );
      playFanfare(evolved ? 'evolve' : 'upgrade');
      persist();
      updateHUD();
    });
  });

  courseBtn.addEventListener('click', () => {
    unlockAudio();
    renderCourseModal();
    courseModal.classList.remove('hidden');
  });
  closeCourseBtn.addEventListener('click', () => courseModal.classList.add('hidden'));
  resetSaveBtn.addEventListener('click', () => {
    if (window.confirm('コイン・ダイヤ・強化レベルを初期状態に戻しますか？')) {
      save = structuredClone(defaultSave);
      persist();
      courseModal.classList.add('hidden');
      resetRun(true);
    }
  });

  rivalBtn.addEventListener('click', () => {
    unlockAudio();
    save.rivalMode = !save.rivalMode;
    rivalEntities.forEach((r) => { r.group.visible = save.rivalMode; });
    persist();
    tone(save.rivalMode ? 620 : 380, 0.08, 'triangle', 0.07);
    updateHUD();
  });

  const toggleSound = () => {
    save.sound = !save.sound;
    if (save.sound) { unlockAudio(); tone(640, 0.07, 'sine', 0.06); }
    persist();
    updateHUD();
  };
  soundBtn.addEventListener('click', toggleSound);
  playSoundBtn.addEventListener('click', toggleSound);
  playRetryBtn.addEventListener('click', () => {
    unlockAudio();
    if (state === 'playing') resetRun(true);
  });

  // --- 発射（正面カメラ→背後カメラへ滑らかに回り込み！） ---
  function doLaunch(power = 0.94, angle = 0) {
    unlockAudio();
    const s = stats();
    const ratio = Math.max(0.5, Math.min(1, power));
    forwardSpeed = s.launchSpeed * (0.68 + ratio * 0.32);
    heading = Math.max(-0.42, Math.min(0.42, angle));
    playerY = 0.25;
    vy = 2.8 + ratio * 1.8;
    launchOrbit = 0;
    state = 'playing';
    runTime = 0;
    stallTime = 0;
    pullRatio = 0;
    aimAngle = 0;
    reaction = 'banzai';
    reactionTimer = 1.05;
    showEmote('🎉', 0.9);
    squash = 0.36;
    shake = 5.5;

    const tier = tierOf(save.upgrades.slingshot);
    spawnBurst2D(W * 0.5, H * 0.56, tier >= 4 ? '#ffe95c' : tier >= 3 ? '#5ce6ff' : '#fff5b0', 26);
    tone(220, 0.14, 'sawtooth', 0.08, 260);
    tone(320, 0.26, 'triangle', 0.08, 440, 0.05);

    showHomeUI(false);
    powerToast.classList.add('hidden');
    playHud.classList.remove('hidden');
    updateHUD();
  }

  quickLaunchBtn.addEventListener('click', () => {
    if (state === 'idle') doLaunch(0.95, 0);
  });

  // --- ブースト（マルチタッチ独立 boostPointerId） ---
  const setBoost = (on) => {
    if (state !== 'playing') return;
    unlockAudio();
    const next = on && boostFuel > 0.01;
    if (next && !boosting) {
      reaction = 'wave';
      reactionTimer = 0.45;
      showEmote('🔥', 0.5);
      tone(180, 0.14, 'sawtooth', 0.06, 220);
    }
    boosting = next;
    boostBtn.classList.toggle('active', boosting);
    if (boosting) stallHint.classList.add('hidden');
  };
  let boostPointerId = null;
  boostBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    boostPointerId = e.pointerId;
    setBoost(true);
  });
  const endBoostPointer = (e) => {
    if (boostPointerId !== null && (e.pointerId === boostPointerId || e.type === 'blur')) {
      boostPointerId = null;
      setBoost(false);
    }
  };
  window.addEventListener('pointerup', endBoostPointer);
  window.addEventListener('pointercancel', endBoostPointer);
  window.addEventListener('blur', endBoostPointer);

  nextBtn.addEventListener('click', () => { unlockAudio(); resetRun(!clearedStage); });
  retryBtn.addEventListener('click', () => { unlockAudio(); resetRun(true); });

  // --- タッチ／ドラッグ／速度連動カービング操舵 ---
  let dragId = null;
  let dragStartY = 0;
  let dragStartX = 0;
  let steerInput = 0;
  let holdSteer = 0;
  let movedHoriz = false;

  gameCanvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    if (state === 'idle') {
      state = 'aiming';
      dragId = e.pointerId;
      dragStartY = e.clientY;
      dragStartX = e.clientX;
      aimAngle = 0;
      pullRatio = 0;
      reaction = 'brace';
      launchHint.classList.add('hidden');
      powerToast.classList.remove('hidden');
    } else if (state === 'playing' && dragId === null) {
      dragId = e.pointerId;
      dragStartX = e.clientX;
      movedHoriz = false;
      holdSteer = e.clientX < W * 0.5 ? -1 : 1;
      steerInput = holdSteer * 0.72;
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dragId) return;
    if (state === 'aiming') {
      pullRatio = Math.max(0, Math.min(1, (e.clientY - dragStartY) / 135));
      aimAngle = Math.max(-0.40, Math.min(0.40, (e.clientX - dragStartX) / 170));
      const pct = Math.round(pullRatio * 100);
      const dirMark = aimAngle < -0.1 ? '↖' : aimAngle > 0.1 ? '↗' : '↑';
      powerLabel.textContent = pct >= 90 ? `MAXパワー! ${pct}% ${dirMark}` : `引っ張り ${pct}% ${dirMark}`;
      powerBar.style.width = `${pct}%`;
      reaction = 'brace';
    } else if (state === 'playing') {
      const distX = e.clientX - dragStartX;
      if (Math.abs(distX) > 8) {
        movedHoriz = true;
        holdSteer = 0;
        steerInput = Math.max(-1, Math.min(1, distX / (W * 0.25)));
      }
    }
  });

  const endPointer = (e) => {
    if (e.pointerId !== dragId && e.type !== 'blur') return;
    if (dragId === null) return;
    dragId = null;
    holdSteer = 0;
    steerInput = 0;
    if (state === 'aiming') {
      powerToast.classList.add('hidden');
      if (pullRatio > 0.14) doLaunch(pullRatio, aimAngle);
      else {
        state = 'idle';
        pullRatio = 0;
        aimAngle = 0;
        reaction = 'front';
        launchHint.classList.remove('hidden');
      }
    }
  };
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);
  window.addEventListener('blur', endPointer);

  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space' && state === 'idle') doLaunch(0.95, 0);
    if (e.code === 'Space' && state === 'playing') setBoost(true);
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'Space') setBoost(false);
  });

  // --- フィニッシュ ---
  function finishRun(cleared) {
    state = 'result';
    clearedStage = cleared;
    boosting = false;
    boostPointerId = null;
    holdSteer = 0;
    steerInput = 0;
    boostBtn.classList.remove('active');
    playHud.classList.add('hidden');
    stallHint.classList.add('hidden');

    const distM = Math.max(0, Math.round(playerDist));
    const prevBest = save.bestByStage[save.stage] || 0;
    const isNewBest = distM > prevBest && distM >= 25;
    if (distM > prevBest) save.bestByStage[save.stage] = distM;

    const distBonus = Math.round((distM * 0.16) * stats().coinMult);
    const goalBonus = cleared ? Math.round((90 + save.stage * 45) * stats().coinMult) : 0;
    const bonusDia = cleared ? 3 : (isNewBest && distM >= stageGoalM * 0.4 ? 1 : 0);

    save.coins += distBonus + goalBonus;
    save.diamonds += bonusDia;
    runCoins += distBonus + goalBonus;
    runDias += bonusDia;
    persist();

    resultSealImg.src = cleared ? 'assets/seal_3d_wave.webp' : 'assets/seal_3d_front.webp';
    newBestBadge.classList.toggle('hidden', !isNewBest || cleared);
    resultTitle.textContent = cleared ? `STAGE ${save.stage} ゴール！` : `到達 ${distM}m / ${stageGoalM}m`;
    resultSub.textContent = cleared
      ? 'コイン・ダイヤ・強化はそのまま次の街へ引き継がれます！'
      : '5マス強化でソリを進化させたり、魚・つるつる坂・電車ジャンプを狙おう！';
    resDist.textContent = `${distM}m`;
    resCoins.textContent = `+${runCoins.toLocaleString()}`;
    resDias.textContent = `+${runDias}`;
    resFish.textContent = `${runFish}匹`;

    if (save.rivalMode) {
      resRankRow.classList.remove('hidden');
      resRank.textContent = `${getPlayerRank()}位`;
    } else {
      resRankRow.classList.add('hidden');
    }

    nextBtn.textContent = cleared ? `STAGE ${save.stage + 1} へ` : '強化してもう一回';
    retryBtn.classList.toggle('hidden', !cleared);
    resultModal.classList.remove('hidden');
    reaction = cleared ? 'wave' : 'front';
    if (cleared) playFanfare('goal');
    else if (isNewBest) playFanfare('best');
    updateHUD();
  }

  // --- 更新ループ ---
  function update(dt) {
    elapsed += dt;
    bouncePop = Math.max(0, bouncePop - dt * 2.8);
    squash = Math.max(0, squash - dt * 2.6);
    shake = Math.max(0, shake - dt * 20);
    if (emoteTimer > 0) emoteTimer = Math.max(0, emoteTimer - dt);
    if (fishBoostTimer > 0) fishBoostTimer = Math.max(0, fishBoostTimer - dt);
    if (coinComboTimer > 0) {
      coinComboTimer -= dt;
      if (coinComboTimer <= 0) coinCombo = 0;
    }

    sealAvatar.updateAnim(dt);
    if (sledPropeller) sledPropeller.rotation.z += dt * (state === 'playing' ? 16 + forwardSpeed * 0.9 : 5);
    if (magnetRingMesh.visible) magnetRingMesh.rotation.z -= dt * 1.5;

    // 観覧車・風車の回転＆パトカー／踏切ランプ点滅
    rotatingLandmarks.forEach((rl) => { rl.rotor.rotation.z += rl.speed * dt; });
    const sirenOn = Math.sin(elapsed * 12) > 0;
    flashingSirens.forEach((s) => { s.material.color.setHex(sirenOn ? 0xff2b38 : 0x551118); });

    // 横切る電車のアニメーション（踏切を行き来）
    trainCrossings.forEach((tc) => {
      tc.mesh.position.x = Math.sin(elapsed * 0.65 + tc.phase) * 20;
    });

    // 吹き飛んだパイロン
    for (let i = flyingCones.length - 1; i >= 0; i--) {
      const fc = flyingCones[i];
      fc.mesh.position.x += fc.vx * dt;
      fc.mesh.position.y += fc.vy * dt;
      fc.mesh.position.z += fc.vz * dt;
      fc.vy -= 22 * dt;
      fc.mesh.rotation.x += fc.rx * dt;
      fc.mesh.rotation.z += fc.rz * dt;
      fc.life -= dt;
      if (fc.life <= 0) { fc.mesh.visible = false; flyingCones.splice(i, 1); }
    }

    // 2D FX 更新
    for (let i = burst2D.length - 1; i >= 0; i--) {
      const p = burst2D[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt;
      if (p.life <= 0) burst2D.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.y += f.vy * dt; f.life -= dt;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }

    // 3D 桜の花びら
    const pp = petalGeo.attributes.position.array;
    const basePz = -playerDist;
    const basePy = getTerrainY(playerX, playerDist);
    for (let i = 0; i < PETAL_COUNT; i++) {
      pp[i * 3] += petalVel[i].vx * dt;
      pp[i * 3 + 1] += petalVel[i].vy * dt;
      if (pp[i * 3 + 1] < basePy - 2 || pp[i * 3 + 2] > basePz + 16) {
        pp[i * 3] = playerX + (Math.random() - 0.5) * 56;
        pp[i * 3 + 1] = basePy + 9 + Math.random() * 14;
        pp[i * 3 + 2] = basePz - 6 - Math.random() * 75;
      }
    }
    petalGeo.attributes.position.needsUpdate = true;

    // 待機中：正面笑顔と手振りを交互に
    if (state === 'idle') {
      if (reactionTimer > 0) reactionTimer -= dt;
      else if (elapsed - lastPoseTime > 2.6) {
        lastPoseTime = elapsed;
        reaction = reaction === 'front' ? 'wave' : 'front';
        if (reaction === 'wave') showEmote('♪', 0.8);
      }
      return;
    }

    if (state === 'aiming' || state !== 'playing') return;

    runTime += dt;
    launchOrbit = Math.min(1, launchOrbit + dt / 0.65);
    const s = stats();

    // --- 速度連動カービング物理（低速時にカニ歩きしない！） ---
    let activeSteer = steerInput;
    if (keys.ArrowLeft || keys.KeyA) activeSteer = -1;
    if (keys.ArrowRight || keys.KeyD) activeSteer = 1;
    if (!movedHoriz && holdSteer !== 0) activeSteer = holdSteer * 0.82;

    const maxHeading = 0.52; // ±30°
    const steerAuthority = Math.min(1, forwardSpeed / 6.0);
    const targetHeading = activeSteer * maxHeading * steerAuthority;
    const airFactor = playerY > 0.25 ? 0.5 : 1.0;
    heading += (targetHeading - heading) * Math.min(1, dt * (activeSteer !== 0 ? 7.2 : 5.2) * airFactor);

    // 外側のすり鉢バンクによる自然な内側復元力
    if (Math.abs(playerX) > COURSE_HALF_W) {
      const over = (Math.abs(playerX) - COURSE_HALF_W) / 6.0;
      const pullIn = -Math.sign(playerX) * Math.min(1.2, over * 0.95);
      heading = Math.max(-maxHeading, Math.min(maxHeading, heading + pullIn * dt * 2.2));
    }

    // 坂道勾配＆つるつるタイル床
    const slopeDZ = getSlopeDZ(playerX, playerDist);
    onSpeedStrip = playerY <= 0.24 && speedStrips.some(
      (st) => playerDist >= st.dStart && playerDist <= st.dEnd && Math.abs(playerX - st.x) < st.halfW
    );

    const slopeAccel = slopeDZ * 9.8;
    if (boosting && boostFuel > 0) {
      boostFuel = Math.max(0, boostFuel - dt / s.boostDuration);
      forwardSpeed = Math.min(s.maxSpeed + s.boostPower * 0.78, forwardSpeed + (s.boostPower + 4.5) * dt);
      boostSoundTick += dt;
      if (boostSoundTick > 0.14) {
        boostSoundTick = 0;
        tone(175 + forwardSpeed * 4.5, 0.08, 'sawtooth', 0.025, 45);
      }
      if (reactionTimer <= 0) reaction = 'wave';
      if (boostFuel <= 0) setBoost(false);
    } else {
      let drag = playerY > 0.18 ? s.airDrag : s.groundDrag;
      if (onSpeedStrip) drag *= 0.38;
      if (fishBoostTimer > 0) drag *= 0.55;
      const stripPush = onSpeedStrip ? 1.85 : 0;
      const fishPush = fishBoostTimer > 0 ? 1.25 : 0;
      const carveDrag = Math.abs(Math.sin(heading)) * 0.38;
      forwardSpeed = Math.max(0, forwardSpeed + (slopeAccel + stripPush + fishPush - drag - carveDrag) * dt);
    }

    // 速度連動の横＆前進移動（speed * sin(heading) / speed * cos(heading)）
    const vx = forwardSpeed * Math.sin(heading);
    const vz = forwardSpeed * Math.cos(heading);
    playerX += vx * dt;
    playerDist += vz * dt;

    // 外周セーフティクランプ（すり鉢バンク最上端）
    if (Math.abs(playerX) > COURSE_HALF_W + 5.0) {
      const sign = Math.sign(playerX);
      playerX = sign * (COURSE_HALF_W + 5.0);
      heading = -sign * 0.18;
    }

    // ジャンプ物理
    if (playerY > 0 || vy > 0) {
      playerY += vy * dt;
      vy -= 15.8 * dt;
      if (playerY <= 0) {
        playerY = 0;
        if (Math.abs(vy) > 3.0) {
          squash = 0.34;
          shake = Math.max(shake, 4.0);
          spawnBurst2D(W * 0.5, H * 0.72, '#f0eadc', 10);
          tone(130, 0.09, 'triangle', 0.07, -45);
        }
        vy = 0;
      }
    }

    // 地面の濃い白い走行軌跡サンプリング
    trailSampleTick += dt;
    if (trailSampleTick >= 0.022 && forwardSpeed > 2.2 && playerY <= 0.22) {
      trailSampleTick = 0;
      trailHistory.unshift({
        x: playerX,
        y: getTerrainY(playerX, playerDist) + 0.09,
        z: -playerDist
      });
      if (trailHistory.length > TRAIL_POINTS) trailHistory.pop();
    }

    // 距離ゲート通過（250m / 500m / 750m）
    for (let i = 0; i < distanceGates.length; i++) {
      const g = distanceGates[i];
      if (!g.passed && playerDist >= g.dist) {
        g.passed = true;
        const bonus = Math.round(20 * s.coinMult);
        save.coins += bonus;
        runCoins += bonus;
        addFloat(W * 0.5, H * 0.34, `🎯 ${g.dist}m ゲート! +${bonus}`, '#ffe659');
        spawnBurst2D(W * 0.5, H * 0.42, '#ffe659', 20);
        playFanfare('gate');
      }
    }

    // 建物・巨大ガラスビル・停車車両のソフト衝突（弾かれて滑走継続）
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (Math.abs(playerDist - o.dist) < o.halfD + 0.85 && Math.abs(playerX - o.x) < o.halfW + 0.85 && playerY < o.maxY) {
        const pushSign = playerX >= o.x ? 1 : -1;
        playerX = o.x + pushSign * (o.halfW + 0.95);
        heading = pushSign * 0.32;
        forwardSpeed = Math.max(3.8, forwardSpeed * 0.72);
        reaction = 'brace';
        reactionTimer = 0.5;
        if (elapsed - lastBumpTime > 0.34) {
          lastBumpTime = elapsed;
          showEmote('💦', 0.55);
          shake = Math.max(shake, 5.5);
          spawnBurst2D(W * 0.5, H * 0.58, '#ffd88a', 10);
          tone(125, 0.1, 'sawtooth', 0.06, -40);
        }
      }
    }

    // 踏切の横切る電車判定（飛び越え成功ボーナス／低空接触は安全バウンス）
    for (let i = 0; i < trainCrossings.length; i++) {
      const tc = trainCrossings[i];
      if (Math.abs(playerDist - tc.dist) < tc.halfD + 1.0) {
        const tx = tc.mesh.position.x;
        const hitTrainX = Math.abs(playerX - tx) < 16.5;
        if (hitTrainX && playerY < tc.height - 0.5) {
          // 電車に当たっても引っかからず前方へ小バウンドして減速
          playerDist = tc.dist + tc.halfD + 1.2;
          forwardSpeed = Math.max(5.0, forwardSpeed * 0.62);
          vy = 5.2;
          reaction = 'brace';
          reactionTimer = 0.6;
          showEmote('💦', 0.6);
          shake = 7;
          tone(130, 0.15, 'sawtooth', 0.08, -50);
        } else if (!tc.cleared && playerY >= tc.height - 0.5) {
          tc.cleared = true;
          const bonus = Math.round(30 * s.coinMult);
          save.coins += bonus;
          runCoins += bonus;
          addFloat(W * 0.5, H * 0.36, `🚃 電車ジャンプ! +${bonus}`, '#7ef7ff');
          spawnBurst2D(W * 0.5, H * 0.45, '#ffe85c', 22);
          playFanfare('diamond');
        }
      }
    }

    // ジャンプ台判定（踏切前の黄色×黒ジャンプ台は電車を確実に飛び越える大ジャンプ！）
    for (let i = 0; i < ramps.length; i++) {
      const rp = ramps[i];
      if (!rp.used && Math.abs(playerDist - rp.dist) < 3.0 && Math.abs(playerX - rp.x) < rp.halfW && playerY < 1.5) {
        rp.used = true;
        vy = rp.isTrainJump ? Math.max(12.2, s.jumpPower + 3.2) : (s.jumpPower + forwardSpeed * 0.12);
        forwardSpeed = Math.min(s.maxSpeed + 9, forwardSpeed + (rp.isTrainJump ? 4.2 : 2.6));
        reaction = 'banzai';
        reactionTimer = 1.1;
        showEmote('✨', 0.85);
        addFloat(W * 0.5, H * 0.44, rp.isTrainJump ? '🚃 大ジャンプ！' : 'ジャンプ!', '#fff27a');
        spawnBurst2D(W * 0.5, H * 0.64, '#fff29c', 18);
        tone(380, 0.16, 'triangle', 0.09, 360);
      }
    }

    // 障害物パイロン判定
    for (let i = 0; i < cones.length; i++) {
      const cn = cones[i];
      if (!cn.hit && Math.abs(playerDist - cn.dist) < 1.35 && Math.abs(playerX - cn.x) < 1.25 && playerY < 1.1) {
        cn.hit = true;
        if (save.upgrades.sled >= 3) {
          const bonus = Math.round(14 * s.coinMult);
          save.coins += bonus;
          runCoins += bonus;
          shake = 4.5;
          spawnBurst2D(W * 0.5, H * 0.60, '#ff9a52', 14);
          addFloat(W * 0.5, H * 0.48, `突破 +${bonus}`, '#ffd85c');
          tone(360, 0.09, 'square', 0.05, 180);
          flyingCones.push({
            mesh: cn.mesh,
            vx: (Math.random() - 0.5) * 14,
            vy: 11 + Math.random() * 4,
            vz: -forwardSpeed * 1.1 - 6,
            rx: 8 + Math.random() * 6,
            rz: (Math.random() - 0.5) * 12,
            life: 1.4
          });
        } else {
          cn.mesh.visible = false;
          forwardSpeed = Math.max(2.6, forwardSpeed * 0.58);
          reaction = 'brace';
          reactionTimer = 0.55;
          showEmote('💦', 0.6);
          shake = 6.5;
          spawnBurst2D(W * 0.5, H * 0.60, '#ff6d45', 12);
          tone(140, 0.13, 'sawtooth', 0.07, -60);
        }
      }
    }

    // コイン・ダイヤ・魚ピックアップ
    const magR = s.magnetRadius;
    const pWorldY = getTerrainY(playerX, playerDist) + playerY + 0.9;
    for (let i = 0; i < pickups.length; i++) {
      const p = pickups[i];
      if (p.taken) continue;
      p.mesh.position.y = p.baseY + Math.sin(elapsed * 4.5 + p.phase) * 0.22;
      if (p.halo) {
        const sc = 0.92 + Math.sin(elapsed * 5 + p.phase) * 0.14;
        p.halo.scale.set(sc, sc, 1);
      }
      const dx = playerX - p.x;
      const dd = playerDist - p.dist;
      const dy = pWorldY - p.mesh.position.y;
      const dist3 = Math.hypot(dx, dd, dy * 0.65);

      if (dist3 < magR + 1.5 && dist3 > 1.2) {
        p.x += dx * dt * 6.8;
        p.dist += dd * dt * 6.8;
        p.mesh.position.set(p.x, p.mesh.position.y, -p.dist);
      }
      if (dist3 < magR) {
        p.taken = true;
        p.mesh.visible = false;
        if (p.halo) p.halo.visible = false;

        if (p.type === 'coin') {
          coinCombo = Math.min(10, coinCombo + 1);
          coinComboTimer = 1.9;
          const val = Math.round(6 * s.coinMult * (1 + (coinCombo - 1) * 0.12));
          save.coins += val;
          runCoins += val;
          tone(760 + coinCombo * 44, 0.06, 'sine', 0.07, 200);
          spawnBurst2D(W * 0.5, H * 0.58, '#ffd942', 8);
          addFloat(W * 0.5 + (Math.random() - 0.5) * 44, H * 0.50, `+${val}`, '#ffe35c');
        } else if (p.type === 'diamond') {
          save.diamonds += 1;
          runDias += 1;
          playFanfare('diamond');
          spawnBurst2D(W * 0.5, H * 0.54, '#62e1ff', 16);
          addFloat(W * 0.5, H * 0.44, '💎 +1', '#7ef0ff');
        } else if (p.type === 'fish') {
          runFish += 1;
          forwardSpeed = Math.min(s.maxSpeed + 7, forwardSpeed + 3.4 + save.upgrades.sled * 0.25);
          fishBoostTimer = 1.05;
          boostFuel = Math.min(1, boostFuel + 0.08);
          reaction = 'wave';
          reactionTimer = 0.85;
          showEmote('🐟', 0.85);
          squash = 0.25;
          playFanfare('fish');
          spawnBurst2D(W * 0.5, H * 0.56, '#59f0ff', 18);
          addFloat(W * 0.5, H * 0.44, '🐟 パクッ! 加速!', '#78f5ff');
        }
      }
    }

    // 自己ベスト旗通過
    if (bestFlagObj && !passedBestThisRun && playerDist >= bestFlagObj.dist) {
      passedBestThisRun = true;
      addFloat(W * 0.5, H * 0.34, '🏆 自己ベスト更新!', '#ffe659');
      spawnBurst2D(W * 0.5, H * 0.42, '#ffe659', 22);
      playFanfare('best');
    }

    // ポーズ連動（通常滑走=真後ろ、ジャンプ=バンザイ、ブースト余裕=振り返りウィンク、衝突/引っ張り=踏ん張り）
    if (reactionTimer > 0) reactionTimer -= dt;
    else if (playerY > 0.75) reaction = 'banzai';
    else if (boosting || fishBoostTimer > 0) reaction = 'wave';
    else reaction = 'back';

    // ライバル更新
    if (save.rivalMode) {
      rivalEntities.forEach((r) => {
        r.phase += dt * 1.15;
        const gap = playerDist - r.dist;
        const catchup = Math.max(-2.4, Math.min(3.8, gap * 0.06));
        r.dist += Math.max(6.0, r.baseSpeed + catchup + Math.sin(r.phase) * 2.0) * dt;
        r.x = Math.sin(r.phase * 0.55) * 9.5;
        r.group.position.set(r.x, getTerrainY(r.x, r.dist), -r.dist);
      });
    }

    // ゴール・停止判定
    if (playerDist >= stageGoalM) {
      finishRun(true);
    } else if (runTime > 0.75 && forwardSpeed <= 0.65 && playerY <= 0.05) {
      stallTime += dt;
      if (boostFuel > 0.08) {
        stallHint.classList.remove('hidden');
        if (stallTime >= 2.0) finishRun(false);
      } else if (stallTime >= 0.45) {
        finishRun(false);
      }
    } else {
      stallTime = 0;
      stallHint.classList.add('hidden');
    }

    updateHUD();
  }

  // --- 3D＆2Dオーバーレイ描画 ---
  function renderScene() {
    const isLaunchView = (state === 'idle' || state === 'aiming');
    const pullBackZ = isLaunchView ? (pullRatio * 2.15) : 0;
    const pullOffsetX = isLaunchView ? (-aimAngle * pullRatio * 2.1) : 0;
    const curX = isLaunchView ? pullOffsetX : playerX;
    const curZ = isLaunchView ? pullBackZ : -playerDist;
    const groundY = getTerrainY(curX, -curZ);
    const popY = Math.sin(bouncePop * Math.PI) * 0.55;
    const tremble = state === 'aiming' ? Math.sin(elapsed * 58) * (0.03 + pullRatio * 0.07) : 0;

    playerGroup.position.set(curX + tremble, groundY + playerY + popY, curZ);

    const slopePitch = isLaunchView ? 0 : Math.atan(getSlopeDZ(playerX, playerDist)) * 0.65;
    const bankRoll = isLaunchView ? (-aimAngle * 0.25) : Math.max(-0.36, Math.min(0.36, -heading * 0.72));
    const yawTurn = isLaunchView ? (-aimAngle * 0.45) : -heading;
    playerGroup.rotation.set(-slopePitch, yawTurn, bankRoll);

    const sx = 1 + squash * 0.20 + bouncePop * 0.12;
    const sy = 1 - squash * 0.16 + Math.sin(bouncePop * Math.PI) * 0.14;
    playerGroup.scale.set(sx, sy, 1);

    // 接地シャドウ
    const shadowScale = Math.max(0.42, 1 - playerY * 0.10);
    playerShadow.position.set(curX, groundY + 0.06, curZ);
    playerShadow.scale.set(shadowScale, shadowScale, 1);

    // 長い2本のツインジェット噴射炎（ブースト中・魚加速中・高速滑走時）
    const flameIntensity = boosting ? 1.25 : fishBoostTimer > 0 ? 0.85 : (state === 'playing' && forwardSpeed > 22 ? Math.min(0.75, (forwardSpeed - 22) / 14) : 0);
    flameCones.forEach((fc, idx) => {
      if (flameIntensity > 0.02) {
        fc.visible = true;
        const flick = 0.86 + Math.sin(elapsed * 50 + idx * 2.1) * 0.20;
        fc.scale.set(0.85 + flameIntensity * 0.28, 0.85 + flameIntensity * 0.28, flameIntensity * flick);
      } else {
        fc.visible = false;
      }
    });

    // 左右支柱から背後に張るゴム紐（待機・引っ張り時のみ表示）
    if (slingBandL && slingBandR) {
      const showBands = isLaunchView || playerDist < 4.5;
      slingBandL.visible = showBands;
      slingBandR.visible = showBands;
      if (showBands) {
        const backCenter = new THREE.Vector3(curX, groundY + playerY + 0.55, curZ + 0.72);
        positionCylinderBetween(slingBandL, POST_L, backCenter);
        positionCylinderBetween(slingBandR, POST_R, backCenter);
      }
    }

    updateTrailMeshes();

    // --- カメラ演出：正面ホーム → 発射で滑らかに背後引きカメラへ回り込み ---
    const shakeX = shake > 0 ? (Math.random() - 0.5) * shake * 0.06 : 0;
    const shakeY = shake > 0 ? (Math.random() - 0.5) * shake * 0.04 : 0;

    if (isLaunchView) {
      // 正面カメラ（アザラシ正面笑顔＋進化ソリを中央に見せ、背後のゴム紐と街を映す）
      const targetCamX = curX * 0.35 + shakeX;
      const targetCamY = groundY + 2.25 + pullRatio * 0.45 + shakeY;
      const targetCamZ = curZ - 5.8 - pullRatio * 0.8;
      camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 0.16);
      camera.lookAt(curX * 0.35, groundY + 0.82, curZ + 0.6);
      camera.fov += (52 - camera.fov) * 0.12;
    } else {
      // 背後引きカメラ（アザラシ＋ソリが画面幅の約15〜18%に収まり、前方の巨大街並みを見渡せる）
      const spdRatio = Math.min(1, forwardSpeed / 36);
      const chaseBack = 13.0 + spdRatio * 2.4 + playerY * 0.45;
      const chaseHigh = 4.95 + playerY * 0.48 + spdRatio * 0.65;
      const chasePos = new THREE.Vector3(
        playerX - Math.sin(heading) * 1.4 + shakeX,
        groundY + chaseHigh + shakeY,
        -playerDist + chaseBack
      );

      if (launchOrbit < 1) {
        // 発射直後の滑らかな正面→背後180°回り込み軌道
        const ease = 1 - Math.pow(1 - launchOrbit, 3);
        const ang = Math.PI * (1 - ease); // π(正面) → 0(背後)
        const rad = 5.8 * (1 - ease) + chaseBack * ease;
        const arcH = 2.25 * (1 - ease) + chaseHigh * ease + Math.sin(ease * Math.PI) * 1.4;
        camera.position.set(
          playerX + Math.sin(ang) * rad * 0.72 + shakeX,
          groundY + arcH + shakeY,
          -playerDist + Math.cos(ang) * rad
        );
        camera.lookAt(playerX, groundY + 1.35 + playerY * 0.25, -playerDist - 26 * ease);
      } else {
        camera.position.copy(chasePos);
        camera.lookAt(
          playerX + Math.sin(heading) * 6.5,
          groundY + 1.15 + playerY * 0.24,
          -playerDist - 32
        );
      }
      const targetFov = 58 + spdRatio * 10 + (boosting ? 6 : 0);
      camera.fov += (targetFov - camera.fov) * 0.12;
    }
    camera.updateProjectionMatrix();

    // アザラシの表情設定＆カメラ向き補正（180°回り込み中も常に綺麗に正面/背後表示）
    sealAvatar.setPose(reaction);
    sealAvatar.orientToCamera(camera.position, playerGroup.position, yawTurn);

    // スカイドーム＆遠景スカイラインをカメラ追従
    backdropGroup.position.set(camera.position.x, camera.position.y - 18, camera.position.z);

    renderer.render(scene, camera);

    // --- 2D FX オーバーレイ（白い集中線・絵文字・パーティクル・ポップアップ） ---
    fxCtx.clearRect(0, 0, W, H);

    // 高速・ブースト時の白い集中線（本家1枚目スクショ準拠）
    const speedLinePower = boosting ? 0.52 : fishBoostTimer > 0 ? 0.36 : (state === 'playing' && forwardSpeed > 23 ? Math.min(0.32, (forwardSpeed - 23) / 22) : 0);
    if (speedLinePower > 0.02) {
      fxCtx.save();
      fxCtx.strokeStyle = `rgba(255,255,255,${speedLinePower})`;
      fxCtx.lineWidth = 2.8;
      const cx = W * 0.5;
      const cy = H * 0.48;
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + Math.sin(elapsed * 2.2 + i) * 0.04;
        const r1 = Math.min(W, H) * (0.36 + ((elapsed * 3.0 + i * 0.29) % 0.24));
        const r2 = r1 + 78 + speedLinePower * 95;
        fxCtx.beginPath();
        fxCtx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        fxCtx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        fxCtx.stroke();
      }
      fxCtx.restore();
    }

    if (state === 'playing' && onSpeedStrip) {
      fxCtx.save();
      fxCtx.font = '900 13px -apple-system, sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.fillStyle = '#d8fbff';
      fxCtx.strokeStyle = 'rgba(0,70,120,0.75)';
      fxCtx.lineWidth = 3.5;
      fxCtx.strokeText('✨ つるつる加速！', W * 0.5, H * 0.16);
      fxCtx.fillText('✨ つるつる加速！', W * 0.5, H * 0.16);
      fxCtx.restore();
    }

    if (emote && emoteTimer > 0) {
      const pop = Math.min(1, emoteTimer * 3.5);
      fxCtx.save();
      fxCtx.font = '900 26px sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.globalAlpha = pop;
      fxCtx.fillText(emote, W * 0.58, H * 0.44 - (1 - pop) * 16);
      fxCtx.restore();
    }

    burst2D.forEach((p) => {
      fxCtx.globalAlpha = Math.max(0, p.life / p.maxLife);
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fxCtx.fill();
    });
    fxCtx.globalAlpha = 1;

    floatTexts.forEach((f) => {
      fxCtx.save();
      const alpha = Math.min(1, (f.life / f.maxLife) * 1.5);
      fxCtx.globalAlpha = Math.max(0, alpha);
      fxCtx.font = '900 16px -apple-system, BlinkMacSystemFont, sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.textBaseline = 'middle';
      const tw = fxCtx.measureText(f.text).width;
      fxCtx.fillStyle = 'rgba(16, 30, 48, 0.74)';
      fxCtx.beginPath();
      fxCtx.roundRect(f.x - tw * 0.5 - 10, f.y - 13, tw + 20, 26, 13);
      fxCtx.fill();
      fxCtx.fillStyle = f.color;
      fxCtx.fillText(f.text, f.x, f.y);
      fxCtx.restore();
    });
  }

  // --- メインループ ---
  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    update(dt);
    renderScene();
    requestAnimationFrame(loop);
  }

  resetRun(true);
  requestAnimationFrame(loop);
})();
