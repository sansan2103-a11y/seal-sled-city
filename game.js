import * as THREE from './libs/three.module.min.js';

(() => {
  'use strict';

  const SAVE_KEY = 'seal_sled_city_save_v1';

  // --- 同梱アセット ---
  const ASSET_PATHS = {
    skyline: 'assets/bg_skyline.webp',
    vending: 'assets/prop_vending.webp',
    pole: 'assets/prop_pole.webp',
    sakura: 'assets/prop_sakura.webp',
    slingshotFront: 'assets/prop_slingshot_front.webp',
    coin: 'assets/item_coin.webp',
    diamond: 'assets/item_diamond.webp',
    fish: 'assets/item_fish.webp',
    sealLookAhead: 'assets/seal_look_ahead.webp',
    sealSmileFwd: 'assets/seal_smile_fwd.webp',
    sealSparkleFwd: 'assets/seal_sparkle_fwd.webp',
    sealWavePaw: 'assets/seal_wave_paw.webp',
    sealWaveWink: 'assets/seal_wave_wink.webp',
    sealBraceGrit: 'assets/seal_brace_grit.webp',
    sealBracePanic: 'assets/seal_brace_panic.webp',
    sealBanzai: 'assets/seal_banzai.webp'
  };

  // --- 街中オープンフィールド 4コース ---
  const COURSES = [
    {
      name: '渋谷・道玄坂',
      desc: '晴れ渡る大通りと桜広場・バランス型',
      slope: 0.085,
      hillAmp: 1.55,
      skyTop: 0x3b9eff,
      skyBot: 0xd0ecff,
      fogColor: 0xcbe8ff,
      asphalt: 0x4b5461,
      plaza: 0xdfd8c9,
      alley: 0x67717d,
      park: 0x79aa5a,
      buildingPalette: [0xeadbc4, 0xf2e6d5, 0xd8e2ec, 0xf5d6c6],
      awningPalette: [0xe6534b, 0x2f9a66, 0x2d82d6, 0xf0932b],
      fishFreq: 1.0,
      rampFreq: 1.0
    },
    {
      name: '京都・三年坂',
      desc: '夕暮れの石畳と町家通り・魚多め',
      slope: 0.088,
      hillAmp: 1.85,
      skyTop: 0x528ad6,
      skyBot: 0xffd7b0,
      fogColor: 0xf9dbc0,
      asphalt: 0x5b585f,
      plaza: 0xded0bb,
      alley: 0x786d64,
      park: 0x82a155,
      buildingPalette: [0xdfd0ba, 0xcab49a, 0xe8dcc8, 0xd4bfa4],
      awningPalette: [0x9e3434, 0x385c78, 0x52734d, 0xb86b27],
      fishFreq: 1.25,
      rampFreq: 1.05
    },
    {
      name: '横浜・ベイサイド坂',
      desc: '快晴の赤レンガ広場・つるつる坂多め',
      slope: 0.092,
      hillAmp: 1.35,
      skyTop: 0x288ff2,
      skyBot: 0xc7f1ff,
      fogColor: 0xc8efff,
      asphalt: 0x495866,
      plaza: 0xd9c2b0,
      alley: 0x637180,
      park: 0x6fa867,
      buildingPalette: [0xd99b82, 0xe8dfd5, 0xd5e4ef, 0xe3c8b2],
      awningPalette: [0x2478cc, 0xd94e4e, 0xf0a62b, 0x26997a],
      fishFreq: 1.1,
      rampFreq: 0.95
    },
    {
      name: '長崎・オランダ坂',
      desc: '朝焼けの石畳と大ジャンプ天国',
      slope: 0.095,
      hillAmp: 2.15,
      skyTop: 0x5b97ed,
      skyBot: 0xffe4d4,
      fogColor: 0xfbe3d8,
      asphalt: 0x575662,
      plaza: 0xe3d8ca,
      alley: 0x6f6e78,
      park: 0x7ba75d,
      buildingPalette: [0xf0e4d2, 0xe2e8dc, 0xf2d9d0, 0xdae4f0],
      awningPalette: [0xe06d53, 0x3b8ea5, 0x56a36b, 0xe5a93c],
      fishFreq: 1.15,
      rampFreq: 1.35
    }
  ];

  // --- セーブデータ（リセット完全なし・既存セーブ互換） ---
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

  // --- Web Audio（iPhone初回タップで解除） ---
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
    if (slide) {
      o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    }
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
      tone(720, 0.12, 'triangle', 0.09, 160, 0.07);
    } else if (kind === 'diamond') {
      tone(988, 0.08, 'sine', 0.08, 120, 0.0);
      tone(1319, 0.14, 'sine', 0.08, 220, 0.05);
    } else if (kind === 'fish') {
      tone(540, 0.07, 'triangle', 0.09, 180, 0.0);
      tone(820, 0.11, 'sine', 0.09, 260, 0.06);
    } else if (kind === 'best') {
      tone(660, 0.09, 'triangle', 0.08, 0, 0.0);
      tone(880, 0.11, 'triangle', 0.08, 0, 0.08);
      tone(1175, 0.18, 'triangle', 0.09, 60, 0.16);
    }
  }

  // --- DOM ---
  const gameCanvas = document.getElementById('gameCanvas');
  const fxCanvas = document.getElementById('fxCanvas');
  const fxCtx = fxCanvas.getContext('2d');
  const stageNumEl = document.getElementById('stageNum');
  const courseBtn = document.getElementById('courseBtn');
  const rivalBtn = document.getElementById('rivalBtn');
  const soundBtn = document.getElementById('soundBtn');
  const coinCountEl = document.getElementById('coinCount');
  const diamondCountEl = document.getElementById('diamondCount');
  const distTextEl = document.getElementById('distText');
  const goalTextEl = document.getElementById('goalText');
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
  const launchHint = document.getElementById('launchHint');
  const quickLaunchBtn = document.getElementById('quickLaunchBtn');
  const upgradeBar = document.getElementById('upgradeBar');
  const playControls = document.getElementById('playControls');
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

  // --- 強化＆見た目ティア計算 ---
  const tierOf = (lv) => (lv >= 7 ? 4 : lv >= 5 ? 3 : lv >= 3 ? 2 : 1);
  const TIER_NAMES = {
    slingshot: ['木製', '鉄製', 'サイバー', '黄金'],
    sled: ['木製', 'スポーツ', 'レーシング', 'ロイヤル'],
    income: ['基本', '星ピン', 'ミニ王冠', '黄金王冠'],
    rocket: ['花火', 'ジェット', 'プラズマ', '銀河']
  };
  const costOf = (type) => {
    const lv = save.upgrades[type];
    if (type === 'slingshot') return Math.round(30 * Math.pow(1.48, lv - 1));
    if (type === 'sled') return Math.round(30 * Math.pow(1.50, lv - 1));
    if (type === 'income') return Math.round(40 * Math.pow(1.55, lv - 1));
    return Math.round(2 + (lv - 1) * 2);
  };

  // 最初はゆっくり＆届かない → 強化とルート工夫（魚・つるつる坂・ジャンプ台・ロケット）で届くバランス
  const stats = () => {
    const sl = save.upgrades.slingshot;
    const sd = save.upgrades.sled;
    const inc = save.upgrades.income;
    const rk = save.upgrades.rocket;
    return {
      // Lv.1: ~11.2 m/s (約40 km/h) → Lv.5: ~22.4 m/s (約80 km/h) → Lv.7: ~28 m/s (約100 km/h)
      launchSpeed: 11.2 + (sl - 1) * 2.8,
      // 滑走摩擦（ソリ強化で劇的に伸びる）
      groundDrag: 1.54 / (1 + (sd - 1) * 0.25),
      airDrag: 0.22,
      maxSpeed: 16.5 + (sd - 1) * 3.4,
      jumpPower: 6.8 + (sd - 1) * 0.65,
      steerAccel: 22 + (sd - 1) * 1.4,
      coinMult: 1 + (inc - 1) * 0.42,
      magnetRadius: 1.9 + (inc - 1) * 0.26,
      boostPower: 9.8 + (rk - 1) * 2.7,
      boostDuration: 1.15 + (rk - 1) * 0.48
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
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, W / H, 0.2, 290);

  // ライティング（晴れた日本の街の明るい太陽光）
  const hemiLight = new THREE.HemisphereLight(0xdff2ff, 0x8aa37c, 1.05);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff7e4, 1.35);
  sunLight.position.set(28, 62, 35);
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

  // --- プロシージャル都市テクスチャ生成 ---
  function makeUrbanGroundTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 512, 512);
    // 細かな舗装タイル目地＆アスファルト質感
    g.strokeStyle = 'rgba(0,0,0,0.08)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    for (let i = 0; i < 900; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 512;
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.045)';
      g.fillRect(rx, ry, 3, 3);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(22, 110);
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

    // タイル縦横目地
    g.strokeStyle = 'rgba(70,60,50,0.11)';
    g.lineWidth = 1;
    for (let y = 0; y < 256; y += 16) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke();
    }
    for (let x = 0; x < 256; x += 24) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
    }

    if (isKonbini) {
      // コンビニ看板帯
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, 256, 70);
      g.fillStyle = '#189c52';
      g.fillRect(0, 12, 256, 14);
      g.fillStyle = '#2095e8';
      g.fillRect(0, 28, 256, 14);
      g.fillStyle = '#f28b24';
      g.fillRect(0, 44, 256, 10);
      // 明るいガラス入口
      g.fillStyle = '#c8f0ff';
      g.fillRect(18, 92, 220, 146);
      g.strokeStyle = '#5c7a8f';
      g.lineWidth = 5;
      g.strokeRect(18, 92, 220, 146);
      g.fillStyle = 'rgba(255,244,200,0.55)';
      g.fillRect(28, 104, 200, 38);
    } else {
      // 2階以上の窓とバルコニー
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
          g.strokeStyle = '#e8e4da';
          g.lineWidth = 3;
          g.strokeRect(wx, wy, 56, Math.min(34, rowH * 0.56));
        }
        // バルコニー手すりライン
        g.fillStyle = 'rgba(60,68,78,0.34)';
        g.fillRect(10, wy + Math.min(36, rowH * 0.62), 236, 7);
      }

      // 1階店舗のひさし＋暖かいショーウィンドウ
      const awColor = `#${awningHex.toString(16).padStart(6, '0')}`;
      g.fillStyle = awColor;
      g.fillRect(0, 178, 256, 22);
      g.fillStyle = 'rgba(255,255,255,0.38)';
      for (let sx = 0; sx < 256; sx += 32) g.fillRect(sx, 178, 14, 22);

      g.fillStyle = '#ffe9b8';
      g.fillRect(20, 206, 148, 46);
      g.fillStyle = '#735a44';
      g.fillRect(184, 204, 52, 52);
      g.strokeStyle = '#5a4636';
      g.lineWidth = 4;
      g.strokeRect(20, 206, 148, 46);
    }

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeRampTexture() {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#c98643';
    g.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 32) {
      g.fillStyle = (x / 32) % 2 === 0 ? 'rgba(95,52,18,0.18)' : 'rgba(255,220,170,0.12)';
      g.fillRect(x, 0, 28, 256);
    }
    // 明るい黄色のジャンプ矢印シェブロン
    g.strokeStyle = '#fff066';
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    [76, 148, 220].forEach((cy) => {
      g.beginPath();
      g.moveTo(56, cy);
      g.lineTo(128, cy - 46);
      g.lineTo(200, cy);
      g.stroke();
    });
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
    grd.addColorStop(0.5, 'rgba(170, 245, 255, 0.78)');
    grd.addColorStop(1, 'rgba(90, 215, 255, 0.25)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 256);
    g.strokeStyle = 'rgba(255,255,255,0.88)';
    g.lineWidth = 10;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    [68, 152, 236].forEach((y) => {
      g.beginPath();
      g.moveTo(30, y);
      g.lineTo(64, y - 34);
      g.lineTo(98, y);
      g.stroke();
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

  function makeBestFlagTexture(distM) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 96;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 256, 96);
    grd.addColorStop(0, '#ffe359');
    grd.addColorStop(1, '#ff9f1c');
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 96);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 8;
    g.strokeRect(4, 4, 248, 88);
    g.fillStyle = '#4a2100';
    g.font = '900 34px -apple-system, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(`BEST ${distM}m`, 128, 50);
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
  const rampTex = makeRampTexture();
  const speedStripTex = makeSpeedStripTexture();
  const checkerTex = makeCheckerTexture();

  // --- 地形計算（広大な3D街中下り坂オープンフィールド） ---
  let stageGoalM = 360;
  let courseSeed = 17;
  const FIELD_HALF_W = 34;

  function seededRand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function getTerrainY(x, dist) {
    const c = COURSES[save.courseIdx];
    const d = Math.max(-24, dist);
    const baseSlope = -Math.max(0, d) * c.slope;
    const hillFade = Math.min(1, Math.max(0, (d - 6) / 18));
    const hills = (
      Math.sin(d * 0.044 + courseSeed * 0.13) * c.hillAmp +
      Math.cos(d * 0.019 + 0.9 + courseSeed * 0.07) * (c.hillAmp * 0.62)
    ) * hillFade;
    const lateralWave = Math.cos(x * 0.095 + d * 0.014) * 0.34 * hillFade;
    const bankExcess = Math.max(0, Math.abs(x) - FIELD_HALF_W);
    const bankRise = bankExcess * bankExcess * 0.085;
    return baseSlope + hills + lateralWave + bankRise;
  }

  function getSlopeDZ(x, dist) {
    // 正の値＝下り坂、負の値＝上り坂
    return (getTerrainY(x, dist - 0.6) - getTerrainY(x, dist + 0.6)) / 1.2;
  }

  // --- ワールド管理グループ ---
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const backdropGroup = new THREE.Group();
  scene.add(backdropGroup);

  // スカイドーム＆遠景東京スカイライン＆雲
  let skySphere = null;
  let skylineArc = null;
  const cloudMeshes = [];
  function buildBackdrop() {
    while (backdropGroup.children.length) backdropGroup.remove(backdropGroup.children[0]);
    cloudMeshes.length = 0;
    const c = COURSES[save.courseIdx];
    scene.fog = new THREE.Fog(c.fogColor, 68, 235);

    const skyTex = makeSkyGradientTexture(c.skyTop, c.skyBot);
    skySphere = new THREE.Mesh(
      new THREE.SphereGeometry(250, 24, 16),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false })
    );
    backdropGroup.add(skySphere);

    // 遠景の晴れた東京スカイライン（上下アルファフェードで空へシームレス溶け込み）
    const fadeCanvas = document.createElement('canvas');
    fadeCanvas.width = 16;
    fadeCanvas.height = 256;
    const fg = fadeCanvas.getContext('2d');
    const fGrd = fg.createLinearGradient(0, 0, 0, 256);
    fGrd.addColorStop(0.0, '#000000');
    fGrd.addColorStop(0.28, '#ffffff');
    fGrd.addColorStop(0.84, '#ffffff');
    fGrd.addColorStop(1.0, '#000000');
    fg.fillStyle = fGrd;
    fg.fillRect(0, 0, 16, 256);
    const skyAlphaMap = new THREE.CanvasTexture(fadeCanvas);

    const arcGeo = new THREE.CylinderGeometry(185, 185, 86, 36, 1, true, Math.PI * 0.56, Math.PI * 0.88);
    const arcMat = new THREE.MeshBasicMaterial({
      map: textures.skyline,
      alphaMap: skyAlphaMap,
      side: THREE.BackSide,
      transparent: true,
      opacity: 0.94,
      fog: false,
      depthWrite: false
    });
    skylineArc = new THREE.Mesh(arcGeo, arcMat);
    skylineArc.position.set(0, 12, 0);
    backdropGroup.add(skylineArc);

    // ふわふわ3D雲
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.86, fog: false });
    const sphereGeo = new THREE.SphereGeometry(1, 10, 8);
    for (let i = 0; i < 14; i++) {
      const cg = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const m = new THREE.Mesh(sphereGeo, cloudMat);
        m.scale.set(5 + p * 1.4, 2.8 + (p % 2) * 1.1, 3.6);
        m.position.set((p - 1.2) * 4.2, (p % 2) * 1.2, (p % 3 - 1) * 1.2);
        cg.add(m);
      }
      cg.position.set((seededRand(i * 7 + 1) - 0.5) * 190, 38 + seededRand(i * 11) * 26, -80 - seededRand(i * 19) * 110);
      backdropGroup.add(cg);
      cloudMeshes.push(cg);
    }
  }

  // --- プレイヤー（アザラシ＋レベル進化する3Dソリ・3Dロケット・3D頭上アクセ） ---
  const playerGroup = new THREE.Group();
  scene.add(playerGroup);

  const playerShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 24),
    new THREE.MeshBasicMaterial({ color: 0x101c2a, transparent: true, opacity: 0.34, depthWrite: false })
  );
  playerShadow.rotation.x = -Math.PI / 2;
  scene.add(playerShadow);

  const sledVisualGroup = new THREE.Group();
  const rocketVisualGroup = new THREE.Group();
  const accessoryVisualGroup = new THREE.Group();
  const magnetRingMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 1.65, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe45c, side: THREE.DoubleSide, transparent: true, opacity: 0.45, depthWrite: false })
  );
  magnetRingMesh.rotation.x = -Math.PI / 2;
  magnetRingMesh.position.y = 0.08;
  playerGroup.add(sledVisualGroup, rocketVisualGroup, accessoryVisualGroup, magnetRingMesh);

  // アザラシ本体スプライト（全8ポーズ差し替え）
  const sealMat = new THREE.MeshBasicMaterial({
    map: textures.sealWavePaw,
    transparent: true,
    alphaTest: 0.06,
    side: THREE.DoubleSide
  });
  const sealPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 2.42), sealMat);
  sealPlane.position.set(0, 1.48, -0.02);
  playerGroup.add(sealPlane);

  // 動的3Dロケット噴射炎（ティアで本数・色・スケール進化）
  let flameCones = [];
  let crownHaloMesh = null;

  function clearGroup(grp) {
    while (grp.children.length) grp.remove(grp.children[0]);
  }

  function rebuildPlayerUpgrades() {
    const sledTier = tierOf(save.upgrades.sled);
    const rocketTier = tierOf(save.upgrades.rocket);
    const incomeTier = tierOf(save.upgrades.income);

    // 1) ソリ3Dシャーシ（レベルで木製→スポーツ→レーシング→ロイヤルに進化）
    clearGroup(sledVisualGroup);
    const sledColors = [
      { rail: 0x7c4820, deck: 0xc98443, trim: 0x5c3416, glow: 0x000000 },
      { rail: 0xd9383a, deck: 0xf4f7fb, trim: 0xb8c4d4, glow: 0x220505 },
      { rail: 0x0ea5e9, deck: 0x162b46, trim: 0x67e8f9, glow: 0x00b4ff },
      { rail: 0xf5b301, deck: 0xfff8dc, trim: 0xffdf59, glow: 0xffb800 }
    ][sledTier - 1];

    const railMat = new THREE.MeshStandardMaterial({
      color: sledColors.rail,
      metalness: sledTier >= 2 ? 0.55 : 0.1,
      roughness: sledTier >= 2 ? 0.28 : 0.72,
      emissive: sledColors.glow,
      emissiveIntensity: sledTier >= 3 ? 0.35 : 0
    });
    const deckMat = new THREE.MeshStandardMaterial({
      color: sledColors.deck,
      metalness: sledTier >= 3 ? 0.45 : 0.1,
      roughness: sledTier >= 3 ? 0.3 : 0.65
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: sledColors.trim,
      metalness: 0.65,
      roughness: 0.25,
      emissive: sledTier >= 3 ? sledColors.trim : 0x000000,
      emissiveIntensity: sledTier >= 3 ? 0.55 : 0
    });

    // 左右ソリランナー（アザラシにフィットするスリム3D造形）
    [-0.72, 0.72].forEach((rx) => {
      const runner = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 1.55 + sledTier * 0.14), railMat);
      runner.position.set(rx, 0.12, 0.05);
      sledVisualGroup.add(runner);

      // 前方の反り返り
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.13, 0.48), trimMat);
      tip.position.set(rx, 0.25, -0.82 - sledTier * 0.06);
      tip.rotation.x = 0.56;
      sledVisualGroup.add(tip);
    });

    // ソリ天板（コンパクト＆スタイリッシュ）
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.52 + sledTier * 0.08, 0.13, 1.28), deckMat);
    deck.position.set(0, 0.28, 0.06);
    sledVisualGroup.add(deck);

    // Tier 2+: パイロン突破フロントバンパー＆サイドウイング
    if (sledTier >= 2) {
      const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 1.66, 10), trimMat);
      bumper.rotation.z = Math.PI / 2;
      bumper.position.set(0, 0.30, -0.82);
      sledVisualGroup.add(bumper);

      [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.42 + sledTier * 0.12, 0.07, 0.76), railMat);
        wing.position.set(side * (0.92 + sledTier * 0.05), 0.33, 0.16);
        wing.rotation.z = side * -0.18;
        wing.rotation.y = side * -0.22;
        sledVisualGroup.add(wing);
      });
    }

    // Tier 3+: ネオンアンダーグロー／ロイヤルゴールド装飾
    if (sledTier >= 3) {
      const underGlow = new THREE.Mesh(
        new THREE.BoxGeometry(1.38, 0.06, 1.22),
        new THREE.MeshBasicMaterial({ color: sledTier === 4 ? 0xffe45c : 0x3be8ff })
      );
      underGlow.position.set(0, 0.19, 0.06);
      sledVisualGroup.add(underGlow);
    }

    // 2) ロケット3Dポッド＆噴射炎（花火→ツインジェット→ツインプラズマ→銀河ワープ）
    clearGroup(rocketVisualGroup);
    flameCones = [];
    const podConfigs = [
      { offsets: [[0, 0.50, 0.62]], body: 0xff5447, nose: 0xffd147, scale: 0.78, flameIn: 0xfff8b5, flameOut: 0xff7b1c },
      { offsets: [[-0.92, 0.52, 0.32], [0.92, 0.52, 0.32]], body: 0xdce6f2, nose: 0xff4747, scale: 0.90, flameIn: 0xffffff, flameOut: 0xff9224 },
      { offsets: [[-1.04, 0.56, 0.28], [1.04, 0.56, 0.28]], body: 0x1d4ed8, nose: 0x38f2ff, scale: 0.98, flameIn: 0xe6ffff, flameOut: 0x19b5ff },
      { offsets: [[-1.12, 0.58, 0.26], [1.12, 0.58, 0.26], [0, 0.62, 0.68]], body: 0xf5b301, nose: 0xff59d6, scale: 1.04, flameIn: 0xffffff, flameOut: 0xff58d0 }
    ][rocketTier - 1];

    const podMat = new THREE.MeshStandardMaterial({
      color: podConfigs.body,
      metalness: 0.55,
      roughness: 0.28
    });
    const noseMat = new THREE.MeshStandardMaterial({
      color: podConfigs.nose,
      metalness: 0.4,
      roughness: 0.25,
      emissive: rocketTier >= 3 ? podConfigs.nose : 0x000000,
      emissiveIntensity: rocketTier >= 3 ? 0.55 : 0
    });

    podConfigs.offsets.forEach(([ox, oy, oz]) => {
      const pod = new THREE.Group();
      pod.position.set(ox, oy, oz);
      pod.scale.setScalar(podConfigs.scale);

      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.92, 12), podMat);
      tube.rotation.x = Math.PI / 2;
      pod.add(tube);

      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 12), noseMat);
      cone.rotation.x = -Math.PI / 2;
      cone.position.z = -0.62;
      pod.add(cone);

      const nozzle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.19, 0.14, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: 0x333c48, metalness: 0.8, roughness: 0.3 })
      );
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.z = 0.52;
      pod.add(nozzle);

      // 外側炎＋内側白熱コア（+Z 方向＝後方へ噴射）
      const flameGrp = new THREE.Group();
      flameGrp.position.set(0, 0, 0.6);
      const outer = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 1.85, 10),
        new THREE.MeshBasicMaterial({ color: podConfigs.flameOut, transparent: true, opacity: 0.82 })
      );
      outer.rotation.x = Math.PI / 2;
      outer.position.z = 0.92;
      const inner = new THREE.Mesh(
        new THREE.ConeGeometry(0.13, 1.25, 10),
        new THREE.MeshBasicMaterial({ color: podConfigs.flameIn, transparent: true, opacity: 0.95 })
      );
      inner.rotation.x = Math.PI / 2;
      inner.position.z = 0.62;
      flameGrp.add(outer, inner);
      flameGrp.visible = false;
      pod.add(flameGrp);
      flameCones.push(flameGrp);

      rocketVisualGroup.add(pod);
    });

    // 3) コインUP 頭上アクセサリー（基本→星ピン→ミニ王冠→黄金王冠＋光輪）
    clearGroup(accessoryVisualGroup);
    crownHaloMesh = null;
    magnetRingMesh.visible = incomeTier >= 3;
    magnetRingMesh.material.color.setHex(incomeTier >= 4 ? 0xffe45c : 0x70e4ff);

    if (incomeTier === 2) {
      const star = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({ color: 0xffe14a, emissive: 0xffa600, emissiveIntensity: 0.45, metalness: 0.4, roughness: 0.25 })
      );
      star.position.set(0.26, 2.52, 0.08);
      star.scale.set(1.1, 1.1, 0.45);
      accessoryVisualGroup.add(star);
      crownHaloMesh = star;
    } else if (incomeTier >= 3) {
      const crown = new THREE.Group();
      crown.position.set(0.22, 2.48, 0.08);
      const goldMat = new THREE.MeshStandardMaterial({
        color: incomeTier === 4 ? 0xffdb3b : 0xffbe33,
        emissive: 0xd67e00,
        emissiveIntensity: incomeTier === 4 ? 0.35 : 0.18,
        metalness: 0.72,
        roughness: 0.22
      });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.22, 8), goldMat);
      crown.add(base);
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 5), goldMat);
        spike.position.set(Math.cos(ang) * 0.22, 0.2, Math.sin(ang) * 0.22);
        crown.add(spike);
      }
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.09, 0),
        new THREE.MeshBasicMaterial({ color: incomeTier === 4 ? 0x55eeff : 0xff4f6d })
      );
      gem.position.set(0, 0.04, 0.26);
      crown.add(gem);
      accessoryVisualGroup.add(crown);

      if (incomeTier === 4) {
        const halo = new THREE.Mesh(
          new THREE.TorusGeometry(0.42, 0.045, 8, 24),
          new THREE.MeshBasicMaterial({ color: 0xffe96b })
        );
        halo.rotation.x = Math.PI / 2;
        halo.position.set(0.22, 2.95, 0.08);
        accessoryVisualGroup.add(halo);
        crownHaloMesh = halo;
      }
    }
  }

  // --- 3D パチンコ発射台（レベルで木製→鉄製→サイバー→黄金に進化） ---
  const slingshotGroup = new THREE.Group();
  scene.add(slingshotGroup);
  let slingBandL = null;
  let slingBandR = null;
  let slingHaloRing = null;
  const SLING_FORK_L = new THREE.Vector3(-1.58, 3.85, -1.65);
  const SLING_FORK_R = new THREE.Vector3(1.58, 3.85, -1.65);

  function rebuildSlingshotVisual() {
    clearGroup(slingshotGroup);
    const tier = tierOf(save.upgrades.slingshot);
    const baseY = getTerrainY(0, 1.65);

    const tierCfg = [
      { tint: 0xffffff, band: 0x6f4020, pad: 0x8b5a2b, ring: 0x5c6470, glow: 0x000000, radius: 0.09 },
      { tint: 0xd8e8f8, band: 0x45607d, pad: 0x6c7c8e, ring: 0xc0d2e6, glow: 0x102030, radius: 0.11 },
      { tint: 0xcff8ff, band: 0x00e0ff, pad: 0x133b5c, ring: 0x3ef0ff, glow: 0x00d5ff, radius: 0.125 },
      { tint: 0xfff2b0, band: 0xffcc00, pad: 0xd99b00, ring: 0xffe45c, glow: 0xffb800, radius: 0.14 }
    ][tier - 1];

    // 発射台ベースプレート（ティアで進化）
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.65, 2.95, 0.24, 24),
      new THREE.MeshStandardMaterial({
        color: tierCfg.pad,
        metalness: tier >= 2 ? 0.6 : 0.15,
        roughness: tier >= 2 ? 0.3 : 0.78,
        emissive: tierCfg.glow,
        emissiveIntensity: tier >= 3 ? 0.28 : 0
      })
    );
    pad.position.set(0, baseY + 0.06, -1.65);
    slingshotGroup.add(pad);

    // Tier 3+: 光るエネルギーリング
    slingHaloRing = null;
    if (tier >= 3) {
      slingHaloRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.82, 0.09, 8, 36),
        new THREE.MeshBasicMaterial({ color: tierCfg.ring })
      );
      slingHaloRing.rotation.x = Math.PI / 2;
      slingHaloRing.position.set(0, baseY + 0.22, -1.65);
      slingshotGroup.add(slingHaloRing);
    }

    // 正面Y字パチンコフレーム（prop_slingshot_front.webp）
    const frameW = 4.9;
    const frameH = frameW * (640 / 568);
    const frameMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW, frameH),
      new THREE.MeshBasicMaterial({
        map: textures.slingshotFront,
        color: tierCfg.tint,
        transparent: true,
        alphaTest: 0.1,
        side: THREE.DoubleSide
      })
    );
    frameMesh.position.set(0, baseY + frameH * 0.5 + 0.06, -1.65);
    slingshotGroup.add(frameMesh);

    // 実測金具リング位置に3Dリング装飾を配置
    SLING_FORK_L.set(-frameW * 0.324, baseY + frameH * 0.725 + 0.06, -1.60);
    SLING_FORK_R.set(frameW * 0.324, baseY + frameH * 0.725 + 0.06, -1.60);

    const ringMat = new THREE.MeshStandardMaterial({
      color: tierCfg.ring,
      metalness: 0.75,
      roughness: 0.22,
      emissive: tier >= 3 ? tierCfg.ring : 0x000000,
      emissiveIntensity: tier >= 3 ? 0.65 : 0
    });
    [SLING_FORK_L, SLING_FORK_R].forEach((pt) => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 16), ringMat);
      r.position.copy(pt);
      slingshotGroup.add(r);
    });

    // 動的3Dゴム紐（CylinderGeometry を毎フレーム伸縮）
    const bandGeo = new THREE.CylinderGeometry(tierCfg.radius, tierCfg.radius, 1, 8);
    const bandMat = new THREE.MeshStandardMaterial({
      color: tierCfg.band,
      roughness: 0.4,
      emissive: tier >= 3 ? tierCfg.band : 0x000000,
      emissiveIntensity: tier >= 3 ? 0.55 : 0
    });
    slingBandL = new THREE.Mesh(bandGeo, bandMat);
    slingBandR = new THREE.Mesh(bandGeo, bandMat);
    slingshotGroup.add(slingBandL, slingBandR);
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

  // --- 地面のソリ軌跡リボン（Sled Surfers 風の左右2本ライン） ---
  const TRAIL_POINTS = 48;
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
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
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
    const sledTier = tierOf(save.upgrades.sled);
    const trailHex = boosting
      ? (tierOf(save.upgrades.rocket) >= 3 ? 0x38f2ff : 0xffaa33)
      : fishBoostTimer > 0
        ? 0x4ef2ff
        : [0xeef2f7, 0xffffff, 0x42e0ff, 0xffe45c][sledTier - 1];
    trailRibbonL.material.color.setHex(trailHex);
    trailRibbonR.material.color.setHex(trailHex);

    const posL = trailRibbonL.geometry.attributes.position.array;
    const posR = trailRibbonR.geometry.attributes.position.array;
    const count = trailHistory.length;

    for (let i = 0; i < TRAIL_POINTS; i++) {
      const src = trailHistory[Math.min(count - 1, i)];
      const fade = 1 - i / (TRAIL_POINTS - 1);
      const halfW = (boosting ? 0.34 : 0.22) * Math.max(0.05, fade);
      const baseIdx = i * 6;
      const lx = src.x - 0.72;
      const rx = src.x + 0.72;
      posL[baseIdx] = lx - halfW; posL[baseIdx + 1] = src.y; posL[baseIdx + 2] = src.z;
      posL[baseIdx + 3] = lx + halfW; posL[baseIdx + 4] = src.y; posL[baseIdx + 5] = src.z;
      posR[baseIdx] = rx - halfW; posR[baseIdx + 1] = src.y; posR[baseIdx + 2] = src.z;
      posR[baseIdx + 3] = rx + halfW; posR[baseIdx + 4] = src.y; posR[baseIdx + 5] = src.z;
    }
    trailRibbonL.geometry.attributes.position.needsUpdate = true;
    trailRibbonR.geometry.attributes.position.needsUpdate = true;
  }

  // --- 3D 桜の花びらパーティクル ---
  const PETAL_COUNT = 120;
  const petalPositions = new Float32Array(PETAL_COUNT * 3);
  const petalVel = [];
  for (let i = 0; i < PETAL_COUNT; i++) {
    petalPositions[i * 3] = (Math.random() - 0.5) * 65;
    petalPositions[i * 3 + 1] = Math.random() * 18;
    petalPositions[i * 3 + 2] = -Math.random() * 90;
    petalVel.push({ vx: -1.4 - Math.random() * 1.8, vy: -1.2 - Math.random() * 1.4 });
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
  const petalPoints = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({ color: 0xffb8cf, size: 0.36, transparent: true, opacity: 0.85, depthWrite: false })
  );
  scene.add(petalPoints);

  // --- コース要素データ ---
  let buildings = [];
  let ramps = [];
  let cones = [];
  let pickups = [];
  let speedStrips = [];
  let flyingCones = [];
  let rivalEntities = [];
  let bestFlagObj = null;
  let passedBestThisRun = false;

  // --- 街中3Dオープンフィールド構築 ---
  function buildWorld() {
    while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
    buildings = [];
    ramps = [];
    cones = [];
    pickups = [];
    speedStrips = [];
    flyingCones = [];
    rivalEntities = [];
    bestFlagObj = null;

    stageGoalM = 360 + (save.stage - 1) * 90;
    courseSeed = save.stage * 23 + save.courseIdx * 97;
    const c = COURSES[save.courseIdx];

    buildBackdrop();

    // 1. 立体3D起伏地形メッシュ（広大な街中オープンフィールド）
    const totalLen = stageGoalM + 170;
    const startOffset = 28; // dist = -28 .. stageGoalM + 142
    const segX = 48;
    const segZ = Math.min(240, Math.round(totalLen / 2.3));
    const terrainGeo = new THREE.PlaneGeometry(96, totalLen, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const colAsph = new THREE.Color(c.asphalt);
    const colCurb = new THREE.Color(0xdcd9cf);
    const colPlaza = new THREE.Color(c.plaza);
    const colAlley = new THREE.Color(c.alley);
    const colPark = new THREE.Color(c.park);
    const colBank = new THREE.Color(0x649448);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const localZ = posAttr.getZ(i);
      // Z を反転させずに平行移動のみ行い、上面法線(+Y)と表面ワインディングを正しく維持
      const worldZ = localZ - (totalLen * 0.5 - startOffset);
      const dist = -worldZ;
      const vy = getTerrainY(vx, dist);
      posAttr.setXYZ(i, vx, vy, worldZ);

      const ax = Math.abs(vx);
      if (ax < 5.6) tmpCol.copy(colAsph);
      else if (ax < 6.5) tmpCol.copy(colCurb);
      else if (ax < 18.5) tmpCol.copy(colPlaza);
      else if (ax < 25.5) tmpCol.copy(colAlley);
      else if (ax < 34.5) tmpCol.copy(colPark);
      else tmpCol.copy(colBank);

      // 坂道の勾配に応じた自然な陰影
      const slp = getSlopeDZ(vx, dist);
      const shade = Math.max(0.86, Math.min(1.14, 1.0 + slp * 0.55));
      tmpCol.multiplyScalar(shade);
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMesh = new THREE.Mesh(
      terrainGeo,
      new THREE.MeshLambertMaterial({ vertexColors: true, map: groundDetailTex })
    );
    worldGroup.add(terrainMesh);

    // 大通りの中央白破線＆横断歩道（3D地形に沿う）
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xf4f7fa, transparent: true, opacity: 0.85, depthWrite: false });
    for (let d = 6; d < stageGoalM + 40; d += 12) {
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 5.2), lineMat);
      dash.rotation.x = -Math.PI / 2;
      const y1 = getTerrainY(0, d - 2.6);
      const y2 = getTerrainY(0, d + 2.6);
      dash.position.set(0, (y1 + y2) * 0.5 + 0.05, -d);
      dash.rotation.x = -Math.PI / 2 + Math.atan2(y2 - y1, 5.2);
      worldGroup.add(dash);

      if (d > 24 && d % 72 === 6) {
        for (let b = -3; b <= 3; b++) {
          const cw = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 3.6), lineMat);
          cw.position.set(b * 1.45, getTerrainY(b * 1.45, d) + 0.055, -d);
          cw.rotation.x = -Math.PI / 2;
          worldGroup.add(cw);
        }
      }
    }

    // 2. つるつるタイル加速坂（Sled Surfers の氷床枠・ルート工夫用）
    const stripMat = new THREE.MeshBasicMaterial({
      map: speedStripTex,
      transparent: true,
      opacity: 0.86,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    for (let d = 34; d < stageGoalM - 24; d += 44) {
      const side = seededRand(courseSeed + d * 1.7) > 0.5 ? 1 : -1;
      const sx = side * (9 + seededRand(courseSeed + d * 3.1) * 14);
      const len = 18;
      const stripGeo = new THREE.PlaneGeometry(3.8, len, 2, 10);
      stripGeo.rotateX(-Math.PI / 2);
      const sp = stripGeo.attributes.position;
      for (let i = 0; i < sp.count; i++) {
        const vx = sx + sp.getX(i);
        const vz = -(d + sp.getZ(i));
        sp.setXYZ(i, vx, getTerrainY(vx, -vz) + 0.07, vz);
      }
      const stripMesh = new THREE.Mesh(stripGeo, stripMat);
      worldGroup.add(stripMesh);
      speedStrips.push({ x: sx, dStart: d - len * 0.5, dEnd: d + len * 0.5, halfW: 2.0 });
    }

    // 3. 3D 建物群（街区を形成しつつ広く自由に抜けられる配置）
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

    const roofFenceMat = new THREE.MeshLambertMaterial({ color: 0x5d6773 });
    for (let d = 24; d < stageGoalM + 35; d += 19) {
      // 左右の街区＋時おり広場に独立ビル（抜け道たっぷり確保）
      const slots = [
        -29 + (seededRand(courseSeed + d * 2.1) - 0.5) * 4,
        -14.5 + (seededRand(courseSeed + d * 2.7) - 0.5) * 3.5,
        14.5 + (seededRand(courseSeed + d * 3.3) - 0.5) * 3.5,
        29 + (seededRand(courseSeed + d * 3.9) - 0.5) * 4
      ];
      slots.forEach((bx, si) => {
        // 45% の確率で空き地・広場にして開けた街中感を出す
        const r = seededRand(courseSeed + d * 5 + si * 13);
        if (r < 0.42) return;
        // 加速坂の上には建てない
        if (speedStrips.some((st) => Math.abs(bx - st.x) < 5.5 && d >= st.dStart - 6 && d <= st.dEnd + 6)) return;

        const tpl = facadeCache[Math.floor(seededRand(courseSeed + d * 7 + si * 19) * facadeCache.length)];
        const bw = tpl.isKon ? 7.2 : (5.0 + seededRand(d + si) * 2.4);
        const bd = tpl.isKon ? 5.6 : (5.0 + seededRand(d * 2 + si) * 2.6);
        const bh = tpl.isKon ? 3.8 : (tpl.floors * 2.8 + 0.8);
        const by = getTerrainY(bx, d);

        const bMesh = new THREE.Mesh(
          new THREE.BoxGeometry(bw, bh, bd),
          [tpl.mat, tpl.mat, tpl.roofMat, tpl.roofMat, tpl.mat, tpl.mat]
        );
        bMesh.position.set(bx, by + bh * 0.5 - 0.8, -d);
        worldGroup.add(bMesh);

        // 屋上フェンスやペントハウス（立体感アップ）
        if (tpl.floors >= 3) {
          const pent = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.36, 1.4, bd * 0.36), tpl.roofMat);
          pent.position.set(bx + bw * 0.18, by + bh + 0.1, -d);
          worldGroup.add(pent);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.96, 0.45, bd * 0.96), roofFenceMat);
          rail.position.set(bx, by + bh - 0.58, -d);
          worldGroup.add(rail);
        }

        buildings.push({ x: bx, dist: d, halfW: bw * 0.5, halfD: bd * 0.5 });

        // 建物脇に自販機を添える
        if (seededRand(courseSeed + d * 11 + si) > 0.62) {
          const vx = bx + (bx > 0 ? -bw * 0.5 - 1.1 : bw * 0.5 + 1.1);
          const vm = new THREE.Mesh(
            new THREE.PlaneGeometry(1.75, 1.7),
            new THREE.MeshBasicMaterial({ map: textures.vending, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
          );
          vm.position.set(vx, getTerrainY(vx, d) + 0.82, -d + 0.6);
          worldGroup.add(vm);
        }
      });
    }

    // 4. 頭上の電飾ガーランド／商店街フラッグ（Sled Surfers スクショ着想の立体演出！）
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x5c6875, metalness: 0.5, roughness: 0.5 });
    const bulbColors = [0xff595e, 0xffca3a, 0x38d9ff, 0x8ac926, 0xff77c8];
    const bulbGeo = new THREE.SphereGeometry(0.24, 8, 6);
    for (let d = 18; d < stageGoalM - 12; d += 46) {
      const span = 12.5;
      const yL = getTerrainY(-span, d);
      const yR = getTerrainY(span, d);
      const h = 7.4;

      [-1, 1].forEach((s) => {
        const px = s * span;
        const py = s < 0 ? yL : yR;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, h, 8), poleMat);
        pole.position.set(px, py + h * 0.5 - 0.3, -d);
        worldGroup.add(pole);
      });

      const wirePts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const wx = -span + t * span * 2;
        const sag = Math.sin(t * Math.PI) * 1.45;
        const wy = yL * (1 - t) + yR * t + h - 0.45 - sag;
        wirePts.push(new THREE.Vector3(wx, wy, -d));
        if (i > 0 && i < 14) {
          const bulb = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: bulbColors[i % bulbColors.length] }));
          bulb.position.set(wx, wy - 0.22, -d);
          worldGroup.add(bulb);
        }
      }
      const wireLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(wirePts),
        new THREE.LineBasicMaterial({ color: 0x2d3748 })
      );
      worldGroup.add(wireLine);
    }

    // 5. 桜の街路樹（花壇枠＋prop_sakura.webp で春らしい街並み）
    const sakuraMat = new THREE.MeshBasicMaterial({ map: textures.sakura, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide });
    const planterMat = new THREE.MeshLambertMaterial({ color: 0x9aa3ad });
    for (let d = 14; d < stageGoalM + 20; d += 22) {
      [-1, 1].forEach((side) => {
        const sx = side * (7.2 + (seededRand(courseSeed + d * 4 + side) > 0.55 ? 16 : 0));
        if (buildings.some((b) => Math.abs(sx - b.x) < b.halfW + 2.8 && Math.abs(d - b.dist) < b.halfD + 2.8)) return;
        const sy = getTerrainY(sx, d);
        const planter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 2.0), planterMat);
        planter.position.set(sx, sy + 0.12, -d);
        worldGroup.add(planter);

        const tree = new THREE.Mesh(new THREE.PlaneGeometry(5.1, 6.0), sakuraMat);
        tree.position.set(sx, sy + 2.95, -d);
        worldGroup.add(tree);
      });
    }

    // 6. 3D 木製ジャンプ台（ルート上の重要加速＆滞空ギミック）
    const rampWedgeGeo = new THREE.BufferGeometry();
    // 幅 3.6, 長さ 4.8, 高さ 1.55 のくさび形ジャンプ台（手前 z=+2.4 が低く、奥 z=-2.4 が高い）
    const rw = 1.8, rl = 2.4, rh = 1.55;
    const rampVerts = new Float32Array([
      // 斜面（表）
      -rw, 0, rl,   rw, 0, rl,   rw, rh, -rl,
      -rw, 0, rl,   rw, rh, -rl, -rw, rh, -rl,
      // 背面
      -rw, 0, -rl, -rw, rh, -rl, rw, rh, -rl,
      -rw, 0, -rl,  rw, rh, -rl, rw, 0, -rl,
      // 左面
      -rw, 0, rl,  -rw, rh, -rl, -rw, 0, -rl,
      // 右面
       rw, 0, rl,   rw, 0, -rl,   rw, rh, -rl
    ]);
    const rampUvs = new Float32Array([
      0, 0, 1, 0, 1, 1,
      0, 0, 1, 1, 0, 1,
      0, 0, 0, 1, 1, 1,
      0, 0, 1, 1, 1, 0,
      0, 0, 1, 1, 1, 0,
      0, 0, 1, 0, 1, 1
    ]);
    rampWedgeGeo.setAttribute('position', new THREE.BufferAttribute(rampVerts, 3));
    rampWedgeGeo.setAttribute('uv', new THREE.BufferAttribute(rampUvs, 2));
    rampWedgeGeo.computeVertexNormals();
    const rampMat = new THREE.MeshLambertMaterial({ map: rampTex });

    const rampStep = Math.round(34 / c.rampFreq);
    for (let d = 28; d < stageGoalM - 20; d += rampStep) {
      const rx = (seededRand(courseSeed + d * 6.3) - 0.5) * 32;
      if (buildings.some((b) => Math.abs(rx - b.x) < b.halfW + 3.2 && Math.abs(d - b.dist) < b.halfD + 4.5)) continue;
      const ry = getTerrainY(rx, d);
      const rm = new THREE.Mesh(rampWedgeGeo, rampMat);
      rm.position.set(rx, ry - 0.05, -d);
      worldGroup.add(rm);
      ramps.push({ x: rx, dist: d, halfW: rw + 0.5, used: false });

      // ジャンプ台の先の空中にご褒美コイン/ダイヤ弧を配置
      for (let a = 0; a < 3; a++) {
        const ad = d + 6 + a * 4.5;
        const ay = 1.6 + Math.sin(((a + 1) / 4) * Math.PI) * 2.2;
        addPickup(a === 1 && seededRand(d * 9) > 0.55 ? 'diamond' : 'coin', rx, ad, ay);
      }
    }

    // 7. 3D 障害物パイロン（ソリLv.3未満で減速、Lv.3以上で吹っ飛ばし突破ボーナス！）
    const coneOrangeMat = new THREE.MeshStandardMaterial({ color: 0xff4b24, roughness: 0.4 });
    const coneWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, emissive: 0x222222 });
    const coneBaseMat = new THREE.MeshStandardMaterial({ color: 0x20262e, roughness: 0.7 });
    for (let d = 30; d < stageGoalM - 16; d += 18) {
      const count = seededRand(courseSeed + d * 3) > 0.55 ? 2 : 1;
      for (let k = 0; k < count; k++) {
        const cx = (seededRand(courseSeed + d * 9 + k * 29) - 0.5) * 34;
        if (buildings.some((b) => Math.abs(cx - b.x) < b.halfW + 1.8 && Math.abs(d - b.dist) < b.halfD + 2.5)) continue;
        if (ramps.some((rp) => Math.abs(cx - rp.x) < 3.4 && Math.abs(d - rp.dist) < 5.0)) continue;
        const cy = getTerrainY(cx, d);

        const cg = new THREE.Group();
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.15), coneBaseMat);
        base.position.y = 0.08;
        const body = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.35, 12), coneOrangeMat);
        body.position.y = 0.8;
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.34, 12), coneWhiteMat);
        band.position.y = 0.96;
        cg.add(base, body, band);
        cg.position.set(cx, cy, -d);
        worldGroup.add(cg);
        cones.push({ x: cx, dist: d, mesh: cg, hit: false });
      }
    }

    // 8. コイン・ダイヤ・落ちている「魚」（加速ピックアップ）を街中に配置
    function addPickup(type, px, pd, extraY = 0) {
      if (buildings.some((b) => Math.abs(px - b.x) < b.halfW + 1.3 && Math.abs(pd - b.dist) < b.halfD + 1.3)) return;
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
            opacity: 0.62,
            depthWrite: false
          })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.set(px, getTerrainY(px, pd) + 0.08, -pd);
        worldGroup.add(halo);
      }

      pickups.push({
        type,
        x: px,
        y: py,
        baseY: py,
        dist: pd,
        mesh: sp,
        halo,
        taken: false,
        phase: Math.random() * Math.PI * 2
      });
    }

    // コインライン（大通り＆広場の複数ルートに誘惑配置）
    for (let d = 14; d < stageGoalM - 8; d += 9) {
      const laneCenter = Math.sin(d * 0.055 + courseSeed) * 14;
      const isDia = (d % 45 === 14);
      addPickup(isDia ? 'diamond' : 'coin', laneCenter, d);
      // 広場側のサブコイン列
      if (d % 18 === 5) {
        const altX = (laneCenter > 0 ? -1 : 1) * (10 + seededRand(courseSeed + d) * 12);
        addPickup('coin', altX, d);
        addPickup('coin', altX, d + 4);
      }
    }

    // 落ちている「魚」（たまに街中・広場・加速坂付近に落ちており、拾うとミニ加速！）
    const fishStep = Math.round(32 / c.fishFreq);
    for (let d = 22; d < stageGoalM - 16; d += fishStep) {
      const fx = (seededRand(courseSeed + d * 13.7) - 0.5) * 34;
      addPickup('fish', fx, d);
    }

    // 9. 自己ベスト旗（BEST xxxm）
    const bestM = save.bestByStage[save.stage] || 0;
    if (bestM >= 15 && bestM < stageGoalM - 5) {
      const bf = new THREE.Group();
      const bx = 6.2;
      const by = getTerrainY(bx, bestM);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.1, 4.6, 8),
        new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.7, roughness: 0.25 })
      );
      pole.position.y = 2.3;
      const flag = new THREE.Mesh(
        new THREE.PlaneGeometry(3.8, 1.4),
        new THREE.MeshBasicMaterial({ map: makeBestFlagTexture(Math.round(bestM)), side: THREE.DoubleSide })
      );
      flag.position.set(1.9, 3.85, 0);
      bf.add(pole, flag);
      bf.position.set(bx, by, -bestM);
      worldGroup.add(bf);
      bestFlagObj = { dist: bestM, group: bf };
    }

    // 10. 3D ゴールアーチ（チェッカーフラッグゲート）
    const gy = getTerrainY(0, stageGoalM);
    const archGroup = new THREE.Group();
    const archSpan = 14.5;
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0xff4c54, roughness: 0.35 });
    [-archSpan, archSpan].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 8.8, 12), pillarMat);
      pillar.position.set(px, 4.4, 0);
      archGroup.add(pillar);
    });
    const banner = new THREE.Mesh(
      new THREE.BoxGeometry(archSpan * 2 + 1.2, 2.2, 0.55),
      new THREE.MeshBasicMaterial({ map: checkerTex })
    );
    banner.position.set(0, 8.0, 0);
    archGroup.add(banner);

    const finishLine = new THREE.Mesh(
      new THREE.PlaneGeometry(66, 3.4),
      new THREE.MeshBasicMaterial({ map: checkerTex, side: THREE.DoubleSide })
    );
    finishLine.rotation.x = -Math.PI / 2;
    finishLine.position.set(0, 0.12, 0);
    archGroup.add(finishLine);

    archGroup.position.set(0, gy, -stageGoalM);
    worldGroup.add(archGroup);

    // 11. ライバルアザラシ（将来のレースモード土台・3Dオープンフィールド版）
    const rivalDefs = [
      { name: 'しろまる', x: -3.2, dist: 3.5, baseSpeed: 11.8 + save.stage * 1.4, phase: 0.3, tint: 0xc8f0ff },
      { name: 'ももたん', x: 3.2, dist: 2.5, baseSpeed: 13.0 + save.stage * 1.5, phase: 2.1, tint: 0xffd2eb }
    ];
    rivalDefs.forEach((rd) => {
      const rg = new THREE.Group();
      const rm = new THREE.Mesh(
        new THREE.PlaneGeometry(2.2, 2.08),
        new THREE.MeshBasicMaterial({ map: textures.sealSmileFwd, color: rd.tint, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
      );
      rm.position.y = 1.2;
      rg.add(rm);
      rg.visible = save.rivalMode;
      worldGroup.add(rg);
      rivalEntities.push({ ...rd, y: 0, vy: 0, group: rg });
    });

    rebuildSlingshotVisual();
    rebuildPlayerUpgrades();
  }

  // --- ゲーム状態 ---
  let state = 'idle'; // idle | aiming | playing | result
  let playerX = 0;
  let playerDist = 0;
  let playerY = 0; // 地面からの高さ
  let vx = 0;
  let vz = 0; // 前進速度（m/s）
  let vy = 0;
  let pullRatio = 0;
  let aimAngle = 0; // -0.45 .. +0.45 rad（左右狙い撃ち）
  let boostFuel = 1;
  let boosting = false;
  let fishBoostTimer = 0;
  let onSpeedStrip = false;
  let reaction = 'wavePaw';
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

  const poseMap = {
    lookAhead: 'sealLookAhead',
    smileFwd: 'sealSmileFwd',
    sparkleFwd: 'sealSparkleFwd',
    wavePaw: 'sealWavePaw',
    waveWink: 'sealWaveWink',
    braceGrit: 'sealBraceGrit',
    bracePanic: 'sealBracePanic',
    banzai: 'sealBanzai'
  };

  function getPlayerRank() {
    let ahead = 0;
    rivalEntities.forEach((r) => { if (r.dist > playerDist) ahead += 1; });
    return ahead + 1;
  }

  function resetRun(keepStage = true) {
    if (!keepStage) save.stage += 1;
    buildWorld();
    playerX = 0;
    playerDist = 0;
    playerY = 0;
    vx = 0;
    vz = 0;
    vy = 0;
    pullRatio = 0;
    aimAngle = 0;
    boostFuel = 1;
    boosting = false;
    fishBoostTimer = 0;
    onSpeedStrip = false;
    reaction = 'wavePaw';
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

    launchHint.classList.remove('hidden');
    upgradeBar.classList.remove('hidden');
    playControls.classList.add('hidden');
    powerToast.classList.add('hidden');
    stallHint.classList.add('hidden');
    resultModal.classList.add('hidden');
    // リセット直後にカメラを一瞬のズーム寄りなく即座に待機位置へ配置
    const idleGroundY = getTerrainY(0, 0.2);
    camera.position.set(0, idleGroundY + 5.6, 11.4);
    camera.lookAt(0, idleGroundY + 0.5, -24);
    camera.fov = 56;
    camera.updateProjectionMatrix();
    updateHUD();
  }

  function updateHUD() {
    stageNumEl.textContent = save.stage;
    courseBtn.textContent = `🗺 ${COURSES[save.courseIdx].name} ▾`;
    rivalBtn.textContent = `🏁 ライバル: ${save.rivalMode ? 'ON' : 'OFF'}`;
    rivalBtn.classList.toggle('active', save.rivalMode);
    soundBtn.textContent = save.sound ? '🔊' : '🔇';
    coinCountEl.textContent = save.coins.toLocaleString();
    diamondCountEl.textContent = save.diamonds.toLocaleString();

    const distM = Math.max(0, Math.round(playerDist));
    const pct = Math.min(100, (distM / Math.max(1, stageGoalM)) * 100);
    distTextEl.textContent = `${distM}m`;
    goalTextEl.textContent = `${stageGoalM}m`;
    progressFillEl.style.height = `${pct}%`;
    progressKnobEl.style.bottom = `${pct}%`;
    progressPctEl.textContent = `${Math.round(pct)}%`;

    const bestM = save.bestByStage[save.stage] || 0;
    if (bestM >= 10 && bestM < stageGoalM) {
      const bestPct = Math.min(98, (bestM / stageGoalM) * 100);
      bestMarkerEl.classList.remove('hidden');
      bestMarkerEl.style.bottom = `${bestPct}%`;
    } else {
      bestMarkerEl.classList.add('hidden');
    }

    const totalSpd = Math.hypot(vz, vx);
    speedBadgeEl.textContent = `${Math.round(totalSpd * 3.6)} km/h`;

    if (save.rivalMode && (state === 'playing' || state === 'idle')) {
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

    ['slingshot', 'sled', 'income', 'rocket'].forEach((t) => {
      const lv = save.upgrades[t];
      const tier = tierOf(lv);
      const c = costOf(t);
      const isDia = t === 'rocket';
      document.getElementById(`lv-${t}`).textContent = `Lv.${lv}`;
      document.getElementById(`cost-${t}`).textContent = `${c}`;
      document.getElementById(`tier-${t}`).textContent = TIER_NAMES[t][tier - 1];
      const btn = document.querySelector(`.upg-btn[data-type="${t}"]`);
      btn.classList.remove('tier-1', 'tier-2', 'tier-3', 'tier-4');
      btn.classList.add(`tier-${tier}`);
      const afford = isDia ? save.diamonds >= c : save.coins >= c;
      btn.classList.toggle('disabled', !afford);
    });
  }

  function addFloat(x, y, text, color = '#fff') {
    floatTexts.push({ x, y, text, color, vy: -56, life: 0.95, maxLife: 0.95 });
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

  // --- コースモーダル ---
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

  // --- 強化ボタン（即時3D見た目進化！） ---
  document.querySelectorAll('.upg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAudio();
      if (state !== 'idle') return;
      const t = btn.dataset.type;
      const c = costOf(t);
      if (t === 'rocket') {
        if (save.diamonds < c) {
          addFloat(W * 0.5, H * 0.72, 'ダイヤが足りないよ', '#7ce7ff');
          return tone(200, 0.1, 'sawtooth', 0.05);
        }
        save.diamonds -= c;
      } else {
        if (save.coins < c) {
          addFloat(W * 0.5, H * 0.72, 'コインが足りないよ', '#ffd85a');
          return tone(200, 0.1, 'sawtooth', 0.05);
        }
        save.coins -= c;
      }
      save.upgrades[t] += 1;
      const newTier = tierOf(save.upgrades[t]);
      rebuildSlingshotVisual();
      rebuildPlayerUpgrades();
      bouncePop = 1.0;
      reaction = 'banzai';
      reactionTimer = 0.95;
      showEmote('✨', 0.9);
      spawnBurst2D(W * 0.5, H * 0.58, newTier >= 4 ? '#ffe852' : '#7ae8ff', 24);
      addFloat(W * 0.5, H * 0.48, `${TIER_NAMES[t][newTier - 1]} Lv.${save.upgrades[t]}!`, '#fff49c');
      playFanfare('upgrade');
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

  soundBtn.addEventListener('click', () => {
    save.sound = !save.sound;
    if (save.sound) { unlockAudio(); tone(640, 0.07, 'sine', 0.06); }
    persist();
    updateHUD();
  });

  // --- 発射 ---
  function doLaunch(power = 0.92, angle = 0) {
    unlockAudio();
    const s = stats();
    const ratio = Math.max(0.45, Math.min(1, power));
    const launchV = s.launchSpeed * (0.62 + ratio * 0.38);
    vz = Math.cos(angle) * launchV;
    vx = Math.sin(angle) * launchV * 0.9;
    playerY = 0.25;
    vy = 2.6 + ratio * 1.8;
    state = 'playing';
    runTime = 0;
    stallTime = 0;
    pullRatio = 0;
    aimAngle = 0;
    reaction = 'banzai';
    reactionTimer = 1.05;
    showEmote('🎉', 0.9);
    squash = 0.38;
    shake = 6;

    const tier = tierOf(save.upgrades.slingshot);
    spawnBurst2D(W * 0.5, H * 0.62, tier >= 4 ? '#ffe95c' : tier >= 3 ? '#5ce6ff' : '#fff5b0', 26);
    tone(210, 0.14, 'sawtooth', 0.08, 260);
    tone(310, 0.26, 'triangle', 0.08, 440, 0.05);

    launchHint.classList.add('hidden');
    upgradeBar.classList.add('hidden');
    powerToast.classList.add('hidden');
    playControls.classList.remove('hidden');
    updateHUD();
  }

  quickLaunchBtn.addEventListener('click', () => {
    if (state === 'idle') doLaunch(0.95, 0);
  });

  // --- ブースト（独立マルチタッチ boostPointerId） ---
  const setBoost = (on) => {
    if (state !== 'playing') return;
    unlockAudio();
    const next = on && boostFuel > 0.01;
    if (next && !boosting) {
      reaction = 'waveWink';
      reactionTimer = 0.4;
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

  nextBtn.addEventListener('click', () => {
    unlockAudio();
    resetRun(!clearedStage);
  });
  retryBtn.addEventListener('click', () => {
    unlockAudio();
    resetRun(true);
  });

  // --- タッチ／ドラッグ／自由カーブ操舵（iPhone対応） ---
  let dragId = null;
  let dragStartY = 0;
  let dragStartX = 0;
  let steerInput = 0; // -1 .. +1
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
      reaction = 'braceGrit';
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
      pullRatio = Math.max(0, Math.min(1, (e.clientY - dragStartY) / 140));
      // 左に引っ張ると右へ、右に引っ張ると左へ狙い撃ち（パチンコの直感操作）
      aimAngle = Math.max(-0.46, Math.min(0.46, -(e.clientX - dragStartX) / 160));
      const pct = Math.round(pullRatio * 100);
      const dirMark = aimAngle < -0.1 ? '↖' : aimAngle > 0.1 ? '↗' : '↑';
      powerLabel.textContent = pct >= 90 ? `MAXパワー! ${pct}% ${dirMark}` : `引っ張り ${pct}% ${dirMark}`;
      powerBar.style.width = `${pct}%`;
      reaction = pullRatio > 0.72 ? 'bracePanic' : 'braceGrit';
    } else if (state === 'playing') {
      const distX = e.clientX - dragStartX;
      if (Math.abs(distX) > 8) {
        movedHoriz = true;
        holdSteer = 0;
        steerInput = Math.max(-1, Math.min(1, distX / (W * 0.24)));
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
        reaction = 'wavePaw';
        launchHint.classList.remove('hidden');
      }
    }
  };
  window.addEventListener('pointerup', endPointer);
  window.addEventListener('pointercancel', endPointer);
  window.addEventListener('blur', endPointer);

  // PCキーボード補助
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

  // --- フィニッシュ処理 ---
  function finishRun(cleared) {
    state = 'result';
    clearedStage = cleared;
    boosting = false;
    boostPointerId = null;
    holdSteer = 0;
    steerInput = 0;
    boostBtn.classList.remove('active');
    playControls.classList.add('hidden');
    stallHint.classList.add('hidden');

    const distM = Math.max(0, Math.round(playerDist));
    const prevBest = save.bestByStage[save.stage] || 0;
    const isNewBest = distM > prevBest && distM >= 15;
    if (distM > prevBest) save.bestByStage[save.stage] = distM;

    // 距離ボーナス＋クリアボーナス（序盤でも毎回しっかり強化できるテンポ感）
    const distBonus = Math.round((distM * 0.18) * stats().coinMult);
    const goalBonus = cleared ? Math.round((55 + save.stage * 28) * stats().coinMult) : 0;
    const bonusDia = cleared ? 2 : (isNewBest && distM >= stageGoalM * 0.55 ? 1 : 0);

    save.coins += distBonus + goalBonus;
    save.diamonds += bonusDia;
    runCoins += distBonus + goalBonus;
    runDias += bonusDia;
    persist();

    resultSealImg.src = cleared ? 'assets/seal_wave_wink.webp' : 'assets/seal_smile_fwd.webp';
    newBestBadge.classList.toggle('hidden', !isNewBest || cleared);
    resultTitle.textContent = cleared ? `STAGE ${save.stage} ゴール！` : `到達 ${distM}m / ${stageGoalM}m`;
    resultSub.textContent = cleared
      ? 'コイン・ダイヤ・強化はそのまま次の街へ引き継がれます！'
      : 'パチンコやソリを強化したり、魚・つるつる坂・ジャンプ台を狙ってみよう！';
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
    reaction = cleared ? 'waveWink' : 'smileFwd';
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

    if (slingHaloRing) slingHaloRing.rotation.z += dt * 1.4;
    if (crownHaloMesh) crownHaloMesh.rotation.y += dt * 2.4;
    if (magnetRingMesh.visible) magnetRingMesh.rotation.z -= dt * 1.5;

    // 吹っ飛んだパイロンの3Dアニメ
    for (let i = flyingCones.length - 1; i >= 0; i--) {
      const fc = flyingCones[i];
      fc.mesh.position.x += fc.vx * dt;
      fc.mesh.position.y += fc.vy * dt;
      fc.mesh.position.z += fc.vz * dt;
      fc.vy -= 22 * dt;
      fc.mesh.rotation.x += fc.rx * dt;
      fc.mesh.rotation.z += fc.rz * dt;
      fc.life -= dt;
      if (fc.life <= 0) {
        fc.mesh.visible = false;
        flyingCones.splice(i, 1);
      }
    }

    // 2D オーバーレイパーティクル・文字更新
    for (let i = burst2D.length - 1; i >= 0; i--) {
      const p = burst2D[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) burst2D.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.y += f.vy * dt;
      f.life -= dt;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }

    // 3D 桜の花びら
    const pp = petalGeo.attributes.position.array;
    const basePz = -playerDist;
    const basePy = getTerrainY(playerX, playerDist);
    for (let i = 0; i < PETAL_COUNT; i++) {
      pp[i * 3] += petalVel[i].vx * dt;
      pp[i * 3 + 1] += petalVel[i].vy * dt;
      if (pp[i * 3 + 1] < basePy - 2 || pp[i * 3 + 2] > basePz + 14) {
        pp[i * 3] = playerX + (Math.random() - 0.5) * 58;
        pp[i * 3 + 1] = basePy + 9 + Math.random() * 14;
        pp[i * 3 + 2] = basePz - 4 - Math.random() * 75;
      }
    }
    petalGeo.attributes.position.needsUpdate = true;

    // 待機中のアイドル反応
    if (state === 'idle') {
      if (reactionTimer > 0) reactionTimer -= dt;
      else if (elapsed - lastPoseTime > 2.3) {
        lastPoseTime = elapsed;
        const cycle = ['wavePaw', 'lookAhead', 'smileFwd'];
        reaction = cycle[(cycle.indexOf(reaction) + 1) % cycle.length];
        if (reaction === 'wavePaw') showEmote('♪', 0.8);
      }
      return;
    }

    if (state === 'aiming' || state !== 'playing') return;

    runTime += dt;
    const s = stats();

    // 自由フィールド左右操舵（スワイプ／タップ／キーボード）
    let activeSteer = steerInput;
    if (keys.ArrowLeft || keys.KeyA) activeSteer = -1;
    if (keys.ArrowRight || keys.KeyD) activeSteer = 1;
    if (!movedHoriz && holdSteer !== 0) activeSteer = holdSteer * 0.85;

    const airFactor = playerY > 0.2 ? 0.55 : 1.0;
    const desiredVx = activeSteer * Math.min(18, 8.5 + vz * 0.36);
    vx += (desiredVx - vx) * Math.min(1, dt * (activeSteer !== 0 ? 7.5 : 4.2) * airFactor);

    // 坂道勾配＆つるつるタイル坂判定
    const slopeDZ = getSlopeDZ(playerX, playerDist);
    onSpeedStrip = playerY <= 0.22 && speedStrips.some(
      (st) => playerDist >= st.dStart && playerDist <= st.dEnd && Math.abs(playerX - st.x) < st.halfW
    );

    // 物理加速度：下り坂重力＋ロケット＋魚加速＋摩擦
    const slopeAccel = slopeDZ * 9.8; // 下り坂(約+0.085)で約+0.83 m/s²
    if (boosting && boostFuel > 0) {
      boostFuel = Math.max(0, boostFuel - dt / s.boostDuration);
      vz = Math.min(s.maxSpeed + s.boostPower * 0.75, vz + (s.boostPower + 4.5) * dt);
      boostSoundTick += dt;
      if (boostSoundTick > 0.14) {
        boostSoundTick = 0;
        tone(170 + vz * 5, 0.08, 'sawtooth', 0.025, 45);
      }
      if (reactionTimer <= 0) reaction = 'waveWink';
      if (boostFuel <= 0) setBoost(false);
    } else {
      let drag = playerY > 0.15 ? s.airDrag : s.groundDrag;
      if (onSpeedStrip) drag *= 0.35;
      if (fishBoostTimer > 0) drag *= 0.45;
      const stripPush = onSpeedStrip ? 1.85 : 0;
      const fishPush = fishBoostTimer > 0 ? 2.4 : 0;
      const steerDrag = Math.abs(activeSteer) * 0.25;
      vz = Math.max(0, vz + (slopeAccel + stripPush + fishPush - drag - steerDrag) * dt);
    }

    // 位置更新
    playerX += vx * dt;
    playerDist += vz * dt;

    // 街の外周バンクによる自然な押し戻し（壁に閉じ込めない広い自由フィールド）
    if (Math.abs(playerX) > FIELD_HALF_W + 2.5) {
      const sign = Math.sign(playerX);
      playerX = sign * (FIELD_HALF_W + 2.5);
      vx = -sign * Math.abs(vx) * 0.45;
    }

    // ジャンプ物理
    if (playerY > 0 || vy > 0) {
      playerY += vy * dt;
      vy -= 15.5 * dt;
      if (playerY <= 0) {
        playerY = 0;
        if (Math.abs(vy) > 2.8) {
          squash = 0.34;
          shake = Math.max(shake, 4.0);
          spawnBurst2D(W * 0.5, H * 0.68, '#f0eadc', 10);
          tone(130, 0.09, 'triangle', 0.07, -45);
        }
        vy = 0;
      }
    }

    // 地面のソリ軌跡サンプリング
    trailSampleTick += dt;
    if (trailSampleTick >= 0.022 && vz > 2.5 && playerY <= 0.18) {
      trailSampleTick = 0;
      trailHistory.unshift({
        x: playerX,
        y: getTerrainY(playerX, playerDist) + 0.08,
        z: -playerDist
      });
      if (trailHistory.length > TRAIL_POINTS) trailHistory.pop();
    }

    // 建物当たり判定（側面に擦っても気持ちよく弾かれて滑走継続）
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (Math.abs(playerDist - b.dist) < b.halfD + 0.95 && Math.abs(playerX - b.x) < b.halfW + 0.95 && playerY < 4.5) {
        const pushSign = playerX >= b.x ? 1 : -1;
        playerX = b.x + pushSign * (b.halfW + 1.05);
        vx = pushSign * Math.max(6.5, Math.abs(vx) * 0.7);
        vz = Math.max(3.2, vz * 0.72);
        reaction = 'bracePanic';
        reactionTimer = 0.45;
        if (elapsed - lastBumpTime > 0.32) {
          lastBumpTime = elapsed;
          showEmote('💦', 0.55);
          shake = Math.max(shake, 5.5);
          spawnBurst2D(W * 0.5, H * 0.56, '#ffd88a', 10);
          tone(125, 0.1, 'sawtooth', 0.06, -40);
        }
      }
    }

    // ジャンプ台当たり判定
    for (let i = 0; i < ramps.length; i++) {
      const rp = ramps[i];
      if (!rp.used && Math.abs(playerDist - rp.dist) < 2.6 && Math.abs(playerX - rp.x) < rp.halfW && playerY < 1.2) {
        rp.used = true;
        vy = s.jumpPower + vz * 0.14;
        vz = Math.min(s.maxSpeed + 8, vz + 2.8);
        reaction = 'banzai';
        reactionTimer = 1.05;
        showEmote('✨', 0.85);
        addFloat(W * 0.5, H * 0.46, 'ジャンプ!', '#fff27a');
        spawnBurst2D(W * 0.5, H * 0.62, '#fff29c', 18);
        tone(380, 0.16, 'triangle', 0.09, 340);
      }
    }

    // 障害物パイロン当たり判定（ソリLv.3以上で3D吹き飛ばし突破ボーナス！）
    for (let i = 0; i < cones.length; i++) {
      const cn = cones[i];
      if (!cn.hit && Math.abs(playerDist - cn.dist) < 1.35 && Math.abs(playerX - cn.x) < 1.25 && playerY < 1.1) {
        cn.hit = true;
        if (save.upgrades.sled >= 3) {
          const bonus = Math.round(14 * s.coinMult);
          save.coins += bonus;
          runCoins += bonus;
          shake = 4.5;
          spawnBurst2D(W * 0.5, H * 0.58, '#ff9a52', 14);
          addFloat(W * 0.5, H * 0.46, `突破 +${bonus}`, '#ffd85c');
          tone(360, 0.09, 'square', 0.05, 180);
          flyingCones.push({
            mesh: cn.mesh,
            vx: (Math.random() - 0.5) * 14,
            vy: 11 + Math.random() * 4,
            vz: -vz * 1.1 - 6,
            rx: 8 + Math.random() * 6,
            rz: (Math.random() - 0.5) * 12,
            life: 1.4
          });
        } else {
          cn.mesh.visible = false;
          vz = Math.max(2.5, vz * 0.58);
          reaction = 'bracePanic';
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
    const pWorldY = getTerrainY(playerX, playerDist) + playerY + 1.1;
    for (let i = 0; i < pickups.length; i++) {
      const p = pickups[i];
      if (p.taken) continue;
      // 浮かぶアニメ
      p.mesh.position.y = p.baseY + Math.sin(elapsed * 4.5 + p.phase) * 0.22;
      if (p.halo) {
        const sc = 0.92 + Math.sin(elapsed * 5 + p.phase) * 0.14;
        p.halo.scale.set(sc, sc, 1);
      }

      const dx = playerX - p.x;
      const dd = playerDist - p.dist;
      const dy = pWorldY - p.mesh.position.y;
      const dist3 = Math.hypot(dx, dd, dy * 0.65);

      // ゆるやかマグネット引き寄せ
      if (dist3 < magR + 1.4 && dist3 > 1.2) {
        p.x += dx * dt * 6.5;
        p.dist += dd * dt * 6.5;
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
          spawnBurst2D(W * 0.5, H * 0.56, '#ffd942', 8);
          addFloat(W * 0.5 + (Math.random() - 0.5) * 44, H * 0.48, `+${val}`, '#ffe35c');
        } else if (p.type === 'diamond') {
          save.diamonds += 1;
          runDias += 1;
          playFanfare('diamond');
          spawnBurst2D(W * 0.5, H * 0.54, '#62e1ff', 16);
          addFloat(W * 0.5, H * 0.44, '💎 +1', '#7ef0ff');
        } else if (p.type === 'fish') {
          // 魚ピックアップ：ミニ加速＋低摩擦バースト！
          runFish += 1;
          const boostAdd = 3.8 + save.upgrades.sled * 0.38;
          vz = Math.min(s.maxSpeed + 7, vz + boostAdd);
          fishBoostTimer = 1.35;
          boostFuel = Math.min(1, boostFuel + 0.12);
          reaction = 'sparkleFwd';
          reactionTimer = 0.85;
          showEmote('🐟', 0.85);
          squash = 0.25;
          playFanfare('fish');
          spawnBurst2D(W * 0.5, H * 0.55, '#59f0ff', 18);
          addFloat(W * 0.5, H * 0.44, '🐟 パクッ! 加速!', '#78f5ff');
        }
      }
    }

    // 自己ベスト更新の瞬間お祝い
    if (bestFlagObj && !passedBestThisRun && playerDist >= bestFlagObj.dist) {
      passedBestThisRun = true;
      addFloat(W * 0.5, H * 0.38, '🏆 自己ベスト更新!', '#ffe659');
      spawnBurst2D(W * 0.5, H * 0.45, '#ffe659', 22);
      playFanfare('best');
    }

    // リアクション遷移
    if (reactionTimer > 0) reactionTimer -= dt;
    else if (playerY > 0.7) reaction = 'banzai';
    else if (vz > 18 || fishBoostTimer > 0) reaction = (Math.floor(runTime * 0.65) % 5 === 0) ? 'waveWink' : 'sparkleFwd';
    else reaction = (Math.floor(runTime * 0.5) % 6 === 0) ? 'wavePaw' : (vz > 9 ? 'smileFwd' : 'lookAhead');

    // ライバル更新（3Dオープンフィールド）
    if (save.rivalMode) {
      rivalEntities.forEach((r) => {
        r.phase += dt * 1.25;
        const gap = playerDist - r.dist;
        const catchup = Math.max(-2.2, Math.min(3.5, gap * 0.08));
        r.dist += Math.max(5.5, r.baseSpeed + catchup + Math.sin(r.phase) * 1.8) * dt;
        r.x = Math.sin(r.phase * 0.65) * 10.5;
        r.group.position.set(r.x, getTerrainY(r.x, r.dist) + r.y, -r.dist);
      });
    }

    // ゴール・停止判定
    if (playerDist >= stageGoalM) {
      finishRun(true);
    } else if (runTime > 0.65 && vz <= 0.55 && playerY <= 0.05) {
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
    // プレイヤー位置＆姿勢
    const isLaunchView = (state === 'idle' || state === 'aiming');
    const pullBackZ = isLaunchView ? (pullRatio * 1.75) : 0;
    const pullOffsetX = isLaunchView ? (-aimAngle * pullRatio * 2.4) : 0;
    const curX = isLaunchView ? pullOffsetX : playerX;
    const curZ = isLaunchView ? (-0.2 + pullBackZ) : -playerDist;
    const groundY = getTerrainY(curX, -curZ);
    const popY = Math.sin(bouncePop * Math.PI) * 0.75;
    const tremble = state === 'aiming' ? Math.sin(elapsed * 58) * (0.04 + pullRatio * 0.09) : 0;

    playerGroup.position.set(curX + tremble, groundY + playerY + popY, curZ);

    // 坂道傾斜・カーブ傾き・ぷにぷに伸縮
    const slopePitch = isLaunchView ? 0 : Math.atan(getSlopeDZ(playerX, playerDist)) * 0.65;
    const bankRoll = isLaunchView ? (-aimAngle * 0.35) : Math.max(-0.34, Math.min(0.34, -vx * 0.025));
    const yawTurn = isLaunchView ? (-aimAngle * 0.65) : Math.max(-0.35, Math.min(0.35, -vx / Math.max(8, vz) * 0.45));
    playerGroup.rotation.set(-slopePitch, yawTurn, bankRoll);

    const sx = 1 + squash * 0.22 + bouncePop * 0.12;
    const sy = 1 - squash * 0.18 + Math.sin(bouncePop * Math.PI) * 0.14;
    playerGroup.scale.set(sx, sy, 1);

    // アザラシ表情切替
    const texKey = poseMap[reaction] || 'sealLookAhead';
    if (sealMat.map !== textures[texKey]) {
      sealMat.map = textures[texKey];
      sealMat.needsUpdate = true;
    }

    // 接地シャドウ
    const shadowScale = Math.max(0.42, 1 - playerY * 0.12);
    playerShadow.position.set(curX, groundY + 0.06, curZ);
    playerShadow.scale.set(shadowScale, shadowScale, 1);

    // 3D ロケット噴射炎アニメ（ブースト中・魚加速中・高速時）
    const flameIntensity = boosting ? 1.15 : fishBoostTimer > 0 ? 0.78 : (state === 'playing' && vz > 16 ? 0.45 : 0);
    flameCones.forEach((fc, idx) => {
      if (flameIntensity > 0.02) {
        fc.visible = true;
        const flick = 0.85 + Math.sin(elapsed * 48 + idx * 2.1) * 0.22;
        fc.scale.set(0.9 + flameIntensity * 0.3, 0.9 + flameIntensity * 0.3, flameIntensity * flick);
      } else {
        fc.visible = false;
      }
    });

    // 3D パチンコゴム紐の伸縮更新
    if (slingBandL && slingBandR) {
      const showBands = isLaunchView || playerDist < 3.5;
      slingBandL.visible = showBands;
      slingBandR.visible = showBands;
      if (showBands) {
        const attachL = new THREE.Vector3(curX - 0.85, groundY + playerY + 0.85, curZ + 0.45);
        const attachR = new THREE.Vector3(curX + 0.85, groundY + playerY + 0.85, curZ + 0.45);
        positionCylinderBetween(slingBandL, SLING_FORK_L, attachL);
        positionCylinderBetween(slingBandR, SLING_FORK_R, attachR);
      }
    }

    // ソリ軌跡メッシュ更新
    updateTrailMeshes();

    // 3D 追従カメラ（Sled Surfers 風ローアングル＋ジャンプ時見下ろし＋スピードFOV）
    const shakeX = shake > 0 ? (Math.random() - 0.5) * shake * 0.06 : 0;
    const shakeY = shake > 0 ? (Math.random() - 0.5) * shake * 0.04 : 0;
    if (isLaunchView) {
      const targetCamX = curX * 0.35 + shakeX;
      const targetCamY = groundY + 5.6 + pullRatio * 0.95 + shakeY;
      const targetCamZ = curZ + 11.4 + pullRatio * 1.1;
      camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 0.18);
      camera.lookAt(curX * 0.25 + Math.sin(aimAngle) * 14, groundY + 0.5 - pullRatio * 0.25, curZ - 24);
      camera.fov += (56 - camera.fov) * 0.12;
    } else {
      const spdRatio = Math.min(1, vz / 30);
      const camBack = 7.6 + spdRatio * 2.2 + playerY * 0.42;
      const camHigh = 3.65 + playerY * 0.52 + spdRatio * 0.55;
      camera.position.set(
        playerX - vx * 0.06 + shakeX,
        groundY + camHigh + shakeY,
        -playerDist + camBack
      );
      camera.lookAt(
        playerX + vx * 0.18,
        groundY + 1.15 + playerY * 0.25,
        -playerDist - 18
      );
      const targetFov = 58 + spdRatio * 14 + (boosting ? 6 : 0);
      camera.fov += (targetFov - camera.fov) * 0.12;
    }
    camera.updateProjectionMatrix();

    // スカイドームと遠景スカイラインをカメラ位置に追従（無限遠の空）
    backdropGroup.position.set(camera.position.x, camera.position.y - 16, camera.position.z);

    renderer.render(scene, camera);

    // --- 2D FX オーバーレイ描画（集中線・絵文字・パーティクル・フローティング文字） ---
    fxCtx.clearRect(0, 0, W, H);

    // 高速・ブースト・魚加速時の集中線（Sled Surfers スクショ風！）
    const speedLinePower = boosting ? 0.45 : fishBoostTimer > 0 ? 0.34 : (state === 'playing' && vz > 19 ? Math.min(0.28, (vz - 19) / 28) : 0);
    if (speedLinePower > 0.02) {
      fxCtx.save();
      fxCtx.strokeStyle = `rgba(255,255,255,${speedLinePower})`;
      fxCtx.lineWidth = 2.6;
      const cx = W * 0.5;
      const cy = H * 0.46;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + Math.sin(elapsed * 2 + i) * 0.04;
        const r1 = Math.min(W, H) * (0.34 + ((elapsed * 2.8 + i * 0.31) % 0.25));
        const r2 = r1 + 68 + speedLinePower * 90;
        fxCtx.beginPath();
        fxCtx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
        fxCtx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
        fxCtx.stroke();
      }
      fxCtx.restore();
    }

    // つるつるタイル坂インジケータ
    if (state === 'playing' && onSpeedStrip) {
      fxCtx.save();
      fxCtx.font = '900 13px -apple-system, sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.fillStyle = '#d8fbff';
      fxCtx.strokeStyle = 'rgba(0,70,120,0.75)';
      fxCtx.lineWidth = 3.5;
      fxCtx.strokeText('✨ つるつる加速！', W * 0.5, H * 0.24);
      fxCtx.fillText('✨ つるつる加速！', W * 0.5, H * 0.24);
      fxCtx.restore();
    }

    // 感情マーク（♪ / ✨ / 💦 / 🎉 / 🔥 / 🐟）
    if (emote && emoteTimer > 0) {
      const pop = Math.min(1, emoteTimer * 3.5);
      fxCtx.save();
      fxCtx.font = '900 28px sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.globalAlpha = pop;
      fxCtx.fillText(emote, W * 0.62, H * 0.45 - (1 - pop) * 16);
      fxCtx.restore();
    }

    // 2D バーストパーティクル
    burst2D.forEach((p) => {
      fxCtx.globalAlpha = Math.max(0, p.life / p.maxLife);
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      fxCtx.fill();
    });
    fxCtx.globalAlpha = 1;

    // フローティング文字（青空でもくっきり読めるピル背景付き）
    floatTexts.forEach((f) => {
      fxCtx.save();
      const alpha = Math.min(1, (f.life / f.maxLife) * 1.5);
      fxCtx.globalAlpha = Math.max(0, alpha);
      fxCtx.font = '900 17px -apple-system, BlinkMacSystemFont, sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.textBaseline = 'middle';
      const tw = fxCtx.measureText(f.text).width;
      fxCtx.fillStyle = 'rgba(16, 30, 48, 0.72)';
      fxCtx.beginPath();
      fxCtx.roundRect(f.x - tw * 0.5 - 10, f.y - 14, tw + 20, 28, 14);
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
