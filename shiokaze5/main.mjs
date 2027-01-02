import {highlands} from './stages/precipice.mjs?v=26'
import {trickyStages} from './stages/tricky.mjs?v=28'
import {fallTip} from './engine/brink.mjs?v=22'
import {trickFallTip} from './engine/trick.mjs?v=28'
import {rollDiamond,withDiamond,earnedDiamond} from './engine/diamond.mjs?v=28'
import {diamondMarker} from './look/diamond.mjs?v=21'
import {masterThumbnail} from './look/masterthumbs.mjs?v=24'
import {upgradeText} from './ui/upgrade-view.mjs';
import {roll,withTreat} from './engine/treat.mjs?v=28'
import {marker} from './look/treat.mjs'
import {installCare,animateCare} from './ui/care.mjs?v=28'
import {tune,level} from './engine/raise.mjs?v=28'
// 潮風坂 v5（北の雪旅：全15ステージ＋裏ステージ＋ゴーストアザラシ＋冒険の書3枠）

import * as THREE from './vendor/three.module.min.mjs';
import { GLTFLoader } from './vendor/GLTFLoader.mjs';
import * as yokohamaPhysics from './core/ride.mjs?v=23';
import { DT, stats, pace } from './core/ride.mjs?v=23';
import { smoothClock } from './core/smooth.mjs?v=10';
import { pullInput, steerInput } from './core/controls.mjs?v=23';
import { cost, prize, stageRewardSpec } from './core/rewards.mjs?v=28';
import { loadSling, rocketNames, slingNames, sledMasterNames, tierFor } from './core/visuals.mjs?v=24';
import { masterSpec, baseModelTier } from './look/mastergear.mjs?v=24';
import lunaStage from './stages/luna.mjs?v=23'
import clocktowerStage from './stages/clocktower.mjs?v=23'
import mirrorpalaceStage from './stages/mirrorpalace.mjs?v=23'
import ninjacastleStage from './stages/ninjacastle.mjs?v=23'
import abyssStage from './stages/abyss.mjs?v=23'
import skycastleStage from './stages/skycastle.mjs?v=23'
import skybridgeStage from './stages/skybridge.mjs?v=23'
import sushiStage from './stages/sushi.mjs?v=18'
import magmaStage from './stages/magma.mjs?v=26'
import cyberStage from './stages/cyber.mjs?v=26'
import galaxyStage from './stages/galaxy.mjs?v=26'
import highwayStage from './stages/highway.mjs?v=26'
import schoolStage from './stages/school.mjs?v=26'
import marketStage from './stages/market.mjs?v=26'
import sentoStage from './stages/sento.mjs?v=26'
import kitchenStage from './stages/kitchen.mjs?v=26'
import { makeUraCourse } from './engine/ura.mjs?v=28'
import { loadGhost, createRecorder, saveBestGhost, sampleGhost } from './engine/ghost.mjs?v=26'
import { makeGhostSeal } from './look/ghost.mjs?v=11'
import {releaseHint} from './ui/release.mjs?v=28'
import { installCloudSync } from './ui/cloud.mjs?v=28';
import { stage as loadNorthStage } from './stages/index.mjs?v=28';
import { advice } from './engine/course.mjs?v=28';
import { winter } from './look/index.mjs?v=25';
import { north } from './look/north.mjs?v=28';
import { pup } from './look/pup.mjs';
import { partnerOf, savePartner, partnerPortrait, partnerRider } from './look/companions.mjs?v=24';
import { installPicker } from './ui/partners.mjs?v=24';
import { mount } from './look/gear.mjs?v=9';
import { radar } from './look/radar.mjs?v=26';
import { boostPower } from './look/motion.mjs?v=25';
import { mixer } from './look/sound.mjs?v=28';
import { wallet } from './ui/wallet.mjs';
import { makeProbe } from './qa/probe.mjs';
import { plans as yokohamaPlans } from './qa/drive.mjs?v=23';
import { showcase as yokohamaShowcase } from './qa/showcase.mjs?v=23';
import { driver as northDriver, routes as northRoutes } from './test/routes.mjs?v=26';
import { demos as northDemos } from './test/config.mjs?v=26';
import {
  cities, check, readBook, changeBook, unlocked,
  BOOK_SLOTS, createMemoryStorage, loadPrefs, savePrefs, inspectAllSlots,
  inspectLegacySources, detectLegacySources, adaptLegacyToBookData, parseBookBackup, exportBookJson
} from './store.mjs?v=28';

const URL_PARAMS = new URLSearchParams(location.search);
const IS_QA = URL_PARAMS.get('qa') === '1';
const URL_LITE = URL_PARAMS.has('lite') ? URL_PARAMS.get('lite') !== '0' : null;
const URL_CALM = URL_PARAMS.has('calm') ? URL_PARAMS.get('calm') !== '0' : null;
const PREFERS_REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const SLED_NAMES = ['段ボール', '青いプラソリ', '赤白うきわ', '木製ソリ', 'サーフボード', 'ボブスレー', 'オープンカー', 'ミニ帆船', '複葉機', '飛行船ゴンドラ', ...sledMasterNames];
const UPGRADE_META = [
  { key: 'slingshot', label: 'パチンコ', wallet: 'coins' },
  { key: 'sled', label: 'ソリ', wallet: 'coins' },
  { key: 'income', label: 'おさかなUP', wallet: 'coins' },
  { key: 'rocket', label: 'ロケット', wallet: 'diamonds' }
];
const SURFACE_LABELS = {
  snow: { text: '❄ 圧雪', cls: '' },
  ice: { text: '🧊 氷（速い）', cls: 'surf-ice' },
  deep: { text: '⛄ 深雪（減速）', cls: 'surf-deep' },
  slush: { text: '💧 濡れ雪', cls: 'surf-slush' }
};
const STAGE_META = {
  ...Object.fromEntries(trickyStages.map(c=>{const t=c.magnet||c.glass;return [c.id,{id:c.id,title:c.title,name:c.name,goal:c.goal,brief:c.brief,
    tricky:true,badge:t.badge,recLv:t.recLv,ticks:[...c.jumps.map(a=>a[0]),...t.forks.map(a=>a[0])]}]})),
  ...Object.fromEntries(highlands.map(c=>[c.id,{id:c.id,title:c.title,name:c.name,goal:c.goal,brief:c.brief,
    brink:true,badge:c.brink.badge,recLv:c.brink.recLv,ticks:[...c.jumps.map(a=>a[0]),...c.brink.forks.map(a=>a[0])]}])),
  20: {id:20,recLv:60,badge:'🍳 台所',title:kitchenStage.title,name:kitchenStage.name,goal:kitchenStage.goal,brief:kitchenStage.brief,ticks:kitchenStage.traffic.map(a=>a[1])},
  19: {id:19,recLv:58,badge:'♨ 銭湯',title:sentoStage.title,name:sentoStage.name,goal:sentoStage.goal,brief:sentoStage.brief,ticks:sentoStage.traffic.map(a=>a[1])},
  18: {id:18,recLv:56,badge:'🛒 特売',title:marketStage.title,name:marketStage.name,goal:marketStage.goal,brief:marketStage.brief,ticks:marketStage.traffic.map(a=>a[1])},
  17: {id:17,recLv:54,badge:'🏫 学校',title:schoolStage.title,name:schoolStage.name,goal:schoolStage.goal,brief:schoolStage.brief,ticks:schoolStage.traffic.map(a=>a[1])},
  16: {id:16,recLv:52,badge:'🚗 逆走',title:highwayStage.title,name:highwayStage.name,goal:highwayStage.goal,brief:highwayStage.brief,ticks:highwayStage.traffic.map(a=>a[1])},
  15: {id:15,recLv:50,badge:'🌌 銀河',title:galaxyStage.title,name:galaxyStage.name,goal:galaxyStage.goal,brief:galaxyStage.brief,ticks:galaxyStage.traffic.map(a=>a[1])},
  14: {id:14,recLv:48,badge:'⚡ ネオン',title:cyberStage.title,name:cyberStage.name,goal:cyberStage.goal,brief:cyberStage.brief,ticks:cyberStage.traffic.map(a=>a[1])},
  13: {id:13,recLv:46,badge:'🌋 マグマ',title:magmaStage.title,name:magmaStage.name,goal:magmaStage.goal,brief:magmaStage.brief,ticks:magmaStage.traffic.map(a=>a[1])},
  12: {id:12,recLv:44,badge:'🍣 寿司',title:sushiStage.title,name:sushiStage.name,goal:sushiStage.goal,brief:sushiStage.brief,ticks:sushiStage.traffic.map(a=>a[1])},
  11: {id:11,recLv:42,badge:'🕳 落下',title:skybridgeStage.title,name:skybridgeStage.name,goal:skybridgeStage.goal,brief:skybridgeStage.brief,ticks:skybridgeStage.traffic.map(a=>a[1])},
  10: {id:10,recLv:40,badge:'👑 極限',title:skycastleStage.title,name:skycastleStage.name,goal:skycastleStage.goal,brief:skycastleStage.brief,ticks:skycastleStage.traffic.map(a=>a[1])},
  9: {id:9,recLv:38,badge:'🌊 策士',title:abyssStage.title,name:abyssStage.name,goal:abyssStage.goal,brief:abyssStage.brief,ticks:abyssStage.traffic.map(a=>a[1])},
  8: {id:8,recLv:35,badge:'💀 地獄',title:ninjacastleStage.title,name:ninjacastleStage.name,goal:ninjacastleStage.goal,brief:ninjacastleStage.brief,ticks:ninjacastleStage.traffic.map(a=>a[1])},
  7: {id:7,recLv:32,badge:'👹 鬼',title:mirrorpalaceStage.title,name:mirrorpalaceStage.name,goal:mirrorpalaceStage.goal,brief:mirrorpalaceStage.brief,ticks:mirrorpalaceStage.traffic.map(a=>a[1])},
  6: {id:6,recLv:30,badge:'😈 罠',title:clocktowerStage.title,name:clocktowerStage.name,goal:clocktowerStage.goal,brief:clocktowerStage.brief,ticks:clocktowerStage.traffic.map(a=>a[1])},
  5: {id:5,recLv:25,badge:'🎡 激ムズ',title:lunaStage.title,name:lunaStage.name,goal:lunaStage.goal,brief:lunaStage.brief,ticks:lunaStage.traffic.map(a=>a[1])},
  1: { id: 1, recLv: 1, badge: 'STAGE 1', title: '横浜', name: '潮風坂', goal: 800, brief: '晴れた冬の港町。左の氷＋風鈴・右の魚・木箱を避けて進路を選ぼう', ticks: [225, 466] },
  2: { id: 2, recLv: 8, badge: 'STAGE 2', title: '函館', name: '雪灯り坂', goal: 1100, brief: '夕暮れの1,100m。市電と除雪車のすき間か、赤いジャンプ台を狙おう', ticks: [330, 667, 912] },
  3: { id: 3, recLv: 15, badge: 'STAGE 3', title: '札幌', name: '白銀大通り', goal: 1400, brief: '夜の1,400m。414m左・922m右の地下道やジャンプ台で連続車両を抜けよう', ticks: [414, 656, 689, 922, 1147, 1183] },
  4: { id: 4, recLv: 22, badge: '🔥 激ムズ', title: '旭川', name: '極寒スカイライン', goal: 1700, brief: '【激ムズ】3本の地下道と9つの交差点。氷と風鈴と点火のタイミングを極めろ', ticks: [240, 410, 665, 702, 950, 1150, 1186, 1340, 1540] }
};

const pipCountOf = (lv) => (lv >= 100 ? 5 : ((Math.max(1, lv) - 1) % 5) + 1);
const tierIconPath = (cat, t) => masterThumbnail(cat,t) || `assets/tiers/${cat}_t${String(baseModelTier(cat, t)).padStart(2, '0')}.webp`;
// 未完走距離は engine/progress.mjs と同じ切り捨てに統一し、799.9m を 800m と誤表示しない
const formatDistance = (d, goal, isGoal = false) =>
  (isGoal ? goal : Math.min(goal - 1, Math.max(0, Math.floor(Number(d) || 0))));

function injectStyles() {
  document.documentElement.classList.add('shiokaze5-mode');
  if (!document.getElementById('shiokaze5CssLink')) {
    const link = document.createElement('link');
    link.id = 'shiokaze5CssLink';
    link.rel = 'stylesheet';
    link.href = 'shiokaze5/style.css?v=24';
    document.head.appendChild(link);
  }
}

function mountDOM() {
  const app = document.getElementById('app');
  app.innerHTML = `
    <div id="sk5Shell">
      <div id="sk5Stage">
        <canvas id="sk5Canvas"></canvas>

        <header class="sk5-topbar">
          <div class="sk5-top-left">
            <div class="sk5-row">
              <div class="sk5-pill sk5-money"><img src="assets/item_fish.webp" alt="おさかな" /><span id="sk5Coins">0</span></div>
              <div class="sk5-pill sk5-money"><img src="assets/item_diamond.webp" alt="" /><span id="sk5Dias">0</span><span id="sk5GemRun" hidden style="color:#8ff5ff">＋1</span></div>
            </div>
            <div class="sk5-tag" id="sk5Tag">📘 冒険の書（v5）</div>
            <div class="sk5-row sk5-hidden" id="sk5PlayMetrics">
              <div class="sk5-metric" id="sk5Speed">0 km/h</div>
              <div class="sk5-metric fish" id="sk5RunFish"><img src="assets/item_fish.webp" alt="" /><span id="sk5RunFishVal">+0</span></div>
              <div class="sk5-metric bell" id="sk5Bells">🔔 0</div>
              <div class="sk5-metric ghost sk5-hidden" id="sk5GhostGap">👻 ±0m</div>
              <div class="sk5-metric" id="sk5Surface">❄ 圧雪</div>
            </div>
          </div>
          <div class="sk5-top-right" id="sk5HomeTopActions">
            <button class="sk5-pill" id="sk5BooksBtn" type="button">📘 冒険の書</button>
            <button class="sk5-pill" id="sk5CharBtn" type="button">🧣 冒険</button>
            <button class="sk5-pill sk5-icon-btn" id="sk5ZukanBtn" type="button" aria-label="装備ずかん">📖</button>
            <button class="sk5-pill sk5-icon-btn" id="sk5SoundBtn" type="button" aria-label="音">🔊</button>
            <button class="sk5-pill sk5-icon-btn" id="sk5SettingsBtn" type="button" aria-label="設定">⚙</button>
          </div>
        </header>

        <div class="sk5-alert sk5-hidden" id="sk5Alert">
          <span id="sk5AlertText"></span>
          <button id="sk5AlertBtn" type="button">確認</button>
        </div>

        <!-- ホーム画面（360°赤ちゃんアザラシ＋3ステージ選択＋共通育成4カード） -->
        <div id="sk5Home">
          <div class="sk5-home-header">
            <h1 class="sk5-title" id="sk5Title">北の雪旅 v5</h1>
          </div>
          <div class="sk5-home-tools">
            <button class="sk5-pill" id="sk5LiteQuickBtn" type="button">✨ 通常描画</button>
          </div>
          <div class="sk5-stagebar" id="sk5StageBar"></div>
          <div class="sk5-modebar" id="sk5ModeBar">
            <button class="sk5-pill sk5-mode-pill ura-locked" id="sk5UraBtn" type="button">🔒 表クリアで裏解放</button>
            <button class="sk5-pill sk5-mode-pill ghost-on" id="sk5GhostQuickBtn" type="button">👻 ゴースト ON</button>
          </div>
          <div class="sk5-home-cta">
            <div class="sk5-subhint" id="sk5StageBrief">左右にドラッグで360°確認 ・ 下引きで出発も可</div>
            <button class="sk5-go-btn" id="sk5GoBtn" type="button">横浜へ出発</button>
          </div>
          <section class="sk5-dock" id="sk5HomeDock"></section>
        </div>

        <!-- 狙う画面 -->
        <div class="sk5-aim sk5-hidden" id="sk5Aim">
          <div class="sk5-aim-guide">
            <div class="sk5-aim-tip" id="sk5AimTip">下に引いて発射・左右ドラッグで操舵</div>
            <div class="sk5-aim-pill" id="sk5AimStatus">下に引いて発射（左右で進路を選ぶ）</div>
            <div class="sk5-aim-meter sk5-hidden" id="sk5AimMeter"><div class="sk5-aim-fill" id="sk5AimFill"></div></div>
          </div>
          <button class="sk5-pill sk5-aim-back" id="sk5AimBackBtn" type="button">← ホームに戻る</button>
        </div>

        <!-- 滑走中HUD + 交差点レーダー（函館・札幌） -->
        <div class="sk5-play sk5-hidden" id="sk5Play">
          <div class="sk5-crossing-hud">
            <div class="sk5-warning" id="sk5Warning"></div>
            <div class="sk5-radar" id="sk5Radar" hidden>
              <div class="sk5-radar-row" hidden><div class="sk5-radar-lane" hidden></div><div class="sk5-radar-me"></div></div>
              <div class="sk5-radar-row" hidden><div class="sk5-radar-lane" hidden></div><div class="sk5-radar-me"></div></div>
            </div>
          </div>

          <div class="sk5-rail">
            <button class="sk5-mini" id="sk5PlaySoundBtn" type="button" aria-label="音">🔊</button>
            <button class="sk5-mini" id="sk5PlayRetryBtn" type="button" aria-label="やり直す">↺</button>
            <div class="sk5-vrail">
              <div style="font-size:13px;line-height:1">🏁</div>
              <div class="sk5-vtrack" id="sk5VTrack">
                <div class="sk5-vfill" id="sk5VFill"></div>
                <div class="sk5-vbest sk5-hidden" id="sk5VBest"></div>
                <div class="sk5-vknob" id="sk5VKnob">0%</div>
              </div>
              <div class="sk5-vdist" id="sk5VDist">0m</div>
            </div>
          </div>

          <div class="sk5-rocket-wrap" id="sk5RocketWrap">
            <div class="sk5-rocket-hint sk5-hidden" id="sk5RocketHint">いま押せるよ</div>
            <button class="sk5-rocket-btn" id="sk5RocketBtn" type="button" aria-label="ロケット点火">
              <span class="ico">🚀</span>
              <span class="lbl">点火</span>
            </button>
          </div>
        </div>

        <div class="sk5-toast sk5-hidden" id="sk5Toast"></div>

        <!-- 一時停止 -->
        <div class="sk5-modal sk5-hidden" id="sk5PauseModal">
          <div class="sk5-card">
            <h2 style="margin:0 0 6px;font-size:18px;">一時停止</h2>
            <p class="sk5-note" style="text-align:center;">タップすると安全に滑走を再開します</p>
            <div class="sk5-actions">
              <button class="sk5-btn sk5-btn-sea" id="sk5ResumeBtn" type="button">再開する</button>
              <button class="sk5-btn sk5-btn-sec" id="sk5PauseRetryBtn" type="button">狙い直す</button>
            </div>
          </div>
        </div>

        <!-- リザルトモーダル（既存強化カード4枚維持＋直上に ui/wallet.mjs 総残高表示） -->
        <div class="sk5-modal sk5-hidden" id="sk5ResultModal">
          <div class="sk5-card">
            <h2 class="sk5-res-head" id="sk5ResHead">151 m</h2>
            <div class="sk5-res-sub" id="sk5ResSub">木箱に衝突！</div>
            <div class="sk5-res-best sk5-hidden" id="sk5ResBest"></div>
            <div class="sk5-res-unlock sk5-hidden" id="sk5ResUnlock"></div>
            <div class="sk5-res-rew" id="sk5ResRew"></div>
            <p class="sk5-res-hint" id="sk5ResHint"></p>
            <div class="sk5-res-saveerr sk5-hidden" id="sk5ResSaveErr">
              <span id="sk5ResSaveErrText"></span>
              <button class="sk5-btn sk5-btn-pri" id="sk5ResRetrySaveBtn" type="button" style="flex:none;padding:5px 9px;font-size:11px;">保存を再試行</button>
            </div>
            <!-- 強化カードの直上に1つだけ生成する「現在の所持数」ホスト -->
            <div id="sk5ResWalletHost"></div>
            <div class="sk5-res-upg" id="sk5ResDock"></div>
            <div class="sk5-actions">
              <button class="sk5-btn sk5-btn-pri" id="sk5ResRetryBtn" type="button">もう一度</button>
              <button class="sk5-btn sk5-btn-sea sk5-hidden" id="sk5ResNextBtn" type="button">次のステージへ</button>
              <button class="sk5-btn sk5-btn-sec" id="sk5ResHomeBtn" type="button">ホームに戻る</button>
            </div>
          </div>
        </div>

        <!-- 冒険の書（3枠選択・新規作成・コピー・控え保存・復元・削除） -->
        <div class="sk5-modal sk5-hidden" id="sk5BooksModal">
          <div class="sk5-card">
            <div class="sk5-book-banner">
              <img src="assets/icon-180.png?v=2" alt="" />
              <div>
                <h2 style="margin:0;font-size:16px;">📘 冒険の書（3枠）</h2>
                <div style="font-size:11px;color:#3d5e73;font-weight:700;">全25ステージ（横浜→…→雷雲→磁力→硝子）｜表クリアで裏解放</div>
              </div>
            </div>
            <div id="sk5BooksCloudHost"></div>
            <div id="sk5BooksList"></div>
            <div class="sk5-actions" id="sk5BooksFooter">
              <button class="sk5-btn sk5-btn-sec sk5-hidden" id="sk5BooksCloseBtn" type="button">とじる</button>
            </div>
          </div>
        </div>

        <!-- 冒険の書：作成 / 既存コピー / 復元 / 削除確認 サブモーダル -->
        <div class="sk5-modal sk5-hidden" id="sk5BookActionModal" style="z-index:36;">
          <div class="sk5-card">
            <h2 id="sk5BookActTitle" style="margin:0 0 6px;font-size:16px;">冒険の書を作成</h2>
            <p class="sk5-note" id="sk5BookActDesc"></p>
            <div id="sk5BookActBody"></div>
            <div class="sk5-note" id="sk5BookActErr" style="color:#b82516;font-weight:800;"></div>
            <div class="sk5-actions">
              <button class="sk5-btn sk5-btn-sec" id="sk5BookActCancel" type="button">キャンセル</button>
              <button class="sk5-btn sk5-btn-pri" id="sk5BookActConfirm" type="button">確定する</button>
            </div>
          </div>
        </div>

        <!-- 全60種 3D装備ずかん（通常30種＋マスター30種） -->
        <div class="sk5-modal sk5-hidden" id="sk5ZukanModal">
          <div class="sk5-card">
            <h2 style="margin:0 0 4px;font-size:17px;">📖 3D装備ずかん（全60種）</h2>
            <p class="sk5-note" style="text-align:center;">解放済みなら強さ（現在Lv）はそのまま、好きな見た目にいつでも変更できます</p>
            <div class="sk5-actions" style="margin-bottom:6px;">
              <button class="sk5-btn sk5-btn-sea" data-zcat="sled" type="button" style="padding:6px;font-size:11px;">🛷 ソリ20種</button>
              <button class="sk5-btn sk5-btn-sec" data-zcat="rocket" type="button" style="padding:6px;font-size:11px;">🚀 ロケット20種</button>
              <button class="sk5-btn sk5-btn-sec" data-zcat="slingshot" type="button" style="padding:6px;font-size:11px;">🪃 パチンコ20種</button>
            </div>
            <div style="display:flex;justify-content:center;margin-bottom:6px;">
              <button class="sk5-btn sk5-btn-sec" id="sk5ZukanAutoBtn" type="button" style="flex:0 1 auto;padding:5px 12px;font-size:11px;">✨ 最新ティアに自動追従（おまかせ）</button>
            </div>
            <div class="sk5-zgrid" id="sk5ZukanGrid"></div>
            <div class="sk5-actions">
              <button class="sk5-btn sk5-btn-sec" id="sk5ZukanCloseBtn" type="button">とじる</button>
            </div>
          </div>
        </div>

        <!-- 設定 -->
        <div class="sk5-modal sk5-hidden" id="sk5SettingsModal">
          <div class="sk5-card">
            <h2 style="margin:0 0 6px;font-size:17px;">設定・描画品質</h2>
            <label class="sk5-setting"><span>軽量描画モード（Lite・遠景LOD維持）</span><input type="checkbox" id="sk5LiteToggle" /></label>
            <label class="sk5-setting"><span>演出控えめ（Calm・画角変化停止）</span><input type="checkbox" id="sk5CalmToggle" /></label>
            <label class="sk5-setting"><span>ロケットボタンを左に配置</span><input type="checkbox" id="sk5LeftToggle" /></label>
            <label class="sk5-setting"><span>👻 ゴーストアザラシ（自己ベスト勝負）</span><input type="checkbox" id="sk5GhostToggle" /></label>
            <div id="sk5SettingsCloudHost" style="margin-top:8px;"></div>
            <p class="sk5-note">試作v5は <code>seal_sled_city_north5_book_1〜3</code> に独立保存されます。通常版やv2〜v4の記録は書き換えません。</p>
            <div class="sk5-actions" style="margin-top:10px;">
              <button class="sk5-btn sk5-btn-sec" id="sk5BackV4Btn" type="button" style="font-size:11px;">v4へ</button>
              <button class="sk5-btn sk5-btn-sec" id="sk5BackNormalBtn" type="button" style="font-size:11px;">旧版へ</button>
              <button class="sk5-btn sk5-btn-pri" id="sk5SettingsCloseBtn" type="button" style="font-size:11px;">とじる</button>
            </div>
          </div>
        </div>

        <!-- 初回読込待ち -->
        <div class="sk5-modal" id="sk5LoadModal">
          <div class="sk5-card">
            <h2 id="sk5LoadTitle" style="margin:0 0 6px;font-size:17px;">北の雪旅 v5 を読み込み中…</h2>
            <p class="sk5-note" id="sk5LoadMsg" style="text-align:center;">赤ちゃんアザラシ3Dとステージ・3D装備を準備しています</p>
            <div class="sk5-actions sk5-hidden" id="sk5LoadRetry">
              <button class="sk5-btn sk5-btn-pri" id="sk5LoadRetryBtn" type="button">再読込</button>
              <button class="sk5-btn sk5-btn-sec" id="sk5LoadBackBtn" type="button">v4へ戻る</button>
            </div>
          </div>
        </div>

        <div class="sk5-modal sk5-hidden" id="sk5WebglErr">
          <div class="sk5-card">
            <h2 style="margin:0 0 8px;font-size:17px;">WebGL2を開始できません</h2>
            <p class="sk5-note">ブラウザの3D描画設定を確認するか、従来版へ戻ってください。</p>
            <div class="sk5-actions">
              <button class="sk5-btn sk5-btn-sec" id="sk5WebglV4" type="button">v4へ戻る</button>
              <button class="sk5-btn sk5-btn-sea" id="sk5WebglBack" type="button">通常版へ戻る</button>
            </div>
          </div>
        </div>

        ${IS_QA ? `
        <div id="sk5QaPanel" style="position:absolute;left:6px;bottom:6px;z-index:45;background:rgba(10,25,35,0.92);color:#d7f9ff;padding:6px;border-radius:10px;font-size:10px;max-width:96%;max-height:46%;overflow:auto;pointer-events:auto;">
          <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:4px;">
            <button id="qa5Books" type="button" style="font-size:10px;padding:3px 5px;">冒険の書&残高QA(隔離)</button>
            <button id="qa5SimSaveErr" type="button" style="font-size:10px;padding:3px 5px;">保存失敗UI再現</button>
            <button id="qa5Switch20" type="button" style="font-size:10px;padding:3px 5px;">20回街切替メモリQA</button>
            <button id="qa5Bench1" type="button" style="font-size:10px;padding:3px 5px;">計測S1横浜</button>
            <button id="qa5Bench2" type="button" style="font-size:10px;padding:3px 5px;">計測S2函館</button>
            <button id="qa5Bench3" type="button" style="font-size:10px;padding:3px 5px;">計測S3札幌</button>
            <button id="qa5Bench4" type="button" style="font-size:10px;padding:3px 5px;">計測S4旭川</button>
            <button id="qa5RecS1" type="button" style="font-size:10px;padding:3px 5px;">録画S1(460-500)</button>
            <button id="qa5RecS2" type="button" style="font-size:10px;padding:3px 5px;">録画S2函館成功</button>
            <button id="qa5RecS2Fail" type="button" style="font-size:10px;padding:3px 5px;">録画S2市電失敗</button>
            <button id="qa5RecS3" type="button" style="font-size:10px;padding:3px 5px;">録画S3札幌成功</button>
            <button id="qa5RecS3Fail" type="button" style="font-size:10px;padding:3px 5px;">録画S3車失敗</button>
            <button id="qa5VidS1" type="button" style="font-size:10px;padding:3px 5px;background:#0e6e58;color:#fff;">音付S1横浜(成功+失敗)</button>
            <button id="qa5VidS2" type="button" style="font-size:10px;padding:3px 5px;background:#9e4a22;color:#fff;">音付S2函館(成功+失敗)</button>
            <button id="qa5VidS3" type="button" style="font-size:10px;padding:3px 5px;background:#2f3f88;color:#fff;">音付S3札幌(成功+失敗)</button>
            <button id="qa5Hide" type="button" style="font-size:10px;padding:3px 5px;">隠す</button>
          </div>
          <pre id="sk5QaOut" style="margin:0;white-space:pre-wrap;font-size:9.5px;line-height:1.25;"></pre>
        </div>` : ''}
      </div>
    </div>
  `;
}

async function initShiokazeV5() {
  injectStyles();
  mountDOM();

  const stageEl = document.getElementById('sk5Stage');
  const canvas = document.getElementById('sk5Canvas');

  const ui = {
    coins: document.getElementById('sk5Coins'),
    dias: document.getElementById('sk5Dias'),
    gemRun: document.getElementById('sk5GemRun'),
    tag: document.getElementById('sk5Tag'),
    playMetrics: document.getElementById('sk5PlayMetrics'),
    speed: document.getElementById('sk5Speed'),
    runFishVal: document.getElementById('sk5RunFishVal'),
    bells: document.getElementById('sk5Bells'),
    ghostGap: document.getElementById('sk5GhostGap'),
    surface: document.getElementById('sk5Surface'),
    homeTopActions: document.getElementById('sk5HomeTopActions'),
    booksBtn: document.getElementById('sk5BooksBtn'),
    charBtn: document.getElementById('sk5CharBtn'),
    zukanBtn: document.getElementById('sk5ZukanBtn'),
    soundBtn: document.getElementById('sk5SoundBtn'),
    settingsBtn: document.getElementById('sk5SettingsBtn'),
    alert: document.getElementById('sk5Alert'),
    alertText: document.getElementById('sk5AlertText'),
    alertBtn: document.getElementById('sk5AlertBtn'),

    home: document.getElementById('sk5Home'),
    title: document.getElementById('sk5Title'),
    liteQuickBtn: document.getElementById('sk5LiteQuickBtn'),
    uraBtn: document.getElementById('sk5UraBtn'),
    ghostQuickBtn: document.getElementById('sk5GhostQuickBtn'),
    stageBar: document.getElementById('sk5StageBar'),
    stageBrief: document.getElementById('sk5StageBrief'),
    goBtn: document.getElementById('sk5GoBtn'),
    homeDock: document.getElementById('sk5HomeDock'),

    aim: document.getElementById('sk5Aim'),
    aimTip: document.getElementById('sk5AimTip'),
    aimStatus: document.getElementById('sk5AimStatus'),
    aimMeter: document.getElementById('sk5AimMeter'),
    aimFill: document.getElementById('sk5AimFill'),
    aimBackBtn: document.getElementById('sk5AimBackBtn'),

    play: document.getElementById('sk5Play'),
    warning: document.getElementById('sk5Warning'),
    radar: document.getElementById('sk5Radar'),
    playSoundBtn: document.getElementById('sk5PlaySoundBtn'),
    playRetryBtn: document.getElementById('sk5PlayRetryBtn'),
    vTrack: document.getElementById('sk5VTrack'),
    vFill: document.getElementById('sk5VFill'),
    vBest: document.getElementById('sk5VBest'),
    vKnob: document.getElementById('sk5VKnob'),
    vDist: document.getElementById('sk5VDist'),
    rocketWrap: document.getElementById('sk5RocketWrap'),
    rocketHint: document.getElementById('sk5RocketHint'),
    rocketBtn: document.getElementById('sk5RocketBtn'),
    toast: document.getElementById('sk5Toast'),

    pauseModal: document.getElementById('sk5PauseModal'),
    resumeBtn: document.getElementById('sk5ResumeBtn'),
    pauseRetryBtn: document.getElementById('sk5PauseRetryBtn'),

    resModal: document.getElementById('sk5ResultModal'),
    resHead: document.getElementById('sk5ResHead'),
    resSub: document.getElementById('sk5ResSub'),
    resBest: document.getElementById('sk5ResBest'),
    resUnlock: document.getElementById('sk5ResUnlock'),
    resRew: document.getElementById('sk5ResRew'),
    resHint: document.getElementById('sk5ResHint'),
    resSaveErr: document.getElementById('sk5ResSaveErr'),
    resSaveErrText: document.getElementById('sk5ResSaveErrText'),
    resRetrySaveBtn: document.getElementById('sk5ResRetrySaveBtn'),
    resWalletHost: document.getElementById('sk5ResWalletHost'),
    resDock: document.getElementById('sk5ResDock'),
    resRetryBtn: document.getElementById('sk5ResRetryBtn'),
    resNextBtn: document.getElementById('sk5ResNextBtn'),
    resHomeBtn: document.getElementById('sk5ResHomeBtn'),

    booksModal: document.getElementById('sk5BooksModal'),
    booksCloudHost: document.getElementById('sk5BooksCloudHost'),
    booksList: document.getElementById('sk5BooksList'),
    booksCloseBtn: document.getElementById('sk5BooksCloseBtn'),

    bookActModal: document.getElementById('sk5BookActionModal'),
    bookActTitle: document.getElementById('sk5BookActTitle'),
    bookActDesc: document.getElementById('sk5BookActDesc'),
    bookActBody: document.getElementById('sk5BookActBody'),
    bookActErr: document.getElementById('sk5BookActErr'),
    bookActCancel: document.getElementById('sk5BookActCancel'),
    bookActConfirm: document.getElementById('sk5BookActConfirm'),

    zukanModal: document.getElementById('sk5ZukanModal'),
    zukanGrid: document.getElementById('sk5ZukanGrid'),
    zukanAutoBtn: document.getElementById('sk5ZukanAutoBtn'),
    zukanCloseBtn: document.getElementById('sk5ZukanCloseBtn'),

    settingsModal: document.getElementById('sk5SettingsModal'),
    settingsCloudHost: document.getElementById('sk5SettingsCloudHost'),
    liteToggle: document.getElementById('sk5LiteToggle'),
    calmToggle: document.getElementById('sk5CalmToggle'),
    leftToggle: document.getElementById('sk5LeftToggle'),
    ghostToggle: document.getElementById('sk5GhostToggle'),
    backV4Btn: document.getElementById('sk5BackV4Btn'),
    backNormalBtn: document.getElementById('sk5BackNormalBtn'),
    settingsCloseBtn: document.getElementById('sk5SettingsCloseBtn'),

    loadModal: document.getElementById('sk5LoadModal'),
    loadTitle: document.getElementById('sk5LoadTitle'),
    loadMsg: document.getElementById('sk5LoadMsg'),
    loadRetry: document.getElementById('sk5LoadRetry'),
    loadRetryBtn: document.getElementById('sk5LoadRetryBtn'),
    loadBackBtn: document.getElementById('sk5LoadBackBtn'),

    webglErr: document.getElementById('sk5WebglErr'),
    webglV4: document.getElementById('sk5WebglV4'),
    webglBack: document.getElementById('sk5WebglBack')
  };

  ui.webglBack.onclick = () => { location.href = './?classic=1'; };
  ui.webglV4.onclick = () => { location.href = './?shiokaze=4'; };
  ui.backNormalBtn.onclick = () => { location.href = './?classic=1'; };
  ui.backV4Btn.onclick = () => { location.href = './?shiokaze=4'; };
  ui.loadBackBtn.onclick = () => { location.href = './?classic=1'; };

  // リザルト「現在の所持数」コンポーネント（画面生成時に1つだけ生成）
  const resWallet = wallet(ui.resWalletHost);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } catch (err) {
    console.error('WebGL init failed:', err);
    ui.loadModal.classList.add('sk5-hidden');
    ui.webglErr.classList.remove('sk5-hidden');
    return;
  }

  const gltfLoader = new GLTFLoader();
  let prefs = loadPrefs();
  let cloudSync = null;
  function updatePrefs(patch) {
    prefs = {
      ...prefs,
      ...patch,
      cosmeticTier: patch.cosmeticTier ? { ...prefs.cosmeticTier, ...patch.cosmeticTier } : prefs.cosmeticTier,
      uraClears: patch.uraClears ? { ...prefs.uraClears, ...patch.uraClears } : prefs.uraClears
    };
    savePrefs(prefs);
    cloudSync?.scheduleUpload();
  }
  function isLite() { return URL_LITE !== null ? URL_LITE : Boolean(prefs.liteMode); }
  function isCalm() { return URL_CALM !== null ? URL_CALM : (PREFERS_REDUCED || Boolean(prefs.calmMode)); }

  // ===== 共有 AudioContext + look/sound.mjs mixer（一系統のみ・crossing音含む） =====
  let audioCtx = null, masterGain = null, soundMixer = null, qaAudioDest = null;
  function unlockAudio() {
    if (!prefs.sound || !window.AudioContext) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 1.0;
        masterGain.connect(audioCtx.destination);
      }
      if (IS_QA && !qaAudioDest && audioCtx.createMediaStreamDestination) {
        qaAudioDest = audioCtx.createMediaStreamDestination();
        masterGain.connect(qaAudioDest);
      }
      if (!soundMixer) soundMixer = mixer(audioCtx, masterGain);
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      soundMixer.mute(!prefs.sound);
    } catch {}
  }
  function playUiTone(freq, dur = 0.09, delay = 0) {
    if (!prefs.sound || !audioCtx || !masterGain) return;
    try {
      const t0 = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.07, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(masterGain);
      osc.start(t0); osc.stop(t0 + dur + 0.02);
    } catch {}
  }
  function playUpgradeChime() {
    unlockAudio();
    playUiTone(523.25, 0.11, 0);
    playUiTone(659.25, 0.12, 0.06);
    playUiTone(1046.5, 0.2, 0.12);
  }

  // ===== アクティブな冒険の書＆ステージ状態 =====
  let activeSlot = null;
  let activeBook = null;
  let currentStageId = 1;
  let isUraMode = false;
  const stageCache = new Map();
  function getCourse(id, ura = isUraMode) {
    const key = ura ? `${id}_u` : id;
    if (stageCache.has(key)) return stageCache.get(key);
    let base;
    if (id === 1) {
      base = {
        id: 1, title: '横浜', name: '潮風坂', goal: 800,
        ground: yokohamaPhysics.ground, grade: yokohamaPhysics.grade,
        start: yokohamaPhysics.start, step: yokohamaPhysics.step, DT, pace,
        traffic: [], brief: STAGE_META[1].brief
      };
    } else {
      base = stageCache.get(id) || loadNorthStage(id);
      stageCache.set(id, base);
    }
    const res = ura ? makeUraCourse(base) : base;
    stageCache.set(key, res);
    return res;
  }

  // ===== 単一走行シーン＋単一ホームポートレートシーン =====
  const runScene = new THREE.Scene();
  const treatMarker = marker(runScene);
  const gemMarker = diamondMarker(runScene);
  let gemDrop = null;
  function resetDiamond(){
    gemDrop = null;
    gemMarker.hide();
    ui.gemRun.hidden = true;
  }
  const ghostMesh = makeGhostSeal(THREE);
  runScene.add(ghostMesh.node);
  let activeGhost = null, ghostRec = null;
  let drop = null;
  const runCamera = new THREE.PerspectiveCamera(58, 390 / 844, 0.18, 420);
  let art = null;
  let artStageId = 0;
  let artLite = null;
  let artCalm = null;
  let artUra = null;
  let showTraffic = null;
  let homePortrait = null;

  function rebuildWorld(stageId) {
    const lite = isLite(), reduced = isCalm();
    if (art && artStageId === stageId && artLite === lite && artCalm === reduced && artUra === isUraMode) return;
    art?.dispose();
    const c = getCourse(stageId, isUraMode);
    art = stageId === 1
      ? winter(THREE, runScene, runCamera, { lite, reduced })
      : north(THREE, runScene, runCamera, c, { lite, reduced });
    artStageId = stageId;
    artLite = lite;
    artCalm = reduced;
    artUra = isUraMode;
    showTraffic = stageId >= 2 ? radar(ui.radar, c) : null;
    ui.radar.hidden = true;
    ui.warning.textContent = '';
    rebuildProgressTicks(stageId);
  }

  function rebuildProgressTicks(stageId) {
    ui.vTrack.querySelectorAll('.sk5-vtick').forEach((n) => n.remove());
    const meta = STAGE_META[stageId];
    for (const d of meta.ticks) {
      const el = document.createElement('div');
      el.className = 'sk5-vtick';
      el.style.bottom = `${(d / meta.goal) * 100}%`;
      ui.vTrack.appendChild(el);
    }
  }

  let partner = 'smile', switching = false, portraitLoadSeq = 0;
  function buildPortrait(id) {
    const aspect = Math.max(.2, (stageEl.clientWidth || 390) / (stageEl.clientHeight || 844));
    return partnerPortrait(THREE, gltfLoader, id, { lite: isLite(), aspect });
  }
  async function loadHomePortrait() {
    const seq = ++portraitLoadSeq;
    try {
      const next = await buildPortrait(partner);
      if (seq !== portraitLoadSeq) { next.dispose(); return false; }
      homePortrait?.dispose();
      homePortrait = next;
      homePortrait.resize(Math.max(0.2, (stageEl.clientWidth || 390) / Math.max(1, stageEl.clientHeight || 844)));
      return true;
    } catch (err) {
      console.error('Portrait GLB load failed:', err);
      return false;
    }
  }
  const picker = installPicker(ui.home, () => {
    if (switching || !activeBook || mode !== 'home' || anyModalOpen() || isBuying || isSettling) return false;
    portraitDragId = null;
    return true;
  }, id => switchPartner(id, true));

  // Build both views before persisting. A rejected/obsolete load leaves both old views intact.
  async function switchPartner(id, persist) {
    if (switching) throw Error('相棒の準備中です。');
    const book = activeBook, slot = activeSlot, stage = currentStageId;
    switching = true;
    const seq = ++portraitLoadSeq;
    let next;
    try {
      next = await buildPortrait(id);
      next.resize(stageEl.clientWidth / Math.max(1, stageEl.clientHeight));
      const ok = await ensureRunEquipment({ partner: id, beforeInstall() {
        if (seq !== portraitLoadSeq || book !== activeBook || slot !== activeSlot || stage !== currentStageId)
          throw Error('冒険の書を開き直してください。');
        if (persist) savePartner(slot, book, id, readBook(slot));
        const previous = homePortrait;
        homePortrait = next; next = null; partner = id;
        picker.set(id, slot);
        portraitAngle = id === 'smile' ? -.16 : -.45;
        previous?.dispose();
      }});
      if (!ok) throw Error('相棒をもう一度選んでください。');
      if (persist) { warmStage(stage); playUiTone(780, .08); cloudSync?.scheduleUpload(); }
    } catch (err) {
      if (/^(相棒を保存|冒険の書を開き直して)/.test(err?.message)) throw err;
      throw Error('相棒を読み込めません。もう一度お試しください。');
    } finally {
      next?.dispose(); switching = false;
    }
  }

  // 衝突時の3D頭上ぐるぐる演出
  const dizzyGroup = new THREE.Group();
  const dizzyRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.48, 0.035, 8, 24),
    new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.88 })
  );
  dizzyRing.rotation.x = Math.PI / 2;
  dizzyGroup.add(dizzyRing);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: '#ffd43b' }));
    st.position.set(Math.cos(a) * 0.48, 0, Math.sin(a) * 0.48);
    dizzyGroup.add(st);
  }
  dizzyGroup.visible = false;
  runScene.add(dizzyGroup);

  // ===== 走行用3D装備ロード（ステージ毎の groundAt を同期） =====
  let rider = null, sling = null, face = null, rig = null;
  let equipSeq = 0, loadedSig = '';

  function getVisualTier(cat) {
    const lv = activeBook ? activeBook.upgrades[cat] : 1;
    const unl = tierFor(lv);
    const custom = prefs.cosmeticTier?.[cat];
    return (custom && custom >= 1 && custom <= unl) ? custom : unl;
  }

  async function ensureRunEquipment(override = null) {
    const sledT = override?.sled ?? getVisualTier('sled');
    const rkT = override?.rocket ?? getVisualTier('rocket');
    const slT = override?.slingshot ?? getVisualTier('slingshot');
    const bare = override?.bare ?? (prefs.charMode === 'bare');
    const stId = override?.stageId ?? currentStageId;
    const target = override?.partner ?? partner;
    const sig = `${target}|${stId}|${sledT}|${rkT}|${slT}|${bare ? 1 : 0}|${isLite() ? 1 : 0}`;
    if (!override && rider && sling && rig && face && sig === loadedSig) return true;

    const seq = ++equipSeq;
    const c = getCourse(stId);
    try {
      const results = await Promise.allSettled([
        partnerRider(THREE, gltfLoader, target, { tier: sledT, rocket: rkT, bare, groundAt: c.ground }),
        loadSling(THREE, gltfLoader, slT)
      ]);
      if (seq !== equipSeq || results.some((r) => r.status === 'rejected')) {
        results.forEach((r) => { if (r.status === 'fulfilled') r.value.dispose(); });
        if (seq === equipSeq) throw results.find((r) => r.status === 'rejected')?.reason || new Error('GLB load failed');
        return false;
      }
      const nextRider = results[0].value;
      const nextSling = results[1].value;
      let nextFace, nextRig;
      try {
        nextFace = pup(THREE, nextRider.seal, { portrait: false, lite: isLite() });
        nextFace.dress(!bare);
        nextRig = mount(THREE, nextRider, nextSling);
        override?.beforeInstall?.();
      } catch (err) {
        nextRig?.dispose(); nextRider.dispose(); nextSling.dispose(); throw err;
      }

      rig?.dispose(); rider?.dispose(); sling?.dispose();
      rider = nextRider; sling = nextSling; face = nextFace; rig = nextRig;
      loadedSig = sig;
      runScene.add(rider.node, sling.node);
      ui.loadModal.classList.add('sk5-hidden');
      return true;
    } catch (err) {
      if (override?.beforeInstall) throw err;
      console.error('v5 run GLB load failed:', err);
      if (!rider || !sling) {
        ui.loadTitle.textContent = '3Dモデルの読み込みに失敗しました';
        ui.loadMsg.textContent = '同梱GLBの読込に失敗しました（簡易代替は行いません）。再読込をお試しください。';
        ui.loadRetry.classList.remove('sk5-hidden');
      } else {
        showAlert('装備切替の読込に失敗したため前の装備を維持しています', '再試行', () => ensureRunEquipment());
      }
      return false;
    }
  }

  async function prepareStage(stageId) {
    currentStageId = stageId;
    if (!activeBook || !(activeBook.records[stageId]?.finishes > 0)) isUraMode = false;
    rebuildWorld(stageId);
    const ok = await ensureRunEquipment({ stageId, sled: getVisualTier('sled'), rocket: getVisualTier('rocket'), slingshot: getVisualTier('slingshot'), bare: prefs.charMode === 'bare' });
    if (ok) warmStage(stageId);
    syncHud();
    return ok;
  }
  function warmStage(stageId) {
    if (rider && sling && rig) {
      const c = getCourse(stageId);
      const idle = c.start(activeBook?.upgrades || {}, 0, 0);
      idle.v = 0;
      rider.update(idle, { pull: 0, time: 0, impact: 0 });
      rig.update(idle, 0, 0, true);
      art.update(idle, 0, { rider, idle: true, pull: 0, aim: 0 });
      try { renderer.compile(runScene, runCamera); } catch {}
    }
  }

  // ===== ゲーム状態 =====
  let mode = 'home'; // 'home' | 'aim' | 'run' | 'crash' | 'fall' | 'postgoal' | 'result'
  let idleRide = getCourse(1).start({}, 0, 0);
  idleRide.v = 0;
  let ride = null, sim = null, lastView = null;
  let prevBest = 0, prevBestTicks = 0, passedBest = false, warnedCrossing = -1;
  let postGoalTimer = 0, pauseActive = false;
  let crashAnim = { elapsed: 0, x: 0, y: 0, d: 0 };
  let fallAnim = { elapsed: 0, x: 0, y: 0, d: 0, dy: -10, spin: 1 };
  let releasePull = 0, releaseAim = 0, landImpact = 0, toastTimer = 0, lastRunCoins = -1;
  let portraitAngle = -0.16, portraitDragId = null, portraitLastX = 0;

  // セッション二重決済防止・購入連打ガード・未保存再試行コンテキスト
  const settledRuns = new WeakSet();
  let isSettling = false;
  let isBuying = false;
  let pendingRetryCtx = null; // { ride, slot, generation, stageId }
  let qaFailNextFinish = false; // ?qa=1 の保存失敗UI再現テスト専用（1回のみ発火）

  // 入力
  let pullPointerId = null, pullSX = 0, pullSY = 0, currentPull = { power: 0, aim: 0, ready: false }, wasFullPull = false;
  let steerPointerId = null, steerSX = 0, currentSteer = 0, keyL = false, keyR = false;

  // QA＆ベンチ・録画
  let activeProbe = null, benchActive = false, benchFrames = [], benchStartTs = 0, benchTargetD = 235;
  let qaRec = null;
  let lastTs = 0, lastW = 0, lastH = 0;
  let zukanCat = 'sled', lastDockKey = '';

  const care=installCare(ui.home,{
    current:()=>({book:activeBook,id:partner}),
    allowed:()=>activeBook && mode==='home'&&!anyModalOpen()&&!isBuying&&!isSettling&&portraitDragId===null,
    commit:async (action)=>{
      const book=activeBook, slot=activeSlot
      const next=await changeBook(slot,book,{type:'care',action,id:partner})
      if(activeSlot!==slot||activeBook!==book)throw Error('冒険の書を開き直してください')
      activeBook=next;syncHud();cloudSync?.scheduleUpload()
    },
    calm:()=>isCalm()||matchMedia('(prefers-reduced-motion: reduce)').matches,
    grumble:()=>{unlockAudio();playUiTone(320,.08);playUiTone(215,.13,.085)},
    sound:()=>{unlockAudio();playUiTone(740,.09);playUiTone(988,.12,.075)}
  })
  function showAlert(msg, btnText = '閉じる', onClick = null) {
    ui.alertText.textContent = msg;
    ui.alertBtn.textContent = btnText;
    ui.alertBtn.onclick = () => { ui.alert.classList.add('sk5-hidden'); onClick?.(); };
    ui.alert.classList.remove('sk5-hidden');
  }

  function showToast(txt, dur = 1.7) {
    ui.toast.textContent = txt;
    ui.toast.classList.remove('sk5-hidden');
    toastTimer = dur;
  }

  function formatDelta(key, lv) {
    if (lv >= 100) return 'MAX';
    const c = stats({ [key]: lv }), n = stats({ [key]: lv + 1 });
    return upgradeText(key,c,n);
  }

  function renderStageBar() {
    if (!activeBook) { ui.stageBar.innerHTML = ''; return; }
    ui.stageBar.innerHTML = cities.map(({id}) => {
      const m = STAGE_META[id];
      const isOpen = unlocked(id, activeBook.records);
      const rec = activeBook.records[id];
      const uraMark = prefs.uraClears?.[String(id)] ? '🌙' : '';
      const meta = !isOpen
        ? `🔒 推奨Lv.${m.recLv}`
        : rec.finishes > 0
          ? `${uraMark}👑 ${(rec.bestTicks / 120).toFixed(1)}s`
          : rec.best > 0
            ? `${rec.best}m・Lv.${m.recLv}`
            : `推奨Lv.${m.recLv}`;
      const numLabel = id <= 3 ? `ST.${id}` : `${id}.${m.badge}`;
      return `<button class="sk5-stage-tab${id === currentStageId ? ' active' : ''}${id >= 4 ? ' hard-stage' : ''}${isOpen ? '' : ' locked'}" data-stage="${id}" type="button">
        <span class="sk5-stage-num">${numLabel}</span>
        <span class="sk5-stage-city">${m.title}</span>
        <span class="sk5-stage-meta">${meta}</span>
      </button>`;
    }).join('');
    ui.stageBar.querySelector('.sk5-stage-tab.active')?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
  }

  ui.stageBar.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-stage]');
    if (!btn || !activeBook) return;
    e.stopPropagation();
    const id = Number(btn.dataset.stage);
    if (!unlocked(id, activeBook.records)) {
      showToast(`🔒 ${STAGE_META[id - 1].title}を完走すると開放されます`, 1.8);
      return;
    }
    if (id === currentStageId) return;
    unlockAudio(); playUiTone(620, 0.06);
    await prepareStage(id);
  });

  function renderDocks(force = false) {
    if (!activeBook) return;
    const keyStr = `${activeSlot}|${activeBook.generation}|${activeBook.revision}|${isSettling}|${isBuying}|${Boolean(pendingRetryCtx)}|${JSON.stringify(prefs.cosmeticTier)}`;
    if (!force && keyStr === lastDockKey) return;
    lastDockKey = keyStr;
    const html = UPGRADE_META.map((m) => {
      const lv = activeBook.upgrades[m.key], c = cost(m.key, lv), isMax = !Number.isFinite(c);
      const val = m.wallet === 'diamonds' ? activeBook.diamonds : activeBook.coins;
      const ok = !isMax && val >= c && !isSettling && !isBuying && !pendingRetryCtx;
      const vt = m.key === 'income' ? 1 : getVisualTier(m.key);
      const mspec = m.key === 'income' ? null : masterSpec(vt);
      const img = m.key === 'income' ? 'assets/item_fish.webp' : tierIconPath(m.key, vt);
      const pips = Array.from({ length: 5 }, (_, i) => `<i class="${i < pipCountOf(lv) ? 'on' : ''}"></i>`).join('');
      const icon = m.wallet === 'diamonds' ? 'assets/item_diamond.webp' : 'assets/item_fish.webp';
      const thumbHtml = mspec
        ? `<span class="sk5-upg-thumb-wrap master" style="background:${mspec.css}"><img class="sk5-upg-thumb" src="${img}" alt="" /><em class="sk5-master-tag">${mspec.badge}</em></span>`
        : `<img class="sk5-upg-thumb" src="${img}" alt="" />`;
      return `<button class="sk5-upg${ok ? '' : ' disabled'}${mspec ? ' master' : ''}" data-key="${m.key}" type="button" ${ok ? '' : 'aria-disabled="true"'}>
        <span class="sk5-upg-lv${lv > 50 ? ' master-lv' : ''}">${lv >= 100 ? 'MAX' : `Lv.${lv}`}</span>
        ${thumbHtml}
        <span class="sk5-upg-name">${m.label}</span>
        <span class="sk5-upg-delta">${formatDelta(m.key, lv)}</span>
        <div class="sk5-pips">${pips}</div>
        <span class="sk5-cost">${isMax ? 'MAX' : `<img src="${icon}" alt="" />${c}`}</span>
      </button>`;
    }).join('');
    ui.homeDock.innerHTML = html;
    ui.resDock.innerHTML = html;
  }

  async function buyUpgrade(key) {
    if (!activeBook || activeSlot === null || isBuying || isSettling || pendingRetryCtx) return;
    const meta = UPGRADE_META.find((m) => m.key === key);
    if (!meta) return;
    const lv = activeBook.upgrades[key], price = cost(key, lv);
    const val = meta.wallet === 'diamonds' ? activeBook.diamonds : activeBook.coins;
    if (!Number.isFinite(price) || val < price) return;
    unlockAudio();
    isBuying = true;
    renderDocks(true);
    try {
      const updated = await changeBook(activeSlot, activeBook, { type: 'buy', item: key });
      activeBook = updated;
      playUpgradeChime();
      // 購入直後はリザルトを閉じず、残高・Lv・次の価格・購入可否を即座に更新
      if (mode === 'result') resWallet.render(activeBook);
      syncHud();
      renderDocks(true);
      ensureRunEquipment();
      const newLv = activeBook.upgrades[key];
      if (newLv <= 100 && (newLv - 1) % 5 === 0 && newLv > 1) {
        const ms = key === 'income' ? null : masterSpec(tierFor(newLv));
        showToast(ms ? `${meta.label}が「${ms[key]}」になったよ` : `✨ ${meta.label} 3D進化！`, 2.2);
      }
      cloudSync?.scheduleUpload();
    } catch (err) {
      // 保存失敗時に成功したような残高へ更新しない
      showAlert(err?.message || '強化の保存に失敗しました。冒険の書から開き直してください。', '冒険の書', () => openBooksModal(false));
    } finally {
      isBuying = false;
      renderDocks(true);
    }
  }

  [ui.homeDock, ui.resDock].forEach((d) => d.addEventListener('click', (e) => {
    const b = e.target.closest('.sk5-upg');
    if (!b) return;
    e.stopPropagation();
    buyUpgrade(b.dataset.key);
  }));

  function syncHud() {
    const meta = STAGE_META[currentStageId];
    ui.coins.textContent = activeBook ? activeBook.coins.toLocaleString('ja-JP') : '0';
    ui.dias.textContent = activeBook ? activeBook.diamonds.toLocaleString('ja-JP') : '0';
    ui.charBtn.textContent = prefs.charMode === 'bare' ? '🦭 ひと休み' : '🧣 冒険';
    ui.soundBtn.textContent = prefs.sound ? '🔊' : '🔇';
    ui.playSoundBtn.textContent = prefs.sound ? '🔊' : '🔇';
    ui.liteQuickBtn.textContent = isLite() ? '⚡ 軽量描画' : '✨ 通常描画';
    ui.rocketWrap.classList.toggle('left-handed', Boolean(prefs.leftHanded));
    ui.liteToggle.checked = isLite();
    ui.calmToggle.checked = isCalm();
    ui.leftToggle.checked = Boolean(prefs.leftHanded);
    const ghostOn = prefs.showGhost !== false;
    if (ui.ghostToggle) ui.ghostToggle.checked = ghostOn;
    if (ui.ghostQuickBtn) {
      ui.ghostQuickBtn.classList.toggle('ghost-on', ghostOn);
      ui.ghostQuickBtn.classList.toggle('ghost-off', !ghostOn);
      ui.ghostQuickBtn.textContent = ghostOn ? '👻 ゴースト ON' : '👻 ゴースト OFF';
      ui.ghostQuickBtn.setAttribute('aria-pressed', String(ghostOn));
    }
    const canUra = Boolean(activeBook && activeBook.records[currentStageId]?.finishes > 0);
    if (!canUra) isUraMode = false;
    if (ui.uraBtn) {
      ui.uraBtn.classList.toggle('ura-on', canUra && isUraMode);
      ui.uraBtn.classList.toggle('ura-locked', !canUra);
      ui.uraBtn.textContent = !canUra ? '🔒 表クリアで裏解放' : isUraMode ? '🌙 裏（🐟増量中）' : '☀ 表 → 🌙 裏切替';
    }
    ui.tag.textContent = activeBook
      ? `📘 冒険の書${activeSlot}・${activeBook.name}${isLite() ? '（軽量）' : ''}`
      : '📘 冒険の書を選んでください';
    const avgLv = activeBook ? Math.round((activeBook.upgrades.slingshot + activeBook.upgrades.sled + activeBook.upgrades.rocket) / 3) : 1;
    const needLv = isUraMode ? Math.min(100, meta.recLv + 10) : meta.recLv;
    const lvTag = avgLv >= needLv ? `推奨Lv.${needLv} ✅` : `推奨Lv.${needLv}（現在平均Lv.${avgLv}）`;
    ui.title.textContent = `${isUraMode ? '🌙【裏】' : `ST.${currentStageId} `}${meta.title}・${meta.name}`;
    ui.stageBrief.textContent = isUraMode
      ? `【${lvTag}】${meta.tricky ? (currentStageId===24?'橋幅が狭まり磁力＆スライド橋が加速！':'橋幅が狭まり崩落＆点滅が加速！') : meta.brink ? '橋幅がさらに細くなる'+(currentStageId===23?'・横風も強化':'') : '風鈴0・代わりにおさかな大量配置！横断＆対向速度UP'}・おさかな×1.25`
      : `【${lvTag}】${meta.brief}`;
    ui.goBtn.textContent = isUraMode ? `🌙 ${meta.title}・裏へ出発` : `${meta.title}へ出発`;
    if (activeBook) ui.goBtn.textContent += '　💎＋' + stageRewardSpec(currentStageId)[canUra ? 'repeatGems' : 'firstGems'];
    ui.goBtn.classList.toggle('ura-mode', isUraMode);
    renderStageBar();
    renderDocks();
  }

  function syncCanvasSize(force = false) {
    const w = Math.max(1, stageEl.clientWidth), h = Math.max(1, stageEl.clientHeight);
    if (!force && w === lastW && h === lastH) {
      if (homePortrait && Math.abs(homePortrait.camera.aspect - w / h) > 0.001) homePortrait.resize(w / h);
      return;
    }
    lastW = w; lastH = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isLite() ? 1.0 : 1.65));
    renderer.setSize(w, h, false);
    runCamera.aspect = w / h;
    runCamera.updateProjectionMatrix();
    homePortrait?.resize(w / h);
  }

  async function applyGraphicsQualityChange() {
    artLite = null; // 強制再構築
    await Promise.all([loadHomePortrait(), prepareStage(currentStageId)]);
    syncCanvasSize(true);
    syncHud();
    showToast(isLite() ? '⚡ 軽量描画（遠景LOD維持）に切替' : '✨ 通常描画（産毛＋高精細）に切替');
  }

  // ===== 冒険の書 3枠モーダル =====
  let activeBookAction = null;
  function closeBookActModal() {
    activeBookAction = null;
    ui.bookActConfirm.disabled = false;
    ui.bookActCancel.textContent = 'キャンセル';
    ui.bookActModal.classList.add('sk5-hidden');
    ui.bookActErr.textContent = '';
  }
  ui.bookActCancel.onclick = (e) => { e.stopPropagation(); closeBookActModal(); };
  ui.bookActConfirm.onclick = async (e) => {
    e.stopPropagation();
    if (!activeBookAction) return;
    ui.bookActErr.textContent = '';
    try {
      await activeBookAction();
    } catch (err) {
      ui.bookActErr.textContent = err?.message || '操作に失敗しました。';
    }
  };

  function openCreateBookDialog(slot) {
    ui.bookActTitle.textContent = `冒険の書 ${slot} を新しく作る`;
    ui.bookActDesc.textContent = '名前を付けて横浜・潮風坂から冒険を始めます（1〜32文字）。';
    ui.bookActBody.innerHTML = `<input class="sk5-input" id="sk5NewName" maxlength="32" placeholder="例：おしんの旅" value="あざらし${slot}" />`;
    ui.bookActConfirm.className = 'sk5-btn sk5-btn-pri';
    ui.bookActConfirm.textContent = '作成して始める';
    ui.bookActErr.textContent = '';
    activeBookAction = async () => {
      const name = document.getElementById('sk5NewName').value.trim();
      if (!name) throw new Error('名前を入力してください。');
      const created = await changeBook(slot, null, { type: 'create', name });
      closeBookActModal();
      await selectBook(slot, created);
      cloudSync?.scheduleUpload();
      showToast(`📘 「${created.name}」を作成しました`);
    };
    ui.bookActModal.classList.remove('sk5-hidden');
  }

  function openCopyLegacyDialog(slot, legacyAll) {
    const validList = legacyAll.filter((s) => s.ok);
    const invalidList = legacyAll.filter((s) => !s.ok);
    ui.bookActTitle.textContent = `既存セーブを冒険の書 ${slot} へコピー`;
    ui.bookActDesc.textContent = '元のセーブデータは変更・削除しません。整合性チェックを通過したデータのみ空き枠へ複製できます。';
    ui.bookActBody.innerHTML = `
      ${validList.length ? `<input class="sk5-input" id="sk5CopyName" maxlength="32" value="引き継ぎの旅" placeholder="冒険の書の名前" style="margin-bottom:8px;" />` : ''}
      <div style="display:flex;flex-direction:column;gap:6px;">
        ${validList.map((s, idx) => `
          <label style="display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:800;padding:8px;border-radius:10px;border:1.5px solid #cde0ec;background:#f7fbfe;">
            <span style="display:flex;align-items:center;gap:6px;">
              <input type="radio" name="sk5LegacySrc" value="${s.key}" ${idx === 0 ? 'checked' : ''} />
              <span>${s.label}（🐟${s.summary.coins} / 💎${s.summary.diamonds} / パ${s.summary.upgrades.slingshot}・ソ${s.summary.upgrades.sled}・魚${s.summary.upgrades.income}・ロ${s.summary.upgrades.rocket}）</span>
            </span>
            <span style="color:#0f6c56;font-size:10.5px;padding-left:20px;">${s.transferNote}</span>
            <span style="color:#6c5432;font-size:10px;padding-left:20px;">${s.omittedNote}</span>
          </label>
        `).join('')}
        ${invalidList.map((s) => `
          <div style="padding:7px 8px;border-radius:10px;border:1.5px solid #e7b5ac;background:#fff4f2;font-size:10.5px;color:#8c2214;font-weight:800;">
            <div>${s.label}：コピー不可（元データは保護されています）</div>
            <div style="font-weight:700;margin-top:2px;">理由：${s.reason}</div>
          </div>
        `).join('')}
      </div>
    `;
    ui.bookActConfirm.className = 'sk5-btn sk5-btn-sea';
    ui.bookActConfirm.textContent = 'コピーして始める';
    ui.bookActConfirm.disabled = validList.length === 0;
    ui.bookActErr.textContent = '';
    activeBookAction = async () => {
      if (validList.length === 0) throw new Error('コピー可能な正常データがありません。');
      const checked = ui.bookActBody.querySelector('input[name="sk5LegacySrc"]:checked');
      if (!checked) throw new Error('コピー元を選んでください。');
      const name = document.getElementById('sk5CopyName').value.trim();
      if (!name) throw new Error('名前を入力してください。');
      const adapted = adaptLegacyToBookData(checked.value, name);
      const restored = await changeBook(slot, null, { type: 'restore', data: adapted });
      closeBookActModal();
      await selectBook(slot, restored);
      cloudSync?.scheduleUpload();
      showToast(`📘 既存データを書${slot}へコピーしました`);
    };
    ui.bookActModal.classList.remove('sk5-hidden');
  }

  function openRestoreBookDialog(slot) {
    ui.bookActTitle.textContent = `控えから冒険の書 ${slot} へ復元`;
    ui.bookActDesc.textContent = '書き出したJSONファイルを選ぶか、JSON文字列を貼り付けて空き枠へ復元します。';
    ui.bookActBody.innerHTML = `
      <input type="file" id="sk5RestoreFile" accept=".json,application/json" style="font-size:11.5px;margin-bottom:6px;width:100%;" />
      <textarea class="sk5-backup" id="sk5RestoreText" placeholder="控えJSONを貼り付け"></textarea>
    `;
    ui.bookActBody.querySelector('#sk5RestoreFile').onchange = async (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      document.getElementById('sk5RestoreText').value = await f.text();
    };
    ui.bookActConfirm.className = 'sk5-btn sk5-btn-sea';
    ui.bookActConfirm.textContent = '空き枠へ復元する';
    ui.bookActErr.textContent = '';
    activeBookAction = async () => {
      const parsed = parseBookBackup(document.getElementById('sk5RestoreText').value);
      if (!parsed.ok) throw new Error(parsed.error);
      const restored = await changeBook(slot, null, { type: 'restore', data: parsed.data });
      closeBookActModal();
      await selectBook(slot, restored);
      cloudSync?.scheduleUpload();
      showToast(`📘 「${restored.name}」を復元しました`);
    };
    ui.bookActModal.classList.remove('sk5-hidden');
  }

  function openEraseBookDialog(slot, book) {
    ui.bookActTitle.textContent = `冒険の書 ${slot} を消す`;
    ui.bookActDesc.textContent = `本当に「${book.name}」を消しますか？ 確認のため、下に冒険の書の名前をそのまま入力してください（ダウンロード済みの控えJSONは消えません）。`;
    ui.bookActBody.innerHTML = `<input class="sk5-input" id="sk5EraseTyped" maxlength="32" placeholder="${book.name}" />`;
    ui.bookActConfirm.className = 'sk5-btn sk5-btn-danger';
    ui.bookActConfirm.textContent = '本当に消す';
    ui.bookActErr.textContent = '';
    activeBookAction = async () => {
      const typed = document.getElementById('sk5EraseTyped').value;
      await changeBook(slot, book, { type: 'erase', typed });
      if (activeSlot === slot) {
        activeSlot = null;
        activeBook = null;
        updatePrefs({ lastSlot: null });
        resWallet.render(null);
      }
      closeBookActModal();
      renderBooksList();
      syncHud();
      cloudSync?.scheduleUpload();
      showToast(`冒険の書 ${slot} を消去しました`);
    };
    ui.bookActModal.classList.remove('sk5-hidden');
  }

  function downloadBookBackup(slot, book) {
    const json = exportBookJson(book);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shiokaze5_book${slot}_${book.name.replace(/[^\w\u3040-\u30ff\u4e00-\u9fff-]/g, '') || 'save'}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`書${slot}の控えJSONを保存しました`);
  }

  function renderBooksList() {
    const slots = inspectAllSlots();
    const legacyAll = inspectLegacySources();
    ui.booksCloseBtn.classList.toggle('sk5-hidden', !activeBook);
    ui.booksList.innerHTML = slots.map((s) => {
      if (s.status === 'ok') {
        const b = s.book;
        const badges = cities.map(({id}) => {
          const isOpen = unlocked(id, b.records);
          const rec = b.records[id];
          const cls = rec.finishes > 0 ? 'clear' : isOpen ? 'open' : '';
          const txt = rec.finishes > 0 ? `${STAGE_META[id].title}👑` : isOpen ? `${STAGE_META[id].title} ${rec.best}m` : `${STAGE_META[id].title}🔒`;
          return `<span class="sk5-city-badge ${cls}">${txt}</span>`;
        }).join('');
        return `<div class="sk5-book-slot${s.slot === activeSlot ? ' active-slot' : ''}" data-slot="${s.slot}">
          <div class="sk5-book-head">
            <span class="sk5-book-name">書${s.slot}：${b.name}</span>
            <span style="font-size:11px;font-weight:800;color:#0e6782;">🐟${b.coins.toLocaleString('ja-JP')} / 💎${b.diamonds.toLocaleString('ja-JP')}</span>
          </div>
          <div class="sk5-book-cities">${badges}</div>
          <div class="sk5-book-meta">装備 Lv. パ${b.upgrades.slingshot} / ソ${b.upgrades.sled} / 魚${b.upgrades.income} / ロ${b.upgrades.rocket}</div>
          <div class="sk5-actions" style="margin-top:7px;">
            <button class="sk5-btn sk5-btn-pri" data-bact="open" data-slot="${s.slot}" type="button" style="padding:7px;font-size:12px;">つづきから</button>
            <button class="sk5-btn sk5-btn-sec" data-bact="backup" data-slot="${s.slot}" type="button" style="padding:7px;font-size:11px;">控え保存</button>
            <button class="sk5-btn sk5-btn-sec" data-bact="erase" data-slot="${s.slot}" type="button" style="padding:7px;font-size:11px;color:#b22719;">消す</button>
          </div>
        </div>`;
      }
      if (s.status === 'corrupt') {
        return `<div class="sk5-book-slot corrupt-slot" data-slot="${s.slot}">
          <div class="sk5-book-head"><span class="sk5-book-name">書${s.slot}：読込エラー（保護中）</span></div>
          <div class="sk5-book-meta" style="color:#8f2114;">${s.error}（自動初期化は行いません）</div>
        </div>`;
      }
      return `<div class="sk5-book-slot" data-slot="${s.slot}">
        <div class="sk5-book-head"><span class="sk5-book-name">書${s.slot}：空き枠</span></div>
        <div class="sk5-actions" style="margin-top:6px;">
          <button class="sk5-btn sk5-btn-sea" data-bact="create" data-slot="${s.slot}" type="button" style="padding:7px;font-size:11.5px;">新しく作る</button>
          <button class="sk5-btn sk5-btn-sec" data-bact="restore" data-slot="${s.slot}" type="button" style="padding:7px;font-size:11px;">控え復元</button>
          ${legacyAll.length ? `<button class="sk5-btn sk5-btn-sec" data-bact="copy" data-slot="${s.slot}" type="button" style="padding:7px;font-size:11px;">既存コピー</button>` : ''}
        </div>
      </div>`;
    }).join('');
  }

  ui.booksList.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-bact]');
    if (!btn) return;
    e.stopPropagation();
    const act = btn.dataset.bact;
    const slot = Number(btn.dataset.slot);
    const slotInfo = inspectAllSlots().find((s) => s.slot === slot);
    if (act === 'open' && slotInfo?.status === 'ok') {
      unlockAudio(); playUiTone(640, 0.06);
      await selectBook(slot, slotInfo.book);
    } else if (act === 'create') {
      openCreateBookDialog(slot);
    } else if (act === 'restore') {
      openRestoreBookDialog(slot);
    } else if (act === 'copy') {
      openCopyLegacyDialog(slot, inspectLegacySources());
    } else if (act === 'backup' && slotInfo?.status === 'ok') {
      downloadBookBackup(slot, slotInfo.book);
    } else if (act === 'erase' && slotInfo?.status === 'ok') {
      openEraseBookDialog(slot, slotInfo.book);
    }
  });

  function openBooksModal(allowClose = true) {
    renderBooksList();
    ui.booksCloseBtn.classList.toggle('sk5-hidden', !allowClose || !activeBook);
    ui.booksModal.classList.remove('sk5-hidden');
  }
  ui.booksBtn.onclick = (e) => { e.stopPropagation(); openBooksModal(true); };
  ui.booksCloseBtn.onclick = (e) => { e.stopPropagation(); if (activeBook) ui.booksModal.classList.add('sk5-hidden'); };

  async function selectBook(slot, book) {
    activeSlot = slot;
    activeBook = book;
    updatePrefs({ lastSlot: slot });
    ui.booksModal.classList.add('sk5-hidden');
    resWallet.render(activeBook);
    const nextStage = unlocked(book.last, book.records) ? book.last : 1;
    const desired = partnerOf(slot, book);
    stageEl.inert = true;
    try {
      currentStageId = nextStage;
      rebuildWorld(nextStage);
      if (desired !== partner || !homePortrait) {
        try {
          await switchPartner(desired, false);
          warmStage(nextStage);
        } catch {
          showAlert('相棒を読み込めなかったため、今の子で続けます。選択の記録は変えていません。');
          await prepareStage(nextStage);
        }
      } else await prepareStage(nextStage);
      picker.set(partner, slot);
      enterHome();
    } finally { stageEl.inert = false; }
  }

  // ===== 画面遷移（ホーム / Aim / 走行 / 衝突 / リザルト） =====
  function enterHome() {
    mode = 'home'; pauseActive = false;
    drop=null;treatMarker.hide();resetDiamond();
    ghostMesh.hide(); activeGhost = null; ghostRec = null;
    soundMixer?.stop();
    ride = null; sim = null; lastView = null; pendingRetryCtx = null;
    pullPointerId = null; steerPointerId = null; currentSteer = 0;
    currentPull = { power: 0, aim: 0, ready: false };
    dizzyGroup.visible = false;
    showTraffic?.(null, false);
    ui.warning.textContent = '';
    art?.reset();

    ui.tag.classList.remove('sk5-hidden');
    ui.homeTopActions.classList.remove('sk5-hidden');
    ui.playMetrics.classList.add('sk5-hidden');
    ui.home.classList.remove('sk5-hidden');
    ui.aim.classList.add('sk5-hidden');
    ui.play.classList.add('sk5-hidden');
    ui.resModal.classList.add('sk5-hidden');
    ui.pauseModal.classList.add('sk5-hidden');
    syncHud();
  }

  async function enterAim() {
    if (!activeBook) { openBooksModal(false); return; }
    if (care.open || picker.open || switching) return;
    if (!art || artStageId !== currentStageId || !rider || !sling || !rig || !loadedSig.startsWith(partner + '|' + currentStageId + '|')) {
      const ok = await prepareStage(currentStageId);
      if (!ok) return;
    }
    mode = 'aim'; pauseActive = false;
    drop=null;treatMarker.hide();resetDiamond();
    ghostMesh.hide(); activeGhost = null; ghostRec = null;
    soundMixer?.stop();
    ride = null; sim = null; lastView = null; pendingRetryCtx = null;
    steerPointerId = null; currentSteer = 0;
    currentPull = { power: 0, aim: 0, ready: false }; wasFullPull = false;
    dizzyGroup.visible = false;
    showTraffic?.(null, false);
    ui.warning.textContent = '';
    const c = getCourse(currentStageId);
    idleRide = c.start(activeBook.upgrades, 0, 0);
    idleRide.v = 0;
    art.reset();

    ui.tag.classList.add('sk5-hidden');
    ui.homeTopActions.classList.add('sk5-hidden');
    ui.playMetrics.classList.add('sk5-hidden');
    ui.home.classList.add('sk5-hidden');
    ui.aim.classList.remove('sk5-hidden');
    ui.play.classList.add('sk5-hidden');
    ui.resModal.classList.add('sk5-hidden');
    ui.pauseModal.classList.add('sk5-hidden');
    ui.aimTip.textContent = `ST.${currentStageId} ${STAGE_META[currentStageId].title}（推奨Lv.${isUraMode ? Math.min(100, STAGE_META[currentStageId].recLv + 10) : STAGE_META[currentStageId].recLv}・${STAGE_META[currentStageId].goal}m）｜${STAGE_META[currentStageId].brief}`;
    ui.aimStatus.textContent = '下に引いて発射（左右で進路を選ぶ）';
    ui.aimMeter.classList.add('sk5-hidden');
  }

  function launchRide(power, aim, { customUpgrades = null, recordRun = true, physicsDriver = null } = {}) {
    if (!rider || !sling || !rig || !art) return;
    unlockAudio();
    const c = getCourse(currentStageId);
    const rec = activeBook ? activeBook.records[currentStageId] : { best: 0, bestTicks: 0 };
    prevBest = rec.best;
    prevBestTicks = rec.bestTicks;
    passedBest = false;
    warnedCrossing = -1;
    postGoalTimer = 0;
    pauseActive = false;
    releasePull = power;
    releaseAim = aim;
    dizzyGroup.visible = false;
    pendingRetryCtx = null;

    const upgrades = customUpgrades || (activeBook ? activeBook.upgrades : { slingshot: 1, sled: 1, income: 1, rocket: 1 });
    ride = c.start(upgrades, power, aim);
    // Cosmetic swaps don't affect the actual engine or the strength of its cues.
    ride.boostFX = boostPower(upgrades.rocket);
    if(recordRun && activeBook && !customUpgrades && !physicsDriver)tune(activeBook,partner,ride,power);
    ride._recordRun = recordRun;
    drop = !IS_QA && recordRun && !customUpgrades && !physicsDriver && activeBook?.care?.snacks<99 ? roll(currentStageId) : null;
    treatMarker.hide();
    resetDiamond();
    if(!IS_QA && recordRun && activeBook && !customUpgrades && !physicsDriver) gemDrop = rollDiamond(currentStageId);
    ghostMesh.hide(); activeGhost = null; ghostRec = null;
    const courseWithTreat=withTreat(physicsDriver || c,drop,()=>{
      showToast('おやつを拾ったよ！',1.4);
      playUiTone(990,.09);playUiTone(1320,.1,.07);
    });
    const playCourse = withDiamond(courseWithTreat, gemDrop, () => {
      ui.gemRun.hidden = false;
      showToast('💎 ダイヤを拾ったよ！ リザルトで＋1', 1.6);
      playUiTone(1175,.10);playUiTone(1568,.13,.08);
    });
    sim = smoothClock(ride, playCourse, onRideEvent);
    lastView = ride;
    activeGhost = (!IS_QA && recordRun && activeSlot && prefs.showGhost !== false)
      ? loadGhost(activeSlot, currentStageId, Boolean(ride.ura)) : null;
    ghostRec = (!IS_QA && recordRun && activeSlot) ? createRecorder() : null;
    if (ui.ghostGap) {
      ui.ghostGap.classList.toggle('sk5-hidden', !activeGhost);
      ui.ghostGap.classList.remove('behind');
      ui.ghostGap.textContent = '👻 ±0m';
    }
    art.reset();
    art.signal('launch');
    soundMixer?.signal('launch');

    activeProbe = IS_QA ? makeProbe(THREE, c.ground, 5000) : null;
    if (activeProbe) window.rideProbe = activeProbe;
    mode = 'run';
    pullPointerId = null; steerPointerId = null; currentSteer = 0;

    ui.tag.classList.add('sk5-hidden');
    ui.homeTopActions.classList.add('sk5-hidden');
    ui.playMetrics.classList.remove('sk5-hidden');
    ui.home.classList.add('sk5-hidden');
    ui.aim.classList.add('sk5-hidden');
    ui.play.classList.remove('sk5-hidden');
    ui.resModal.classList.add('sk5-hidden');
    ui.rocketBtn.classList.remove('spent');
    ui.rocketHint.classList.add('sk5-hidden');
    ui.bells.textContent = '🔔 0';
    lastRunCoins = -1;
    if (ui.runFishVal) ui.runFishVal.textContent = '+0';
    ui.warning.textContent = '';
    showTraffic?.(null, false);

    if (prevBest > 0 && prevBest < c.goal) {
      ui.vBest.classList.remove('sk5-hidden');
      ui.vBest.style.bottom = `${(prevBest / c.goal) * 100}%`;
    } else ui.vBest.classList.add('sk5-hidden');
    lastTs = 0;
  }

  function onRideEvent(kind, r) {
    art?.signal(kind);
    soundMixer?.signal(kind, r.boostFX);
    if (kind === 'ignite') {
      ui.rocketBtn.classList.add('spent');
      ui.rocketHint.classList.add('sk5-hidden');
    } else if (kind === 'bell') {
      ui.bells.textContent = `🔔 ${r.bells}`;
    } else if (kind === 'land') {
      landImpact = 1;
    } else if (kind === 'shatter') {
      showToast('💥 ガラスが砕けた！', 0.9);
    } else if (kind === 'bump') {
      if (currentStageId !== 25) showToast('⛄ 雪の塊に接触（減速）', 1.0);
    } else if (kind === 'trainClear') {
      // 実際にジャンプで飛び越えた場合のみ「飛び越えた！」を表示（横のすき間通過時は出さない）
      if (currentStageId === 1) {
        showToast('🚆 貨物電車を飛び越えた！', 1.5);
      } else if (r.crossings?.at(-1)?.via === 'over') {
        showToast('🚃 車両を飛び越えた！', 1.5);
      }
    } else if (kind === 'underpass') {
      showToast(currentStageId === 1 ? '🌉 高架下をくぐり抜けた！' : '🚇 地下道をくぐり抜けた！', 1.5);
    } else if (kind === 'crash' || kind === 'trainHit') {
      soundMixer?.stop();
      crashAnim = { elapsed: 0, x: r.x, y: r.y, d: r.d };
      mode = 'crash';
    } else if (kind === 'fall') {
      soundMixer?.stop();
      fallAnim = { elapsed: 0, x: r.x, y: r.y, d: r.d, dy: Math.min(-10, r.dy || -10), spin: r.x >= 0 ? 1 : -1 };
      mode = 'fall';
    } else if (kind === 'coast') {
      if (r.fuel) ui.rocketHint.classList.remove('sk5-hidden');
    } else if (kind === 'stop') {
      soundMixer?.stop();
      if (r.cause === 'coast') showResult(r);
    } else if (kind === 'goal') {
      soundMixer?.stop();
      mode = 'postgoal';
      postGoalTimer = 0.5;
    }
  }

  function syncResultNavButtons() {
    const locked = isSettling;
    const hasUnsaved = Boolean(pendingRetryCtx) && !isSettling;
    [ui.resRetryBtn, ui.resHomeBtn, ui.resNextBtn].forEach((b) => {
      b.disabled = locked;
      b.style.opacity = locked ? '0.5' : '';
    });
    ui.resRetrySaveBtn.disabled = locked;
    ui.resRetryBtn.classList.toggle('sk5-btn-pri', !hasUnsaved);
    ui.resRetryBtn.classList.toggle('sk5-btn-sec', hasUnsaved);
  }

  function guardLeaveResult(onProceed) {
    if (isSettling) return; // 保存中は結果画面からの遷移を止める
    if (!pendingRetryCtx) { onProceed(); return; }
    // 未保存時は必ず確認モーダルを出し、キャンセルで再試行可能状態を維持する
    ui.bookActTitle.textContent = '未保存の記録があります';
    ui.bookActDesc.textContent = '今回の報酬と記録を保存せずに移動しますか？';
    ui.bookActBody.innerHTML = `<div class="sk5-note" style="color:#8c2112;font-weight:800;">保存を再試行すると今回の報酬・完走記録・次ステージ解放を保持できます。</div>`;
    ui.bookActCancel.textContent = 'キャンセル';
    ui.bookActConfirm.className = 'sk5-btn sk5-btn-danger';
    ui.bookActConfirm.textContent = '保存せずに移動';
    ui.bookActConfirm.disabled = false;
    ui.bookActErr.textContent = '';
    activeBookAction = async () => {
      pendingRetryCtx = null;
      closeBookActModal();
      syncResultNavButtons();
      onProceed();
    };
    ui.bookActModal.classList.remove('sk5-hidden');
  }

  async function settleRun(r, retryCtx = null) {
    if (!r._recordRun || !activeBook || activeSlot === null) {
      resWallet.render(activeBook);
      renderDocks(true);
      syncResultNavButtons();
      return;
    }
    if (isSettling || settledRuns.has(r)) return;
    const ctx = retryCtx || {
      ride: r,
      slot: activeSlot,
      generation: activeBook.generation,
      stageId: currentStageId
    };
    // 再試行は元の枠・世代・対象ステージに厳密限定（別枠・別世代・別ステージへの誤書込を禁止）
    if (activeSlot !== ctx.slot || activeBook.generation !== ctx.generation || currentStageId !== ctx.stageId) {
      ui.resSaveErrText.textContent = '未保存：冒険の書またはステージが切り替わったため再試行できません。';
      ui.resSaveErr.classList.remove('sk5-hidden');
      syncResultNavButtons();
      return;
    }

    isSettling = true;
    pendingRetryCtx = ctx;
    ui.resSaveErr.classList.add('sk5-hidden');
    resWallet.render(null); // 保存中は「—」
    renderDocks(true);
    syncResultNavButtons();

    const firstClear = r.status === 'goal' && activeBook.records[ctx.stageId].finishes === 0;
    const nextCity = cities.find((c) => c.id === ctx.stageId + 1);
    try {
      if (IS_QA && qaFailNextFinish) {
        qaFailNextFinish = false;
        const qErr = new Error('保存領域がいっぱいです（QuotaExceededError）');
        qErr.name = 'QuotaExceededError';
        throw qErr;
      }
      const committed = await changeBook(ctx.slot, activeBook, {
        type: 'finish',
        ride: { ...r, stageId: ctx.stageId }
      });
      settledRuns.add(r);
      pendingRetryCtx = null;
      const oldCare=activeBook.care;
      activeBook = committed;
      if(r.buddy && committed.care.runs>oldCare.runs){
        const p=committed.care[r.buddy],delta=p.xp-oldCare[r.buddy].xp
        const snack=committed.care.snacks>oldCare.snacks?' ・ おやつ＋1':''
        ui.resSub.textContent+=' ｜ Lv.'+level(p)+'  EXP＋'+delta+snack
      }
      resWallet.render(activeBook);
      if (firstClear && nextCity) {
        ui.resUnlock.textContent = `🎉 STAGE ${nextCity.id}「${nextCity.title}・${nextCity.name}」が開放されたよ！`;
        ui.resUnlock.classList.remove('sk5-hidden');
        ui.resNextBtn.textContent = `${nextCity.title}へ進む`;
        ui.resNextBtn.classList.remove('sk5-hidden');
      } else if (firstClear) {
        ui.resUnlock.textContent = `🎉 全${cities.length}ステージ制覇（${STAGE_META[ctx.stageId].name}完走）おめでとう！どの街でも何度でも遊べるよ`;
        ui.resUnlock.classList.remove('sk5-hidden');
      }
      syncHud();
      cloudSync?.scheduleUpload();
    } catch (err) {
      // 保存失敗時に成功したような残高へ更新しない（pendingRetryCtx を保持し再試行可能に）
      resWallet.render(activeBook);
      ui.resSaveErrText.textContent = `未保存：${err?.message || '保存に失敗しました'}`;
      ui.resSaveErr.classList.remove('sk5-hidden');
    } finally {
      isSettling = false;
      renderDocks(true);
      syncResultNavButtons();
    }
  }

  ui.resRetrySaveBtn.onclick = (e) => {
    e.stopPropagation();
    if (pendingRetryCtx) settleRun(pendingRetryCtx.ride, pendingRetryCtx);
  };

  function showResult(r) {
    resetDiamond();
    if (qaRec && qaRec.active) qaRec.finish();
    soundMixer?.stop();
    mode = 'result';
    showTraffic?.(null, false);
    ui.warning.textContent = '';
    ui.play.classList.add('sk5-hidden');
    ui.resModal.classList.remove('sk5-hidden');
    ui.resUnlock.classList.add('sk5-hidden');
    ui.resNextBtn.classList.add('sk5-hidden');
    ui.resSaveErr.classList.add('sk5-hidden');

    const meta = STAGE_META[currentStageId];
    const isGoal = r.status === 'goal';
    const earned = prize({ ...r, stageId: currentStageId }, activeBook?.records?.[currentStageId]);
    const causeMap = {
      molten:'溶岩に落ちた！',scald:'熱い蒸気に当たった！',
      polarity:'違う印のゲートに衝突！',register:'中央レジはまだ閉店中！',bellhammer:'大時計の振り子に衝突！',pastry:'めん棒に弾かれた！',merger:'合流車と衝突！',
      knife:'包丁に止められた！',order:'注文特急に衝突！',
      rollingpin:'巨大めん棒に轢かれた！',fryingpan:'目玉焼きフライパンに衝突！',giantplate:'巨大ディナー皿に衝突！',butterstick:'滑るバター棒に衝突！',toastcart:'トースター列に衝突！',
      cuttingWall:'巨大まな板バリケードに衝突！',souppotPillar:'煮込み大鍋に衝突！',kitchenGate:'キッチン門に衝突！',finishKitchen:'キッチンゴール門に衝突！',
      kerorin:'ケロリン桶に衝突！',hinokibath:'檜風呂桶に衝突！',rubberduck:'巨大アヒルに弾かれた！',soapbar:'つるつる石けんに衝突！',towelcart:'タオル台車に衝突！',
      faucetWall:'洗い場カラン壁に衝突！',lockerPillar:'木製ロッカーに衝突！',sentoGate:'のれんゲートに衝突！',finishSento:'大銭湯ゴール門に衝突！',
      shopcart:'暴走買い物カートに衝突！',palletjack:'特売パレットに衝突！',basketcar:'かご台車に衝突！',carttrain:'連結回収カート列に衝突！',
      shelfWall:'商品陳列棚に衝突！',producePillar:'青果ワゴンに衝突！',checkoutArch:'レジゲートに衝突！',finishMarket:'スーパーゴール門に衝突！',
      bookcart:'暴走図書ワゴンに衝突！',vaultbox:'巨大跳び箱に衝突！',chalkboard:'移動黒板に衝突！',basketball:'巨大バスケ球に弾かれた！',
      deskBarricade:'机と椅子のバリケードに衝突！',schoolArch:'教室引き戸ゲートに衝突！',finishSchool:'講堂ゴール門に衝突！',
      sedan:'対向セダンに正面衝突！',truck:'対向トラックに正面衝突！',sportscar:'爆走スポーツカーに衝突！',highwaybus:'高速バスに正面衝突！',
      etcGate:'ETC料金所ゲートに衝突！',finishHighway:'首都高ゴール門に衝突！',
      comet:'ほうき星に弾かれた！',ufodisc:'円盤UFOに衝突！',startrain:'銀河鉄道に衝突！',
      galaxyArch:'銀河門に衝突！',starPillar:'星屑の柱に衝突！',finishGalaxy:'終着駅ゲートに衝突！',
      cyberbike:'電脳バイクに衝突！',laserdrone:'レーザードローンに衝突！',holotrain:'ホログラム特急に衝突！',
      cyberArch:'電脳ゲートに衝突！',cyberPillar:'電脳柱に衝突！',finishCyber:'電脳ゴール門に衝突！',
      fireball:'マグマ火球に焼かれた！',magmacar:'溶岩トロッコに衝突！',lavadragon:'溶岩竜に衝突！',
      magmaArch:'黒曜石門に衝突！',lavaPillar:'溶岩柱に衝突！',finishMagma:'火山ゴール門に衝突！',
      tuna:'まぐろ皿にぶつかった！',salmon:'サーモン皿にぶつかった！',tamago:'たまご皿にぶつかった！',shrimp:'特大エビ天皿に衝突！',
      sushiArch:'暖簾ゲートに衝突！',teacupPillar:'巨大湯呑みに衝突！',soyBottle:'巨大醤油さしに衝突！',finishSushi:'お会計ゴール門に衝突！',
      fall:currentStageId===12?'お皿と一緒に落下！':'奈落へ落下！',drone:'天空ドローンに衝突！',starbird:'星くず鳥に弾かれた！',railbeam:'宙吊り列車に衝突！',
      bridgeArch:'宙橋門に衝突！',voidPillar:'断崖の柱に衝突！',finishBridge:'宙橋ゴール門に衝突！',
      cloud:'雷雲に打たれた！',griffin:'風見鳥に弾かれた！',balloon:'飛行船玉に衝突！',airship:'天空戦艦に衝突！',
      skyArch:'天空門に衝突！',skyPillar:'待ち伏せ雷柱に衝突！',cloudWall:'雲海壁に衝突！',templeGate:'神殿門に衝突！',
      stormGate:'雷雲神殿門に衝突！',stormMaze:'神殿の仕切りに衝突！',stormWall:'神殿の壁に衝突！',finishSky:'天空城ゴール門に衝突！',
      jelly:'大クラゲに捕まった！',shark:'メカザメに衝突！',diver:'潜水艇に衝突！',whale:'クジラ特急に衝突！',
      glassArch:'ガラス門に衝突！',coralPillar:'サンゴ柱に衝突！',reefWall:'海底岩礁に衝突！',airlockGate:'水密門に衝突！',
      trenchGate:'海溝門に衝突！',trenchMaze:'海溝の仕切りに衝突！',trenchWall:'海溝の壁に衝突！',finishAbyss:'海底神殿ゴール門に衝突！',
      shuriken:'大手裏剣に斬られた！',scroll:'巻物台車に衝突！',kagemusha:'影武者に阻まれた！',palanquin:'大名籠に衝突！',
      toriiArch:'鳥居大門に衝突！',ninjaPillar:'待ち伏せ柱に衝突！',castleWall:'城壁に衝突！',shojiGate:'障子門に衝突！',
      keepGate:'本丸門に衝突！',keepMaze:'本丸の仕切りに衝突！',keepWall:'本丸の壁に衝突！',finishKeep:'天守閣の門に衝突！',
      prism:'水晶の刃に衝突！',mirror:'動く鏡壁に衝突！',knight:'チェス騎士に弾かれた！',chandelier:'大シャンデリアに衝突！',
      mirrorArch:'鏡門に衝突！',prismPillar:'おとり水晶柱に衝突！',crystalWall:'水晶壁に衝突！',mirrorGate:'反転門に衝突！',
      hallGate:'鏡の回廊門に衝突！',hallMaze:'鏡の仕切りに衝突！',hallWall:'回廊の壁に衝突！',finishMirror:'ゴール鏡門に衝突！',
      gear:'大歯車に衝突！',pendulum:'振り子に弾かれた！',automaton:'からくり車に衝突！',bellcar:'鐘列車に衝突！',
      clockArch:'時計門に衝突！',clockPillar:'おとり中央の柱に衝突！',cogWall:'歯車壁に衝突！',gearGate:'からくり門に衝突！',
      belfryGate:'大鐘楼の門に衝突！',belfryMaze:'鐘楼の仕切りに衝突！',belfryWall:'鐘楼の壁に衝突！',finishGate:'ゴール門の柱に衝突！',
      cup:'カップと衝突！',boo:'おばけに捕まった！',float:'パレードと衝突！',railcar:'コースターと衝突！',
      pony:'木馬の柱に衝突！',railPost:'レールの柱に衝突！',ticket:'ゲートに衝突！',booth:'売店に衝突！',
      wheel:'観覧車の脚に衝突！',manor:'屋敷の門に衝突！',maze:'屋敷の仕切りに衝突！',hall:'屋敷の壁に衝突！',finish:'ゴールの柱に衝突！',
      crate: '木箱に衝突！', house: '建物に衝突！', pine: '木に衝突！',
      train: '電車に衝突！', pier: '橋脚に衝突！', wall: '雪壁に衝突！',
      tram: '市電に衝突！', cab: 'タクシーに衝突！', plow: '除雪車に衝突！',
      coast: '雪原で失速'
    };
    const dispDist = formatDistance(r.d, meta.goal, isGoal);
    const titlePrefix = r.ura ? '🌙【裏】' : '';
    if (isGoal) {
      ui.resHead.textContent = `${titlePrefix}${meta.title} ゴール！`;
      ui.resSub.textContent = `${(r.tick / 120).toFixed(2)} 秒 ・ ${r.ura ? '🌙裏(風鈴0)' : `風鈴 🔔${r.bells}`} ・ 拾った数 ${r.fish}`;
    } else {
      ui.resHead.textContent = `${dispDist} m / ${meta.goal} m`;
      ui.resSub.textContent = `${titlePrefix}${meta.title}：${(currentStageId===19&&r.cause==='fall'?'湯船に落ちた！':causeMap[r.cause]) || '停止'}`;
    }

    // 最高記録ゴースト更新＆裏ステージ完走記録
    let ghostUpdated = false;
    if (ghostRec && activeSlot && r._recordRun) {
      ghostUpdated = saveBestGhost(activeSlot, currentStageId, Boolean(r.ura), ghostRec.finish(r));
      ghostRec = null;
    }
    if (r.ura && isGoal && r._recordRun) {
      const k = String(currentStageId);
      const prevU = prefs.uraClears?.[k];
      updatePrefs({
        uraClears: {
          [k]: {
            clears: (prevU?.clears || 0) + 1,
            bestTicks: prevU?.bestTicks ? Math.min(prevU.bestTicks, r.tick) : r.tick
          }
        }
      });
    }

    if (isGoal && prevBestTicks > 0 && r.tick < prevBestTicks) {
      ui.resBest.textContent = `🏆 自己ベストより ${((prevBestTicks - r.tick) / 120).toFixed(2)} 秒速い！`;
      ui.resBest.classList.remove('sk5-hidden');
    } else if (!isGoal && prevBest > 0 && dispDist > prevBest) {
      ui.resBest.textContent = `🏆 自己ベスト +${dispDist - prevBest} m 更新！`;
      ui.resBest.classList.remove('sk5-hidden');
    } else if (isGoal && prevBestTicks === 0) {
      ui.resBest.textContent = `🎉 ${meta.title} 初完走おめでとう！`;
      ui.resBest.classList.remove('sk5-hidden');
    } else ui.resBest.classList.add('sk5-hidden');

    // 今回の獲得分（強化購入後も +XX のまま維持）
    const spec = stageRewardSpec(currentStageId);
    const payMult = Math.min(3.6, r.s?.pay ?? 1);
    const clearCoins = isGoal ? Math.round(spec.clearBonus * payMult * (r.ura ? 1.25 : 1)) : 0;
    let rew = `<span class="sk5-rchip"><img src="assets/item_fish.webp" alt="おさかな" />今回 ＋${earned.coins.toLocaleString('ja-JP')}</span>`;
    if (r.ura) rew += `<span class="sk5-rchip">🌙 裏おさかな ×1.25</span>`;
    if (isGoal) rew += `<span class="sk5-rchip">🏆 クリア報酬 ＋${clearCoins.toLocaleString('ja-JP')}</span>`;
    if (ghostUpdated) rew += `<span class="sk5-rchip">👻 最高ゴースト更新</span>`;
    const picked = Number(earnedDiamond(r)), bonus = earned.diamonds - picked;
    if (bonus > 0) rew += `<span class="sk5-rchip"><img src="assets/item_diamond.webp" alt="" />${isGoal ? (prevBestTicks === 0 ? '初完走' : '再完走') : '初の風鈴3個'} ＋${bonus}</span>`;
    if (picked) rew += `<span class="sk5-rchip"><img src="assets/item_diamond.webp" alt="ダイヤ" />拾った分 ＋1</span>`;
    if (r.bells > 0) rew += `<span class="sk5-rchip">🔔 ${r.bells}</span>`;
    if (r.fish > 0) rew += `<span class="sk5-rchip"><img src="assets/item_fish.webp" alt="" />拾った ${r.fish}匹（1匹×${spec.fishUnit}）</span>`;
    ui.resRew.innerHTML = rew;

    const hints = {
      molten:'黒い岩の上が安全。道が切れたら赤い台の中央から水色の矢印へ跳ぼう',
      scald:'黄色は噴き出す合図。赤い格子の外へ逃げよう',
      polarity:'床の印を踏んで同じ形の扉へ。途中で左右が入れ替わるよ',register:'３種類そろわなければ外側のレジを通ろう',bellhammer:'大時計の真下は避けて大きく外へ',pastry:'めん棒の移動先を見て反対側に抜けよう',merger:'オレンジのウインカーが点滅した側を空けよう',
      knife:'黄は切り下ろす合図。包丁の横を抜けるか緑の間にくぐろう',order:'中央の特急線は加速するよ。前照灯が見えたら横に出よう',
      rollingpin:'正面から転がる巨大めん棒！早めに隣のテーブルレーンへ移ろう',
      fryingpan:'目玉焼きフライパンは幅が広いよ！オリーブオイルの上は早めに切ろう',
      giantplate:'回転する巨大お皿の後ろへ滑り込むと安定するよ',
      butterstick:'滑るバター棒は素早いよ！通り過ぎた直後を狙おう',
      toastcart:'トースター列は長いよ！手前のジャンプ台で一気に飛び越えよう',
      cuttingWall:'巨大まな板の左右どちらのカウンターへ行くか手前から決めよう',
      souppotPillar:'煮込み大鍋の左右をすり抜けよう！',
      kitchenGate:'シアン矢印のギンガム門の間を通過しよう',
      finishKitchen:'ステージ20記念のキッチンゴール門へ飛び込もう！',
      kerorin:'正面から滑ってくる黄色いケロリン桶を早めに隣レーンへ避けよう！',
      hinokibath:'湯気の立つ檜風呂桶は大きいよ！すのこレーンへ早めに切ろう',
      rubberduck:'跳ねる巨大アヒルちゃんの後ろへ滑り込もう！',
      soapbar:'つるつる石けんは速いよ！動きを読んで背後へ抜けよう',
      towelcart:'タオル台車は長いよ！手前のすのこジャンプ台で飛び越えるのが安全',
      faucetWall:'放水の方向を見て、蛇口の横に早めに寄ろう',
      lockerPillar:'木製ロッカーの左右をすり抜けよう！',
      sentoGate:'水色の矢印を目印に、暖簾の間へ！',
      finishSento:'着地したら月見湯の中央へ戻ろう！',
      shopcart:'正面から突っ込んでくる買い物カートを早めに隣レーンへ避けよう！',
      palletjack:'段ボール山積みの特売パレットは長いよ！早めに隣の通路へ移ろう',
      basketcar:'かご台車の後ろへ抜けると商品棚の間も通りやすいよ',
      carttrain:'連結回収カート列は長いよ！手前のジャンプ台で飛び越えるのが安全',
      shelfWall:'棚の向こうで次の通路に合わせよう。閉まったレジは外側へ',
      producePillar:'青果ワゴンのあいだをまっすぐ駆け抜けよう！',
      checkoutArch:'矢印の下へ。最後のレジは果物が３種類あれば中央も通れるよ',
      finishMarket:'最後のレジゴールゲートへ飛び込もう！',
      bookcart:'正面から暴走してくる図書ワゴンに注意！左右へ早めに避けよう',
      vaultbox:'巨大跳び箱は通り過ぎた後ろへ滑り込むと安定するよ',
      chalkboard:'移動黒板は横幅が広いよ。逆側の廊下へ早めに避けよう',
      basketball:'弾む巨大バスケ球！動きを読んで背後へ抜けよう',
      deskBarricade:'すき間がない机の列は、その手前にある赤い台から飛び越えよう',
      schoolArch:'シアン矢印の教室引き戸をくぐり抜けよう！',
      finishSchool:'講堂のゴール門まであと少し！まっすぐ飛び込もう',
      sedan:'対向セダンの白いヘッドライトを遠くから見つけて、早めに隣の車線へ避けよう！',
      truck:'トラックの列に突っ込まないように、ライトが途切れる場所を探そう',
      sportscar:'手前の車列を抜けたら、次の列のすき間に向けて切り返そう',
      highwaybus:'高速バスは車体が長いよ。早めに別車線へ移ってやり過ごそう',
      etcGate:'白い矢印の下を通ってから、最初の車列のすき間へ',
      finishHighway:'最後は中央の首都高ゴールゲートへ飛び込もう！',
      comet:'ほうき星は速いよ！通り過ぎた背後を狙って星屑レールを走ろう',
      ufodisc:'円盤UFOは横幅が広いよ。早めに逆側へ進路を切ろう',
      startrain:'横切る列車の切れ目を狙おう。谷を渡れるのは金の屋根だよ',
      galaxyArch:'シアン矢印の間が通り道。次の星間ジャンプ台も先読みしよう',
      starPillar:'浮島中央の星屑柱！左右どちらのレールへ行くか早めに決めよう',
      finishGalaxy:'最後の一本レールを抜ければ銀河鉄道の終着駅ゴール！',
      cyberbike:'電脳バイクは高速！氷ブースト帯の曲がり遅れに注意しよう',
      laserdrone:'レーザードローンの背後へ滑り込むと次のカーブが楽になるよ',
      holotrain:'列車が過ぎたら、床の印と同じ形の扉へ向かおう',
      cyberArch:'ネオン矢印の間をまっすぐ抜けよう',
      cyberPillar:'中央の壁は通れないよ。開いた扉の真ん中を狙おう',
      finishCyber:'最後の電脳高速を抜けてゴールへ飛び込もう！',
      fireball:'マグマ火球は動きが速いよ！レーダーで隙間のタイミングを合わせよう',
      magmacar:'トロッコが通り過ぎる側に寄ろう。岩の外は溶岩だよ',
      lavadragon:'竜が横切るよ。赤い台に乗り、空中で少しだけ左右に動かそう',
      magmaArch:'光る矢印の間をまっすぐ抜けて黒曜石の橋へ入ろう',
      lavaPillar:'黒い岩の上を滑りながら柱の横を抜けよう',
      finishMagma:'最後の溶岩渓谷を飛び越えればゴールは目の前！',
      tuna:'まぐろ皿の後ろへ滑り込もう！わさび氷の滑りすぎに注意',
      salmon:'サーモン皿は回転しながら横切るよ。早めに逆側へ避けよう',
      tamago:'たまご皿の後ろを抜けて次のレーンへ合わせよう',
      shrimp:'特大エビ天皿は長いよ！赤いジャンプ台で一気に飛び越えよう',
      sushiArch:'暖簾のあいだ（金色の矢印）が通り道だよ',
      teacupPillar:'巨大な湯呑み！左右の回転レーンへ向かって早めに避けよう',
      soyBottle:'巨大な醤油さし！左右へかわして次のカウンターへ',
      finishSushi:'最後のお会計レーンを駆け抜けてゴールしよう！',
      fall:({13:'黒い足場の先を見よう。最後は赤い台で火口を越えよう',14:'ゲートを抜けたら、次の光る道へ早めに合わせよう',15:'金の屋根の中央から乗ろう。次の列車は反対側にいるよ',16:'ライトのない車線へ移ろう',17:'振り子をよけたら、次の廊下の入口を探そう',18:'果物の先の通路を確認。３種類なければ外側のレジへ',20:'赤い縁のフライパンの中心へ。空中では着地点を見よう'})[currentStageId]|| (currentStageId===12?'回収口の外側へ。船盛りの直前は左右の赤い台に合わせよう':'光る橋のフチ（シアン＆黄色）と、大渓谷の赤いジャンプ台をしっかり先読みして進路を合わせよう！'),
      drone:'天空ドローンは橋を横切るよ。通り過ぎた背後へタイミングよく抜けよう',
      starbird:'星くず鳥の背後へ入ると次のカーブも落ちにくいよ',
      railbeam:'宙吊り列車は手前のジャンプ台で飛び越えるか、広い切れ目を狙おう',
      bridgeArch:'シアン矢印の間が安全な進路。門の先の橋の向きも見ておこう',
      voidPillar:'浮島中央の待ち伏せ柱！左右の宙橋へ向かう流れで早めに避けよう',
      finishBridge:'最後の一本橋を抜けたら中央のゴール門へ一直線！',
      cloud:'雷雲は速いよ！レーダーで隙間のタイミングを合わせて切り抜けよう',
      griffin:'風見鳥の背後へ滑り込むと次の狭い雲門へ合わせやすいよ',
      balloon:'飛行船玉は幅が広いよ。逆側へ早めに避けよう',
      airship:'天空戦艦は赤いジャンプ台で飛び越えるのが最も安全！',
      skyPillar:'門のすぐ奥に待ち伏せ雷柱！くぐる前から左右へ切る準備をしておこう',
      skyArch:'シアン矢印の間だけが通り道。おとりの中央ルートに注意！',
      cloudWall:'氷の上は大回りになるよ。雲海壁の手前で早めに曲がろう',
      templeGate:'極狭の神殿門！姿勢を整えてまっすぐ飛び込もう',
      stormGate:r.d<1600?'雷雲神殿の入口は左右2つ。中央の壁を避けよう':'雷雲神殿の出口は中央！最後の雷雲を抜けて中央へ戻そう',
      stormMaze:'雷雲神殿ではシアン矢印の先読みが命。ひとつ奥の門を見て曲がろう',
      stormWall:'神殿の内側へ早めに戻ろう',
      finishSky:'最後の風見鳥を抜けたら天空城の中央ゴールへ一直線！',
      jelly:'大クラゲは上下に揺れながら横断するよ。通り過ぎた背後を狙おう',
      shark:'メカザメは横幅が広いよ。早めに逆側へコースを取ろう',
      diver:'潜水艇の後ろへ切れ込むと次の門へ入りやすいよ',
      whale:'クジラ特急はジャンプ台で飛び越えるか、広い隙間を狙おう',
      coralPillar:'中央のおとり氷と門奥のサンゴ柱に注意！早めに左右へ避けよう',
      glassArch:'アクア矢印の間だけが通り道。ガラス越しに奥の罠も見ておこう',
      reefWall:'左右への大振りが続くよ。氷の上は早めに切り返そう',
      airlockGate:'狭い水密門！手前でしっかり進路を合わせよう',
      trenchGate:r.d<1400?'海溝回廊の入口は左右2つ。中央を避けよう':'海溝回廊の出口は中央！最後の潜水艇を抜けて中央へ戻そう',
      trenchMaze:'暗い海溝ではアクア矢印を頼りにひとつ奥の門を先読みしよう',
      trenchWall:'海溝の内側へ早めに戻ろう',
      finishAbyss:'最後の大クラゲを抜けたら海底神殿の中央ゴールへ飛び込もう！',
      shuriken:'大手裏剣は超高速！レーダーで通過の瞬間を読んで背後へ切れ込もう',
      scroll:'巻物台車は横幅が広いよ。逆側へ早めに避けよう',
      kagemusha:'影武者の後ろをかすめて次の狭門へラインを合わせよう',
      palanquin:'大名籠は赤いジャンプ台で飛び越えるのが最も安全だよ',
      ninjaPillar:'門のすぐ奥に待ち伏せ柱！くぐる前から左右へ逃げる準備をしておこう',
      toriiArch:'翡翠色の矢印の間だけが通り道。中央のおとりに騙されないように！',
      castleWall:'左右への大振りが続くよ。氷の上は曲がりにくいので早めに切ろう',
      shojiGate:'極狭の障子門！手前でしっかり姿勢を整えてまっすぐ抜けよう',
      keepGate:r.d<1300?'本丸回廊の入口は左右2つ。中央の壁を避けよう':'本丸の出口は中央の狭門！影武者を抜けてすぐ中央へ戻そう',
      keepMaze:'本丸内は翡翠矢印が命綱。ひとつ先の門を見て早めに曲がろう',
      keepWall:'本丸の内側へ早めに戻ろう',
      finishKeep:'最後の手裏剣を抜けたら天守閣の中央門へ飛び込もう！',
      prism:'水晶の刃は素早いよ！レーダーを見て通り過ぎた直後に切り込もう',
      mirror:'動く鏡壁は横幅が広いよ。早めに逆側の隙間へ進路を取ろう',
      knight:'チェス騎士の背後へ滑り込むと次の反転門へ合わせやすいよ',
      chandelier:'大シャンデリアはジャンプ台で飛び越えるか、広い切れ目を狙おう',
      prismPillar:'中央の青い氷はおとり罠！開幕すぐ左右のシアン矢印レーンへ切ろう',
      mirrorArch:'シアン矢印の間だけが本物の開口部。次の門の位置も早めに確認しよう',
      crystalWall:'大きく左右に振られるので、手前から余裕を持って曲がろう',
      mirrorGate:'左右反転シケイン！逆走ギミックの直後にすぐ切り返す意識で進もう',
      hallGate:r.d<1200?'鏡の回廊の入口は左右2つ。中央の壁を避けよう':'鏡の回廊の出口は中央！最後の水晶の刃を抜けて中央へ戻ろう',
      hallMaze:'鏡の回廊ではシアン矢印が頼り。ひとつ奥の門を見て早めにラインを取ろう',
      hallWall:'回廊の内側へ早めに戻ろう',
      finishMirror:'最後の動く鏡壁を抜けたら中央のゴール門へ飛び込もう！',
      gear:'大歯車の回転方向を見て、通り過ぎた後ろへ滑り込もう',
      pendulum:'振り子は速いよ！上のレーダーで隙間のタイミングを合わせよう',
      automaton:'からくり車の背後へ抜けると、次の門へ入りやすいよ',
      bellcar:'鐘列車は赤いジャンプ台で飛び越えるか、広い隙間を狙おう',
      clockPillar:'中央の青い氷はいじわる罠！左右のシアン矢印のレーンへ早めに切ろう',
      clockArch:'シアン色の矢印がある開口部だけを通れるよ。ひとつ奥の門も見ておこう',
      cogWall:'大歯車の左右の開口部へ早めに入ろう（中央の深雪に注意）',
      gearGate:'手前の逆走ギミックを抜けた直後にすぐ曲がれるよう姿勢を整えよう',
      belfryGate:r.d<1050?'大鐘楼の入口は左右2つ。中央を避けよう':'大鐘楼の出口は中央！振り子を抜けて中央へ戻そう',
      belfryMaze:'暗い鐘楼ではシアン矢印が命綱。次の門の矢印を見て早めに曲がろう',
      belfryWall:'鐘楼の内側へ早めに戻ろう',
      finishGate:'最後の振り子を抜けたら中央のゴール門へ一直線！',
      cup:'カップの動きを見て、通り過ぎた背後に滑り込もう',
      boo:'おばけは横に流れるよ。次の扉が見える側に寄せよう',
      float:'パレードの後ろから、次の門へ斜めに抜けよう',
      railcar:'赤いジャンプ台に正面から乗るか、車両の切れ目を狙おう',
      manor:r.d<850?'屋敷の入口は左右の２つ。中央の壁を避けよう':'屋敷の出口は中央。最後のおばけの列で向きを整えよう',
      maze:'水色の矢印の間が通り道。ひとつ先の門を見て曲がろう',
      finish:'左右の門を抜けたら、最後は中央に戻ろう',
      crate: '木箱を避けて、青い氷ルートや魚ルートへ進路を選ぼう',
      house: '建物の手前で早めに左右へ避けよう（氷の上は大回りになるよ）',
      pine: '木立の間を抜けるか、広い氷の帯へ進路を移してみよう',
      train: '452mのジャンプ台で飛び越えるか、両端の高架下（±25m外）へ迂回しよう',
      tram: '赤いジャンプ台から飛び越えるか、上の表示で市電のすき間を狙おう',
      cab: '次のタクシーの向きを見て、着地や進路を手前から決めよう',
      plow: 'オレンジの除雪車の後ろを通るか、ジャンプ台で越えよう',
      pier: '橋脚の手前で早めに地下道・高架下の光る矢印の真下へ入ろう',
      wall: '雪壁の内側へ早めに戻ろう',
      coast: r.fuel ? '深雪を避けて青い氷をつなぎ、上りの前にロケットを点火しよう' : '氷の帯と風鈴をつなぐか、パチンコ・ソリを強化して到達距離を伸ばそう'
    };
    ui.resHint.textContent = isGoal
      ? '完走おめでとう！別ルートや装備強化でさらにタイムを縮められるよ'
      : ((currentStageId===19&&r.cause==='fall'?(r.d>3150?'最後は朱色のジャンプ台へ':r.d<1200?'青い縁の曲がりに合わせて早めに外へ':'金の桶の中心か、左右の縁を選ぼう'):hints[r.cause]) || '進路を変えて別のルートを試してみよう');

    if (r.cause==='fall' && getCourse(currentStageId).brink) ui.resHint.textContent=fallTip(getCourse(currentStageId),r);
    if (r.cause==='fall' && (getCourse(currentStageId).magnet||getCourse(currentStageId).glass)) ui.resHint.textContent=trickFallTip(getCourse(currentStageId),r);
    // 次ステージが既に開放済みなら次へ進むボタン表示
    if (isGoal && currentStageId < cities.length && activeBook && unlocked(currentStageId + 1, activeBook.records)) {
      ui.resNextBtn.textContent = `${STAGE_META[currentStageId + 1].title}へ進む`;
      ui.resNextBtn.classList.remove('sk5-hidden');
    }

    settleRun(r);
  }

  // ===== 入力（ホーム＝360°回転／Aim＝下引き発射／滑走＝相対ドラッグ操舵） =====
  function cancelPull() {
    pullPointerId = null; currentPull = { power: 0, aim: 0, ready: false }; wasFullPull = false;
    if (mode === 'aim') {
      ui.aimStatus.textContent = '下に引いて発射（左右で進路を選ぶ）';
      ui.aimMeter.classList.add('sk5-hidden');
    }
  }
  function cancelSteer() { steerPointerId = null; currentSteer = 0; }

  function anyModalOpen() {
    return care.open || switching || picker.open || Boolean(cloudSync?.open) || !ui.booksModal.classList.contains('sk5-hidden') ||
      !ui.bookActModal.classList.contains('sk5-hidden') ||
      !ui.settingsModal.classList.contains('sk5-hidden') ||
      !ui.zukanModal.classList.contains('sk5-hidden') ||
      !ui.resModal.classList.contains('sk5-hidden') ||
      !ui.pauseModal.classList.contains('sk5-hidden');
  }

  cloudSync = installCloudSync({
    hosts: [ui.booksCloudHost, ui.settingsCloudHost],
    modalRoot: stageEl,
    onToast: (msg, dur = 1.9) => showToast(msg, dur),
    onRestored: async (res) => {
      prefs = loadPrefs();
      ui.settingsModal.classList.add('sk5-hidden');
      renderBooksList();
      if (res.activeSlot) {
        const b = readBook(res.activeSlot);
        if (b) {
          await selectBook(res.activeSlot, b);
          return;
        }
      }
      activeSlot = null;
      activeBook = null;
      resWallet.render(null);
      syncHud();
      openBooksModal(false);
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (pauseActive || !rider || !sling || anyModalOpen()) return;
    unlockAudio();
    if (mode === 'home') {
      portraitDragId = e.pointerId; portraitLastX = e.clientX;
      pullSX = e.clientX; pullSY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      return;
    }
    if (mode === 'aim' && pullPointerId === null) {
      pullPointerId = e.pointerId; pullSX = e.clientX; pullSY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      return;
    }
    if (mode === 'run' && steerPointerId === null) {
      steerPointerId = e.pointerId; steerSX = e.clientX; currentSteer = 0;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (pauseActive) return;
    const rect = canvas.getBoundingClientRect();
    if (mode === 'home' && e.pointerId === portraitDragId) {
      const dxTotal = e.clientX - pullSX, dyTotal = e.clientY - pullSY;
      if (dyTotal > 32 && Math.abs(dyTotal) > Math.abs(dxTotal) * 1.35) {
        portraitDragId = null;
        enterAim();
        pullPointerId = e.pointerId;
      } else {
        portraitAngle -= ((e.clientX - portraitLastX) * 5) / Math.max(1, rect.width);
        portraitLastX = e.clientX;
        return;
      }
    }
    if (mode === 'aim' && e.pointerId === pullPointerId) {
      const a = pullInput(e.clientX - pullSX, e.clientY - pullSY, rect.width, rect.height);
      currentPull = a;
      if (a.power >= 1 && !wasFullPull) { wasFullPull = true; playUiTone(880, 0.12); }
      else if (a.power < 0.94) wasFullPull = false;
      ui.aimMeter.classList.remove('sk5-hidden');
      ui.aimFill.style.width = `${Math.round(a.power * 100)}%`;
      const dir = a.aim < -0.1 ? '↖ 左' : a.aim > 0.1 ? '↗ 右' : '↑ 正面';
      ui.aimStatus.textContent = `${dir} ${Math.round(a.power * 100)}% ${a.ready ? '離して発射' : 'もっと引いて'}`;
    } else if (mode === 'run' && e.pointerId === steerPointerId) {
      currentSteer = steerInput(e.clientX - steerSX, rect.width);
    }
  });

  function endPtr(e, cancel) {
    if (e.pointerId === portraitDragId) {
      portraitDragId = null;
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
    }
    if (e.pointerId === pullPointerId) {
      const p = currentPull; pullPointerId = null;
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
      if (!cancel && mode === 'aim' && p.ready) launchRide(p.power, p.aim);
      else cancelPull();
    }
    if (e.pointerId === steerPointerId) {
      try { canvas.releasePointerCapture(e.pointerId); } catch {}
      cancelSteer();
    }
  }
  canvas.addEventListener('pointerup', (e) => endPtr(e, false));
  canvas.addEventListener('pointercancel', (e) => endPtr(e, true));
  canvas.addEventListener('lostpointercapture', (e) => {
    if (e.pointerId === portraitDragId) portraitDragId = null;
    if (e.pointerId === pullPointerId) cancelPull();
    if (e.pointerId === steerPointerId) cancelSteer();
  });

  ui.rocketBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); e.preventDefault(); unlockAudio();
    if (mode === 'run' && !pauseActive && sim && ride?.fuel) sim.rocket();
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keyL = true;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keyR = true;
    if (e.code === 'Space' && !e.repeat && !pauseActive && !anyModalOpen()) {
      if (mode === 'aim') { e.preventDefault(); launchRide(1, 0); }
      else if (mode === 'run' && sim && ride?.fuel) { e.preventDefault(); sim.rocket(); }
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keyL = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keyR = false;
  });

  function pauseGame() {
    cancelPull(); cancelSteer(); keyL = keyR = false;
    soundMixer?.mute(true);
    if (mode === 'run' && sim && !pauseActive) {
      pauseActive = true; sim.pause(); lastTs = 0;
      ui.pauseModal.classList.remove('sk5-hidden');
    }
  }
  function resumeAudioOnly() {
    lastTs = 0;
    if (!document.hidden && !pauseActive) soundMixer?.mute(!prefs.sound);
  }
  window.addEventListener('blur', pauseGame);
  window.addEventListener('focus', resumeAudioOnly);
  document.addEventListener('visibilitychange', () => document.hidden ? pauseGame() : resumeAudioOnly());

  ui.resumeBtn.onclick = (e) => { e.stopPropagation(); pauseActive = false; ui.pauseModal.classList.add('sk5-hidden'); lastTs = 0; soundMixer?.mute(!prefs.sound); };
  ui.pauseRetryBtn.onclick = (e) => { e.stopPropagation(); enterAim(); };
  ui.goBtn.onclick = (e) => { e.stopPropagation(); unlockAudio(); playUiTone(640, 0.06); enterAim(); };
  ui.aimBackBtn.onclick = (e) => { e.stopPropagation(); playUiTone(520, 0.05); enterHome(); };
  ui.playRetryBtn.onclick = (e) => { e.stopPropagation(); playUiTone(520, 0.05); enterAim(); };
  ui.resRetryBtn.onclick = (e) => { e.stopPropagation(); guardLeaveResult(() => { playUiTone(620, 0.05); enterAim(); }); };
  ui.resHomeBtn.onclick = (e) => { e.stopPropagation(); guardLeaveResult(() => { playUiTone(520, 0.05); enterHome(); }); };
  ui.resNextBtn.onclick = (e) => {
    e.stopPropagation();
    guardLeaveResult(async () => {
      const nextId = currentStageId + 1;
      if (activeBook && nextId <= cities.length && unlocked(nextId, activeBook.records)) {
        playUiTone(720, 0.07);
        await prepareStage(nextId);
        enterAim();
      }
    });
  };

  if (ui.uraBtn) {
    ui.uraBtn.onclick = async (e) => {
      e.stopPropagation();
      if (!activeBook || !(activeBook.records[currentStageId]?.finishes > 0)) {
        showToast('🔒 表ステージを完走すると「裏ステージ」が開放されます', 1.8);
        return;
      }
      unlockAudio(); playUiTone(isUraMode ? 520 : 840, 0.08);
      isUraMode = !isUraMode;
      await prepareStage(currentStageId);
      showToast(isUraMode ? '🌙 裏ステージに切替（風鈴0・おさかな増量・おさかな×1.25）' : '☀ 表ステージに戻しました', 1.8);
    };
  }

  if (ui.ghostQuickBtn) {
    ui.ghostQuickBtn.onclick = (e) => {
      e.stopPropagation();
      unlockAudio();
      const next = !(prefs.showGhost !== false);
      updatePrefs({ showGhost: next });
      playUiTone(next ? 740 : 480, 0.06);
      syncHud();
      showToast(next ? '👻 ゴーストアザラシ ON（自己ベストと勝負！）' : '👻 ゴーストアザラシ OFF', 1.6);
    };
  }

  ui.liteQuickBtn.onclick = async (e) => {
    e.stopPropagation();
    if (URL_LITE !== null) {
      const nextUrl = new URL(location.href);
      if (isLite()) nextUrl.searchParams.delete('lite'); else nextUrl.searchParams.set('lite', '1');
      location.href = nextUrl.toString();
      return;
    }
    updatePrefs({ liteMode: !prefs.liteMode });
    await applyGraphicsQualityChange();
  };

  function toggleSound(e) {
    e.stopPropagation();
    const next = !prefs.sound;
    updatePrefs({ sound: next });
    if (next) unlockAudio();
    soundMixer?.mute(!next);
    if (next) playUiTone(660, 0.06);
    syncHud();
  }
  ui.soundBtn.onclick = toggleSound;
  ui.playSoundBtn.onclick = toggleSound;

  ui.charBtn.onclick = (e) => {
    e.stopPropagation(); unlockAudio(); playUiTone(620, 0.05);
    const next = prefs.charMode === 'bare' ? 'adventure' : 'bare';
    updatePrefs({ charMode: next });
    face?.dress(next !== 'bare');
    syncHud();
  };

  // 全60種3Dずかん（通常10種＋マスター10種 × 3装備：解放済みなら強さそのまま見た目変更OK）
  function renderZukan() {
    const lv = activeBook ? activeBook.upgrades[zukanCat] : 1;
    const unl = tierFor(lv), active = getVisualTier(zukanCat);
    const isAuto = !prefs.cosmeticTier?.[zukanCat];
    if (ui.zukanAutoBtn) {
      ui.zukanAutoBtn.textContent = isAuto ? '✨ 自動追従中（最新ティア）' : '✨ 最新ティアの自動追従に戻す';
      ui.zukanAutoBtn.classList.toggle('sk5-btn-sea', isAuto);
      ui.zukanAutoBtn.classList.toggle('sk5-btn-sec', !isAuto);
    }
    const names = zukanCat === 'sled' ? SLED_NAMES : zukanCat === 'rocket' ? rocketNames : slingNames;
    ui.zukanGrid.innerHTML = names.map((nm, i) => {
      const t = i + 1, locked = t > unl, eq = t === active && !locked;
      const ms = masterSpec(t);
      const flameDot = zukanCat === 'rocket' && ms
        ? `<i style="display:inline-block;width:8px;height:8px;border-radius:50%;margin-left:3px;vertical-align:middle;background:#${ms.flame[1].toString(16).padStart(6,'0')};box-shadow:0 0 5px #${ms.flame[1].toString(16).padStart(6,'0')}"></i>`
        : '';
      const thumb = ms
        ? `<span class="sk5-zthumb master" style="background:${ms.css}"><img src="${tierIconPath(zukanCat, t)}" alt="" /><em class="sk5-master-tag">${ms.badge}</em></span>`
        : `<img src="${tierIconPath(zukanCat, t)}" alt="" />`;
      return `<button class="sk5-zitem${locked ? ' locked' : ''}${eq ? ' eq' : ''}${ms ? ' master' : ''}" data-tier="${t}" type="button">
        ${thumb}
        <strong>${nm}${flameDot}</strong>
        <span>${locked ? `Lv.${(t - 1) * 5 + 1}で解放` : eq ? '装備中（見た目）' : 'タップで見た目変更'}</span>
      </button>`;
    }).join('');
  }
  ui.zukanBtn.onclick = (e) => { e.stopPropagation(); unlockAudio(); renderZukan(); ui.zukanModal.classList.remove('sk5-hidden'); };
  ui.zukanCloseBtn.onclick = (e) => { e.stopPropagation(); ui.zukanModal.classList.add('sk5-hidden'); };
  if (ui.zukanAutoBtn) {
    ui.zukanAutoBtn.onclick = (e) => {
      e.stopPropagation();
      updatePrefs({ cosmeticTier: { [zukanCat]: null } });
      playUiTone(720, 0.06); renderDocks(true); renderZukan(); ensureRunEquipment();
      showToast('✨ 最新ティアの見た目に自動追従するように戻したよ', 1.6);
    };
  }
  ui.zukanModal.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-zcat]');
    if (tab) {
      zukanCat = tab.dataset.zcat;
      ui.zukanModal.querySelectorAll('[data-zcat]').forEach((b) => {
        b.classList.toggle('sk5-btn-sea', b === tab);
        b.classList.toggle('sk5-btn-sec', b !== tab);
      });
      renderZukan(); return;
    }
    const item = e.target.closest('.sk5-zitem');
    if (item && !item.classList.contains('locked')) {
      const tier = Number(item.dataset.tier);
      const names = zukanCat === 'sled' ? SLED_NAMES : zukanCat === 'rocket' ? rocketNames : slingNames;
      const lv = activeBook ? activeBook.upgrades[zukanCat] : 1;
      updatePrefs({ cosmeticTier: { [zukanCat]: tier } });
      playUiTone(680, 0.06); renderDocks(true); renderZukan(); ensureRunEquipment();
      showToast(`🎨 見た目を「${names[tier - 1]}」に変更！（強さはLv.${lv}のまま）`, 1.8);
    }
  });

  // 設定モーダル
  ui.settingsBtn.onclick = (e) => { e.stopPropagation(); syncHud(); ui.settingsModal.classList.remove('sk5-hidden'); };
  ui.settingsCloseBtn.onclick = (e) => { e.stopPropagation(); ui.settingsModal.classList.add('sk5-hidden'); };
  ui.liteToggle.onchange = async () => { updatePrefs({ liteMode: ui.liteToggle.checked }); await applyGraphicsQualityChange(); };
  ui.calmToggle.onchange = async () => { updatePrefs({ calmMode: ui.calmToggle.checked }); await applyGraphicsQualityChange(); };
  ui.leftToggle.onchange = () => { updatePrefs({ leftHanded: ui.leftToggle.checked }); syncHud(); };
  if (ui.ghostToggle) ui.ghostToggle.onchange = () => { updatePrefs({ showGhost: ui.ghostToggle.checked }); syncHud(); };

  ui.loadRetryBtn.onclick = async () => {
    ui.loadTitle.textContent = '北の雪旅 v5 を読み込み中…';
    ui.loadRetry.classList.add('sk5-hidden');
    await Promise.all([loadHomePortrait(), prepareStage(currentStageId)]);
  };

  window.addEventListener('resize', () => syncCanvasSize(false));
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => requestAnimationFrame(() => syncCanvasSize(false))).observe(stageEl);
  syncCanvasSize(true);

  // ===== メインループ（唯一のRAF） =====
  const checkRelease=releaseHint(ui.stageBrief,()=>mode==='home'&&activeBook&&!pauseActive&&!isBuying&&!isSettling&&!pendingRetryCtx&&portraitDragId===null&&!anyModalOpen())
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    if(mode==='home') checkRelease(now)
    syncCanvasSize(false);
    const rawMs = lastTs ? (now - lastTs) : 0;
    lastTs = now;
    const dt = rawMs > 0 ? Math.min(0.1, rawMs / 1000) : 0;
    const tSec = now * 0.001;
    landImpact = Math.max(0, landImpact - dt * 7);

    if (mode === 'home') {
      if (homePortrait) {
        const outfit = prefs.charMode !== 'bare';
        homePortrait.update(isCalm() ? 0 : tSec, { outfit, angle: care.open?-.08:portraitAngle, blink: !isCalm() });
        const undo=care.open?animateCare(homePortrait,care.motion,isCalm()||matchMedia('(prefers-reduced-motion: reduce)').matches,now):null;
        try{renderer.render(homePortrait.scene, homePortrait.camera)}finally{undo?.()}
      }
    } else if (mode === 'aim' && rider && sling && rig && face && art) {
      const stretch = currentPull.power, dir = currentPull.aim;
      rider.update(idleRide, { pull: stretch, time: tSec, impact: 0 });
      if (stretch > 0) {
        rider.node.position.x -= dir * stretch * 0.52;
        rider.node.position.z += stretch * 2.21;
      }
      face.pose(tSec);
      rig.update(idleRide, stretch, dir, true);
      art.update(idleRide, dt, { rider, idle: true, pull: stretch, aim: dir });
      renderer.render(runScene, runCamera);
    } else if (mode === 'run' && sim && ride && rider && sling && rig && face && art && !pauseActive) {
      const keySteer = (keyR ? 1 : 0) - (keyL ? 1 : 0);
      const steer = steerPointerId !== null ? currentSteer : keySteer;
      const v = sim.frame(dt, steer);
      lastView = v;

      const c = getCourse(currentStageId);
      treatMarker.update(drop,ride,c,isCalm());
      gemMarker.update(gemDrop,ride,c,isCalm());
      ghostRec?.record(ride);
      if (activeGhost) {
        const gs = sampleGhost(activeGhost, v.tick);
        ghostMesh.update(gs, v.seconds);
        if (gs && ui.ghostGap) {
          const diff = Math.round(v.d - gs.d);
          ui.ghostGap.textContent = diff >= 0 ? `👻 +${diff}m 先行` : `👻 ${diff}m 追走`;
          ui.ghostGap.classList.toggle('behind', diff < 0);
        }
      }
      const stretch = releasePull * Math.max(0, 1 - v.d / 2.6) ** 2;
      rider.update(v, { pull: stretch, time: v.seconds, impact: landImpact });
      if (stretch > 0) {
        rider.node.position.x -= releaseAim * stretch * 0.52;
        rider.node.position.z += stretch * 2.21;
      }
      face.pose(v.seconds);
      rig.update(v, stretch, releaseAim, false);
      art.update(v, dt, { rider, idle: false, pull: stretch, aim: releaseAim });
      if (mode === 'run' && v.status === 'run') soundMixer?.update(v);
      else soundMixer?.stop();

      if (currentStageId >= 2 && showTraffic) {
        const text = advice(c, v);
        const row = c.traffic?.[v.nextTraffic];
        const crossing = !c.brink && !c.magnet && !c.glass && Boolean(text) && (currentStageId < 13 || Boolean(row && text.startsWith(row.label)));
        showTraffic(v, crossing);
        if (crossing && warnedCrossing !== v.nextTraffic) {
          soundMixer?.signal('crossing');
          warnedCrossing = v.nextTraffic;
        }
        if (ui.warning.textContent !== text) ui.warning.textContent = text;
      }

      if (!passedBest && prevBest >= 30 && prevBest < c.goal && v.d > prevBest) {
        passedBest = true; showToast(`🚩 自己ベスト ${prevBest}m 突破！`, 1.7);
      }

      ui.speed.textContent = `${Math.round(3.6 * pace(v.v))} km/h`;
      const runCoins = prize({ ...v, status: v.d >= c.goal ? 'goal' : 'stop' }, activeBook?.records?.[currentStageId]).coins;
      if (runCoins !== lastRunCoins) {
        lastRunCoins = runCoins;
        if (ui.runFishVal) ui.runFishVal.textContent = `+${runCoins.toLocaleString('ja-JP')}`;
      }
      const sl = v.air ? { text: '☁ 空中', cls: '' } : (SURFACE_LABELS[v.surface] || SURFACE_LABELS.snow);
      ui.surface.textContent = sl.text;
      ui.surface.className = `sk5-metric ${sl.cls}`;
      const pct = Math.min(100, Math.round((v.d / c.goal) * 100));
      ui.vFill.style.height = `${pct}%`;
      ui.vKnob.style.bottom = `${pct}%`;
      ui.vKnob.textContent = `${pct}%`;
      ui.vDist.textContent = `${formatDistance(v.d, c.goal, v.status === 'goal')}m`;

      renderer.render(runScene, runCamera);

      if (activeProbe && dt > 0 && v.d > 3) {
        activeProbe.sample(dt, ride, v, rider.node, runCamera, stageEl.clientHeight || 844);
      }
      if (benchActive && rawMs > 0) {
        benchFrames.push({ ms: rawMs, calls: renderer.info.render.calls, tris: renderer.info.render.triangles });
        if (ride.d >= benchTargetD || ride.status !== 'run' || (now - benchStartTs) > 9500) {
          finishBenchSummary();
        }
      }
      if (qaRec && qaRec.active) qaRec.sample(rawMs, v);
    } else if (mode === 'crash' && ride && rider && face) {
      const c = getCourse(currentStageId);
      crashAnim.elapsed += dt;
      let backZ = 0, hopY = 0;
      if (crashAnim.elapsed > 0.08) {
        const u = Math.min(1, (crashAnim.elapsed - 0.08) / 0.52);
        backZ = (1 - Math.pow(1 - u, 3)) * 1.4;
        hopY = Math.sin(Math.min(1, u * 1.2) * Math.PI) * 0.58;
      }
      const curD = Math.max(0, crashAnim.d - backZ);
      rider.node.position.set(crashAnim.x, Math.max(c.ground(curD, crashAnim.x), crashAnim.y + hopY), -curD);
      const head = rider.seal.getObjectByName('Head');
      if (head) head.rotation.set(0.15, Math.sin(crashAnim.elapsed * 16) * 0.45, Math.cos(crashAnim.elapsed * 16) * 0.25);
      if (head && rider.partner === 'smile') rider.seal.getObjectByName('Goggles').rotation.copy(head.rotation);
      dizzyGroup.visible = crashAnim.elapsed > 0.08;
      dizzyGroup.position.set(rider.node.position.x, rider.node.position.y + 1.55, rider.node.position.z);
      dizzyGroup.rotation.y = crashAnim.elapsed * 7.5;
      renderer.render(runScene, runCamera);
      if (qaRec && qaRec.active) qaRec.sample(rawMs, lastView || ride);
      if (crashAnim.elapsed >= 0.64) {
        if (qaRec && qaRec.active) qaRec.finish();
        showResult(ride);
      }
    } else if (mode === 'fall' && ride && rider) {
      fallAnim.elapsed += dt;
      fallAnim.y += fallAnim.dy * dt;
      fallAnim.dy -= 24 * dt;
      rider.node.position.set(fallAnim.x, fallAnim.y, -fallAnim.d - fallAnim.elapsed * 3.5);
      rider.node.rotation.x += dt * 4.2;
      rider.node.rotation.z += dt * 3.4 * fallAnim.spin;
      dizzyGroup.visible = false;
      renderer.render(runScene, runCamera);
      if (qaRec && qaRec.active) qaRec.sample(rawMs, lastView || ride);
      if (fallAnim.elapsed >= 0.68) {
        if (qaRec && qaRec.active) qaRec.finish();
        showResult(ride);
      }
    } else if (mode === 'postgoal' && ride && rider) {
      postGoalTimer -= dt;
      rider.node.position.z -= 6 * dt;
      renderer.render(runScene, runCamera);
      if (qaRec && qaRec.active) qaRec.sample(rawMs, lastView || ride);
      if (postGoalTimer <= 0) {
        if (qaRec && qaRec.active) qaRec.finish();
        showResult(ride);
      }
    } else if (mode === 'result') {
      renderer.render(runScene, runCamera);
    }

    if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) ui.toast.classList.add('sk5-hidden'); }
  }

  function finishBenchSummary() {
    benchActive = false;
    const msArr = benchFrames.map((f) => f.ms).sort((a, b) => a - b);
    const maxCalls = Math.max(0, ...benchFrames.map((f) => f.calls));
    const maxTris = Math.max(0, ...benchFrames.map((f) => f.tris));
    const rows = activeProbe ? activeProbe.rows() : [];
    const uphill = rows.filter((r) => r.d >= 115 && r.d <= 220 && r.air === 0);
    let maxD2ScreenPx = 0, screenRev = 0, prevDS = 0, maxGapMm = 0;
    for (let i = 0; i < uphill.length; i++) {
      maxGapMm = Math.max(maxGapMm, Math.abs(uphill[i].gap) * 1000);
      if (i >= 1) {
        const ds = uphill[i].screenY - uphill[i - 1].screenY;
        if (i >= 2 && Math.abs(ds) > 0.08 && Math.abs(prevDS) > 0.08 && Math.sign(ds) !== Math.sign(prevDS)) screenRev++;
        prevDS = ds;
      }
      if (i >= 2) maxD2ScreenPx = Math.max(maxD2ScreenPx, Math.abs(uphill[i].screenY - 2 * uphill[i - 1].screenY + uphill[i - 2].screenY));
    }
    const outEl = document.getElementById('sk5QaOut');
    if (outEl) {
      outEl.textContent = JSON.stringify({
        stage: currentStageId,
        quality: isLite() ? 'lite' : 'full',
        dpr: +renderer.getPixelRatio().toFixed(2),
        samples: msArr.length,
        medianMs: msArr.length ? +msArr[Math.floor(msArr.length * 0.5)].toFixed(2) : null,
        p95Ms: msArr.length ? +msArr[Math.min(msArr.length - 1, Math.floor(msArr.length * 0.95))].toFixed(2) : null,
        p99Ms: msArr.length ? +msArr[Math.min(msArr.length - 1, Math.floor(msArr.length * 0.99))].toFixed(2) : null,
        maxMs: msArr.length ? +msArr[msArr.length - 1].toFixed(2) : null,
        over33ms: msArr.filter((m) => m > 33.4).length,
        maxDrawCalls: maxCalls,
        maxTriangles: maxTris,
        uphillMaxGapMm: +maxGapMm.toFixed(4),
        uphillMaxD2ScreenYPx: +maxD2ScreenPx.toFixed(3),
        uphillScreenYReversals: screenRev,
        memory: { g: renderer.info.memory.geometries, t: renderer.info.memory.textures }
      }, null, 2);
    }
    enterHome();
  }

  // ===== QA 検証フック（?qa=1 のみ・通常プレイには存在しない） =====
  if (IS_QA) {
    const out = document.getElementById('sk5QaOut');
    document.getElementById('qa5Hide').onclick = () => document.getElementById('sk5QaPanel').classList.add('sk5-hidden');

    function measureRiderProjection() {
      rider.node.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(rider.node);
      const wp = new THREE.Vector3();
      const H = stageEl.clientHeight || 844;
      let minY = 9, maxY = -9, minX = 9, maxX = -9;
      for (const x of [box.min.x, box.max.x])
        for (const y of [box.min.y, box.max.y])
          for (const z of [box.min.z, box.max.z]) {
            wp.set(x, y, z).project(runCamera);
            minY = Math.min(minY, wp.y); maxY = Math.max(maxY, wp.y);
            minX = Math.min(minX, wp.x); maxX = Math.max(maxX, wp.x);
          }
      return {
        minNdcY: +minY.toFixed(3),
        pxFromBottom: +(((minY + 1) * 0.5) * H).toFixed(1),
        minNdcX: +minX.toFixed(3),
        maxNdcX: +maxX.toFixed(3)
      };
    }

    function makeYokoDriver(planName, fireAt = Infinity) {
      const path = yokohamaPlans[planName] || [];
      let j = 0;
      return {
        DT, ground: yokohamaPhysics.ground,
        step(st, steer, fire, emit) {
          while (j < path.length - 1 && st.d >= path[j][0]) j++;
          const [to, x] = path[j] ?? [0, 0], [from, prev] = path[j - 1] ?? [0, 0];
          const look = Math.min(1, Math.max(0, (st.d + Math.max(2, 0.30 * st.v) - from) / Math.max(1, to - from)));
          const target = prev + (x - prev) * look;
          const s = path.length ? Math.min(1, Math.max(-1, (target - st.x - 0.125 * st.dx) * 0.29)) : 0;
          yokohamaPhysics.step(st, s, st.d >= fireAt, emit);
        }
      };
    }

    async function runStageBench(stId) {
      await prepareStage(stId);
      benchActive = true; benchFrames = []; benchStartTs = performance.now();
      benchTargetD = stId === 1 ? 235 : 320;
      const c = getCourse(stId);
      const drv = stId === 1
        ? yokohamaShowcase('east')
        : stId === 2
          ? northDriver(c, northRoutes[2].chapel, northDemos.chapel[2])
          : stId === 3
            ? northDriver(c, northRoutes[3].passage, northDemos.passage[2])
            : northDriver(c, northRoutes[4].canyon, northDemos.canyon[2]);
      const lv = stId === 1 ? 10 : stId === 2 ? 12 : 20;
      launchRide(1, 0, { customUpgrades: { slingshot: lv, sled: lv === 10 ? 11 : lv, income: 1, rocket: lv }, recordRun: false, physicsDriver: drv });
      out.textContent = `Stage ${stId} 実走計測中 (${isLite() ? 'lite' : 'full'})...`;
    }

    document.getElementById('qa5Bench1').onclick = () => runStageBench(1);
    document.getElementById('qa5Bench2').onclick = () => runStageBench(2);
    document.getElementById('qa5Bench3').onclick = () => runStageBench(3);
    document.getElementById('qa5Bench4').onclick = () => runStageBench(4);

    document.getElementById('qa5Switch20').onclick = async () => {
      await prepareStage(1);
      renderer.render(runScene, runCamera);
      const before = { g: renderer.info.memory.geometries, t: renderer.info.memory.textures };
      const order = [...Array.from({length:19},(_,i)=>(i+1)%cities.length+1), 1];
      for (const stId of order) {
        await prepareStage(stId);
        renderer.render(runScene, runCamera);
      }
      const after = { g: renderer.info.memory.geometries, t: renderer.info.memory.textures };
      enterHome();
      out.textContent = JSON.stringify({ switches: order.length, quality: isLite() ? 'lite' : 'full', before, after }, null, 2);
    };

    document.getElementById('qa5Books').onclick = async () => {
      // 完全隔離のメモリストレージのみ使用（実 localStorage への書込・削除・消去は 0 回を計測保証）
      const spy = { setItem: 0, removeItem: 0, clear: 0 };
      const origSet = Storage.prototype.setItem;
      const origRemove = Storage.prototype.removeItem;
      const origClear = Storage.prototype.clear;
      Storage.prototype.setItem = function (...a) { if (this === window.localStorage) spy.setItem++; return origSet.apply(this, a); };
      Storage.prototype.removeItem = function (...a) { if (this === window.localStorage) spy.removeItem++; return origRemove.apply(this, a); };
      Storage.prototype.clear = function (...a) { if (this === window.localStorage) spy.clear++; return origClear.apply(this, a); };

      const res = {};
      try {
        const fakeV4Clear = JSON.stringify({ schema: 1, revision: 3, coins: 250, diamonds: 4, upgrades: { slingshot: 4, sled: 5, income: 2, rocket: 2 }, best: 800, bestBells: 5, finishes: 2, bestTicks: 3400 });
        const fakeV4Contradict = JSON.stringify({ schema: 1, coins: 100, diamonds: 0, upgrades: { slingshot: 1, sled: 8, income: 1, rocket: 1 }, best: 100, bestBells: 0, finishes: 1, bestTicks: 4300 });
        const mem = createMemoryStorage({
          seal_sled_city_shiokaze_trial_v4: fakeV4Clear,
          seal_sled_city_shiokaze_trial_v3: fakeV4Contradict,
          seal_sled_city_shiokaze_trial_v2: '{}'
        });

        // 1. 作成＆段階解放（1→2→3）＆横浜再走で2/3が閉じないこと
        let b1 = await changeBook(1, null, { type: 'create', name: 'テスト旅' }, mem);
        b1 = await changeBook(1, b1, { type: 'finish', ride: { stageId: 1, status: 'goal', d: 800, bells: 5, fish: 2, tick: 3600, s: stats(b1.upgrades) } }, mem);
        res.unlockS2 = unlocked(2, b1.records) && !unlocked(3, b1.records);
        b1 = await changeBook(1, b1, { type: 'finish', ride: { stageId: 2, status: 'goal', d: 1100, bells: 4, fish: 1, tick: 4800, s: stats(b1.upgrades) } }, mem);
        res.unlockS3 = unlocked(3, b1.records);
        b1 = await changeBook(1, b1, { type: 'finish', ride: { stageId: 1, status: 'stop', d: 150.83, bells: 0, fish: 0, tick: 900, s: stats(b1.upgrades) } }, mem);
        res.replayS1KeepsS3 = unlocked(3, b1.records) && b1.records[1].bestTicks === 3600;

        // 2. 残高テスト（購入後の総残高減少）
        const coinsBeforeBuy = b1.coins;
        const priceSl = cost('slingshot', b1.upgrades.slingshot);
        b1 = await changeBook(1, b1, { type: 'buy', item: 'slingshot' }, mem);
        res.buyDeductOk = b1.coins === coinsBeforeBuy - priceSl && b1.upgrades.slingshot === 2;

        // 3. 旧版コピー正常＆異常拒否（矛盾100m/finishes=1、空オブジェクト{}を拒否）
        const adapted = adaptLegacyToBookData('seal_sled_city_shiokaze_trial_v4', '引継テスト', mem);
        const b2 = await changeBook(2, null, { type: 'restore', data: adapted }, mem);
        res.copyV4Ok = b2.coins === 250 && b2.diamonds === 4 && unlocked(2, b2.records);
        let contradictRejected = false;
        try { adaptLegacyToBookData('seal_sled_city_shiokaze_trial_v3', '矛盾テスト', mem); } catch { contradictRejected = true; }
        let emptyRejected = false;
        try { adaptLegacyToBookData('seal_sled_city_shiokaze_trial_v2', '空テスト', mem); } catch { emptyRejected = true; }
        res.legacyInvalidRejected = contradictRejected && emptyRejected;

        // 4. バックアップ書き出し→削除名前不一致拒否→一致削除→空き枠3へ復元
        const backupJson = exportBookJson(b1);
        let mismatchRejected = false;
        try { await changeBook(1, b1, { type: 'erase', typed: 'ちがう名前' }, mem); } catch { mismatchRejected = true; }
        res.eraseMismatchBlocked = mismatchRejected && readBook(1, mem) !== null;
        await changeBook(1, b1, { type: 'erase', typed: 'テスト旅' }, mem);
        res.eraseExactOk = readBook(1, mem) === null && readBook(2, mem) !== null;
        const parsed = parseBookBackup(backupJson);
        const b3 = await changeBook(3, null, { type: 'restore', data: parsed.data }, mem);
        res.restoreToSlot3Ok = b3.name === 'テスト旅' && b3.coins === b1.coins && unlocked(3, b3.records);

        // 5. 破損枠保護＆途中例外でも実 localStorage は無変更
        mem.setItem('seal_sled_city_north5_book_1', '{corrupt');
        const slots = inspectAllSlots(mem);
        res.corruptProtected = slots[0].status === 'corrupt' && mem.getItem('seal_sled_city_north5_book_1') === '{corrupt';
      } finally {
        Storage.prototype.setItem = origSet;
        Storage.prototype.removeItem = origRemove;
        Storage.prototype.clear = origClear;
      }
      res.realLocalStorageWrites = spy.setItem;
      res.realLocalStorageRemoves = spy.removeItem;
      res.realLocalStorageClears = spy.clear;
      out.textContent = JSON.stringify(res, null, 2);
    };

    document.getElementById('qa5SimSaveErr').onclick = async () => {
      if (!activeBook || activeSlot === null) { out.textContent = '先に冒険の書を開いてください'; return; }
      if (currentStageId !== 1) await prepareStage(1);
      qaFailNextFinish = true;
      const fakeGoal = {
        ...getCourse(1).start(activeBook.upgrades, 1, 0),
        status: 'goal', d: 800, tick: 4410, bells: 5, fish: 1, cause: null, _recordRun: true
      };
      prevBest = activeBook.records[1].best;
      prevBestTicks = activeBook.records[1].bestTicks;
      ride = fakeGoal;
      showResult(fakeGoal);
      out.textContent = '横浜初クリア(800m/4410tick/鐘5/魚1)の保存失敗(QuotaExceededError)を再現中';
    };

    async function recordStageClip({ stageId, startD, endD, sled, rocket, lv, drvFactory, fileName, maxSec = 15 }) {
      await prepareStage(stageId);
      await ensureRunEquipment({ stageId, sled, rocket, slingshot: 6, bare: false });
      const c = getCourse(stageId);
      const drv = drvFactory(c);
      launchRide(1, 0, { customUpgrades: { slingshot: lv, sled: lv === 10 ? 11 : lv, income: 1, rocket: lv }, recordRun: false, physicsDriver: drv });
      let v = lastView;
      for (let k = 0; k < 6000 && ride.status === 'run' && ride.d < startD; k++) {
        v = sim.frame(1 / 60, 0);
        rider.update(v, { pull: 0, time: v.seconds, impact: 0 });
        face.pose(v.seconds);
        rig.update(v, 0, 0, false);
        art.update(v, 1 / 60, { rider, idle: false, pull: 0, aim: 0 });
      }
      lastView = v;
      renderer.render(runScene, runCamera);

      const panel = document.getElementById('sk5QaPanel');
      panel.classList.add('sk5-hidden');
      const chunks = [];
      let rec = null;
      try {
        const stream = canvas.captureStream(30);
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
        rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 3200000 });
        rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        rec.start(100);
      } catch (err) { console.warn('MediaRecorder unavailable:', err); }

      const framesMs = [];
      let minPx = 9999, minNdcY = 9, minNdcX = 9, maxNdcX = -9, worstD = 0;
      const startWall = performance.now();

      function finish() {
        if (!qaRec || !qaRec.active) return;
        qaRec.active = false;
        const done = () => {
          panel.classList.remove('sk5-hidden');
          const sorted = [...framesMs].sort((a, b) => a - b);
          out.textContent = JSON.stringify({
            fileName, stageId, sled, rocket, quality: isLite() ? 'lite' : 'full',
            endD: +ride.d.toFixed(1), status: ride.status, cause: ride.cause,
            frames: sorted.length,
            medianMs: sorted.length ? +sorted[Math.floor(sorted.length * 0.5)].toFixed(2) : null,
            p95Ms: sorted.length ? +sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))].toFixed(2) : null,
            minNdcY: +minNdcY.toFixed(3),
            minPxFromBottom: +minPx.toFixed(1),
            worstD: +worstD.toFixed(1),
            ndcX: [+minNdcX.toFixed(3), +maxNdcX.toFixed(3)],
            bytes: chunks.reduce((s, x) => s + x.size, 0)
          }, null, 2);
        };
        if (rec && rec.state !== 'inactive') {
          rec.onstop = () => {
            const blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = fileName;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 5000);
            done();
          };
          rec.stop();
        } else done();
      }

      qaRec = {
        active: true,
        finish,
        sample(rawMs, curV) {
          if (rawMs > 0) framesMs.push(rawMs);
          if (mode === 'run') {
            const p = measureRiderProjection();
            if (p.pxFromBottom < minPx) { minPx = p.pxFromBottom; minNdcY = p.minNdcY; worstD = curV.d; }
            minNdcX = Math.min(minNdcX, p.minNdcX);
            maxNdcX = Math.max(maxNdcX, p.maxNdcX);
          }
          if (curV.d >= endD || (performance.now() - startWall) > maxSec * 1000) finish();
        }
      };
      lastTs = 0;
    }

    document.getElementById('qa5RecS1').onclick = () => recordStageClip({
      stageId: 1, startD: 452, endD: 505, sled: 5, rocket: 9, lv: 2,
      drvFactory: () => makeYokoDriver('westCut', Infinity),
      fileName: 'v5_s1_yokohama_460_500_stop.webm'
    });
    document.getElementById('qa5RecS2').onclick = () => recordStageClip({
      stageId: 2, startD: 600, endD: 1105, sled: 3, rocket: 6, lv: 20,
      drvFactory: (c) => northDriver(c, northRoutes[2].bay, northDemos.bay[2]),
      fileName: 'v5_s2_hakodate_bay_clear.webm', maxSec: 18
    });
    document.getElementById('qa5RecS2Fail').onclick = () => recordStageClip({
      stageId: 2, startD: 255, endD: 390, sled: 3, rocket: 6, lv: 12,
      drvFactory: (c) => {
        // 280mまでchapelルートで進み、330m市電踏切で進路をずらして衝突失敗を再現
        const base = northDriver(c, northRoutes[2].chapel, Infinity);
        return {
          DT: c.DT, ground: c.ground,
          step: (st, s, f, emit) => st.d < 290 ? base.step(st, s, f, emit) : c.step(st, 0.35, false, emit)
        };
      },
      fileName: 'v5_s2_hakodate_fail.webm', maxSec: 12
    });
    document.getElementById('qa5RecS3').onclick = () => recordStageClip({
      stageId: 3, startD: 350, endD: 980, sled: 6, rocket: 9, lv: 20,
      drvFactory: (c) => northDriver(c, northRoutes[3].passage, northDemos.passage[2]),
      fileName: 'v5_s3_sapporo_tunnels_clear.webm', maxSec: 20
    });
    document.getElementById('qa5RecS3Fail').onclick = () => recordStageClip({
      stageId: 3, startD: 560, endD: 730, sled: 6, rocket: 9, lv: 16,
      drvFactory: (c) => {
        // 600mまでflightルートで進み、656m連続車両交差点で直進衝突を再現
        const base = northDriver(c, northRoutes[3].flight, northDemos.flight[2]);
        return {
          DT: c.DT, ground: c.ground,
          step: (st, s, f, emit) => st.d < 610 ? base.step(st, s, f, emit) : c.step(st, -0.25, false, emit)
        };
      },
      fileName: 'v5_s3_sapporo_fail.webm', maxSec: 12
    });

    // 音声付き＋HUD合成＋成功例/失敗例連続収録（GPT独立評価用）
    async function recordStageShowcaseWithAudio(fileName, segments) {
      unlockAudio();
      if (audioCtx && audioCtx.state === 'suspended') await audioCtx.resume().catch(() => {});
      const panel = document.getElementById('sk5QaPanel');
      panel.classList.add('sk5-hidden');

      const W = 390, H = 844;
      const comp = document.createElement('canvas');
      comp.width = W; comp.height = H;
      const ctx = comp.getContext('2d');
      const vStream = comp.captureStream(30);
      const tracks = [...vStream.getVideoTracks()];
      const hasAudio = Boolean(qaAudioDest && qaAudioDest.stream.getAudioTracks().length);
      if (hasAudio) tracks.push(...qaAudioDest.stream.getAudioTracks());
      const mixed = new MediaStream(tracks);

      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')
          ? 'video/webm;codecs=vp8,opus'
          : 'video/webm';
      const chunks = [];
      const rec = new MediaRecorder(mixed, { mimeType: mime, videoBitsPerSecond: 3000000, audioBitsPerSecond: 128000 });
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
      rec.start(100);

      function drawSlate(title, subtitle, accent) {
        ctx.fillStyle = '#0e2236';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = accent;
        ctx.fillRect(28, H * 0.41, W - 56, 6);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px "Meiryo", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, W / 2, H * 0.47);
        ctx.fillStyle = '#cfeaff';
        ctx.font = 'bold 14px "Meiryo", system-ui, sans-serif';
        ctx.fillText(subtitle, W / 2, H * 0.52);
        ctx.textAlign = 'left';
      }

      function drawHudOverlay(seg, curV) {
        ctx.drawImage(canvas, 0, 0, W, H);
        const c = getCourse(seg.stageId);
        // トップバッジ（ステージ名＋成功/失敗ラベル）
        ctx.fillStyle = 'rgba(12, 28, 44, 0.84)';
        ctx.beginPath(); ctx.roundRect(10, 10, W - 20, 56, 12); ctx.fill();
        ctx.fillStyle = seg.isFail ? '#e54e35' : '#139675';
        ctx.beginPath(); ctx.roundRect(18, 18, 66, 22, 9); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px "Meiryo", system-ui, sans-serif';
        ctx.fillText(seg.isFail ? '失敗例' : '成功例', 31, 33);
        ctx.font = 'bold 13px "Meiryo", system-ui, sans-serif';
        ctx.fillText(seg.title, 92, 33);
        const kmh = Math.round(3.6 * pace(curV?.v || 0));
        const dist = formatDistance(curV?.d || 0, c.goal, curV?.status === 'goal');
        ctx.fillStyle = '#d4f2ff';
        ctx.font = 'bold 12px "Meiryo", system-ui, sans-serif';
        ctx.fillText(`${dist}m / ${c.goal}m   ${kmh} km/h   🔔${curV?.bells || 0}   🐟${curV?.fish || 0}`, 18, 56);
        if (ui.warning.textContent) {
          ctx.fillStyle = 'rgba(15, 34, 51, 0.88)';
          ctx.beginPath(); ctx.roundRect(24, 74, W - 48, 26, 12); ctx.fill();
          ctx.fillStyle = '#ffe39b';
          ctx.font = 'bold 12px "Meiryo", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(ui.warning.textContent, W / 2, 91);
          ctx.textAlign = 'left';
        }
        if (mode === 'result' && !ui.resModal.classList.contains('sk5-hidden')) {
          ctx.fillStyle = 'rgba(255, 252, 247, 0.94)';
          ctx.beginPath(); ctx.roundRect(26, H * 0.36, W - 52, 118, 18); ctx.fill();
          ctx.fillStyle = '#163042';
          ctx.font = 'bold 22px "Meiryo", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(ui.resHead.textContent, W / 2, H * 0.36 + 38);
          ctx.fillStyle = seg.isFail ? '#c43d27' : '#0f7a5c';
          ctx.font = 'bold 14px "Meiryo", system-ui, sans-serif';
          ctx.fillText(ui.resSub.textContent, W / 2, H * 0.36 + 66);
          ctx.fillStyle = '#365567';
          ctx.font = 'bold 12px "Meiryo", system-ui, sans-serif';
          ctx.fillText(ui.resHint.textContent.slice(0, 28), W / 2, H * 0.36 + 96);
          ctx.textAlign = 'left';
        }
      }

      const sleepMs = (ms) => new Promise((r) => setTimeout(r, ms));
      const summary = [];

      for (const seg of segments) {
        soundMixer?.stop();
        // タイトルスレート（0.9秒）
        const slateEnd = performance.now() + 900;
        while (performance.now() < slateEnd) {
          drawSlate(seg.title, seg.subtitle, seg.isFail ? '#e54e35' : '#139675');
          await sleepMs(33);
        }
        await prepareStage(seg.stageId);
        await ensureRunEquipment({ stageId: seg.stageId, sled: seg.sled, rocket: seg.rocket, slingshot: 6, bare: false });
        const c = getCourse(seg.stageId);
        const drv = seg.drvFactory(c);
        launchRide(1, 0, {
          customUpgrades: { slingshot: seg.lv, sled: seg.lv === 10 ? 11 : seg.lv, income: 1, rocket: seg.lv },
          recordRun: false,
          physicsDriver: drv
        });
        let v = lastView;
        for (let k = 0; k < 6000 && ride.status === 'run' && ride.d < seg.startD; k++) {
          v = sim.frame(1 / 60, 0);
          rider.update(v, { pull: 0, time: v.seconds, impact: 0 });
          face.pose(v.seconds);
          rig.update(v, 0, 0, false);
          art.update(v, 1 / 60, { rider, idle: false, pull: 0, aim: 0 });
        }
        lastView = v;
        renderer.render(runScene, runCamera);

        let minPx = 9999;
        const segStart = performance.now();
        await new Promise((resolve) => {
          let settled = false;
          const finishSeg = () => {
            if (settled) return;
            settled = true;
            qaRec = null;
            resolve();
          };
          qaRec = {
            active: true,
            finish() {
              // 結果画面を0.9秒映してから次セグメントへ
              const holdEnd = performance.now() + 900;
              const holdTick = () => {
                drawHudOverlay(seg, lastView || ride);
                if (performance.now() < holdEnd) requestAnimationFrame(holdTick);
                else finishSeg();
              };
              requestAnimationFrame(holdTick);
            },
            sample(rawMs, curV) {
              drawHudOverlay(seg, curV);
              if (mode === 'run') {
                const p = measureRiderProjection();
                if (p.pxFromBottom < minPx) minPx = p.pxFromBottom;
              }
              if (curV.d >= seg.endD || (performance.now() - segStart) > (seg.maxSec || 16) * 1000) {
                finishSeg();
              }
            }
          };
          lastTs = 0;
        });

        summary.push({
          title: seg.title,
          isFail: Boolean(seg.isFail),
          endD: +ride.d.toFixed(1),
          status: ride.status,
          cause: ride.cause,
          minPxFromBottom: minPx < 9000 ? +minPx.toFixed(1) : null
        });
      }

      soundMixer?.stop();
      await new Promise((resolve) => {
        rec.onstop = () => {
          const blob = new Blob(chunks, { type: rec.mimeType || 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url; a.download = fileName;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 5000);
          resolve();
        };
        rec.stop();
      });

      enterHome();
      panel.classList.remove('sk5-hidden');
      out.textContent = JSON.stringify({
        fileName, hasAudio, mime,
        bytes: chunks.reduce((s, x) => s + x.size, 0),
        segments: summary
      }, null, 2);
    }

    document.getElementById('qa5VidS1').onclick = () => recordStageShowcaseWithAudio(
      'v5_stage1_yokohama_audio.webm',
      [
        {
          stageId: 1, title: 'S1 横浜・潮風坂（高架下→完走）', subtitle: '370m看板→466m左高架下→800mゴール',
          isFail: false, startD: 345, endD: 805, sled: 5, rocket: 9, lv: 10, maxSec: 18,
          drvFactory: () => makeYokoDriver('westCut', 114)
        },
        {
          stageId: 1, title: 'S1 横浜・登坂減速〜停止（460-500m）', subtitle: 'Lv.2 最長装備での失速停止・見切れ確認',
          isFail: true, startD: 452, endD: 505, sled: 5, rocket: 9, lv: 2, maxSec: 12,
          drvFactory: () => makeYokoDriver('westCut', Infinity)
        },
        {
          stageId: 1, title: 'S1 横浜・木箱衝突（151m）', subtitle: '直進による木箱衝突失敗例',
          isFail: true, startD: 75, endD: 200, sled: 1, rocket: 1, lv: 1, maxSec: 8,
          drvFactory: () => ({ DT, ground: yokohamaPhysics.ground, step: (st, s, f, emit) => yokohamaPhysics.step(st, 0, false, emit) })
        }
      ]
    );

    document.getElementById('qa5VidS2').onclick = () => recordStageShowcaseWithAudio(
      'v5_stage2_hakodate_audio.webm',
      [
        {
          stageId: 2, title: 'S2 函館・雪灯り坂（完走）', subtitle: '667m市電ジャンプ越え→912m除雪車→1100mゴール',
          isFail: false, startD: 590, endD: 1105, sled: 3, rocket: 6, lv: 20, maxSec: 18,
          drvFactory: (c) => northDriver(c, northRoutes[2].bay, northDemos.bay[2])
        },
        {
          stageId: 2, title: 'S2 函館・市電衝突（330m）', subtitle: '330m市電踏切での衝突失敗例',
          isFail: true, startD: 220, endD: 360, sled: 3, rocket: 6, lv: 12, maxSec: 10,
          drvFactory: (c) => {
            const base = northDriver(c, northRoutes[2].chapel, Infinity);
            return { DT: c.DT, ground: c.ground, step: (st, s, f, emit) => st.d < 275 ? base.step(st, s, f, emit) : c.step(st, 0.6, false, emit) };
          }
        }
      ]
    );

    document.getElementById('qa5VidS3').onclick = () => recordStageShowcaseWithAudio(
      'v5_stage3_sapporo_audio.webm',
      [
        {
          stageId: 3, title: 'S3 札幌・白銀大通り（地下道＆連続車突破）', subtitle: '414m左地下道→3連炎→656m連続車越え→922m右地下道',
          isFail: false, startD: 355, endD: 970, sled: 6, rocket: 9, lv: 20, maxSec: 20,
          drvFactory: (c) => northDriver(c, northRoutes[3].passage, northDemos.passage[2])
        },
        {
          stageId: 3, title: 'S3 札幌・除雪車衝突（656m）', subtitle: '連続車両交差点での除雪車衝突失敗例',
          isFail: true, startD: 560, endD: 700, sled: 6, rocket: 9, lv: 16, maxSec: 10,
          drvFactory: (c) => {
            const base = northDriver(c, northRoutes[3].flight, northDemos.flight[2]);
            return { DT: c.DT, ground: c.ground, step: (st, s, f, emit) => st.d < 610 ? base.step(st, s, f, emit) : c.step(st, -0.25, false, emit) };
          }
        }
      ]
    );
  }

  // ===== 起動シーケンス =====
  await Promise.all([loadHomePortrait(), prepareStage(1)]);
  ui.loadModal.classList.add('sk5-hidden');

  // 前回開いていた有効な冒険の書があれば自動復帰、なければ3枠選択モーダルを表示
  const slots = inspectAllSlots();
  const preferred = prefs.lastSlot ? slots.find((s) => s.slot === prefs.lastSlot && s.status === 'ok') : null;
  if (preferred) {
    await selectBook(preferred.slot, preferred.book);
  } else {
    enterHome();
    openBooksModal(false);
  }

  requestAnimationFrame(tick);
}

initShiokazeV5();
