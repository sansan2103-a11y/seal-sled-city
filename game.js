(() => {
  'use strict';

  const SAVE_KEY = 'seal_sled_city_save_v1';

  // --- 同梱アセット ---
  const ASSET_PATHS = {
    skyline: 'assets/bg_skyline.webp',
    shop: 'assets/building_shop.webp',
    apartment: 'assets/building_apartment.webp',
    konbini: 'assets/building_konbini.webp',
    mansion: 'assets/building_mansion.webp',
    vending: 'assets/prop_vending.webp',
    pole: 'assets/prop_pole.webp',
    sakura: 'assets/prop_sakura.webp',
    ramp: 'assets/prop_ramp.webp',
    cone: 'assets/prop_cone.webp',
    slingshotFront: 'assets/prop_slingshot_front.webp',
    coin: 'assets/item_coin.webp',
    diamond: 'assets/item_diamond.webp',
    sealLookAhead: 'assets/seal_look_ahead.webp',
    sealSmileFwd: 'assets/seal_smile_fwd.webp',
    sealSparkleFwd: 'assets/seal_sparkle_fwd.webp',
    sealWavePaw: 'assets/seal_wave_paw.webp',
    sealWaveWink: 'assets/seal_wave_wink.webp',
    sealBraceGrit: 'assets/seal_brace_grit.webp',
    sealBracePanic: 'assets/seal_brace_panic.webp',
    sealBanzai: 'assets/seal_banzai.webp'
  };

  // 各キャラ画像の基準アンカー（Python実測値・全8ポーズ共通クロップ 540x511）
  const SEAL_ANCHOR = {
    headX: 0.621,
    headY: 0.017,
    nozzleX: 0.495,
    nozzleY: 0.635,
    shadowOffsetX: -0.06
  };

  const COURSES = [
    {
      name: '渋谷・道玄坂',
      desc: '晴れ渡る坂道・バランス型',
      curveAmp: 1.0,
      hillAmp: 0.14,
      roadShade: ['#505863', '#49515b'],
      walkShade: ['#e2ded4', '#d5d0c4'],
      grassShade: ['#77a859', '#6c9a50'],
      skyTint: 'rgba(255,255,255,0)',
      skyTop: '#4aa8ff',
      skyBot: '#cce9ff',
      shopWeight: 0.35,
      rampEvery: 22
    },
    {
      name: '京都・三年坂',
      desc: '夕暮れの情緒・カーブ多め',
      curveAmp: 1.32,
      hillAmp: 0.17,
      roadShade: ['#5a585c', '#514f53'],
      walkShade: ['#dfd7c8', '#d2c9b8'],
      grassShade: ['#83a256', '#77944d'],
      skyTint: 'rgba(255,196,120,0.14)',
      skyTop: '#5697e0',
      skyBot: '#ffd9b3',
      shopWeight: 0.62,
      rampEvery: 20
    },
    {
      name: '横浜・ベイサイド坂',
      desc: '快晴の直線・ハイスピード',
      curveAmp: 0.82,
      hillAmp: 0.12,
      roadShade: ['#4e5b68', '#47535f'],
      walkShade: ['#e4e6e6', '#d6dada'],
      grassShade: ['#6fae68', '#649f5e'],
      skyTint: 'rgba(130,215,255,0.12)',
      skyTop: '#3196f3',
      skyBot: '#c6f0ff',
      shopWeight: 0.25,
      rampEvery: 24
    },
    {
      name: '長崎・オランダ坂',
      desc: '朝焼けの起伏・ジャンプ天国',
      curveAmp: 1.15,
      hillAmp: 0.19,
      roadShade: ['#585760', '#4f4e57'],
      walkShade: ['#e5ddd2', '#d7cec2'],
      grassShade: ['#7ea85f', '#729a55'],
      skyTint: 'rgba(255,212,188,0.11)',
      skyTop: '#5d9df0',
      skyBot: '#ffe6d6',
      shopWeight: 0.48,
      rampEvery: 16
    }
  ];

  // --- 画像読み込み ---
  const images = {};
  const loaded = {};
  Object.entries(ASSET_PATHS).forEach(([key, src]) => {
    const img = new Image();
    img.onload = () => { loaded[key] = true; };
    img.onerror = () => { loaded[key] = false; };
    img.src = src;
    images[key] = img;
  });

  // --- セーブデータ（リセット完全なし） ---
  const defaultSave = {
    stage: 1,
    coins: 0,
    diamonds: 5,
    upgrades: { slingshot: 1, sled: 1, income: 1, rocket: 1 },
    courseIdx: 0,
    rivalMode: false,
    sound: true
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
        upgrades: { ...defaultSave.upgrades, ...(parsed.upgrades || {}) }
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
    }
  }

  // --- DOM ---
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const stageNumEl = document.getElementById('stageNum');
  const courseBtn = document.getElementById('courseBtn');
  const rivalBtn = document.getElementById('rivalBtn');
  const soundBtn = document.getElementById('soundBtn');
  const coinCountEl = document.getElementById('coinCount');
  const diamondCountEl = document.getElementById('diamondCount');
  const distTextEl = document.getElementById('distText');
  const goalTextEl = document.getElementById('goalText');
  const progressFillEl = document.getElementById('progressFill');
  const progressAvatarEl = document.getElementById('progressAvatar');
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
  const resultTitle = document.getElementById('resultTitle');
  const resultSub = document.getElementById('resultSub');
  const resDist = document.getElementById('resDist');
  const resCoins = document.getElementById('resCoins');
  const resDias = document.getElementById('resDias');
  const resRankRow = document.getElementById('resRankRow');
  const resRank = document.getElementById('resRank');
  const nextBtn = document.getElementById('nextBtn');
  const retryBtn = document.getElementById('retryBtn');

  let W = 390, H = 844;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // --- 強化＆見た目ティア計算 ---
  const tierOf = (lv) => (lv >= 7 ? 4 : lv >= 5 ? 3 : lv >= 3 ? 2 : 1);
  const TIER_NAMES = {
    slingshot: ['木製', '鉄製', 'サイバー', '黄金'],
    sled: ['木製', 'スポーツ', 'レーシング', 'ロイヤル'],
    income: ['基本', 'リボン', 'ミニ王冠', '黄金王冠'],
    rocket: ['花火', 'ジェット', 'プラズマ', '銀河']
  };
  const costOf = (type) => {
    const lv = save.upgrades[type];
    if (type === 'slingshot') return Math.round(40 * Math.pow(1.45, lv - 1));
    if (type === 'sled') return Math.round(40 * Math.pow(1.48, lv - 1));
    if (type === 'income') return Math.round(50 * Math.pow(1.55, lv - 1));
    return Math.round(2 + (lv - 1) * 2);
  };
  const stats = () => ({
    launchSpeed: 23 + (save.upgrades.slingshot - 1) * 4.2,
    maxSpeed: 31 + (save.upgrades.sled - 1) * 3.8,
    jumpPower: 5.2 + (save.upgrades.sled - 1) * 0.45,
    coinMult: 1 + (save.upgrades.income - 1) * 0.35,
    boostPower: 18 + (save.upgrades.rocket - 1) * 4.4,
    boostDuration: 2.3 + (save.upgrades.rocket - 1) * 0.55
  });

  // --- ゲーム状態 ---
  const SEG_TO_M = 2.0;
  const DRAW_DIST = 68;
  let state = 'idle'; // idle | aiming | playing | result
  let stageGoalSeg = 140;
  let segments = [];
  let playerZ = 0;
  let playerX = 0;
  let targetX = 0;
  let playerY = 0;
  let vy = 0;
  let speed = 0;
  let pullRatio = 0;
  let boostFuel = 1;
  let boosting = false;
  let reaction = 'wavePaw';
  let reactionTimer = 0;
  let emote = '';
  let emoteTimer = 0;
  let squash = 0;
  let bouncePop = 0;
  let shake = 0;
  let runCoins = 0;
  let runDias = 0;
  let coinCombo = 0;
  let coinComboTimer = 0;
  let runTime = 0;
  let stallTime = 0;
  let elapsed = 0;
  let particles = [];
  let floatTexts = [];
  let petals = [];
  let rivals = [];
  let clearedStage = false;
  let lastPoseTime = 0;
  let lastBumpTime = -10;
  let boostSoundTick = 0;

  // 舞い散る桜の花びら（背景の桜並木と世界観を統一）
  function initPetals() {
    petals = Array.from({ length: 18 }, () => ({
      x: Math.random() * 500,
      y: Math.random() * 900,
      vx: -14 - Math.random() * 24,
      vy: 18 + Math.random() * 28,
      r: 2.6 + Math.random() * 2.8,
      ang: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 3.5
    }));
  }
  initPetals();

  function seededRand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function buildCourse() {
    stageGoalSeg = Math.round(140 + (save.stage - 1) * 36);
    const totalSegs = stageGoalSeg + DRAW_DIST + 20;
    const c = COURSES[save.courseIdx];
    const seedBase = save.stage * 17 + save.courseIdx * 97;
    segments = [];

    for (let i = 0; i < totalSegs; i++) {
      const curve = i < 8 ? 0 : (
        Math.sin(i * 0.055 + seedBase * 0.03) * 0.85 +
        Math.sin(i * 0.022 + 1.2 + seedBase * 0.01) * 0.65
      ) * c.curveAmp;

      // ゆるやかな下り坂＋うねり
      const y = -i * 0.014 + (
        Math.sin(i * 0.075) * c.hillAmp +
        Math.cos(i * 0.031) * (c.hillAmp * 0.55)
      );

      const props = [];
      if (i >= 4 && i % 7 === 0) {
        [-1, 1].forEach((side) => {
          const r = seededRand(seedBase + i * 3 + side);
          let key = 'apartment';
          if (r < 0.16) key = 'konbini';
          else if (r < 0.16 + c.shopWeight) key = 'shop';
          else if (r > 0.72) key = 'mansion';
          else key = 'apartment';

          const widthMap = { konbini: 1.78, shop: 1.44, apartment: 1.54, mansion: 1.46 };
          const offMap = { konbini: 2.22, shop: 1.98, apartment: 2.02, mansion: 2.04 };
          props.push({ key, side, offset: offMap[key], w: widthMap[key] });
        });
      }

      // 桜の街路樹
      if (i >= 6 && i % 11 === 4) {
        props.push({ key: 'sakura', side: (i % 22 === 4 ? -1 : 1), offset: 1.42, w: 0.92 });
      }

      if (i >= 3 && i % 6 === 0) {
        props.push({ key: 'pole', side: (i % 12 === 0 ? -1 : 1), offset: 1.24, w: 0.68 });
      }

      if (i >= 11 && i % 16 === 3) {
        props.push({ key: 'vending', side: (i % 32 === 3 ? -1 : 1), offset: 1.38, w: 0.54 });
      }

      // コイン・ダイヤのライン配置
      const pickups = [];
      if (i >= 8 && i < stageGoalSeg - 4 && i % 3 === 0) {
        const wave = Math.sin(i * 0.12 + seedBase * 0.1);
        const lane = wave > 0.38 ? 0.52 : (wave < -0.38 ? -0.52 : 0);
        const isDia = (i % 27 === 0);
        pickups.push({
          key: isDia ? 'diamond' : 'coin',
          x: lane,
          y: isDia ? 0.55 : 0.25,
          taken: false
        });
      }

      // ジャンプ台
      let ramp = null;
      if (i >= 16 && i < stageGoalSeg - 12 && i % c.rampEvery === 0) {
        ramp = { x: ((Math.floor(i / c.rampEvery) % 2 === 0) ? 0.34 : -0.34), used: false };
      }

      // 障害物パイロン（ジャンプ台と同セグメント重複を回避）
      let cone = null;
      if (!ramp && i >= 22 && i < stageGoalSeg - 14 && i % 19 === 7) {
        cone = { x: (seededRand(seedBase + i) > 0.5 ? 0.45 : -0.45), hit: false };
      }

      const crosswalk = (i === stageGoalSeg - 5) || (i > 12 && i % 38 === 0);
      segments.push({ z: i, curve, y, props, pickups, ramp, cone, crosswalk });
    }
  }

  function resetRun(keepStage = true) {
    if (!keepStage) save.stage += 1;
    buildCourse();
    playerZ = 0;
    playerX = 0;
    targetX = 0;
    playerY = 0;
    vy = 0;
    speed = 0;
    pullRatio = 0;
    boostFuel = 1;
    boosting = false;
    reaction = 'wavePaw';
    reactionTimer = 0;
    emote = '';
    emoteTimer = 0;
    runCoins = 0;
    runDias = 0;
    coinCombo = 0;
    coinComboTimer = 0;
    runTime = 0;
    stallTime = 0;
    particles = [];
    floatTexts = [];
    clearedStage = false;
    state = 'idle';

    // ライバル（将来のレースモード土台）
    rivals = [
      { name: 'しろまる', z: 1.8, x: -0.48, y: 0, vy: 0, baseSpeed: 18 + save.stage * 1.45, phase: 0.2, hue: 195 },
      { name: 'ももたん', z: 1.2, x: 0.48, y: 0, vy: 0, baseSpeed: 20.5 + save.stage * 1.55, phase: 2.1, hue: 312 }
    ];

    launchHint.classList.remove('hidden');
    upgradeBar.classList.remove('hidden');
    playControls.classList.add('hidden');
    powerToast.classList.add('hidden');
    stallHint.classList.add('hidden');
    resultModal.classList.add('hidden');
    updateHUD();
  }

  function getPlayerRank() {
    let ahead = 0;
    rivals.forEach((r) => { if (r.z > playerZ) ahead += 1; });
    return ahead + 1;
  }

  function updateHUD() {
    stageNumEl.textContent = save.stage;
    courseBtn.textContent = `🗺 ${COURSES[save.courseIdx].name} ▾`;
    rivalBtn.textContent = `🏁 ライバル: ${save.rivalMode ? 'ON' : 'OFF'}`;
    rivalBtn.classList.toggle('active', save.rivalMode);
    soundBtn.textContent = save.sound ? '🔊' : '🔇';
    coinCountEl.textContent = save.coins.toLocaleString();
    diamondCountEl.textContent = save.diamonds.toLocaleString();

    const distM = Math.max(0, Math.round(playerZ * SEG_TO_M));
    const goalM = Math.round(stageGoalSeg * SEG_TO_M);
    const pct = Math.min(100, (distM / Math.max(1, goalM)) * 100);
    distTextEl.textContent = `${distM}m`;
    goalTextEl.textContent = `${goalM}m`;
    progressFillEl.style.width = `${pct}%`;
    progressAvatarEl.style.left = `${pct}%`;
    speedBadgeEl.textContent = `${Math.round(speed * 3.4)} km/h`;

    if (save.rivalMode && (state === 'playing' || state === 'idle')) {
      rankBadgeEl.classList.remove('hidden');
      rankBadgeEl.textContent = `${getPlayerRank()}位 / ${rivals.length + 1}`;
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
    boostBtn.classList.toggle('ready', boostFuel > 0.2 && !boosting);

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
        if (state === 'idle' || state === 'result') buildCourse();
        renderCourseModal();
        updateHUD();
        tone(560, 0.08, 'triangle', 0.07, 140);
      });
      courseList.appendChild(btn);
    });
  }

  // --- ボタンイベント ---
  document.querySelectorAll('.upg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      unlockAudio();
      if (state !== 'idle') return;
      const t = btn.dataset.type;
      const c = costOf(t);
      if (t === 'rocket') {
        if (save.diamonds < c) {
          addFloat(W * 0.5, H * 0.78, 'ダイヤが足りないよ', '#7ce7ff');
          return tone(200, 0.1, 'sawtooth', 0.05);
        }
        save.diamonds -= c;
      } else {
        if (save.coins < c) {
          addFloat(W * 0.5, H * 0.78, 'コインが足りないよ', '#ffd85a');
          return tone(200, 0.1, 'sawtooth', 0.05);
        }
        save.coins -= c;
      }
      save.upgrades[t] += 1;
      const newTier = tierOf(save.upgrades[t]);
      bouncePop = 1.0;
      reaction = 'banzai';
      reactionTimer = 0.95;
      showEmote('✨', 0.9);
      spawnBurst(W * 0.5, H * 0.65, newTier >= 4 ? '#ffe852' : '#7ae8ff', 22);
      addFloat(W * 0.5, H * 0.56, `${TIER_NAMES[t][newTier - 1]} Lv.${save.upgrades[t]}!`, '#fff49c');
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

  function showEmote(txt, dur = 0.7) {
    emote = txt;
    emoteTimer = dur;
  }

  function addFloat(x, y, text, color = '#fff') {
    floatTexts.push({ x, y, text, color, vy: -52, life: 0.9, maxLife: 0.9 });
  }

  function doLaunch(power = 0.88) {
    unlockAudio();
    const s = stats();
    const ratio = Math.max(0.45, Math.min(1, power));
    speed = s.launchSpeed * (0.68 + ratio * 0.55);
    playerY = 0.06;
    vy = 2.0 + ratio * 1.5;
    state = 'playing';
    runTime = 0;
    stallTime = 0;
    pullRatio = 0;
    reaction = 'banzai';
    reactionTimer = 1.15;
    showEmote('🎉', 0.9);
    squash = 0.36;
    shake = 7;
    const tier = tierOf(save.upgrades.slingshot);
    const sparkColor = tier >= 4 ? '#ffe95c' : tier >= 3 ? '#5ce6ff' : '#fff5b0';
    spawnBurst(W * 0.5, H * 0.72, sparkColor, 26);
    tone(220, 0.14, 'sawtooth', 0.08, 280);
    tone(320, 0.28, 'triangle', 0.08, 480, 0.05);
    launchHint.classList.add('hidden');
    upgradeBar.classList.add('hidden');
    powerToast.classList.add('hidden');
    playControls.classList.remove('hidden');
    updateHUD();
  }

  quickLaunchBtn.addEventListener('click', () => {
    if (state === 'idle') doLaunch(0.95);
  });

  // ブースト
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

  // リザルトボタン
  nextBtn.addEventListener('click', () => {
    unlockAudio();
    resetRun(!clearedStage);
  });
  retryBtn.addEventListener('click', () => {
    unlockAudio();
    resetRun(true);
  });

  // --- タッチ／ドラッグ／左右タップ操作（iPhone対応） ---
  let dragId = null;
  let dragStartY = 0;
  let dragStartX = 0;
  let dragBaseX = 0;
  let movedHoriz = false;
  let holdSteer = 0; // -1 left | +1 right

  canvas.addEventListener('pointerdown', (e) => {
    unlockAudio();
    if (state === 'idle') {
      state = 'aiming';
      dragId = e.pointerId;
      dragStartY = e.clientY;
      movedHoriz = false;
      reaction = 'braceGrit';
      launchHint.classList.add('hidden');
      powerToast.classList.remove('hidden');
    } else if (state === 'playing' && dragId === null) {
      dragId = e.pointerId;
      dragStartX = e.clientX;
      dragBaseX = targetX;
      movedHoriz = false;
      holdSteer = e.clientX < W * 0.5 ? -1 : 1;
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerId !== dragId) return;
    if (state === 'aiming') {
      pullRatio = Math.max(0, Math.min(1, (e.clientY - dragStartY) / 138));
      const pct = Math.round(pullRatio * 100);
      powerLabel.textContent = pct >= 90 ? `MAXパワー! ${pct}%` : `引っ張り ${pct}%`;
      powerBar.style.width = `${pct}%`;
      reaction = pullRatio > 0.72 ? 'bracePanic' : 'braceGrit';
    } else if (state === 'playing') {
      const distX = e.clientX - dragStartX;
      if (Math.abs(distX) > 10) {
        movedHoriz = true;
        holdSteer = 0;
        const dx = distX / (W * 0.34);
        targetX = Math.max(-1.05, Math.min(1.05, dragBaseX + dx));
      }
    }
  });

  const endPointer = (e) => {
    if (e.pointerId !== dragId && e.type !== 'blur') return;
    if (dragId === null) return;
    dragId = null;
    holdSteer = 0;
    if (state === 'aiming') {
      powerToast.classList.add('hidden');
      if (pullRatio > 0.14) doLaunch(pullRatio);
      else {
        state = 'idle';
        pullRatio = 0;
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
    if (e.code === 'Space' && state === 'idle') doLaunch(0.95);
    if (e.code === 'Space' && state === 'playing') setBoost(true);
  });
  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'Space') setBoost(false);
  });

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 55 + Math.random() * 210;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 45,
        r: 2.8 + Math.random() * 4.5,
        life: 0.32 + Math.random() * 0.38,
        maxLife: 0.7,
        color
      });
    }
  }

  // --- フィニッシュ処理 ---
  function finishRun(cleared) {
    state = 'result';
    clearedStage = cleared;
    boosting = false;
    boostPointerId = null;
    holdSteer = 0;
    boostBtn.classList.remove('active');
    playControls.classList.add('hidden');
    stallHint.classList.add('hidden');

    const distM = Math.max(0, Math.round(playerZ * SEG_TO_M));
    const bonusCoins = cleared ? Math.round((45 + save.stage * 24) * stats().coinMult) : 0;
    const bonusDia = cleared ? 2 : 0;

    save.coins += bonusCoins;
    save.diamonds += bonusDia;
    runCoins += bonusCoins;
    runDias += bonusDia;
    persist();

    resultSealImg.src = cleared ? 'assets/seal_wave_wink.webp' : 'assets/seal_smile_fwd.webp';
    resultTitle.textContent = cleared ? `STAGE ${save.stage} ゴール！` : 'フィニッシュ！';
    resultSub.textContent = cleared
      ? 'コイン・ダイヤ・強化はすべて次のステージへ引き継がれます'
      : '稼いだコインで強化して、さらに遠くへ飛ばそう！';
    resDist.textContent = `${distM}m`;
    resCoins.textContent = `+${runCoins.toLocaleString()}`;
    resDias.textContent = `+${runDias}`;

    if (save.rivalMode) {
      resRankRow.classList.remove('hidden');
      resRank.textContent = `${getPlayerRank()}位`;
    } else {
      resRankRow.classList.add('hidden');
    }

    nextBtn.textContent = cleared ? `STAGE ${save.stage + 1} へ` : '強化して戻る';
    retryBtn.classList.toggle('hidden', !cleared);
    resultModal.classList.remove('hidden');
    reaction = cleared ? 'waveWink' : 'smileFwd';
    if (cleared) playFanfare('goal');
    updateHUD();
  }

  // --- 更新処理 ---
  function update(dt) {
    elapsed += dt;
    bouncePop = Math.max(0, bouncePop - dt * 2.8);
    squash = Math.max(0, squash - dt * 2.6);
    shake = Math.max(0, shake - dt * 22);
    if (emoteTimer > 0) emoteTimer = Math.max(0, emoteTimer - dt);
    if (coinComboTimer > 0) {
      coinComboTimer -= dt;
      if (coinComboTimer <= 0) coinCombo = 0;
    }

    // 桜の花びら
    petals.forEach((pt) => {
      pt.x += (pt.vx - speed * 0.45) * dt;
      pt.y += (pt.vy + speed * 0.28) * dt;
      pt.ang += pt.spin * dt;
      if (pt.x < -20) pt.x = W + 20;
      if (pt.y > H + 20) {
        pt.y = -18;
        pt.x = Math.random() * (W + 40);
      }
    });

    // パーティクル
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    // フローティング文字
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.y += f.vy * dt;
      f.life -= dt;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }

    if (state === 'idle') {
      if (reactionTimer > 0) {
        reactionTimer -= dt;
      } else if (elapsed - lastPoseTime > 2.3) {
        lastPoseTime = elapsed;
        const cycle = ['wavePaw', 'lookAhead', 'smileFwd'];
        const nextIdx = (cycle.indexOf(reaction) + 1) % cycle.length;
        reaction = cycle[nextIdx];
        if (reaction === 'wavePaw') showEmote('♪', 0.8);
      }
      return;
    }

    if (state === 'aiming') return;
    if (state !== 'playing') return;

    runTime += dt;
    const s = stats();

    // キーボード or 左/右タップ保持ステアリング
    if (keys.ArrowLeft || keys.KeyA) targetX = Math.max(-1.05, targetX - 1.9 * dt);
    if (keys.ArrowRight || keys.KeyD) targetX = Math.min(1.05, targetX + 1.9 * dt);
    if (!movedHoriz && holdSteer !== 0) {
      targetX = Math.max(-1.05, Math.min(1.05, targetX + holdSteer * 1.45 * dt));
    }

    playerX += (targetX - playerX) * Math.min(1, dt * 11.5);

    // 路肩・ガードレール接触判定
    if (Math.abs(playerX) > 0.93 && playerY < 0.22) {
      speed = Math.max(5.5, speed - 13 * dt);
      reaction = 'bracePanic';
      reactionTimer = 0.3;
      if (elapsed - lastBumpTime > 0.35) {
        lastBumpTime = elapsed;
        showEmote('💦', 0.45);
        tone(110, 0.08, 'triangle', 0.06, -30);
      }
      shake = Math.max(shake, 2.8);
    }

    // 坂道の勾配による自然な加速・減速
    const segNow = segments[Math.min(segments.length - 1, Math.floor(playerZ))];
    const segAhead = segments[Math.min(segments.length - 1, Math.floor(playerZ) + 2)];
    const slopeAccel = segNow && segAhead ? (segNow.y - segAhead.y) * 9.5 : 0;

    // ブースト
    if (boosting && boostFuel > 0) {
      boostFuel = Math.max(0, boostFuel - dt / s.boostDuration);
      speed = Math.min(s.maxSpeed + s.boostPower, speed + 38 * dt);
      boostSoundTick += dt;
      if (boostSoundTick > 0.14) {
        boostSoundTick = 0;
        tone(160 + (speed * 2), 0.09, 'sawtooth', 0.025, 45);
      }
      if (reactionTimer <= 0) reaction = 'waveWink';
      if (boostFuel <= 0) setBoost(false);
    } else {
      const drag = playerY > 0.06 ? 1.05 : 2.15;
      speed = Math.max(0, speed - drag * dt + slopeAccel * dt);
    }

    // 強化段階に応じたソリ軌跡パーティクル
    const sledTier = tierOf(save.upgrades.sled);
    if (speed > 8 && playerY <= 0.05 && Math.random() < (0.28 + sledTier * 0.1)) {
      const trailColors = ['#e8e3d6', '#ffffff', '#63e2ff', '#ffe85c'];
      particles.push({
        x: W * 0.5 + (playerX - playerX * 0.84) * W * 0.18 + (Math.random() - 0.5) * 32 - 22,
        y: H * 0.79,
        vx: -40 - Math.random() * 45,
        vy: -10 - Math.random() * 35,
        r: 2.5 + Math.random() * 2.5,
        life: 0.25 + Math.random() * 0.2,
        maxLife: 0.45,
        color: sledTier === 4 && Math.random() < 0.5 ? '#ff7ac6' : trailColors[sledTier - 1]
      });
    }

    playerZ += speed * dt;

    // ジャンプ物理
    if (playerY > 0 || vy > 0) {
      playerY += vy * dt;
      vy -= 11.4 * dt;
      if (playerY <= 0) {
        playerY = 0;
        if (Math.abs(vy) > 2.0) {
          squash = 0.34;
          shake = Math.max(shake, 4.2);
          spawnBurst(W * 0.5, H * 0.80, '#e8e2d5', 9);
          tone(130, 0.09, 'triangle', 0.07, -45);
        }
        vy = 0;
      }
    }

    // セグメント当たり判定（ジャンプ台・コイン・ダイヤ・コーン）
    const idx = Math.floor(playerZ);
    for (let k = Math.max(0, idx - 1); k <= Math.min(segments.length - 1, idx + 1); k++) {
      const seg = segments[k];

      if (seg.ramp && !seg.ramp.used && Math.abs(playerZ - k) < 1.05 && Math.abs(playerX - seg.ramp.x) < 0.38 && playerY < 0.35) {
        seg.ramp.used = true;
        vy = s.jumpPower + speed * 0.065;
        speed = Math.min(s.maxSpeed + 12, speed + 6.0);
        reaction = 'banzai';
        reactionTimer = 1.0;
        showEmote('✨', 0.8);
        addFloat(W * 0.5, H * 0.58, 'ジャンプ!', '#fff27a');
        spawnBurst(W * 0.5, H * 0.76, '#fff29c', 16);
        tone(380, 0.16, 'triangle', 0.09, 340);
      }

      if (seg.cone && !seg.cone.hit && Math.abs(playerZ - k) < 0.9 && Math.abs(playerX - seg.cone.x) < 0.25 && playerY < 0.28) {
        seg.cone.hit = true;
        if (save.upgrades.sled >= 3) {
          // 強化済みなら突き破ってボーナス！
          const bonus = Math.round(12 * s.coinMult);
          save.coins += bonus;
          runCoins += bonus;
          shake = 5;
          spawnBurst(W * 0.5, H * 0.72, '#ff8e52', 14);
          addFloat(W * 0.5, H * 0.60, `突破 +${bonus}`, '#ffd85c');
          tone(340, 0.08, 'square', 0.05, 160);
        } else {
          speed = Math.max(4, speed * 0.65);
          reaction = 'bracePanic';
          reactionTimer = 0.5;
          showEmote('💦', 0.6);
          shake = 6;
          spawnBurst(W * 0.5, H * 0.74, '#ff6d45', 10);
          tone(140, 0.13, 'sawtooth', 0.07, -60);
        }
      }

      seg.pickups.forEach((p) => {
        if (p.taken) return;
        if (Math.abs(playerZ - k) < 1.15 && Math.abs(playerX - p.x) < 0.36 && Math.abs(playerY - (p.y * 0.5)) < 1.35) {
          p.taken = true;
          if (p.key === 'coin') {
            coinCombo = Math.min(8, coinCombo + 1);
            coinComboTimer = 1.6;
            const val = Math.round(6 * s.coinMult * (1 + (coinCombo - 1) * 0.1));
            save.coins += val;
            runCoins += val;
            tone(760 + coinCombo * 48, 0.06, 'sine', 0.07, 220);
            spawnBurst(W * 0.5, H * 0.70, '#ffd942', 7);
            addFloat(W * 0.5 + (Math.random() - 0.5) * 40, H * 0.62, `+${val}`, '#ffe35c');
          } else {
            save.diamonds += 1;
            runDias += 1;
            playFanfare('diamond');
            spawnBurst(W * 0.5, H * 0.68, '#62e1ff', 14);
            addFloat(W * 0.5, H * 0.58, '💎 +1', '#7ef0ff');
          }
        }
      });
    }

    // 自然なリアクション遷移（前向き・笑顔・ときどき振り返って手振り）
    if (reactionTimer > 0) {
      reactionTimer -= dt;
    } else if (playerY > 0.32) {
      reaction = 'banzai';
    } else if (speed > 28) {
      reaction = (Math.floor(runTime * 0.6) % 5 === 0) ? 'waveWink' : 'sparkleFwd';
    } else {
      reaction = (Math.floor(runTime * 0.5) % 6 === 0) ? 'wavePaw' : (speed > 16 ? 'smileFwd' : 'lookAhead');
    }

    // ライバル更新（ランプもジャンプ＆適度な駆け引き）
    if (save.rivalMode) {
      rivals.forEach((r) => {
        r.phase += dt * 1.45;
        const gap = playerZ - r.z;
        const catchup = Math.max(-2.6, Math.min(3.8, gap * 0.12));
        r.z += Math.max(8, r.baseSpeed + catchup + Math.sin(r.phase) * 2.2) * dt;
        r.x = Math.sin(r.phase * 0.72) * 0.56;
        const rSeg = segments[Math.floor(r.z)];
        if (rSeg?.ramp && Math.abs(r.x - rSeg.ramp.x) < 0.36 && r.y <= 0.01) {
          r.vy = 4.6;
        }
        if (r.y > 0 || r.vy > 0) {
          r.y += r.vy * dt;
          r.vy -= 11.4 * dt;
          if (r.y <= 0) { r.y = 0; r.vy = 0; }
        }
      });
    }

    // ゴール・停止判定
    if (playerZ >= stageGoalSeg) {
      finishRun(true);
    } else if (runTime > 0.6 && speed <= 0.6 && playerY <= 0.01) {
      stallTime += dt;
      if (boostFuel > 0.05) {
        stallHint.classList.remove('hidden');
        if (stallTime >= 2.2) finishRun(false);
      } else if (stallTime >= 0.45) {
        finishRun(false);
      }
    } else {
      stallTime = 0;
      stallHint.classList.add('hidden');
    }

    updateHUD();
  }

  // --- 描画ヘルパー ---
  function drawSpriteAnchored(key, cx, bottomY, drawW, flip = false, extraScaleY = 1, alpha = 1) {
    if (!loaded[key]) return;
    const img = images[key];
    const ratio = img.naturalHeight / img.naturalWidth;
    const drawH = drawW * ratio * extraScaleY;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, bottomY);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, -drawW * 0.5, -drawH, drawW, drawH);
    ctx.restore();
  }

  function poly(x1, y1, x2, y2, x3, y3, x4, y4, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.lineTo(x4, y4);
    ctx.closePath();
    ctx.fill();
  }

  function drawRocketPlume(localNozzleX, localNozzleY, sealW, intensity, tier) {
    if (intensity <= 0.02) return;
    const colors = [
      ['#fff6a0', '#ff9924', 'rgba(255,90,20,0.6)'],
      ['#ffffff', '#ffbe3b', 'rgba(255,80,30,0.68)'],
      ['#e9ffff', '#44d6ff', 'rgba(28,120,255,0.68)'],
      ['#ffffff', '#ffe45c', 'rgba(255,80,210,0.7)']
    ][tier - 1];

    const flicker = 0.85 + Math.sin(elapsed * 42) * 0.16;
    const len = sealW * (0.16 + intensity * 0.24) * (0.85 + tier * 0.14) * flicker;
    const halfH = sealW * (0.04 + intensity * 0.032) * (0.9 + tier * 0.08);

    ctx.save();
    ctx.translate(localNozzleX, localNozzleY);
    ctx.rotate(2.73); // 測定済みのノズル方向（左下）
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, colors[0]);
    g.addColorStop(0.45, colors[1]);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -halfH);
    ctx.quadraticCurveTo(len * 0.55, -halfH * 0.85, len, 0);
    ctx.quadraticCurveTo(len * 0.55, halfH * 0.85, 0, halfH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawIncomeAccessory(headX, headY, sealW, tier) {
    if (tier <= 1) return;
    ctx.save();
    ctx.translate(headX, headY + sealW * 0.03);
    if (tier === 2) {
      // きらめき星ピン
      ctx.fillStyle = '#ffe14a';
      ctx.strokeStyle = '#c47f00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? sealW * 0.06 : sealW * 0.028;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // 王冠（Lv.5〜ミニ、Lv.7〜黄金王冠＋星オーラ）
      const cw = sealW * (tier === 4 ? 0.24 : 0.19);
      const ch = cw * 0.62;
      ctx.rotate(0.14);
      if (tier === 4) {
        ctx.strokeStyle = 'rgba(255, 232, 92, 0.78)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, -ch * 0.55, cw * 0.85, ch * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = tier === 4 ? '#ffd633' : '#ffbe33';
      ctx.strokeStyle = '#9c6200';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-cw * 0.5, 0);
      ctx.lineTo(-cw * 0.58, -ch * 0.85);
      ctx.lineTo(-cw * 0.2, -ch * 0.38);
      ctx.lineTo(0, -ch);
      ctx.lineTo(cw * 0.2, -ch * 0.38);
      ctx.lineTo(cw * 0.58, -ch * 0.85);
      ctx.lineTo(cw * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = tier === 4 ? '#55e6ff' : '#ff5b6e';
      ctx.beginPath();
      ctx.arc(0, -ch * 0.22, cw * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function render() {
    const c = COURSES[save.courseIdx];
    const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    const sy = shake > 0 ? (Math.random() - 0.5) * shake * 0.65 : 0;
    ctx.save();
    ctx.translate(sx, sy);

    const horizonY = Math.round(H * 0.41);

    // 1. 晴れた空 & 東京スカイライン背景
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 28);
    skyGrad.addColorStop(0, c.skyTop);
    skyGrad.addColorStop(1, c.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, horizonY + 34);

    if (loaded.skyline) {
      const img = images.skyline;
      const drawH = horizonY + 20;
      const drawW = Math.max(W * 1.24, drawH * (img.naturalWidth / img.naturalHeight));
      const pan = -playerX * 22 - (segments[Math.floor(playerZ)]?.curve || 0) * 16;
      const drawX = (W - drawW) * 0.5 + pan;
      ctx.drawImage(img, drawX, 0, drawW, drawH);
      ctx.fillStyle = c.skyTint;
      ctx.fillRect(0, 0, W, drawH);
    }

    // 2. 地平線下の緑地ベース＋遠景スカイラインとのなじませグラデーション
    ctx.fillStyle = c.grassShade[0];
    ctx.fillRect(0, horizonY + 4, W, H - horizonY + 24);

    const horizonBlend = ctx.createLinearGradient(0, horizonY - 18, 0, horizonY + 12);
    horizonBlend.addColorStop(0, `${c.grassShade[0]}00`);
    horizonBlend.addColorStop(0.75, c.grassShade[0]);
    horizonBlend.addColorStop(1, c.grassShade[0]);
    ctx.fillStyle = horizonBlend;
    ctx.fillRect(0, horizonY - 18, W, 32);

    const haze = ctx.createLinearGradient(0, horizonY - 34, 0, horizonY + 6);
    haze.addColorStop(0, 'rgba(225,242,255,0)');
    haze.addColorStop(1, 'rgba(225,242,255,0.28)');
    ctx.fillStyle = haze;
    ctx.fillRect(0, horizonY - 34, W, 40);

    // 3. 2.5D道路の投影計算
    const baseIdx = Math.floor(playerZ);
    const camFrac = playerZ - baseIdx;
    const camDepth = 0.86;
    const camH = 1.15 + playerY * 0.52;
    const camX = playerX * 0.82;

    const proj = [];
    let curveX = 0;
    let curveDX = 0;
    const baseY = segments[Math.min(segments.length - 1, baseIdx)]?.y || 0;

    for (let n = 0; n <= DRAW_DIST; n++) {
      const si = Math.min(segments.length - 1, baseIdx + n);
      const seg = segments[si];
      const dz = Math.max(0.18, n - camFrac + 0.50);
      const scale = camDepth / dz;
      const screenX = W * 0.5 + scale * (curveX - camX) * (W * 0.56);
      const screenY = horizonY + scale * (camH - (seg.y - baseY)) * (H * 0.44);
      const roadHalfW = scale * (W * 0.56);
      proj.push({ seg, si, x: screenX, y: screenY, hw: roadHalfW, scale });

      curveX += curveDX;
      curveDX += seg.curve * 0.013;
    }

    // 4. 乾燥アスファルト道路＆歩道＆ガードレール描画
    for (let n = DRAW_DIST; n >= 1; n--) {
      const p1 = proj[n];
      const p2 = proj[n - 1];
      if (p2.y <= p1.y || p2.y < horizonY - 2) continue;

      const alt = Math.floor(p1.si / 2) % 2 === 0;
      const grassCol = alt ? c.grassShade[0] : c.grassShade[1];
      const walkCol = alt ? c.walkShade[0] : c.walkShade[1];
      const curbCol = alt ? '#f4f4f2' : '#9ca5af';
      const roadCol = alt ? c.roadShade[0] : c.roadShade[1];

      const y1 = p1.y;
      const y2 = p2.y + 0.8;

      // 緑地
      ctx.fillStyle = grassCol;
      ctx.fillRect(0, y1, W, y2 - y1 + 1);

      // 歩道
      poly(p1.x - p1.hw * 1.62, y1, p1.x + p1.hw * 1.62, y1, p2.x + p2.hw * 1.62, y2, p2.x - p2.hw * 1.62, y2, walkCol);
      // 縁石
      poly(p1.x - p1.hw * 1.075, y1, p1.x + p1.hw * 1.075, y1, p2.x + p2.hw * 1.075, y2, p2.x - p2.hw * 1.075, y2, curbCol);
      // 乾燥アスファルト路面
      poly(p1.x - p1.hw, y1, p1.x + p1.hw, y1, p2.x + p2.hw, y2, p2.x - p2.hw, y2, roadCol);

      // さりげないタイヤ走行跡（路面リアル感）
      poly(p1.x - p1.hw * 0.56, y1, p1.x - p1.hw * 0.36, y1, p2.x - p2.hw * 0.36, y2, p2.x - p2.hw * 0.56, y2, 'rgba(28,33,40,0.14)');
      poly(p1.x + p1.hw * 0.36, y1, p1.x + p1.hw * 0.56, y1, p2.x + p2.hw * 0.56, y2, p2.x + p2.hw * 0.36, y2, 'rgba(28,33,40,0.14)');

      // 路側白線
      poly(p1.x - p1.hw * 0.945, y1, p1.x - p1.hw * 0.895, y1, p2.x - p2.hw * 0.895, y2, p2.x - p2.hw * 0.945, y2, 'rgba(255,255,255,0.82)');
      poly(p1.x + p1.hw * 0.895, y1, p1.x + p1.hw * 0.945, y1, p2.x + p2.hw * 0.945, y2, p2.x + p2.hw * 0.895, y2, 'rgba(255,255,255,0.82)');

      // 中央破線
      if (alt) {
        poly(p1.x - p1.hw * 0.032, y1, p1.x + p1.hw * 0.032, y1, p2.x + p2.hw * 0.032, y2, p2.x - p2.hw * 0.032, y2, 'rgba(255,255,255,0.92)');
      }

      // 横断歩道
      if (p1.seg.crosswalk) {
        for (let b = -3; b <= 3; b++) {
          const r1 = b * 0.24 - 0.075;
          const r2 = b * 0.24 + 0.075;
          poly(p1.x + p1.hw * r1, y1, p1.x + p1.hw * r2, y1, p2.x + p2.hw * r2, y2, p2.x + p2.hw * r1, y2, 'rgba(255,255,255,0.88)');
        }
      }

      // 日本の白いガードレール
      if (p1.si % 2 === 0 && n < 44) {
        [-1.08, 1.08].forEach((sideR) => {
          const gx1 = p1.x + p1.hw * sideR;
          const gx2 = p2.x + p2.hw * sideR;
          const gh1 = p1.hw * 0.14;
          const gh2 = p2.hw * 0.14;
          // 支柱
          ctx.fillStyle = '#aeb6bf';
          const pw = Math.max(1.5, p2.hw * 0.025);
          ctx.fillRect(gx2 - pw * 0.5, p2.y - gh2, pw, gh2);
          // ガードレール横ビーム
          poly(gx1, p1.y - gh1 * 0.9, gx1, p1.y - gh1 * 0.45, gx2, p2.y - gh2 * 0.45, gx2, p2.y - gh2 * 0.9, '#f2f5f7');
        });
      }

      // ゴールライン（チェッカーフラッグ模様）
      if (p1.si === stageGoalSeg) {
        const tiles = 8;
        for (let t = 0; t < tiles; t++) {
          const r1 = -1 + (t / tiles) * 2;
          const r2 = -1 + ((t + 1) / tiles) * 2;
          poly(p1.x + p1.hw * r1, p1.y, p1.x + p1.hw * r2, p1.y, p2.x + p2.hw * r2, p2.y, p2.x + p2.hw * r1, p2.y, t % 2 === 0 ? '#ffffff' : '#1f252b');
        }
      }
    }

    // 5. スプライト描画（奥→手前）
    for (let n = DRAW_DIST; n >= 1; n--) {
      const p = proj[n];
      if (p.y < horizonY - 14 || p.y > H + 150) continue;
      const seg = p.seg;
      const fogAlpha = n > DRAW_DIST - 12 ? Math.max(0.25, (DRAW_DIST - n) / 12) : 1;

      // 建物・電柱・自販機・桜（道路向きに自然反転！）
      seg.props.forEach((pr) => {
        const px = p.x + pr.side * pr.offset * p.hw;
        const drawW = pr.w * p.hw * 1.1;
        let flip = false;
        if (pr.key === 'shop') flip = (pr.side === 1); // 元画像は右向き→右側で反転
        else if (pr.key === 'apartment' || pr.key === 'konbini' || pr.key === 'mansion' || pr.key === 'pole') {
          flip = (pr.side === -1); // 元画像は左向き→左側で反転
        }
        // 建物の接地シャドウ
        ctx.fillStyle = `rgba(24,32,42,${0.22 * fogAlpha})`;
        ctx.beginPath();
        ctx.ellipse(px, p.y + 2, drawW * 0.42, drawW * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
        drawSpriteAnchored(pr.key, px, p.y + 5, drawW, flip, 1, fogAlpha);
      });

      // 木製ジャンプ台
      if (seg.ramp) {
        const rx = p.x + seg.ramp.x * p.hw;
        const rw = 0.58 * p.hw;
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath();
        ctx.ellipse(rx, p.y + 3, rw * 0.44, rw * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
        drawSpriteAnchored('ramp', rx, p.y + 4, rw, seg.ramp.x > 0, 1, fogAlpha);
      }

      // 障害物パイロン
      if (seg.cone && !seg.cone.hit) {
        const cx = p.x + seg.cone.x * p.hw;
        const cw = 0.24 * p.hw;
        ctx.fillStyle = `rgba(0,0,0,${0.22 * fogAlpha})`;
        ctx.beginPath();
        ctx.ellipse(cx, p.y + 2, cw * 0.44, cw * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        drawSpriteAnchored('cone', cx, p.y + 4, cw, false, 1, fogAlpha);
      }

      // コイン・ダイヤ
      seg.pickups.forEach((item) => {
        if (item.taken) return;
        const ix = p.x + item.x * p.hw;
        const bob = Math.sin(elapsed * 5.2 + p.si) * (p.hw * 0.05);
        const size = (item.key === 'diamond' ? 0.30 : 0.24) * p.hw;
        ctx.fillStyle = 'rgba(0,0,0,0.20)';
        ctx.beginPath();
        ctx.ellipse(ix, p.y + 2, size * 0.36, size * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        drawSpriteAnchored(item.key, ix, p.y - item.y * p.hw * 0.28 + bob, size, false, 1, fogAlpha);
      });

      // ライバルアザラシ（将来のレースモード）
      if (save.rivalMode) {
        rivals.forEach((r) => {
          if (Math.floor(r.z) === p.si) {
            const rx = p.x + r.x * p.hw;
            const ry = p.y - r.y * p.hw * 0.34;
            const rw = 0.72 * p.hw;
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.beginPath();
            ctx.ellipse(rx, p.y + 3, rw * 0.32, rw * 0.08, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.save();
            if ('filter' in ctx) ctx.filter = `hue-rotate(${r.hue}deg) saturate(1.12)`;
            drawSpriteAnchored('sealSmileFwd', rx, ry + 4, rw, false, 1, fogAlpha);
            ctx.restore();
            // ライバル名タグ
            if (p.hw > 42) {
              ctx.save();
              ctx.font = `800 ${Math.max(10, Math.round(rw * 0.14))}px -apple-system, sans-serif`;
              const tw = ctx.measureText(r.name).width;
              const ty = ry - rw * 0.96;
              ctx.fillStyle = r.hue > 250 ? '#ff6fa5' : '#2596ff';
              ctx.beginPath();
              ctx.roundRect(rx - tw * 0.5 - 6, ty - 14, tw + 12, 18, 9);
              ctx.fill();
              ctx.fillStyle = '#fff';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(r.name, rx, ty - 5);
              ctx.restore();
            }
          }
        });
      }
    }

    // 6. パチンコ発射台（待機・引っ張り時）
    const isLaunchView = (state === 'idle' || state === 'aiming');
    const sealBaseX = W * 0.5 + (playerX - camX) * (W * 0.16);
    const sealBaseY = isLaunchView
      ? H * 0.716 + pullRatio * 76
      : H * 0.79 - playerY * 54;

    if (isLaunchView) {
      const slingTier = tierOf(save.upgrades.slingshot);
      const slingBottomY = H * 0.738;
      const slingW = Math.min(226, W * 0.56);
      const slingImg = images.slingshotFront;
      const slingH = slingImg?.naturalWidth ? slingW * (slingImg.naturalHeight / slingImg.naturalWidth) : slingW * (640 / 568);

      // 正面Y字パチンコの左右金具リング座標（prop_slingshot_front.webp 実測値）
      const drawCX = W * 0.5;
      const forkL = {
        x: drawCX - slingW * 0.324,
        y: slingBottomY - slingH * 0.725
      };
      const forkR = {
        x: drawCX + slingW * 0.324,
        y: slingBottomY - slingH * 0.725
      };

      // パチンコ本体の設置影
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(drawCX, slingBottomY - 4, slingW * 0.45, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // パチンコ描画（ティアでほのかにオーラ演出）
      ctx.save();
      if (slingTier >= 3) {
        ctx.shadowColor = slingTier === 4 ? '#ffd43b' : '#2ed8ff';
        ctx.shadowBlur = slingTier === 4 ? 18 : 12;
      }
      drawSpriteAnchored('slingshotFront', drawCX, slingBottomY, slingW, false, 1, 0.98);
      ctx.restore();

      // 動的ゴム紐（左右リングからアザラシのソリ側へ接続）
      const bandColors = ['#693e1e', '#46586e', '#00d2ff', '#ffc400'];
      const bandCol = bandColors[slingTier - 1];
      ctx.save();
      ctx.strokeStyle = bandCol;
      ctx.lineWidth = 5 + slingTier * 1.1;
      ctx.lineCap = 'round';
      if (slingTier >= 3) {
        ctx.shadowColor = bandCol;
        ctx.shadowBlur = 10;
      }
      const attachY = sealBaseY - 42;
      const slack = (1 - pullRatio) * 10;
      ctx.beginPath();
      ctx.moveTo(forkL.x, forkL.y);
      ctx.quadraticCurveTo((forkL.x + sealBaseX - 30) * 0.5, (forkL.y + attachY) * 0.5 + slack, sealBaseX - 30, attachY);
      ctx.moveTo(forkR.x, forkR.y);
      ctx.quadraticCurveTo((forkR.x + sealBaseX + 34) * 0.5, (forkR.y + attachY) * 0.5 + slack, sealBaseX + 34, attachY);
      ctx.stroke();

      // 左右金具リングの結び目アクセント
      ctx.fillStyle = bandCol;
      ctx.beginPath();
      ctx.arc(forkL.x, forkL.y, 4.2, 0, Math.PI * 2);
      ctx.arc(forkR.x, forkR.y, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 7. プレイヤーのアザラシ（全8ポーズ反応＋ぷにぷに＋ティア進化装飾）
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
    const sealKey = poseMap[reaction] || 'sealLookAhead';
    const sealW = Math.min(226, W * 0.56);

    // 接地シャドウ（ソリの足元に実測オフセット）
    const shadowScale = Math.max(0.42, 1 - playerY * 0.28);
    const shadowY = isLaunchView ? (H * 0.724 + pullRatio * 70) : (H * 0.80);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(
      sealBaseX + sealW * SEAL_ANCHOR.shadowOffsetX,
      shadowY,
      sealW * 0.30 * shadowScale,
      14 * shadowScale,
      0, 0, Math.PI * 2
    );
    ctx.fill();

    // 引っ張り中のぷるぷる震え＋カーブ傾き＋ぷにぷに伸縮
    const tremble = state === 'aiming' ? Math.sin(elapsed * 58) * (1.5 + pullRatio * 4.2) : 0;
    const tilt = (targetX - playerX) * 0.20 + (state === 'playing' ? Math.sin(elapsed * 7) * 0.012 : 0);
    const scaleX = 1 + squash * 0.22 + bouncePop * 0.12;
    const scaleY = 1 - squash * 0.18 + Math.sin(bouncePop * Math.PI) * 0.16;

    ctx.save();
    ctx.translate(sealBaseX + tremble, sealBaseY - Math.sin(bouncePop * Math.PI) * 26);
    ctx.rotate(tilt);
    ctx.scale(scaleX, scaleY);

    if (loaded[sealKey]) {
      const img = images[sealKey];
      const sh = sealW * (img.naturalHeight / img.naturalWidth);
      const leftX = -sealW * 0.5;
      const topY = -sh;

      // アザラシ本体
      ctx.drawImage(img, leftX, topY, sealW, sh);

      // ロケット噴射の動的ジェット炎（ソリ側面ノズル前面から自然に噴射）
      const rocketTier = tierOf(save.upgrades.rocket);
      const flamePower = boosting ? 1.0 : (state === 'playing' && speed > 22 ? Math.min(0.65, (speed - 22) / 30) : 0);
      drawRocketPlume(
        leftX + sealW * SEAL_ANCHOR.nozzleX,
        topY + sh * SEAL_ANCHOR.nozzleY,
        sealW,
        flamePower,
        rocketTier
      );

      // コインUP強化の頭上アクセサリー
      drawIncomeAccessory(
        leftX + sealW * SEAL_ANCHOR.headX,
        topY + sh * SEAL_ANCHOR.headY,
        sealW,
        tierOf(save.upgrades.income)
      );

      // 感情マーク（♪ / ✨ / 💦 / 🎉 / 🔥）
      if (emote && emoteTimer > 0) {
        const pop = Math.min(1, emoteTimer * 3.5);
        ctx.save();
        ctx.font = `900 ${Math.round(sealW * 0.13)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.globalAlpha = pop;
        ctx.fillText(emote, leftX + sealW * 0.78, topY + sh * 0.08 - (1 - pop) * 14);
        ctx.restore();
      }
    }
    ctx.restore();

    // 8. 高速スピードライン（ブースト or 超高速）
    if (state === 'playing' && (boosting || speed > 36)) {
      const lineAlpha = boosting ? 0.34 : Math.min(0.22, (speed - 36) / 60);
      ctx.save();
      ctx.strokeStyle = `rgba(255,255,255,${lineAlpha})`;
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 10; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const offset = ((elapsed * 700 + i * 190) % (H * 0.9));
        const x1 = W * 0.5 + side * (W * 0.28 + offset * 0.38);
        const y1 = horizonY + offset * 0.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + side * 28, y1 + 44);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 9. 桜の花びら（晴れの日の春風）
    ctx.save();
    petals.forEach((pt) => {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.ang);
      ctx.fillStyle = 'rgba(255,198,214,0.82)';
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.r, pt.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();

    // 10. パーティクル
    particles.forEach((p) => {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // 11. フローティングテキスト
    floatTexts.forEach((f) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
      ctx.font = '900 18px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(20,32,48,0.72)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    });

    ctx.restore();
  }

  // --- メインループ ---
  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  resetRun(true);
  requestAnimationFrame(loop);
})();
