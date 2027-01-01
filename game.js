import * as THREE from './libs/three.module.min.js';

(() => {
  'use strict';

  const SAVE_KEY = 'seal_sled_city_save_v1';

  // --- 基本＆新アセット一覧 ---
  const CORE_ASSETS = {
    skyline: 'assets/bg_skyline.webp',
    sakura: 'assets/prop_sakura.webp',
    coin: 'assets/item_coin.webp',
    diamond: 'assets/item_diamond.webp',
    fish: 'assets/item_fish.webp',
    // 冒険アザラシ（マフラー＆ゴーグル付き）
    sealBack: 'assets/seal_3d_back.webp',
    sealWave: 'assets/seal_3d_wave.webp',
    sealBanzai: 'assets/seal_3d_banzai.webp',
    sealBrace: 'assets/seal_3d_brace.webp',
    sealFront: 'assets/seal_3d_front.webp',
    sealSide: 'assets/seal_3d_side.webp',
    // 無垢アザラシ（マフラー＆ゴーグルなし・滑らされてる感）
    bareFront: 'assets/seal_bare_front.webp',
    bareGlance: 'assets/seal_bare_glance.webp',
    bareBack: 'assets/seal_bare_back.webp',
    // 街中お邪魔キャラ＆プロップ12種
    obs_keivan: 'assets/obstacles/obs_keivan.webp',
    obs_redcar: 'assets/obstacles/obs_redcar.webp',
    obs_bike: 'assets/obstacles/obs_bike.webp',
    obs_train: 'assets/obstacles/obs_train.webp',
    obs_cat: 'assets/obstacles/obs_cat.webp',
    obs_dog: 'assets/obstacles/obs_dog.webp',
    obs_rotten_fish: 'assets/obstacles/obs_rotten_fish.webp',
    obs_bear_guard: 'assets/obstacles/obs_bear_guard.webp',
    obs_cones: 'assets/obstacles/obs_cones.webp',
    obs_trash: 'assets/obstacles/obs_trash.webp',
    obs_vending_prop: 'assets/obstacles/obs_vending_prop.webp',
    obs_manhole: 'assets/obstacles/obs_manhole.webp'
  };

  // --- 全10段階ティア定義（温かみのある木工・工作・レトロおもちゃ調） ---
  const TIER_NAMES = {
    sled: [
      '段ボールそり', '青いプラソリ', '赤白うきわ', '木製ソリ', 'サーフボード',
      'ボブスレー', 'オープンカー', 'ミニ帆船', '複葉プロペラ機', '飛行船ゴンドラ'
    ],
    slingshot: [
      '小枝パチンコ', '革巻き木製', '青竹和風', '赤鉄パイプ', 'バネ強化木工',
      'ミントスポーツ', '黄黒工事風', '消防レッド油圧', 'からくり歯車', 'サーカス星飾り'
    ],
    rocket: [
      '水ロケット', 'しましま花火', '赤い消火器', 'エアタンク', '単発ロケット',
      'ターボファン', 'ツインターボ', '蒸気ボイラー', 'トリプルジェット', 'レトロ宇宙船'
    ],
    income: [
      '基本', '星ピン', 'ミニ王冠', '黄金王冠', 'きらめき王冠',
      '宝石王冠', 'ロイヤル王冠', '大王冠', '伝説王冠', '黄金オーラ王冠'
    ]
  };

  // Python実測値：パチンコ10種それぞれの左右金具／真鍮リング座標
  const SLING_RING_ANCHORS = {
    1: { dx: 0.433, yBot: 0.861, aspect: 1.173 },
    2: { dx: 0.434, yBot: 0.858, aspect: 1.056 },
    3: { dx: 0.434, yBot: 0.856, aspect: 1.071 },
    4: { dx: 0.434, yBot: 0.856, aspect: 1.058 },
    5: { dx: 0.365, yBot: 0.895, aspect: 1.406 },
    6: { dx: 0.365, yBot: 0.895, aspect: 1.420 },
    7: { dx: 0.355, yBot: 0.893, aspect: 1.371 },
    8: { dx: 0.362, yBot: 0.896, aspect: 1.414 },
    9: { dx: 0.363, yBot: 0.895, aspect: 1.410 },
    10: { dx: 0.366, yBot: 0.894, aspect: 1.424 }
  };

  const SLING_BAND_COLORS = [
    0x7c502b, 0x6b3e1d, 0x992b2b, 0x45566b, 0x8f3a2e,
    0x27a39b, 0xe5a817, 0xd43535, 0xc79226, 0xff5a6e
  ];

  // ソリ10種のアザラシ着座高さ補正＆3Dベース色
  const SLED_VISUAL_CFG = [
    { baseCol: 0xb88b5a, sealY: 0.46, w: 1.85, h: 1.25 }, // t01 段ボール
    { baseCol: 0x268de8, sealY: 0.44, w: 1.85, h: 1.20 }, // t02 青プラソリ
    { baseCol: 0xd93838, sealY: 0.42, w: 1.92, h: 1.22 }, // t03 赤白うきわ
    { baseCol: 0x8a5226, sealY: 0.50, w: 1.95, h: 1.32 }, // t04 木製ソリ
    { baseCol: 0x62bfb6, sealY: 0.48, w: 2.05, h: 1.24 }, // t05 サーフボード
    { baseCol: 0xc93832, sealY: 0.52, w: 2.08, h: 1.34 }, // t06 ボブスレー
    { baseCol: 0x7cb8a4, sealY: 0.54, w: 2.15, h: 1.38 }, // t07 オープンカー
    { baseCol: 0x9e6736, sealY: 0.52, w: 2.15, h: 1.90 }, // t08 ミニ帆船
    { baseCol: 0xc94238, sealY: 0.54, w: 2.35, h: 1.56, prop: true }, // t09 複葉機
    { baseCol: 0xc49a68, sealY: 0.56, w: 2.38, h: 1.65, prop: true }  // t10 飛行船ゴンドラ
  ];

  // --- データ駆動：お邪魔キャラ＆プロップ12種定義 ---
  const OBSTACLE_DEFS = {
    obs_keivan:       { kind: 'moving_car', w: 3.6, h: 2.8, hitW: 1.5, hitD: 1.4, slow: 0.56, smashTier: 8, speed: 6.5, label: '軽バン' },
    obs_redcar:       { kind: 'moving_car', w: 3.5, h: 2.5, hitW: 1.5, hitD: 1.4, slow: 0.56, smashTier: 8, speed: 7.8, label: '赤い車' },
    obs_bike:         { kind: 'moving_car', w: 2.5, h: 2.1, hitW: 1.0, hitD: 1.1, slow: 0.68, smashTier: 5, speed: 9.2, label: '配達カブ' },
    obs_cat:          { kind: 'pet',        w: 1.8, h: 1.7, hitW: 0.85, hitD: 0.9, slow: 0.82, smashTier: 99, speed: 2.4, emote: '🐱 ビクッ!' },
    obs_dog:          { kind: 'pet',        w: 1.9, h: 1.8, hitW: 0.85, hitD: 0.9, slow: 0.82, smashTier: 99, speed: 3.0, emote: '🐶 ワン!' },
    obs_rotten_fish:  { kind: 'bad_pickup', w: 1.7, h: 1.3, hitW: 1.2, hitD: 1.2, slow: 0.72, label: '腐った魚' },
    obs_bear_guard:   { kind: 'static',     w: 2.7, h: 1.9, hitW: 1.25, hitD: 0.9, slow: 0.64, smashTier: 4, bonus: 16 },
    obs_cones:        { kind: 'static',     w: 2.5, h: 1.7, hitW: 1.15, hitD: 0.9, slow: 0.66, smashTier: 2, bonus: 14 },
    obs_trash:        { kind: 'static',     w: 2.5, h: 1.9, hitW: 1.15, hitD: 0.9, slow: 0.68, smashTier: 2, bonus: 14 },
    obs_vending_prop: { kind: 'static',     w: 2.2, h: 2.7, hitW: 1.0, hitD: 0.9, slow: 0.58, smashTier: 7, bonus: 22 },
    obs_manhole:      { kind: 'static',     w: 2.6, h: 1.7, hitW: 1.15, hitD: 0.95, slow: 0.60, smashTier: 5, bonus: 18 }
  };

  // --- データ駆動：コーステーマ設定（将来ステージ subway / school / hospital 拡張対応） ---
  const COURSES = [
    {
      id: 'shibuya',
      name: '渋谷・道玄坂',
      desc: '晴天の住宅街・商店街・踏切ダウンヒル',
      available: true,
      slope: 0.078,
      hillAmp: 1.35,
      skyTop: 0x3b9eff,
      skyBot: 0xd8f0ff,
      fogColor: 0xd4ecff,
      asphalt: 0x525b68,
      sidewalk: 0xe3ddd1,
      outer: 0xbac7d4,
      buildingPalette: [0xeadbc4, 0xf2e7d7, 0xd8e3ee, 0xf2d7c8],
      awningPalette: [0xe6534b, 0x2f9a66, 0x2d82d6, 0xf0932b]
    },
    {
      id: 'kyoto',
      name: '京都・三年坂',
      desc: '夕暮れの町家商店街・石畳と踏切',
      available: true,
      slope: 0.080,
      hillAmp: 1.55,
      skyTop: 0x558cd8,
      skyBot: 0xffd9b5,
      fogColor: 0xf8ddc4,
      asphalt: 0x5d5a62,
      sidewalk: 0xdfd2be,
      outer: 0xc8bfb5,
      buildingPalette: [0xdfd0ba, 0xcab59c, 0xe8ddc9, 0xd5c0a6],
      awningPalette: [0xa63939, 0x395e7a, 0x52754e, 0xb86d28]
    },
    {
      id: 'yokohama',
      name: '横浜・ベイサイド坂',
      desc: '快晴の赤レンガ通り・ハイスピード坂',
      available: true,
      slope: 0.083,
      hillAmp: 1.25,
      skyTop: 0x2a90f2,
      skyBot: 0xcbf2ff,
      fogColor: 0xcdf0ff,
      asphalt: 0x4d5c6a,
      sidewalk: 0xdcc6b5,
      outer: 0xb5ccd9,
      buildingPalette: [0xd99b82, 0xeae1d8, 0xd5e4ef, 0xe3c9b4],
      awningPalette: [0x2478cc, 0xd94e4e, 0xf0a62b, 0x26997a]
    },
    {
      id: 'nagasaki',
      name: '長崎・オランダ坂',
      desc: '朝焼けの石畳と連続ジャンプ坂',
      available: true,
      slope: 0.085,
      hillAmp: 1.75,
      skyTop: 0x5d99ee,
      skyBot: 0xffe6d6,
      fogColor: 0xfbe5da,
      asphalt: 0x595865,
      sidewalk: 0xe5dacd,
      outer: 0xc9c6c4,
      buildingPalette: [0xf0e4d2, 0xe2e8dc, 0xf2d9d0, 0xdae4f0],
      awningPalette: [0xe06d53, 0x3b8ea5, 0x56a36b, 0xe5a93c]
    }
  ];

  // 将来追加予定ステージ用データ構造（差し替えだけで有効化可能）
  const UPCOMING_STAGE_THEMES = [
    {
      id: 'subway',
      name: '🚇 地下鉄トンネル＆ホーム',
      desc: 'エスカレーター坂と地下改札コース（近日追加予定）',
      available: false,
      slope: 0.09,
      hillAmp: 1.0,
      skyTop: 0x253244,
      skyBot: 0x475970,
      fogColor: 0x3b4c61,
      asphalt: 0x5d646e,
      sidewalk: 0xd6d2c6
    },
    {
      id: 'school',
      name: '🏫 放課後の学校',
      desc: 'ピカピカのワックス廊下・階段スロープ＆中庭（近日追加予定）',
      available: false,
      slope: 0.082,
      hillAmp: 1.4,
      skyTop: 0x5ca6f0,
      skyBot: 0xffe2be,
      fogColor: 0xf7dfc2,
      asphalt: 0xc89a64,
      sidewalk: 0xeae4d6
    },
    {
      id: 'hospital',
      name: '🏥 コミカル廃病院',
      desc: '無垢アザラシと相性抜群のシュール路線（近日追加予定）',
      available: false,
      slope: 0.08,
      hillAmp: 1.2,
      skyTop: 0x415666,
      skyBot: 0x8aa1a8,
      fogColor: 0x7c939a,
      asphalt: 0x7c8a89,
      sidewalk: 0xc2cbc7
    }
  ];

  // --- セーブデータ（進行リセットなし・キャラ切替＆進化ずかんお試し状態保存） ---
  const defaultSave = {
    stage: 1,
    coins: 0,
    diamonds: 5,
    upgrades: { slingshot: 1, sled: 1, income: 1, rocket: 1 },
    cosmeticTier: { slingshot: null, sled: null, rocket: null },
    charMode: 'adventure', // 'adventure' | 'bare'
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
        charMode: parsed.charMode === 'bare' ? 'bare' : 'adventure',
        courseIdx: Math.min(COURSES.length - 1, Math.max(0, parsed.courseIdx || 0)),
        upgrades: { ...defaultSave.upgrades, ...(parsed.upgrades || {}) },
        cosmeticTier: { ...defaultSave.cosmeticTier, ...(parsed.cosmeticTier || {}) },
        bestByStage: { ...(parsed.bestByStage || {}) }
      };
    } catch {
      return structuredClone(defaultSave);
    }
  }
  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
  }

  // --- 5レベルごと進化（全10段階）計算 ---
  const tierOf = (lv) => Math.min(10, Math.floor((lv - 1) / 5) + 1);
  const pipCountOf = (lv) => (lv >= 50 ? 5 : ((lv - 1) % 5) + 1);
  const getVisualTier = (cat) => {
    const unlocked = tierOf(save.upgrades[cat]);
    const custom = save.cosmeticTier[cat];
    if (custom && custom >= 1 && custom <= unlocked) return custom;
    return unlocked;
  };
  const tierPath = (cat, t) => `assets/tiers/${cat}_t${String(t).padStart(2, '0')}.webp`;

  // Lv.1〜Lv.50 までダレずにテンポよく育てられるコスト＆成長カーブ
  const costOf = (type) => {
    const lv = save.upgrades[type];
    if (type === 'slingshot') return Math.round(25 * Math.pow(1.165, lv - 1));
    if (type === 'sled') return Math.round(25 * Math.pow(1.17, lv - 1));
    if (type === 'income') return Math.round(30 * Math.pow(1.18, lv - 1));
    return Math.max(1, Math.round(1 + (lv - 1) * 0.72));
  };

  const stats = () => {
    const sl = save.upgrades.slingshot;
    const sd = save.upgrades.sled;
    const inc = save.upgrades.income;
    const rk = save.upgrades.rocket;
    return {
      // Lv.1: ~14.8 m/s(約53km/h), 摩擦差分で直進約170〜210m停止 → 強化＆魚＆ジャンプで1,000m突破
      launchSpeed: 14.8 + (sl - 1) * 1.15,
      groundDrag: 1.48 / (1 + (sd - 1) * 0.115),
      airDrag: 0.18,
      maxSpeed: 21.5 + (sd - 1) * 1.35,
      jumpPower: 8.8 + (sd - 1) * 0.22,
      coinMult: 1 + (inc - 1) * 0.26,
      magnetRadius: 2.1 + Math.min(2.4, (inc - 1) * 0.08),
      boostPower: 11.2 + (rk - 1) * 1.25,
      boostDuration: 1.25 + (rk - 1) * 0.24
    };
  };

  // --- Web Audio ---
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
      tone(1047, 0.26, 'sine', 0.11, 140, 0.24);
    } else if (kind === 'diamond') {
      tone(988, 0.08, 'sine', 0.08, 120, 0.0);
      tone(1319, 0.14, 'sine', 0.08, 220, 0.05);
    } else if (kind === 'fish') {
      tone(540, 0.07, 'triangle', 0.09, 180, 0.0);
      tone(840, 0.11, 'sine', 0.09, 260, 0.06);
    } else if (kind === 'rotten') {
      tone(220, 0.14, 'sawtooth', 0.07, -90, 0.0);
      tone(150, 0.16, 'triangle', 0.06, -40, 0.09);
    } else if (kind === 'pet') {
      tone(680, 0.07, 'sine', 0.07, 180, 0.0);
      tone(520, 0.09, 'sine', 0.06, -100, 0.06);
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
  const hintChipText = document.getElementById('hintChipText');
  const quickLaunchBtn = document.getElementById('quickLaunchBtn');
  const upgradeBar = document.getElementById('upgradeBar');
  const playHud = document.getElementById('playHud');
  const stageNumEl = document.getElementById('stageNum');
  const courseBtn = document.getElementById('courseBtn');
  const charToggleBtn = document.getElementById('charToggleBtn');
  const zukanBtn = document.getElementById('zukanBtn');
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
  const zukanModal = document.getElementById('zukanModal');
  const zukanGrid = document.getElementById('zukanGrid');
  const closeZukanBtn = document.getElementById('closeZukanBtn');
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
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(56, W / H, 0.2, 340);

  const hemiLight = new THREE.HemisphereLight(0xe4f4ff, 0x8d9aa3, 1.08);
  scene.add(hemiLight);
  const sunLight = new THREE.DirectionalLight(0xfff8e6, 1.32);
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

  // --- テクスチャ読み込み＆ティアキャッシュ ---
  const texLoader = new THREE.TextureLoader();
  const textures = {};
  Object.entries(CORE_ASSETS).forEach(([key, src]) => {
    const tex = texLoader.load(src);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    textures[key] = tex;
  });

  const tierTexCache = {};
  function getTierTexture(cat, tier) {
    const key = `${cat}_t${String(tier).padStart(2, '0')}`;
    if (!tierTexCache[key]) {
      const tex = texLoader.load(tierPath(cat, tier));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tierTexCache[key] = tex;
    }
    return tierTexCache[key];
  }

  // --- リアルな日本の路面・歩道・点字ブロック・側溝テクスチャ生成 ---
  function makeJapaneseStreetTexture(asphaltHex, sidewalkHex) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 512, 512);
    // タイル目地＆細かなアスファルト粒子
    g.strokeStyle = 'rgba(0,0,0,0.06)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    for (let i = 0; i < 900; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.045)';
      g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(22, 260);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeRoadMarkingTexture(text, sub = '') {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = 'rgba(255, 255, 255, 0.86)';
    g.font = sub ? '900 112px -apple-system, sans-serif' : '900 72px -apple-system, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 128, sub ? 115 : 128);
    if (sub) {
      g.font = '900 40px -apple-system, sans-serif';
      g.fillText(sub, 128, 204);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeBuildingFacadeTexture(wallHex, awningHex, floors, isKonbini = false) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = `#${wallHex.toString(16).padStart(6, '0')}`;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(65,55,45,0.11)';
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
        g.fillStyle = 'rgba(60,68,78,0.32)';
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

  function makeRampTexture(hazard = false) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    if (hazard) {
      g.fillStyle = '#ffd426'; g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#222831';
      for (let y = -256; y < 512; y += 44) {
        g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 60); g.lineTo(256, y + 82); g.lineTo(0, y + 22); g.closePath(); g.fill();
      }
      g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round';
      [96, 178].forEach((cy) => { g.beginPath(); g.moveTo(64, cy); g.lineTo(128, cy - 42); g.lineTo(192, cy); g.stroke(); });
    } else {
      g.fillStyle = '#c98643'; g.fillRect(0, 0, 256, 256);
      for (let x = 0; x < 256; x += 32) {
        g.fillStyle = (x / 32) % 2 === 0 ? 'rgba(95,52,18,0.18)' : 'rgba(255,220,170,0.12)';
        g.fillRect(x, 0, 28, 256);
      }
      g.strokeStyle = '#fff066'; g.lineWidth = 18; g.lineCap = 'round'; g.lineJoin = 'round';
      [76, 148, 220].forEach((cy) => { g.beginPath(); g.moveTo(56, cy); g.lineTo(128, cy - 46); g.lineTo(200, cy); g.stroke(); });
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeSpeedStripTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 128, 0);
    grd.addColorStop(0, 'rgba(90, 215, 255, 0.25)');
    grd.addColorStop(0.5, 'rgba(170, 245, 255, 0.80)');
    grd.addColorStop(1, 'rgba(90, 215, 255, 0.25)');
    g.fillStyle = grd; g.fillRect(0, 0, 128, 256);
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round';
    [68, 152, 236].forEach((y) => { g.beginPath(); g.moveTo(30, y); g.lineTo(64, y - 34); g.lineTo(98, y); g.stroke(); });
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1, 5);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeCheckerTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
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
    c.width = 512; c.height = 128;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 512, 128);
    grd.addColorStop(0, bg1); grd.addColorStop(1, bg2);
    g.fillStyle = grd; g.fillRect(0, 0, 512, 128);
    g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118);
    g.fillStyle = textColor;
    g.font = '900 54px -apple-system, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 256, 66);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  function makeSkyGradientTexture(topHex, botHex) {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, `#${topHex.toString(16).padStart(6, '0')}`);
    grd.addColorStop(0.58, `#${botHex.toString(16).padStart(6, '0')}`);
    grd.addColorStop(1, `#${botHex.toString(16).padStart(6, '0')}`);
    g.fillStyle = grd; g.fillRect(0, 0, 32, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  const groundDetailTex = makeJapaneseStreetTexture();
  const roadTomareTex = makeRoadMarkingTexture('止まれ');
  const roadSpeedTex = makeRoadMarkingTexture('30', 'km');
  const rampTex = makeRampTexture(false);
  const hazardRampTex = makeRampTexture(true);
  const speedStripTex = makeSpeedStripTexture();
  const checkerTex = makeCheckerTexture();

  // --- 地形計算（有効幅 ±16.5m＋穏やかなすり鉢バンク・緑ののっぺり丘を廃止） ---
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
    // 交差点(590m)と踏切(680m)付近をフラットにならす
    const flatZone =
      Math.exp(-Math.pow((d - 590) / 30, 2)) +
      Math.exp(-Math.pow((d - 680) / 34, 2));
    const ampScale = Math.max(0.12, 1 - flatZone * 0.88);
    const hills = (
      Math.sin(d * 0.028 + courseSeed * 0.13) * c.hillAmp +
      Math.cos(d * 0.013 + 0.9 + courseSeed * 0.07) * (c.hillAmp * 0.58)
    ) * hillFade * ampScale;

    // 歩道の緩やかな段差＋外側すり鉢バンク（最大2.2mで街区基盤へフラットに収束）
    const bankExcess = Math.max(0, Math.abs(x) - COURSE_HALF_W);
    const bankRise = 2.2 * (1 - Math.exp(-(bankExcess * bankExcess) / 42));
    return baseSlope + hills + bankRise;
  }

  function getSlopeDZ(x, dist) {
    return (getTerrainY(x, dist - 0.7) - getTerrainY(x, dist + 0.7)) / 1.4;
  }

  // --- アザラシアバター管理（冒険アザラシ⇔無垢アザラシ切替・将来 GLTFLoader 差し替え分離設計） ---
  function createSealAvatar(texMap) {
    const group = new THREE.Group();
    const spriteW = 1.42;
    const spriteH = spriteW * (510 / 560);
    const mat = new THREE.MeshBasicMaterial({
      map: texMap.sealFront,
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(spriteW, spriteH), mat);
    plane.position.set(0, spriteH * 0.5, 0);
    group.add(plane);

    const accGroup = new THREE.Group();
    group.add(accGroup);

    let currentKey = 'sealFront';
    let spinAcc = null;
    // 無垢アザラシ用「滑らされてる感」遅延バンク・ぷるぷる状態
    let bareLagRoll = 0;

    const headAnchors = {
      sealFront:  { x: 0.0,  y: spriteH * 0.93 },
      sealBack:   { x: 0.0,  y: spriteH * 0.93 },
      sealWave:   { x: 0.21, y: spriteH * 0.94 },
      sealBanzai: { x: 0.21, y: spriteH * 0.97 },
      sealBrace:  { x: 0.22, y: spriteH * 0.93 },
      bareFront:  { x: -0.06, y: spriteH * 0.80 },
      bareBack:   { x: 0.0,  y: spriteH * 0.84 },
      bareGlance: { x: 0.22, y: spriteH * 0.82 }
    };

    function resolveTexKey(logicalPose, mode) {
      if (mode === 'bare') {
        if (logicalPose === 'front') return 'bareFront';
        if (logicalPose === 'wave' || logicalPose === 'brace' || logicalPose === 'glance') return 'bareGlance';
        // ジャンプ中や通常滑走も無垢アザラシは無理に笑わず真後ろ／きょとん顔
        return 'bareBack';
      }
      if (logicalPose === 'front') return 'sealFront';
      if (logicalPose === 'wave') return 'sealWave';
      if (logicalPose === 'banzai') return 'sealBanzai';
      if (logicalPose === 'brace') return 'sealBrace';
      return 'sealBack';
    }

    function setPose(logicalPose, mode) {
      const k = resolveTexKey(logicalPose, mode);
      if (currentKey !== k && texMap[k]) {
        currentKey = k;
        mat.map = texMap[k];
        mat.needsUpdate = true;
      }
      const ha = headAnchors[currentKey] || headAnchors.sealBack;
      accGroup.position.set(ha.x, ha.y, 0.06);
      // 無垢アザラシ時はマフラー＆ゴーグルなしの魅力を保つため王冠を控えめに（Lv.11以上のみ乗せる）
      accGroup.visible = mode === 'adventure' || tierOf(save.upgrades.income) >= 3;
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
          color: incomeTier >= 4 ? 0xffdb3b : 0xffbe33,
          emissive: 0xd67e00,
          emissiveIntensity: incomeTier >= 4 ? 0.35 : 0.18,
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
          new THREE.MeshBasicMaterial({ color: incomeTier >= 4 ? 0x55eeff : 0xff4f6d })
        );
        gem.position.set(0, 0.08, 0.17);
        crown.add(gem);
        accGroup.add(crown);

        if (incomeTier >= 4) {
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
      setPose(reaction, save.charMode);
    }

    function updatePhysics(dt, mode, speedNow, headingNow, timeNow) {
      if (spinAcc) spinAcc.rotation.y += dt * 2.4;
      if (mode === 'bare') {
        // 無垢アザラシ：カーブに少し遅れて横へ傾き＆ぷるぷる＋風圧でわずかにぺたんこ
        const targetRoll = -headingNow * 0.42;
        bareLagRoll += (targetRoll - bareLagRoll) * Math.min(1, dt * 4.2);
        const wobble = speedNow > 2 ? Math.sin(timeNow * 14) * Math.min(0.065, speedNow / 340) : Math.sin(timeNow * 3) * 0.015;
        plane.rotation.z = bareLagRoll + wobble;
        const windSquash = Math.min(0.13, speedNow / 240);
        plane.scale.set(1 + windSquash * 0.9, 1 - windSquash, 1);
      } else {
        plane.rotation.z += (0 - plane.rotation.z) * Math.min(1, dt * 8);
        plane.scale.set(1, 1, 1);
      }
    }

    function orientToCamera(camPos, parentWorldPos, parentYaw) {
      const dx = camPos.x - parentWorldPos.x;
      const dz = camPos.z - parentWorldPos.z;
      group.rotation.y = Math.atan2(dx, dz) - parentYaw;
    }

    return { group, setPose, setIncomeTier, updatePhysics, orientToCamera };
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

    backdropGroup.add(new THREE.Mesh(
      new THREE.SphereGeometry(300, 24, 16),
      new THREE.MeshBasicMaterial({ map: makeSkyGradientTexture(c.skyTop, c.skyBot), side: THREE.BackSide, fog: false, depthWrite: false })
    ));

    const fadeCanvas = document.createElement('canvas');
    fadeCanvas.width = 16; fadeCanvas.height = 256;
    const fg = fadeCanvas.getContext('2d');
    const fGrd = fg.createLinearGradient(0, 0, 0, 256);
    fGrd.addColorStop(0.0, '#000000');
    fGrd.addColorStop(0.28, '#ffffff');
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

    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.86, fog: false });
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

  // --- プレイヤー（10段階進化ソリ＋10段階ロケット＋アザラシ） ---
  const playerGroup = new THREE.Group();
  scene.add(playerGroup);

  const playerShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.12, 24),
    new THREE.MeshBasicMaterial({ color: 0x101c2a, transparent: true, opacity: 0.34, depthWrite: false })
  );
  playerShadow.rotation.x = -Math.PI / 2;
  scene.add(playerShadow);

  const sledVisualGroup = new THREE.Group();
  const rocketVisualGroup = new THREE.Group();
  const sealAvatar = createSealAvatar(textures);
  const magnetRingMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.25, 1.48, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe45c, side: THREE.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false })
  );
  magnetRingMesh.rotation.x = -Math.PI / 2;
  magnetRingMesh.position.y = 0.06;

  playerGroup.add(sledVisualGroup, rocketVisualGroup, sealAvatar.group, magnetRingMesh);

  let sledSpritePlane = null;
  let rocketSpritePlane = null;
  let flameCones = [];
  let sledPropeller = null;

  function clearGroup(grp) {
    while (grp.children.length) grp.remove(grp.children[0]);
  }

  // 全10段階ソリ＆ロケットのフィールド見た目＆噴射エフェクト構築
  function rebuildPlayerUpgrades() {
    const sledTier = getVisualTier('sled');
    const rocketTier = getVisualTier('rocket');
    const incomeTier = tierOf(save.upgrades.income);
    const scfg = SLED_VISUAL_CFG[sledTier - 1];

    clearGroup(sledVisualGroup);
    sledPropeller = null;

    // 立体3Dソリベース＋高精細ティア画像（sled_t01〜t10.webp）のハイブリッド合成
    const baseMat = new THREE.MeshStandardMaterial({
      color: scfg.baseCol,
      roughness: sledTier >= 5 ? 0.32 : 0.68,
      metalness: sledTier >= 6 ? 0.42 : 0.1
    });
    const baseDeck = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.16, 1.65), baseMat);
    baseDeck.position.set(0, 0.16, 0.04);
    sledVisualGroup.add(baseDeck);

    [-0.64, 0.64].forEach((rx) => {
      const runner = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.10, 1.85),
        new THREE.MeshStandardMaterial({ color: sledTier >= 7 ? 0xd9a74a : 0x6f4020, roughness: 0.55 })
      );
      runner.position.set(rx, 0.06, 0.05);
      sledVisualGroup.add(runner);
    });

    const sledTex = getTierTexture('sled', sledTier);
    sledSpritePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(scfg.w, scfg.h),
      new THREE.MeshBasicMaterial({ map: sledTex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })
    );
    sledSpritePlane.position.set(0, scfg.h * 0.46, 0.02);
    sledVisualGroup.add(sledSpritePlane);

    // 複葉機(t09)・飛行船(t10)には回転する3Dプロペラを付加！
    if (scfg.prop) {
      const propHub = new THREE.Group();
      propHub.position.set(0, 0.42, 1.02);
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffcf33, metalness: 0.65, roughness: 0.25 });
      for (let i = 0; i < 3; i++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.52, 0.03), goldMat);
        blade.rotation.z = (i / 3) * Math.PI * 2;
        blade.position.set(Math.cos((i / 3) * Math.PI * 2 + Math.PI / 2) * 0.22, Math.sin((i / 3) * Math.PI * 2 + Math.PI / 2) * 0.22, 0);
        propHub.add(blade);
      }
      sledVisualGroup.add(propHub);
      sledPropeller = propHub;
    }
    sealAvatar.group.position.set(0, scfg.sealY, -0.02);

    // 2) 10段階ロケット表示＋ティア別噴射エフェクト（水/火花/消火煙/風輪/炎/渦/2本/蒸気/3本/レトロ星炎）
    clearGroup(rocketVisualGroup);
    flameCones = [];
    const rocketTex = getTierTexture('rocket', rocketTier);
    rocketSpritePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.72),
      new THREE.MeshBasicMaterial({ map: rocketTex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })
    );
    rocketSpritePlane.position.set(0.88, 0.52, 0.25);
    rocketVisualGroup.add(rocketSpritePlane);

    // ティアごとの噴射コーン本数・色・長さ
    const plumeSpecs = [
      { xs: [0], out: 0x52d6ff, inn: 0xe6fbff, len: 2.8, r: 0.24 },                  // t01 水ロケット
      { xs: [0], out: 0xff7b24, inn: 0xfff6a0, len: 3.3, r: 0.22 },                  // t02 花火
      { xs: [0], out: 0xeef5fc, inn: 0xffffff, len: 3.6, r: 0.34 },                  // t03 消火器（白もくもく煙）
      { xs: [0], out: 0xcbefff, inn: 0xffffff, len: 3.8, r: 0.30 },                  // t04 エアタンク（白風リング）
      { xs: [0], out: 0xff6e24, inn: 0xfff49c, len: 4.1, r: 0.26 },                  // t05 単発ロケット
      { xs: [0], out: 0x7ae8ff, inn: 0xffffff, len: 4.3, r: 0.32 },                  // t06 ターボファン
      { xs: [-0.72, 0.72], out: 0xff7e1c, inn: 0xfff8c0, len: 4.8, r: 0.25 },        // t07 ツインターボ（2本炎）
      { xs: [-0.55, 0.55], out: 0xe6edf5, inn: 0xffffff, len: 4.6, r: 0.36 },        // t08 蒸気ボイラー（白蒸気）
      { xs: [-0.82, 0, 0.82], out: 0x2ec8ff, inn: 0xffffff, len: 5.4, r: 0.24 },     // t09 トリプル（3本炎）
      { xs: [-0.78, 0.78], out: 0xff5ca8, inn: 0xfff078, len: 6.0, r: 0.29 }         // t10 レトロ宇宙ロケット（星粒レトロ炎）
    ][rocketTier - 1];

    plumeSpecs.xs.forEach((ox) => {
      const fGrp = new THREE.Group();
      fGrp.position.set(ox, 0.42, 0.92);
      const outer = new THREE.Mesh(
        new THREE.ConeGeometry(plumeSpecs.r, plumeSpecs.len, 10),
        new THREE.MeshBasicMaterial({ color: plumeSpecs.out, transparent: true, opacity: 0.76, depthWrite: false })
      );
      outer.rotation.x = Math.PI / 2;
      outer.position.z = plumeSpecs.len * 0.5;
      const inner = new THREE.Mesh(
        new THREE.ConeGeometry(plumeSpecs.r * 0.54, plumeSpecs.len * 0.68, 10),
        new THREE.MeshBasicMaterial({ color: plumeSpecs.inn, transparent: true, opacity: 0.94, depthWrite: false })
      );
      inner.rotation.x = Math.PI / 2;
      inner.position.z = plumeSpecs.len * 0.34;
      fGrp.add(outer, inner);
      fGrp.visible = false;
      rocketVisualGroup.add(fGrp);
      flameCones.push(fGrp);
    });

    sealAvatar.setIncomeTier(incomeTier);
    magnetRingMesh.visible = incomeTier >= 3;
    magnetRingMesh.material.color.setHex(incomeTier >= 4 ? 0xffe45c : 0x70e4ff);
  }

  // --- 待機画面パチンコ（slingshot_t01〜t10.webp 正面Y字フレーム＋実測リング座標ゴム紐） ---
  const slingshotGroup = new THREE.Group();
  scene.add(slingshotGroup);
  let slingBandL = null;
  let slingBandR = null;
  const SLING_RING_L = new THREE.Vector3(-1.4, 2.8, 1.3);
  const SLING_RING_R = new THREE.Vector3(1.4, 2.8, 1.3);

  function rebuildSlingshotVisual() {
    clearGroup(slingshotGroup);
    const tier = getVisualTier('slingshot');
    const ra = SLING_RING_ANCHORS[tier] || SLING_RING_ANCHORS[1];
    const baseY = getTerrainY(0, 0);

    // キャラのやや背後（z = +1.45）にパチンコを配置し、正面カメラでアザラシ＆ソリを一切隠さない！
    const frameW = 3.2;
    const frameH = frameW * ra.aspect;
    const frameZ = 1.45;
    const slingTex = getTierTexture('slingshot', tier);
    const frameMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(frameW, frameH),
      new THREE.MeshBasicMaterial({ map: slingTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
    );
    frameMesh.position.set(0, baseY + frameH * 0.5, frameZ);
    slingshotGroup.add(frameMesh);

    // Python実測値に基づく左右金具／真鍮リング座標
    SLING_RING_L.set(-frameW * ra.dx, baseY + frameH * ra.yBot, frameZ - 0.04);
    SLING_RING_R.set(frameW * ra.dx, baseY + frameH * ra.yBot, frameZ - 0.04);

    const bandCol = SLING_BAND_COLORS[tier - 1] || 0x7c502b;
    const bandRadius = 0.065 + Math.min(0.05, tier * 0.005);
    const bandGeo = new THREE.CylinderGeometry(bandRadius, bandRadius, 1, 8);
    const bandMat = new THREE.MeshStandardMaterial({
      color: bandCol,
      roughness: 0.42,
      emissive: tier >= 8 ? bandCol : 0x000000,
      emissiveIntensity: tier >= 8 ? 0.35 : 0
    });
    slingBandL = new THREE.Mesh(bandGeo, bandMat);
    slingBandR = new THREE.Mesh(bandGeo, bandMat);
    slingshotGroup.add(slingBandL, slingBandR);

    // スタート地点の控えめな舗装サークル
    const padRing = new THREE.Mesh(
      new THREE.RingGeometry(1.75, 2.02, 32),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false })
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

  // --- 地面の濃い白い走行軌跡リボン ---
  const TRAIL_POINTS = 52;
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
      color: 0xffffff, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false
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
    const rTier = getVisualTier('rocket');
    const isBoostTrail = boosting || fishBoostTimer > 0 || forwardSpeed > 25;
    const trailHex = boosting
      ? (rTier === 1 ? 0x99ecff : rTier === 10 ? 0xfff0a0 : 0xffffff)
      : fishBoostTimer > 0 ? 0xc8faff : 0xf8fbff;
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
      const lx = src.x - 0.62, rx = src.x + 0.62;
      posL[baseIdx] = lx - halfW; posL[baseIdx + 1] = src.y; posL[baseIdx + 2] = src.z;
      posL[baseIdx + 3] = lx + halfW; posL[baseIdx + 4] = src.y; posL[baseIdx + 5] = src.z;
      posR[baseIdx] = rx - halfW; posR[baseIdx + 1] = src.y; posR[baseIdx + 2] = src.z;
      posR[baseIdx + 3] = rx + halfW; posR[baseIdx + 4] = src.y; posR[baseIdx + 5] = src.z;
    }
    trailRibbonL.geometry.attributes.position.needsUpdate = true;
    trailRibbonR.geometry.attributes.position.needsUpdate = true;
  }

  // --- 3D 桜の花びら ---
  const PETAL_COUNT = 95;
  const petalPositions = new Float32Array(PETAL_COUNT * 3);
  const petalVel = [];
  for (let i = 0; i < PETAL_COUNT; i++) {
    petalPositions[i * 3] = (Math.random() - 0.5) * 52;
    petalPositions[i * 3 + 1] = Math.random() * 16;
    petalPositions[i * 3 + 2] = -Math.random() * 88;
    petalVel.push({ vx: -1.2 - Math.random() * 1.5, vy: -1.1 - Math.random() * 1.2 });
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
  const petalPoints = new THREE.Points(
    petalGeo,
    new THREE.PointsMaterial({ color: 0xffc0d4, size: 0.34, transparent: true, opacity: 0.82, depthWrite: false })
  );
  scene.add(petalPoints);

  // --- 3D 電車モデル（踏切ギミック用・obs_train と併せて立体迫力） ---
  function createCommuterTrain3D() {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xeaf0f5, metalness: 0.32, roughness: 0.3 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x269458, roughness: 0.35 });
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

  // --- ワールドオブジェクト配列 ---
  let buildings = [];
  let streetObstacles = [];
  let ramps = [];
  let pickups = [];
  let speedStrips = [];
  let distanceGates = [];
  let trainCrossings = [];
  let flashingLights = [];
  let flyingProps = [];
  let rivalEntities = [];
  let bestFlagObj = null;
  let passedBestThisRun = false;

  // --- リアルな日本の街中 1,000m 4ゾーンワールド構築 ---
  function buildWorld() {
    while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
    buildings = [];
    streetObstacles = [];
    ramps = [];
    pickups = [];
    speedStrips = [];
    distanceGates = [];
    trainCrossings = [];
    flashingLights = [];
    flyingProps = [];
    rivalEntities = [];
    bestFlagObj = null;

    stageGoalM = 1000 + (save.stage - 1) * 350;
    courseSeed = save.stage * 29 + save.courseIdx * 97;
    const c = COURSES[save.courseIdx];

    buildBackdrop();

    // 1. リアルな日本の道路・縁石・側溝・歩道タイル・点字ブロックの3D地形メッシュ
    const totalLen = stageGoalM + 190;
    const startOffset = 34;
    const segX = 48;
    const segZ = Math.min(340, Math.round(totalLen / 3.4));
    const terrainGeo = new THREE.PlaneGeometry(92, totalLen, segX, segZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const colAsph = new THREE.Color(c.asphalt);
    const colGutter = new THREE.Color(0x88929c); // 側溝グレーチング帯
    const colCurb = new THREE.Color(0xefede7);   // 歩道縁石
    const colWalk = new THREE.Color(c.sidewalk); // タイル歩道
    const colTactile = new THREE.Color(0xf0cb3a); // 黄色い点字ブロック帯！
    const colOuter = new THREE.Color(c.outer);    // 沿道都市基盤（のっぺり緑の丘撤去！）
    const tmpCol = new THREE.Color();

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const localZ = posAttr.getZ(i);
      const worldZ = localZ - (totalLen * 0.5 - startOffset);
      const dist = -worldZ;
      const vy = getTerrainY(vx, dist);
      // 歩道（|x| > 9.5）にさりげない縁石段差(+0.14m)を付与
      const curbStep = Math.abs(vx) > 9.4 ? 0.14 : 0;
      posAttr.setXYZ(i, vx, vy + curbStep, worldZ);

      const ax = Math.abs(vx);
      if (ax < 8.4) tmpCol.copy(colAsph);
      else if (ax < 9.2) tmpCol.copy(colGutter);
      else if (ax < 9.9) tmpCol.copy(colCurb);
      else if (ax > 11.4 && ax < 12.6) tmpCol.copy(colTactile); // 点字ブロック帯
      else if (ax < 16.5) tmpCol.copy(colWalk);
      else tmpCol.copy(colOuter);

      const slp = getSlopeDZ(vx, dist);
      const shade = Math.max(0.88, Math.min(1.12, 1.0 + slp * 0.5));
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

    // 路面標示：中央白破線・路側白線・横断歩道・「止まれ」「30」ペイント
    const whitePaintMat = new THREE.MeshBasicMaterial({ color: 0xf6f8fa, transparent: true, opacity: 0.88, depthWrite: false });
    const tomareMat = new THREE.MeshBasicMaterial({ map: roadTomareTex, transparent: true, opacity: 0.86, depthWrite: false });
    const speedMarkMat = new THREE.MeshBasicMaterial({ map: roadSpeedTex, transparent: true, opacity: 0.82, depthWrite: false });

    for (let d = 10; d < stageGoalM + 20; d += 16) {
      if (Math.abs(d - 680) < 12) continue;
      const y1 = getTerrainY(0, d - 3.2);
      const y2 = getTerrainY(0, d + 3.2);
      const pitch = Math.atan2(y2 - y1, 6.4);

      // 中央破線
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 6.2), whitePaintMat);
      dash.position.set(0, (y1 + y2) * 0.5 + 0.06, -d);
      dash.rotation.x = -Math.PI / 2 + pitch;
      worldGroup.add(dash);

      // 路側帯の白線（左右）
      [-8.0, 8.0].forEach((ex) => {
        const edge = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 15.8), whitePaintMat);
        edge.position.set(ex, getTerrainY(ex, d) + 0.06, -d);
        edge.rotation.x = -Math.PI / 2 + pitch;
        worldGroup.add(edge);
      });

      // 横断歩道＆「止まれ」「30」路面ペイント
      if (d > 40 && d % 112 === 10) {
        for (let b = -4; b <= 4; b++) {
          const cw = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 4.2), whitePaintMat);
          cw.position.set(b * 1.65, getTerrainY(b * 1.65, d) + 0.065, -d);
          cw.rotation.x = -Math.PI / 2 + pitch;
          worldGroup.add(cw);
        }
        const mark = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), (d % 224 === 10) ? tomareMat : speedMarkMat);
        mark.position.set(3.8, getTerrainY(3.8, d - 7) + 0.068, -(d - 7));
        mark.rotation.x = -Math.PI / 2 + pitch;
        worldGroup.add(mark);
      }
    }

    // 白い日本のガードレール（歩道際・途切れ途切れにリアル配置）
    const guardMat = new THREE.MeshStandardMaterial({ color: 0xf2f5f8, roughness: 0.45 });
    const guardPostMat = new THREE.MeshStandardMaterial({ color: 0xb0bac4, roughness: 0.5 });
    for (let d = 22; d < stageGoalM - 20; d += 34) {
      if (Math.abs(d - 590) < 28 || Math.abs(d - 680) < 22) continue;
      [-9.6, 9.6].forEach((gx) => {
        if (seededRand(courseSeed + d + gx) < 0.35) return;
        const gy = getTerrainY(gx, d) + 0.14;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 12.0), guardMat);
        beam.position.set(gx, gy + 0.72, -d);
        worldGroup.add(beam);
        [-4.5, 0, 4.5].forEach((oz) => {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.85, 6), guardPostMat);
          p.position.set(gx, gy + 0.42, -(d + oz));
          worldGroup.add(p);
        });
      });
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

    // 3. 密集した日本の街並み（住宅・商店・コンビニ・雑居ビル・マンション＋遠景ビル群）
    const facadeCache = [];
    for (let k = 0; k < 8; k++) {
      const wCol = c.buildingPalette[k % c.buildingPalette.length];
      const aCol = c.awningPalette[k % c.awningPalette.length];
      const isKon = k === 7;
      const fl = isKon ? 1 : (k % 3 === 0 ? 4 : k % 3 === 1 ? 3 : 2);
      facadeCache.push({
        mat: new THREE.MeshLambertMaterial({ map: makeBuildingFacadeTexture(wCol, aCol, fl, isKon) }),
        roofMat: new THREE.MeshLambertMaterial({ color: isKon ? 0xeef3f7 : 0xbab4a8 }),
        floors: fl,
        isKon
      });
    }
    const farCityMat = new THREE.MeshLambertMaterial({ color: 0xb7c6d6 });
    const sakuraMat = new THREE.MeshBasicMaterial({ map: textures.sakura, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide });
    const planterMat = new THREE.MeshLambertMaterial({ color: 0x9aa3ad });

    for (let d = 14; d < stageGoalM + 40; d += 18) {
      [-1, 1].forEach((side) => {
        if (Math.abs(d - 680) < 20) return; // 踏切の線路視界を確保
        const bx = side * (20.2 + seededRand(courseSeed + d * 2 + side) * 2.5);
        const tpl = facadeCache[Math.floor(seededRand(courseSeed + d * 5 + side) * facadeCache.length)];
        const bw = tpl.isKon ? 8.2 : (6.6 + seededRand(d + side) * 3.0);
        const bd = tpl.isKon ? 6.6 : (6.6 + seededRand(d * 3 + side) * 3.4);
        // ゾーンに応じた高さ演出（住宅街→商店街→大通り高層ビル街）
        const zoneBoost = d > 520 ? 5.5 : d > 250 ? 2.4 : 0;
        const bh = tpl.isKon ? 4.4 : (tpl.floors * 3.2 + zoneBoost);
        const by = getTerrainY(bx, d);

        const bMesh = new THREE.Mesh(
          new THREE.BoxGeometry(bw, bh, bd),
          [tpl.mat, tpl.mat, tpl.roofMat, tpl.roofMat, tpl.mat, tpl.mat]
        );
        bMesh.position.set(bx, by + bh * 0.5 - 0.8, -d);
        worldGroup.add(bMesh);
        buildings.push({ x: bx, dist: d, halfW: bw * 0.5, halfD: bd * 0.5, maxY: bh });

        // 後列の遠景都市ビルシルエット（のっぺり丘を街の厚みへ置換）
        const farX = side * (31 + seededRand(d * 7 + side) * 10);
        const farY = getTerrainY(farX, d);
        const fh = 12 + seededRand(d * 11 + side) * 24;
        const fb = new THREE.Mesh(new THREE.BoxGeometry(9.0, fh, 9.0), farCityMat);
        fb.position.set(farX, farY + fh * 0.5 - 1.2, -d);
        worldGroup.add(fb);

        // 桜並木（主にゾーン1・住宅街＆広場に配置）
        if ((d < 260 || (d > 820 && d < stageGoalM)) && seededRand(d * 4 + side) > 0.45) {
          const sx = side * 13.8;
          const sy = getTerrainY(sx, d) + 0.14;
          const planter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.32, 1.9), planterMat);
          planter.position.set(sx, sy + 0.12, -d);
          const tree = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 5.9), sakuraMat);
          tree.position.set(sx, sy + 2.9, -d);
          worldGroup.add(planter, tree);
        }
      });
    }

    // 4. 電柱＆頭上を横切る電線（架線）＋オレンジのカーブミラー（日本のリアルな生活感！）
    const concretePoleMat = new THREE.MeshStandardMaterial({ color: 0x9aa2ab, roughness: 0.78 });
    const wireMat = new THREE.LineBasicMaterial({ color: 0x262e38, transparent: true, opacity: 0.72 });
    const mirrorHoodMat = new THREE.MeshStandardMaterial({ color: 0xff7b1c, roughness: 0.4 });
    const mirrorGlassMat = new THREE.MeshStandardMaterial({ color: 0xdff4ff, metalness: 0.85, roughness: 0.12 });
    let prevPoleL = null, prevPoleR = null;

    for (let d = 24; d < stageGoalM - 20; d += 44) {
      if (Math.abs(d - 680) < 18) continue;
      const pxL = -10.8, pxR = 10.8;
      const pyL = getTerrainY(pxL, d) + 0.14;
      const pyR = getTerrainY(pxR, d) + 0.14;
      const poleH = 9.2;

      [-1, 1].forEach((side) => {
        const px = side < 0 ? pxL : pxR;
        const py = side < 0 ? pyL : pyR;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, poleH, 8), concretePoleMat);
        pole.position.set(px, py + poleH * 0.5, -d);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.12, 0.12), concretePoleMat);
        arm.position.set(px, py + poleH - 0.8, -d);
        worldGroup.add(pole, arm);

        // オレンジのカーブミラー（88mごと交互に配置）
        if (d % 88 === 24 && side === (d % 176 === 24 ? 1 : -1)) {
          const mp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), mirrorHoodMat);
          mp.position.set(px - side * 0.6, py + 1.6, -(d - 2.2));
          const mDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 14), mirrorHoodMat);
          mDisk.rotation.x = Math.PI / 2;
          mDisk.position.set(px - side * 0.6, py + 3.2, -(d - 2.2));
          const mFace = new THREE.Mesh(new THREE.CircleGeometry(0.46, 14), mirrorGlassMat);
          mFace.position.set(px - side * 0.6, py + 3.2, -(d - 2.2) + 0.08);
          worldGroup.add(mp, mDisk, mFace);
        }
      });

      const curL = new THREE.Vector3(pxL, pyL + poleH - 0.8, -d);
      const curR = new THREE.Vector3(pxR, pyR + poleH - 0.8, -d);

      // 道路を横断する架線（ゆるやかにたわむ電線）
      const crossPts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        crossPts.push(new THREE.Vector3(
          curL.x * (1 - t) + curR.x * t,
          curL.y * (1 - t) + curR.y * t - Math.sin(t * Math.PI) * 0.85,
          -d
        ));
      }
      worldGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(crossPts), wireMat));

      // 沿道縦方向の電線2本
      if (prevPoleL && prevPoleR && (d - (-prevPoleL.z)) < 60) {
        [[prevPoleL, curL], [prevPoleR, curR]].forEach(([a, b]) => {
          const pts = [];
          for (let i = 0; i <= 6; i++) {
            const t = i / 6;
            pts.push(new THREE.Vector3(
              a.x * (1 - t) + b.x * t,
              a.y * (1 - t) + b.y * t - Math.sin(t * Math.PI) * 0.9,
              a.z * (1 - t) + b.z * t
            ));
          }
          worldGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireMat));
        });
      }
      prevPoleL = curL;
      prevPoleR = curR;
    }

    // 5. ゾーン2（250〜550m）：活気ある商店街アーチ看板・のぼり旗・電飾ガーランド・つるつる加速床
    const arcY = getTerrainY(0, 275);
    const shopArch = new THREE.Group();
    const archPMat = new THREE.MeshStandardMaterial({ color: 0xe6534b, roughness: 0.4 });
    [-14.2, 14.2].forEach((px) => {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 9.6, 8), archPMat);
      pil.position.set(px, 4.8, 0);
      shopArch.add(pil);
    });
    const shopSign = new THREE.Mesh(
      new THREE.BoxGeometry(28.8, 2.2, 0.55),
      new THREE.MeshBasicMaterial({ map: makeBannerTexture('アザラシ商店街 歓迎！', '#ff8c42', '#e63946') })
    );
    shopSign.position.set(0, 9.0, 0);
    shopArch.add(shopSign);
    shopArch.position.set(0, arcY, -275);
    worldGroup.add(shopArch);

    // 商店街のカラフルなのぼり旗＆頭上電飾ガーランド
    const noboriCols = [0xff595e, 0xffca3a, 0x2ec4b6, 0x3b82f6, 0xff77c8];
    const bulbGeo = new THREE.SphereGeometry(0.26, 8, 6);
    for (let d = 295; d <= 525; d += 32) {
      [-12.8, 12.8].forEach((nx, ni) => {
        const ny = getTerrainY(nx, d) + 0.14;
        const np = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 6), guardPostMat);
        np.position.set(nx, ny + 1.8, -d);
        const flag = new THREE.Mesh(
          new THREE.PlaneGeometry(0.95, 2.2),
          new THREE.MeshBasicMaterial({ color: noboriCols[(Math.round(d / 32) + ni) % noboriCols.length], side: THREE.DoubleSide })
        );
        flag.position.set(nx + (nx > 0 ? -0.52 : 0.52), ny + 2.4, -d);
        worldGroup.add(np, flag);
      });
      if (d % 64 === 39) {
        const yL = getTerrainY(-13, d), yR = getTerrainY(13, d);
        for (let i = 1; i < 12; i++) {
          const t = i / 12;
          const b = new THREE.Mesh(bulbGeo, new THREE.MeshBasicMaterial({ color: noboriCols[i % noboriCols.length] }));
          b.position.set(-13 + t * 26, yL * (1 - t) + yR * t + 7.8 - Math.sin(t * Math.PI) * 1.2, -d);
          worldGroup.add(b);
        }
      }
    }

    // つるつるタイル加速床（商店街広場＋各ゾーンの攻略ルート）
    const stripMat = new THREE.MeshBasicMaterial({ map: speedStripTex, transparent: true, opacity: 0.86, side: THREE.DoubleSide, depthWrite: false });
    [
      { x: -6.5, d: 130, len: 26 },
      { x: 6.5,  d: 315, len: 32 },
      { x: -7.0, d: 420, len: 34 },
      { x: 6.5,  d: 530, len: 28 },
      { x: -5.5, d: 790, len: 30 },
      { x: 0.0,  d: 905, len: 34 }
    ].forEach((sp) => {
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

    // 6. ゾーン3（550〜850m）：信号交差点・くぐり抜け歩道橋・踏切＆電車飛び越え！
    // 信号機交差点（590m）
    const sigY = getTerrainY(0, 590);
    const sigMat = new THREE.MeshStandardMaterial({ color: 0x3b444f, roughness: 0.5 });
    [-11.5, 11.5].forEach((sx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 7.6, 8), sigMat);
      pole.position.set(sx, sigY + 3.8, -590);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.2, 0.2), sigMat);
      arm.position.set(sx - Math.sign(sx) * 3.4, sigY + 7.2, -590);
      const box = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.8, 0.45), sigMat);
      box.position.set(sx - Math.sign(sx) * 5.2, sigY + 7.2, -590);
      const lampG = new THREE.Mesh(new THREE.CircleGeometry(0.24, 10), new THREE.MeshBasicMaterial({ color: 0x22e58b }));
      lampG.position.set(sx - Math.sign(sx) * 5.8, sigY + 7.2, -590 + 0.25);
      const lampY = new THREE.Mesh(new THREE.CircleGeometry(0.24, 10), new THREE.MeshBasicMaterial({ color: 0xffd43b }));
      lampY.position.set(sx - Math.sign(sx) * 5.2, sigY + 7.2, -590 + 0.25);
      const lampR = new THREE.Mesh(new THREE.CircleGeometry(0.24, 10), new THREE.MeshBasicMaterial({ color: 0xff3b47 }));
      lampR.position.set(sx - Math.sign(sx) * 4.6, sigY + 7.2, -590 + 0.25);
      worldGroup.add(pole, arm, box, lampG, lampY, lampR);
    });

    // くぐり抜けられる歩道橋（765m）
    const bridgeD = 765;
    const bridgeY = getTerrainY(0, bridgeD);
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xdce5ee, roughness: 0.45 });
    const bridgeGlass = new THREE.MeshStandardMaterial({ color: 0x60c6ff, transparent: true, opacity: 0.56 });
    [-15.8, 15.8].forEach((bx) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.2, 3.6), bridgeMat);
      pier.position.set(bx, bridgeY + 3.4, -bridgeD);
      worldGroup.add(pier);
    });
    const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(33.0, 0.85, 4.2), bridgeMat);
    bridgeDeck.position.set(0, bridgeY + 6.8, -bridgeD);
    const bridgeRailF = new THREE.Mesh(new THREE.BoxGeometry(32.6, 1.35, 0.2), bridgeGlass);
    bridgeRailF.position.set(0, bridgeY + 7.8, -(bridgeD - 2.0));
    const bridgeRailB = bridgeRailF.clone();
    bridgeRailB.position.z = -(bridgeD + 2.0);
    worldGroup.add(bridgeDeck, bridgeRailF, bridgeRailB);

    // 踏切＆横切る電車（680m）＋手前に黄色×黒ジャンプ台！
    const trainDist = 680;
    const trainY = getTerrainY(0, trainDist);
    const railMat = new THREE.MeshStandardMaterial({ color: 0x454f5e, metalness: 0.7, roughness: 0.35 });
    [-1.1, 1.1].forEach((rz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(58, 0.16, 0.24), railMat);
      rail.position.set(0, trainY + 0.08, -(trainDist + rz));
      worldGroup.add(rail);
    });
    const gateMat = new THREE.MeshStandardMaterial({ color: 0xffd426, roughness: 0.4 });
    [-14.5, 14.5].forEach((gx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.6, 8), gateMat);
      post.position.set(gx, trainY + 1.8, -(trainDist - 2.6));
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff2b38 }));
      light.position.set(gx, trainY + 3.5, -(trainDist - 2.6));
      flashingLights.push(light);
      worldGroup.add(post, light);
    });
    // 踏切脇の可愛いアイコン看板（obs_train.webp を活用）
    const trainSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 2.8),
      new THREE.MeshBasicMaterial({ map: textures.obs_train, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
    );
    trainSign.position.set(-13.8, trainY + 1.5, -(trainDist - 7.5));
    worldGroup.add(trainSign);

    const trainMesh = createCommuterTrain3D();
    trainMesh.position.set(0, trainY, -trainDist);
    worldGroup.add(trainMesh);
    trainCrossings.push({ dist: trainDist, mesh: trainMesh, halfD: 1.9, height: 3.7, phase: 0.4, cleared: false });

    // 7. 3D ジャンプ台ビルダー
    function addRamp3D(rx, rd, halfW = 2.1, len = 5.0, height = 1.65, isTrainJump = false) {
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

    // 踏切前の黄色×黒ジャンプ台（3基並べて飛び越えやすく！）
    addRamp3D(0, trainDist - 13.5, 4.2, 6.2, 2.2, true);
    addRamp3D(-10.0, trainDist - 13.5, 2.7, 5.8, 2.1, true);
    addRamp3D(10.0, trainDist - 13.5, 2.7, 5.8, 2.1, true);

    // 各ゾーン通常ジャンプ台＋終盤連続ジャンプ台
    [
      { x: 0, d: 84 }, { x: -5.5, d: 185 }, { x: 6.0, d: 345 },
      { x: -6.0, d: 470 }, { x: 4.0, d: 565 }, { x: 0, d: 845 },
      { x: -5.5, d: 895 }, { x: 5.5, d: 940 }
    ].forEach((rc) => { if (rc.d < stageGoalM - 24) addRamp3D(rc.x, rc.d); });
    for (let d = 1040; d < stageGoalM - 30; d += 85) {
      addRamp3D((seededRand(courseSeed + d) - 0.5) * 14, d);
    }

    // 8. データ駆動：お邪魔キャラ＆プロップ12種のゾーン別配置！
    function addStreetObstacle(typeKey, x, dist, dir = 1) {
      const def = OBSTACLE_DEFS[typeKey];
      if (!def) return;
      if (ramps.some((rp) => Math.abs(x - rp.x) < 4.5 && Math.abs(dist - rp.dist) < 7)) return;
      const y = getTerrainY(x, dist) + (Math.abs(x) > 9.4 ? 0.14 : 0);
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(def.w, def.h),
        new THREE.MeshBasicMaterial({ map: textures[typeKey], transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
      );
      mesh.position.set(x, y + def.h * 0.5, -dist);
      worldGroup.add(mesh);
      streetObstacles.push({
        type: typeKey,
        def,
        x,
        baseX: x,
        dist,
        dir,
        mesh,
        hit: false,
        fleeTimer: 0,
        fleeDir: dir
      });
    }

    // ゾーン1（0〜250m）：ゴミ箱・三毛猫・コーン・赤自販機（歩道際）
    for (let d = 42; d < 245; d += 34) {
      const side = seededRand(courseSeed + d * 3) > 0.5 ? 1 : -1;
      const kind = d % 68 === 42 ? 'obs_trash' : (d % 102 === 76 ? 'obs_cat' : 'obs_cones');
      addStreetObstacle(kind, side * (3.0 + seededRand(d * 7) * 5.0), d, -side);
      if (d % 68 === 8) addStreetObstacle('obs_vending_prop', side * 12.2, d + 10, 1);
    }

    // ゾーン2（250〜550m）：配達カブ・柴犬・腐った魚・赤自販機・ゴミ箱
    for (let d = 285; d < 545; d += 34) {
      const side = seededRand(courseSeed + d * 5) > 0.5 ? 1 : -1;
      const mod = Math.round((d - 285) / 34) % 4;
      const kind = mod === 0 ? 'obs_bike' : mod === 1 ? 'obs_dog' : mod === 2 ? 'obs_rotten_fish' : 'obs_trash';
      addStreetObstacle(kind, side * (2.5 + seededRand(d * 9) * 6.5), d, -side);
      if (mod === 1) addStreetObstacle('obs_vending_prop', -side * 12.2, d + 8, 1);
    }

    // ゾーン3（550〜850m）：横切る軽バン＆赤い車・くま型工事バリケード・開いたマンホール・コーン
    for (let d = 560; d < 840; d += 36) {
      if (Math.abs(d - 680) < 24) continue;
      const side = seededRand(courseSeed + d * 7) > 0.5 ? 1 : -1;
      const mod = Math.round((d - 560) / 36) % 4;
      const kind = mod === 0 ? 'obs_keivan' : mod === 1 ? 'obs_bear_guard' : mod === 2 ? 'obs_redcar' : 'obs_manhole';
      addStreetObstacle(kind, side * (2.8 + seededRand(d * 11) * 5.5), d, -side);
    }

    // ゾーン4（850m〜ゴール）：お祝いゾーン（少なめのお邪魔＋コーン突破ボーナス）
    for (let d = 865; d < stageGoalM - 30; d += 52) {
      const side = seededRand(courseSeed + d) > 0.5 ? 1 : -1;
      addStreetObstacle(d % 104 === 865 ? 'obs_cones' : 'obs_bear_guard', side * 5.5, d, -side);
    }

    // 9. 祝祭フィニッシュ大通り（850m〜ゴール）：フラッグ並木＆巨大チェッカーゴールゲート
    const flagCols = [0xff595e, 0xffca3a, 0x38d9ff, 0x2ec4b6, 0xff77c8];
    for (let d = Math.max(845, stageGoalM - 155); d < stageGoalM - 12; d += 18) {
      [-14.2, 14.2].forEach((fx, fi) => {
        const fy = getTerrainY(fx, d) + 0.14;
        const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.2, 6), guardPostMat);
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

    const goalY = getTerrainY(0, stageGoalM);
    const goalArch = new THREE.Group();
    const gSpan = 16.0;
    const gPillarMat = new THREE.MeshStandardMaterial({ color: 0xff4757, roughness: 0.3 });
    [-gSpan, gSpan].forEach((px) => {
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 16.5, 12), gPillarMat);
      pil.position.set(px, 8.2, 0);
      goalArch.add(pil);
    });
    const gChecker = new THREE.Mesh(new THREE.BoxGeometry(gSpan * 2 + 2.0, 3.2, 0.9), new THREE.MeshBasicMaterial({ map: checkerTex }));
    gChecker.position.set(0, 15.0, 0);
    const gBanner = new THREE.Mesh(new THREE.BoxGeometry(16, 2.8, 1.0), new THREE.MeshBasicMaterial({ map: makeBannerTexture('GOAL!', '#ff7e57', '#ff3b47') }));
    gBanner.position.set(0, 18.2, 0);
    const finishStrip = new THREE.Mesh(new THREE.PlaneGeometry(36, 4.4), new THREE.MeshBasicMaterial({ map: checkerTex, side: THREE.DoubleSide }));
    finishStrip.rotation.x = -Math.PI / 2;
    finishStrip.position.set(0, 0.12, 0);
    goalArch.add(gChecker, gBanner, finishStrip);
    goalArch.position.set(0, goalY, -stageGoalM);
    worldGroup.add(goalArch);

    // 10. コイン・ダイヤ・新鮮な魚（ミニ加速）配置
    function addPickup(type, px, pd, extraY = 0) {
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
            side: THREE.DoubleSide, transparent: true, opacity: 0.65, depthWrite: false
          })
        );
        halo.rotation.x = -Math.PI / 2;
        halo.position.set(px, getTerrainY(px, pd) + 0.08, -pd);
        worldGroup.add(halo);
      }
      pickups.push({ type, x: px, y: py, baseY: py, dist: pd, mesh: sp, halo, taken: false, phase: Math.random() * Math.PI * 2 });
    }

    for (let d = 18; d < stageGoalM - 12; d += 12) {
      const laneX = Math.sin(d * 0.032 + courseSeed) * 8.5;
      const isDia = (d % 84 === 18);
      addPickup(isDia ? 'diamond' : 'coin', laneX, d);
      if (d % 24 === 6) addPickup('coin', -laneX * 0.85, d);
    }

    // 新鮮な魚（約64mごと・商店街には腐った魚を近くに紛れさせて駆け引き！）
    for (let d = 54; d < stageGoalM - 30; d += 64) {
      const fx = (seededRand(courseSeed + d * 13.7) - 0.5) * 18;
      addPickup('fish', fx, d);
      if (d > 240 && d < 620 && d % 128 === 54) {
        addStreetObstacle('obs_rotten_fish', fx + (fx > 0 ? -3.4 : 3.4), d + 3, 1);
      }
    }

    // 11. 自己ベスト旗
    const bestM = save.bestByStage[save.stage] || 0;
    if (bestM >= 25 && bestM < stageGoalM - 10) {
      const bf = new THREE.Group();
      const bx = 9.8;
      const by = getTerrainY(bx, bestM) + 0.14;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.2, 8), new THREE.MeshStandardMaterial({ color: 0xffd43b, metalness: 0.7, roughness: 0.25 }));
      pole.position.y = 2.6;
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.5), new THREE.MeshBasicMaterial({ map: makeBannerTexture(`BEST ${Math.round(bestM)}m`, '#ffe359', '#ff9f1c', '#4a2100'), side: THREE.DoubleSide }));
      flag.position.set(2.2, 4.4, 0);
      bf.add(pole, flag);
      bf.position.set(bx, by, -bestM);
      worldGroup.add(bf);
      bestFlagObj = { dist: bestM, group: bf };
    }

    // 12. ライバルアザラシ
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

  // --- ゲーム状態 ---
  let state = 'idle';
  let playerX = 0;
  let playerDist = 0;
  let playerY = 0;
  let forwardSpeed = 0;
  let heading = 0;
  let vy = 0;
  let pullRatio = 0;
  let aimAngle = 0;
  let launchOrbit = 0;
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
  let boostFxTick = 0;
  let trailSampleTick = 0;
  let floatTexts = [];
  let burst2D = [];
  let zukanCategory = 'sled';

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
    flyingProps.length = 0;
    floatTexts = [];
    burst2D = [];

    showHomeUI(true);
    playHud.classList.add('hidden');
    powerToast.classList.add('hidden');
    stallHint.classList.add('hidden');
    resultModal.classList.add('hidden');

    // 正面カメラ（アザラシ・ソリ・背後パチンコY字が全部収まり、下部ガイドに被らない高さ）
    const gY = getTerrainY(0, 0);
    camera.position.set(0, gY + 2.45, -6.4);
    camera.lookAt(0, gY + 0.92, 0.8);
    camera.fov = 52;
    camera.updateProjectionMatrix();
    updateHUD();
  }

  function updateHUD() {
    stageNumEl.textContent = save.stage;
    courseBtn.textContent = `🗺 ${COURSES[save.courseIdx].name} ▾`;
    const isBare = save.charMode === 'bare';
    charToggleBtn.textContent = isBare ? '🦭 無垢' : '🧣 冒険';
    charToggleBtn.classList.toggle('bare-mode', isBare);
    hintChipText.textContent = isBare ? '下に引っ張ってそっと滑らせる…' : '下に引っ張って発射！';
    rivalBtn.textContent = `🏁 ${save.rivalMode ? 'ON' : 'OFF'}`;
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
      bestMarkerEl.classList.remove('hidden');
      bestMarkerEl.style.bottom = `${Math.min(98, (bestM / stageGoalM) * 100)}%`;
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

    boostRing.style.strokeDashoffset = `${276.46 * (1 - boostFuel)}`;
    boostBtn.classList.toggle('ready', boostFuel > 0.15 && !boosting);

    ['slingshot', 'sled', 'income', 'rocket'].forEach((t) => {
      const lv = save.upgrades[t];
      const maxTier = tierOf(lv);
      const visTier = t === 'income' ? maxTier : getVisualTier(t);
      const pips = pipCountOf(lv);
      const c = costOf(t);
      const isDia = t === 'rocket';
      document.getElementById(`lv-${t}`).textContent = `${lv}`;
      document.getElementById(`cost-${t}`).textContent = `${c}`;
      document.getElementById(`tier-${t}`).textContent = TIER_NAMES[t][visTier - 1];
      if (t !== 'income') {
        const imgEl = document.getElementById(`img-${t}`);
        const targetSrc = tierPath(t, visTier);
        if (imgEl && !imgEl.src.endsWith(targetSrc)) imgEl.src = targetSrc;
      }
      document.querySelectorAll(`#pips-${t} i`).forEach((el, idx) => el.classList.toggle('filled', idx < pips));
      const card = document.querySelector(`.upg-card[data-type="${t}"]`);
      card.classList.remove('tier-mid', 'tier-high');
      if (maxTier >= 7) card.classList.add('tier-high');
      else if (maxTier >= 4) card.classList.add('tier-mid');
      const afford = isDia ? save.diamonds >= c : save.coins >= c;
      card.classList.toggle('disabled', !afford);
    });
  }

  function addFloat(x, y, text, color = '#fff') {
    floatTexts.push({ x, y, text, color, vy: -52, life: 0.95, maxLife: 0.95 });
  }
  function spawnBurst2D(x, y, color, count = 16, style = 'dot') {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 50 + Math.random() * 185;
      burst2D.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        r: style === 'ring' ? (6 + Math.random() * 7) : (2.6 + Math.random() * 4.2),
        life: 0.34 + Math.random() * 0.34,
        maxLife: 0.68,
        color,
        style
      });
    }
  }
  function showEmote(txt, dur = 0.7) {
    emote = txt;
    emoteTimer = dur;
  }

  // --- 進化ずかんモーダル ---
  function renderZukan() {
    document.querySelectorAll('.zukan-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cat === zukanCategory);
    });
    const unlockedTier = tierOf(save.upgrades[zukanCategory]);
    const equippedTier = getVisualTier(zukanCategory);
    zukanGrid.innerHTML = '';

    for (let t = 1; t <= 10; t++) {
      const unlocked = t <= unlockedTier;
      const equipped = unlocked && t === equippedTier;
      const needLv = (t - 1) * 5 + 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `zukan-item ${unlocked ? (equipped ? 'equipped' : '') : 'locked'}`;
      btn.innerHTML = `
        <img src="${tierPath(zukanCategory, t)}" alt="" loading="lazy" />
        <strong>${unlocked ? `T${t}. ${TIER_NAMES[zukanCategory][t - 1]}` : `T${t}. ???`}</strong>
        <span class="zukan-badge">${unlocked ? (equipped ? '装着中' : 'おためし') : `Lv.${needLv}で解放`}</span>
      `;
      if (unlocked) {
        btn.addEventListener('click', () => {
          unlockAudio();
          save.cosmeticTier[zukanCategory] = (t === unlockedTier) ? null : t;
          persist();
          if (zukanCategory === 'slingshot') rebuildSlingshotVisual();
          else rebuildPlayerUpgrades();
          renderZukan();
          updateHUD();
          tone(640, 0.08, 'triangle', 0.08, 120);
        });
      }
      zukanGrid.appendChild(btn);
    }
  }

  document.querySelectorAll('.zukan-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAudio();
      zukanCategory = btn.dataset.cat;
      renderZukan();
    });
  });
  zukanBtn.addEventListener('click', () => {
    unlockAudio();
    renderZukan();
    zukanModal.classList.remove('hidden');
  });
  closeZukanBtn.addEventListener('click', () => zukanModal.classList.add('hidden'));

  // --- キャラ切替ボタン（冒険 ⇔ 無垢） ---
  charToggleBtn.addEventListener('click', () => {
    unlockAudio();
    save.charMode = save.charMode === 'adventure' ? 'bare' : 'adventure';
    persist();
    reaction = 'front';
    sealAvatar.setPose('front', save.charMode);
    bouncePop = 0.65;
    addFloat(W * 0.5, H * 0.24, save.charMode === 'bare' ? '🦭 無垢アザラシ（きょとん）' : '🧣 冒険アザラシ！', '#fff49c');
    tone(save.charMode === 'bare' ? 460 : 640, 0.09, 'triangle', 0.07, save.charMode === 'bare' ? -40 : 120);
    updateHUD();
  });

  // --- コース選択モーダル（将来3テーマの構造付き表示） ---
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
    UPCOMING_STAGE_THEMES.forEach((uc) => {
      const div = document.createElement('div');
      div.className = 'course-item coming-soon';
      div.innerHTML = `<div><strong>${uc.name}</strong><small>${uc.desc}</small></div><span class="course-badge">準備中</span>`;
      courseList.appendChild(div);
    });
  }

  // --- 強化カードイベント（5マス満タンで見た目進化！） ---
  document.querySelectorAll('.upg-card').forEach((card) => {
    card.addEventListener('click', () => {
      unlockAudio();
      if (state !== 'idle') return;
      const t = card.dataset.type;
      const c = costOf(t);
      if (t === 'rocket') {
        if (save.diamonds < c) {
          addFloat(W * 0.5, H * 0.28, 'ダイヤが足りないよ', '#7ce7ff');
          return tone(200, 0.1, 'sawtooth', 0.05);
        }
        save.diamonds -= c;
      } else {
        if (save.coins < c) {
          addFloat(W * 0.5, H * 0.28, 'コインが足りないよ', '#ffd85a');
          return tone(200, 0.1, 'sawtooth', 0.05);
        }
        save.coins -= c;
      }
      const prevTier = tierOf(save.upgrades[t]);
      save.upgrades[t] += 1;
      const newTier = tierOf(save.upgrades[t]);
      const evolved = newTier > prevTier;
      if (evolved && t !== 'income') save.cosmeticTier[t] = null;

      rebuildSlingshotVisual();
      rebuildPlayerUpgrades();
      bouncePop = evolved ? 1.1 : 0.75;
      reaction = save.charMode === 'bare' ? 'front' : 'banzai';
      reactionTimer = 0.95;
      showEmote(evolved ? '🌟' : '✨', 0.95);
      spawnBurst2D(W * 0.5, H * 0.44, evolved ? '#ffe852' : '#7ae8ff', evolved ? 34 : 18);
      addFloat(
        W * 0.5,
        H * 0.24,
        evolved ? `✨ 見た目進化！${TIER_NAMES[t][newTier - 1]}！` : `${TIER_NAMES[t][newTier - 1]} Lv.${save.upgrades[t]}!`,
        evolved ? '#ffe659' : '#fff49c'
      );
      playFanfare(evolved ? 'evolve' : 'upgrade');
      persist();
      updateHUD();
    });
  });

  courseBtn.addEventListener('click', () => { unlockAudio(); renderCourseModal(); courseModal.classList.remove('hidden'); });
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
  playRetryBtn.addEventListener('click', () => { unlockAudio(); if (state === 'playing') resetRun(true); });

  // --- 発射 ---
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
    reaction = save.charMode === 'bare' ? 'back' : 'banzai';
    reactionTimer = 1.0;
    showEmote(save.charMode === 'bare' ? '…' : '🎉', 0.85);
    squash = 0.34;
    shake = 5.0;

    spawnBurst2D(W * 0.5, H * 0.54, '#fff5b0', 22);
    tone(220, 0.14, 'sawtooth', 0.08, 260);
    tone(320, 0.26, 'triangle', 0.08, 440, 0.05);

    showHomeUI(false);
    powerToast.classList.add('hidden');
    playHud.classList.remove('hidden');
    updateHUD();
  }
  quickLaunchBtn.addEventListener('click', () => { if (state === 'idle') doLaunch(0.95, 0); });

  // --- ブースト（独立マルチタッチ boostPointerId） ---
  const setBoost = (on) => {
    if (state !== 'playing') return;
    unlockAudio();
    const next = on && boostFuel > 0.01;
    if (next && !boosting) {
      reaction = save.charMode === 'bare' ? 'glance' : 'wave';
      reactionTimer = 0.45;
      showEmote(save.charMode === 'bare' ? '？' : '🔥', 0.5);
      tone(180, 0.14, 'sawtooth', 0.06, 220);
    }
    boosting = next;
    boostBtn.classList.toggle('active', boosting);
    if (boosting) stallHint.classList.add('hidden');
  };
  let boostPointerId = null;
  boostBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); e.preventDefault();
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
      reaction = save.charMode === 'bare' ? 'front' : 'brace';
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
      reaction = save.charMode === 'bare' ? 'front' : 'brace';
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

    const distBonus = Math.round((distM * 0.22) * stats().coinMult);
    const goalBonus = cleared ? Math.round((110 + save.stage * 55) * stats().coinMult) : 0;
    const bonusDia = cleared ? 3 : (isNewBest && distM >= stageGoalM * 0.35 ? 1 : 0);

    save.coins += distBonus + goalBonus;
    save.diamonds += bonusDia;
    runCoins += distBonus + goalBonus;
    runDias += bonusDia;
    persist();

    if (save.charMode === 'bare') {
      resultSealImg.src = 'assets/seal_bare_front.webp';
    } else {
      resultSealImg.src = cleared ? 'assets/seal_3d_wave.webp' : 'assets/seal_3d_front.webp';
    }
    newBestBadge.classList.toggle('hidden', !isNewBest || cleared);
    resultTitle.textContent = cleared ? `STAGE ${save.stage} ゴール！` : `到達 ${distM}m / ${stageGoalM}m`;
    resultSub.textContent = save.charMode === 'bare'
      ? (cleared ? '「…なぜかゴールについたな」強化とコインはそのまま引き継がれます' : '「…なんでここにいるんかな」強化してまたそっと滑ろう')
      : (cleared ? 'コイン・ダイヤ・強化はそのまま次の街へ引き継がれます！' : '5マス強化で見た目進化＆新鮮な魚・つるつる坂・電車ジャンプを狙おう！');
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
    reaction = save.charMode === 'bare' ? 'front' : (cleared ? 'wave' : 'front');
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

    sealAvatar.updatePhysics(dt, save.charMode, forwardSpeed, heading, elapsed);
    if (sledPropeller) sledPropeller.rotation.z += dt * (state === 'playing' ? 16 + forwardSpeed * 0.9 : 5);
    if (magnetRingMesh.visible) magnetRingMesh.rotation.z -= dt * 1.5;

    const lampOn = Math.sin(elapsed * 12) > 0;
    flashingLights.forEach((s) => { s.material.color.setHex(lampOn ? 0xff2b38 : 0x551118); });

    // 横切る電車アニメ
    trainCrossings.forEach((tc) => {
      tc.mesh.position.x = Math.sin(elapsed * 0.65 + tc.phase) * 20;
    });

    // 移動お邪魔キャラ（軽バン・赤い車・配達カブ・のんびり横切る三毛猫＆柴犬）更新
    for (let i = 0; i < streetObstacles.length; i++) {
      const ob = streetObstacles[i];
      if (ob.fleeTimer > 0) {
        ob.fleeTimer -= dt;
        ob.x += ob.fleeDir * 11 * dt;
        const hop = Math.abs(Math.sin(ob.fleeTimer * 18)) * 0.9;
        ob.mesh.position.set(ob.x, getTerrainY(ob.x, ob.dist) + ob.def.h * 0.5 + hop, -ob.dist);
        if (ob.fleeTimer <= 0) ob.mesh.visible = false;
      } else if (!ob.hit && (ob.def.kind === 'moving_car' || ob.def.kind === 'pet')) {
        ob.x += ob.dir * ob.def.speed * dt;
        const limit = ob.def.kind === 'pet' ? 11.5 : 13.5;
        if (Math.abs(ob.x) > limit) {
          ob.x = Math.sign(ob.x) * limit;
          ob.dir *= -1;
          ob.mesh.scale.x = ob.dir > 0 ? -1 : 1;
        }
        const yBase = getTerrainY(ob.x, ob.dist) + (Math.abs(ob.x) > 9.4 ? 0.14 : 0);
        const bob = ob.def.kind === 'pet' ? Math.abs(Math.sin(elapsed * 8 + ob.dist)) * 0.14 : 0;
        ob.mesh.position.set(ob.x, yBase + ob.def.h * 0.5 + bob, -ob.dist);
      }
    }

    // 弾き飛ばした静止障害物
    for (let i = flyingProps.length - 1; i >= 0; i--) {
      const fp = flyingProps[i];
      fp.mesh.position.x += fp.vx * dt;
      fp.mesh.position.y += fp.vy * dt;
      fp.mesh.position.z += fp.vz * dt;
      fp.vy -= 22 * dt;
      fp.mesh.rotation.z += fp.rz * dt;
      fp.life -= dt;
      if (fp.life <= 0) { fp.mesh.visible = false; flyingProps.splice(i, 1); }
    }

    // 2D FX 更新
    for (let i = burst2D.length - 1; i >= 0; i--) {
      const p = burst2D[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.style !== 'ring') p.vy += 280 * dt;
      else p.r += 26 * dt;
      p.life -= dt;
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
        pp[i * 3] = playerX + (Math.random() - 0.5) * 52;
        pp[i * 3 + 1] = basePy + 9 + Math.random() * 14;
        pp[i * 3 + 2] = basePz - 6 - Math.random() * 75;
      }
    }
    petalGeo.attributes.position.needsUpdate = true;

    // 待機中
    if (state === 'idle') {
      if (reactionTimer > 0) reactionTimer -= dt;
      else if (save.charMode === 'adventure' && elapsed - lastPoseTime > 2.6) {
        lastPoseTime = elapsed;
        reaction = reaction === 'front' ? 'wave' : 'front';
        if (reaction === 'wave') showEmote('♪', 0.8);
      } else if (save.charMode === 'bare') {
        reaction = 'front';
      }
      return;
    }

    if (state === 'aiming' || state !== 'playing') return;

    runTime += dt;
    launchOrbit = Math.min(1, launchOrbit + dt / 0.65);
    const s = stats();

    // --- 速度連動カービング物理 ---
    let activeSteer = steerInput;
    if (keys.ArrowLeft || keys.KeyA) activeSteer = -1;
    if (keys.ArrowRight || keys.KeyD) activeSteer = 1;
    if (!movedHoriz && holdSteer !== 0) activeSteer = holdSteer * 0.82;

    const maxHeading = 0.52;
    const steerAuthority = Math.min(1, forwardSpeed / 6.0);
    const targetHeading = activeSteer * maxHeading * steerAuthority;
    const airFactor = playerY > 0.25 ? 0.5 : 1.0;
    heading += (targetHeading - heading) * Math.min(1, dt * (activeSteer !== 0 ? 7.2 : 5.2) * airFactor);

    if (Math.abs(playerX) > COURSE_HALF_W) {
      const over = (Math.abs(playerX) - COURSE_HALF_W) / 5.5;
      heading = Math.max(-maxHeading, Math.min(maxHeading, heading - Math.sign(playerX) * Math.min(1.2, over) * dt * 2.4));
    }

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
      // ロケットティア別パーティクル演出（水しぶき/花火/消火煙/風輪/蒸気/レトロ星粒）
      boostFxTick += dt;
      if (boostFxTick > 0.065) {
        boostFxTick = 0;
        const rt = getVisualTier('rocket');
        if (rt === 1) spawnBurst2D(W * 0.5, H * 0.70, '#72e6ff', 4, 'ring');       // 水しぶき＋泡
        else if (rt === 2) spawnBurst2D(W * 0.5, H * 0.70, '#ffcf40', 6, 'dot');  // 花火
        else if (rt === 3 || rt === 8) spawnBurst2D(W * 0.5, H * 0.70, '#ffffff', 4, 'ring'); // 消火煙・蒸気輪
        else if (rt === 4 || rt === 6) spawnBurst2D(W * 0.5, H * 0.70, '#c2f3ff', 2, 'ring'); // 白い風リング・風渦
        else if (rt === 10) spawnBurst2D(W * 0.5, H * 0.70, '#ffe85c', 5, 'star'); // 星粒付きレトロ炎
      }
      if (reactionTimer <= 0) reaction = save.charMode === 'bare' ? 'glance' : 'wave';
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

    playerX += forwardSpeed * Math.sin(heading) * dt;
    playerDist += forwardSpeed * Math.cos(heading) * dt;

    if (Math.abs(playerX) > COURSE_HALF_W + 4.2) {
      const sign = Math.sign(playerX);
      playerX = sign * (COURSE_HALF_W + 4.2);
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

    // 地面の濃い白い軌跡サンプリング
    trailSampleTick += dt;
    if (trailSampleTick >= 0.022 && forwardSpeed > 2.2 && playerY <= 0.22) {
      trailSampleTick = 0;
      trailHistory.unshift({ x: playerX, y: getTerrainY(playerX, playerDist) + 0.09, z: -playerDist });
      if (trailHistory.length > TRAIL_POINTS) trailHistory.pop();
    }

    // 距離ゲート（250m / 500m / 750m）
    for (let i = 0; i < distanceGates.length; i++) {
      const g = distanceGates[i];
      if (!g.passed && playerDist >= g.dist) {
        g.passed = true;
        const bonus = Math.round(25 * s.coinMult);
        save.coins += bonus;
        runCoins += bonus;
        addFloat(W * 0.5, H * 0.34, `🎯 ${g.dist}m ゲート! +${bonus}`, '#ffe659');
        spawnBurst2D(W * 0.5, H * 0.42, '#ffe659', 20);
        playFanfare('gate');
      }
    }

    // 沿道建物とのソフト衝突
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      if (Math.abs(playerDist - b.dist) < b.halfD + 0.85 && Math.abs(playerX - b.x) < b.halfW + 0.85 && playerY < b.maxY) {
        const pushSign = playerX >= b.x ? 1 : -1;
        playerX = b.x + pushSign * (b.halfW + 0.95);
        heading = pushSign * 0.30;
        forwardSpeed = Math.max(3.8, forwardSpeed * 0.74);
        reaction = save.charMode === 'bare' ? 'glance' : 'brace';
        reactionTimer = 0.5;
        if (elapsed - lastBumpTime > 0.34) {
          lastBumpTime = elapsed;
          showEmote(save.charMode === 'bare' ? '…' : '💦', 0.55);
          shake = Math.max(shake, 5.0);
          tone(125, 0.1, 'sawtooth', 0.06, -40);
        }
      }
    }

    // お邪魔キャラ＆プロップ12種の当たり判定
    const curSledTier = tierOf(save.upgrades.sled);
    for (let i = 0; i < streetObstacles.length; i++) {
      const ob = streetObstacles[i];
      if (ob.hit) continue;
      if (Math.abs(playerDist - ob.dist) < ob.def.hitD + 0.65 && Math.abs(playerX - ob.x) < ob.def.hitW + 0.65 && playerY < 1.35) {
        ob.hit = true;
        if (ob.def.kind === 'bad_pickup') {
          // 腐った魚：少し減速＋きょとん／焦り演出
          ob.mesh.visible = false;
          forwardSpeed = Math.max(3.2, forwardSpeed * ob.def.slow);
          reaction = save.charMode === 'bare' ? 'glance' : 'brace';
          reactionTimer = 0.65;
          showEmote('🤢', 0.75);
          addFloat(W * 0.5, H * 0.44, '🤢 うっ…腐った魚！', '#b8f285');
          spawnBurst2D(W * 0.5, H * 0.58, '#9fd667', 12);
          playFanfare('rotten');
        } else if (ob.def.kind === 'pet') {
          // 三毛猫＆柴犬：可愛く驚いてぴょんと逃げるコミカル演出！
          ob.fleeTimer = 0.9;
          ob.fleeDir = playerX <= ob.x ? 1 : -1;
          forwardSpeed = Math.max(4.0, forwardSpeed * ob.def.slow);
          reaction = save.charMode === 'bare' ? 'glance' : 'brace';
          reactionTimer = 0.45;
          addFloat(W * 0.5, H * 0.46, ob.def.emote, '#ffe59c');
          playFanfare('pet');
        } else if (ob.def.kind === 'static' && curSledTier >= ob.def.smashTier) {
          // 中盤ティア以上のソリならコーン・ゴミ箱等を爽快に吹き飛ばしボーナス！
          const bonus = Math.round((ob.def.bonus || 14) * s.coinMult);
          save.coins += bonus;
          runCoins += bonus;
          shake = 4.5;
          addFloat(W * 0.5, H * 0.46, `突破 +${bonus}`, '#ffd85c');
          spawnBurst2D(W * 0.5, H * 0.58, '#ff9a52', 14);
          tone(360, 0.09, 'square', 0.05, 180);
          flyingProps.push({
            mesh: ob.mesh,
            vx: (Math.random() - 0.5) * 14,
            vy: 11 + Math.random() * 4,
            vz: -forwardSpeed * 1.1 - 6,
            rz: (Math.random() - 0.5) * 12,
            life: 1.3
          });
        } else {
          // 減速＆バウンド
          if (ob.def.kind === 'static') ob.mesh.visible = false;
          forwardSpeed = Math.max(3.2, forwardSpeed * ob.def.slow);
          vy = Math.max(vy, 2.4);
          reaction = save.charMode === 'bare' ? 'glance' : 'brace';
          reactionTimer = 0.55;
          showEmote(save.charMode === 'bare' ? '？' : '💦', 0.6);
          shake = 6.0;
          spawnBurst2D(W * 0.5, H * 0.58, '#ff7d52', 12);
          tone(140, 0.13, 'sawtooth', 0.07, -60);
        }
      }
    }

    // 踏切の横切る電車判定
    for (let i = 0; i < trainCrossings.length; i++) {
      const tc = trainCrossings[i];
      if (Math.abs(playerDist - tc.dist) < tc.halfD + 1.0) {
        const hitTrainX = Math.abs(playerX - tc.mesh.position.x) < 16.5;
        if (hitTrainX && playerY < tc.height - 0.5) {
          playerDist = tc.dist + tc.halfD + 1.2;
          forwardSpeed = Math.max(5.0, forwardSpeed * 0.62);
          vy = 5.2;
          reaction = save.charMode === 'bare' ? 'glance' : 'brace';
          reactionTimer = 0.6;
          showEmote('💦', 0.6);
          shake = 7;
          tone(130, 0.15, 'sawtooth', 0.08, -50);
        } else if (!tc.cleared && playerY >= tc.height - 0.5) {
          tc.cleared = true;
          const bonus = Math.round(35 * s.coinMult);
          save.coins += bonus;
          runCoins += bonus;
          addFloat(W * 0.5, H * 0.36, `🚃 電車ジャンプ! +${bonus}`, '#7ef7ff');
          spawnBurst2D(W * 0.5, H * 0.45, '#ffe85c', 22);
          playFanfare('diamond');
        }
      }
    }

    // ジャンプ台判定
    for (let i = 0; i < ramps.length; i++) {
      const rp = ramps[i];
      if (!rp.used && Math.abs(playerDist - rp.dist) < 3.0 && Math.abs(playerX - rp.x) < rp.halfW && playerY < 1.5) {
        rp.used = true;
        vy = rp.isTrainJump ? Math.max(12.2, s.jumpPower + 3.2) : (s.jumpPower + forwardSpeed * 0.12);
        forwardSpeed = Math.min(s.maxSpeed + 9, forwardSpeed + (rp.isTrainJump ? 4.2 : 2.6));
        reaction = save.charMode === 'bare' ? 'back' : 'banzai';
        reactionTimer = 1.05;
        showEmote(save.charMode === 'bare' ? '…' : '✨', 0.85);
        addFloat(W * 0.5, H * 0.44, rp.isTrainJump ? '🚃 大ジャンプ！' : 'ジャンプ!', '#fff27a');
        spawnBurst2D(W * 0.5, H * 0.64, '#fff29c', 18);
        tone(380, 0.16, 'triangle', 0.09, 360);
      }
    }

    // コイン・ダイヤ・新鮮な魚ピックアップ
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
          const val = Math.round(7 * s.coinMult * (1 + (coinCombo - 1) * 0.12));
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
          forwardSpeed = Math.min(s.maxSpeed + 7, forwardSpeed + 3.4 + save.upgrades.sled * 0.16);
          fishBoostTimer = 1.05;
          boostFuel = Math.min(1, boostFuel + 0.09);
          reaction = save.charMode === 'bare' ? 'glance' : 'wave';
          reactionTimer = 0.85;
          showEmote('🐟', 0.85);
          squash = 0.25;
          playFanfare('fish');
          spawnBurst2D(W * 0.5, H * 0.56, '#59f0ff', 18);
          addFloat(W * 0.5, H * 0.44, '🐟 パクッ! 加速!', '#78f5ff');
        }
      }
    }

    // 自己ベスト通過
    if (bestFlagObj && !passedBestThisRun && playerDist >= bestFlagObj.dist) {
      passedBestThisRun = true;
      addFloat(W * 0.5, H * 0.34, '🏆 自己ベスト更新!', '#ffe659');
      spawnBurst2D(W * 0.5, H * 0.42, '#ffe659', 22);
      playFanfare('best');
    }

    // リアクション遷移（無垢アザラシは基本真後ろ＋ときどき振り返りきょとん）
    if (reactionTimer > 0) reactionTimer -= dt;
    else if (save.charMode === 'bare') {
      reaction = (Math.floor(runTime * 0.45) % 6 === 0) ? 'glance' : 'back';
    } else if (playerY > 0.75) {
      reaction = 'banzai';
    } else if (boosting || fishBoostTimer > 0) {
      reaction = 'wave';
    } else {
      reaction = 'back';
    }

    // ライバル更新
    if (save.rivalMode) {
      rivalEntities.forEach((r) => {
        r.phase += dt * 1.15;
        const gap = playerDist - r.dist;
        const catchup = Math.max(-2.4, Math.min(3.8, gap * 0.06));
        r.dist += Math.max(6.0, r.baseSpeed + catchup + Math.sin(r.phase) * 2.0) * dt;
        r.x = Math.sin(r.phase * 0.55) * 8.5;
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
    const pullOffsetX = isLaunchView ? (-aimAngle * pullRatio * 2.0) : 0;
    const curX = isLaunchView ? pullOffsetX : playerX;
    const curZ = isLaunchView ? pullBackZ : -playerDist;
    const groundY = getTerrainY(curX, -curZ);
    const popY = Math.sin(bouncePop * Math.PI) * 0.55;
    const tremble = state === 'aiming' ? Math.sin(elapsed * 58) * (0.03 + pullRatio * 0.07) : 0;

    playerGroup.position.set(curX + tremble, groundY + playerY + popY, curZ);

    const slopePitch = isLaunchView ? 0 : Math.atan(getSlopeDZ(playerX, playerDist)) * 0.65;
    const bankRoll = isLaunchView ? (-aimAngle * 0.22) : Math.max(-0.36, Math.min(0.36, -heading * 0.72));
    const yawTurn = isLaunchView ? (-aimAngle * 0.42) : -heading;
    playerGroup.rotation.set(-slopePitch, yawTurn, bankRoll);

    const sx = 1 + squash * 0.20 + bouncePop * 0.12;
    const sy = 1 - squash * 0.16 + Math.sin(bouncePop * Math.PI) * 0.14;
    playerGroup.scale.set(sx, sy, 1);

    const shadowScale = Math.max(0.42, 1 - playerY * 0.10);
    playerShadow.position.set(curX, groundY + 0.06, curZ);
    playerShadow.scale.set(shadowScale, shadowScale, 1);

    // 噴射炎表示（ブースト・魚加速・高速時）
    const flameIntensity = boosting ? 1.22 : fishBoostTimer > 0 ? 0.82 : (state === 'playing' && forwardSpeed > 23 ? Math.min(0.75, (forwardSpeed - 23) / 14) : 0);
    flameCones.forEach((fc, idx) => {
      if (flameIntensity > 0.02) {
        fc.visible = true;
        const flick = 0.86 + Math.sin(elapsed * 50 + idx * 2.1) * 0.20;
        fc.scale.set(0.85 + flameIntensity * 0.28, 0.85 + flameIntensity * 0.28, flameIntensity * flick);
      } else {
        fc.visible = false;
      }
    });

    // 正面Y字パチンコの左右金具リングからソリ左右へ動的ゴム紐を接続
    if (slingBandL && slingBandR) {
      const showBands = isLaunchView || playerDist < 4.5;
      slingBandL.visible = showBands;
      slingBandR.visible = showBands;
      if (showBands) {
        const attachL = new THREE.Vector3(curX - 0.65, groundY + playerY + 0.48, curZ + 0.35);
        const attachR = new THREE.Vector3(curX + 0.65, groundY + playerY + 0.48, curZ + 0.35);
        positionCylinderBetween(slingBandL, SLING_RING_L, attachL);
        positionCylinderBetween(slingBandR, SLING_RING_R, attachR);
      }
    }

    updateTrailMeshes();

    // カメラ制御（正面ホーム → 滑らか180°回り込み → 背後引きカメラ）
    const shakeX = shake > 0 ? (Math.random() - 0.5) * shake * 0.06 : 0;
    const shakeY = shake > 0 ? (Math.random() - 0.5) * shake * 0.04 : 0;

    if (isLaunchView) {
      const targetCamX = curX * 0.35 + shakeX;
      const targetCamY = groundY + 2.45 + pullRatio * 0.45 + shakeY;
      const targetCamZ = curZ - 6.4 - pullRatio * 0.7;
      camera.position.lerp(new THREE.Vector3(targetCamX, targetCamY, targetCamZ), 0.16);
      camera.lookAt(curX * 0.35, groundY + 0.92, curZ + 0.8);
      camera.fov += (52 - camera.fov) * 0.12;
    } else {
      const spdRatio = Math.min(1, forwardSpeed / 36);
      const chaseBack = 13.0 + spdRatio * 2.4 + playerY * 0.45;
      const chaseHigh = 4.95 + playerY * 0.48 + spdRatio * 0.65;
      const chasePos = new THREE.Vector3(
        playerX - Math.sin(heading) * 1.4 + shakeX,
        groundY + chaseHigh + shakeY,
        -playerDist + chaseBack
      );
      if (launchOrbit < 1) {
        const ease = 1 - Math.pow(1 - launchOrbit, 3);
        const ang = Math.PI * (1 - ease);
        const rad = 6.4 * (1 - ease) + chaseBack * ease;
        const arcH = 2.45 * (1 - ease) + chaseHigh * ease + Math.sin(ease * Math.PI) * 1.3;
        camera.position.set(
          playerX + Math.sin(ang) * rad * 0.72 + shakeX,
          groundY + arcH + shakeY,
          -playerDist + Math.cos(ang) * rad
        );
        camera.lookAt(playerX, groundY + 1.35 + playerY * 0.25, -playerDist - 26 * ease);
      } else {
        camera.position.copy(chasePos);
        camera.lookAt(playerX + Math.sin(heading) * 6.5, groundY + 1.15 + playerY * 0.24, -playerDist - 32);
      }
      const targetFov = 58 + spdRatio * 10 + (boosting ? 6 : 0);
      camera.fov += (targetFov - camera.fov) * 0.12;
    }
    camera.updateProjectionMatrix();

    // アザラシ＆ソリ・ロケットスプライトをカメラ向きに馴染ませ、前後どちらのカメラからもアザラシがソリ手前に綺麗に見えるように配置
    sealAvatar.setPose(reaction, save.charMode);
    sealAvatar.orientToCamera(camera.position, playerGroup.position, yawTurn);
    if (sledSpritePlane) {
      const dx = camera.position.x - playerGroup.position.x;
      const dz = camera.position.z - playerGroup.position.z;
      const camYaw = Math.atan2(dx, dz) - yawTurn;
      sledSpritePlane.rotation.y = camYaw;
      // カメラ方向とは逆側へわずかに引いてアザラシの体がソリに隠れないようにする
      sledSpritePlane.position.z = isLaunchView ? 0.14 : -0.22;
      if (rocketSpritePlane) rocketSpritePlane.rotation.y = camYaw;
    }

    backdropGroup.position.set(camera.position.x, camera.position.y - 18, camera.position.z);
    renderer.render(scene, camera);

    // --- 2D FX オーバーレイ ---
    fxCtx.clearRect(0, 0, W, H);

    // 白い集中線
    const speedLinePower = boosting ? 0.52 : fishBoostTimer > 0 ? 0.36 : (state === 'playing' && forwardSpeed > 23 ? Math.min(0.32, (forwardSpeed - 23) / 22) : 0);
    if (speedLinePower > 0.02) {
      fxCtx.save();
      fxCtx.strokeStyle = `rgba(255,255,255,${speedLinePower})`;
      fxCtx.lineWidth = 2.8;
      const cx = W * 0.5, cy = H * 0.48;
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
      fxCtx.font = '900 24px sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.globalAlpha = pop;
      const emoteY = isLaunchView ? H * 0.44 : H * 0.60;
      fxCtx.fillText(emote, W * 0.56, emoteY - (1 - pop) * 14);
      fxCtx.restore();
    }

    burst2D.forEach((p) => {
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, p.life / p.maxLife);
      if (p.style === 'ring') {
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = 2.6;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.stroke();
      } else if (p.style === 'star') {
        fxCtx.fillStyle = p.color;
        fxCtx.font = `900 ${Math.round(p.r * 3.2)}px sans-serif`;
        fxCtx.textAlign = 'center';
        fxCtx.fillText('★', p.x, p.y);
      } else {
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.restore();
    });

    floatTexts.forEach((f) => {
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, Math.min(1, (f.life / f.maxLife) * 1.5));
      fxCtx.font = '900 16px -apple-system, BlinkMacSystemFont, sans-serif';
      fxCtx.textAlign = 'center';
      fxCtx.textBaseline = 'middle';
      const tw = fxCtx.measureText(f.text).width;
      fxCtx.fillStyle = 'rgba(16, 30, 48, 0.76)';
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
