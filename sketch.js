// ==================== 第一關變數（2D p5.js 星辰試煉與星焰射擊） ====================
let characterSprite;
let walkSprite;
let magicSprite;
let magicEffectSprite;

let char2StopSprite;
let char2ActionSprite;

let bgImg;
let bgX = 0;

let characterX;
let isWalking = false;
let facingDirection = 1;
let isCasting = false;
let magicStartFrame = 0;
let magicDirection = 1;
let spaceIsDown = false;
let activeEffects = [];
let sparkParticles = [];

// 手機／平板觸控按鍵狀態
let touchLeftDown = false;
let touchRightDown = false;
let touchControlsBound = false;

// 第 3 關雙指縮放距離
let lastPinchDist = null;

const frameCountInSprite = 10;
const frameWidth = 139.5;
const frameHeight = 196;
const walkFrameCount = 9;
const walkFrameWidth = 1246 / walkFrameCount;
const walkFrameHeight = 198;
const magicFrameCount = 4;
const magicFrameWidth = 1039 / magicFrameCount;
const magicFrameHeight = 146;
const effectFrameCount = 5;
const effectFrameWidth = 740 / effectFrameCount;
const effectFrameHeight = 19;

const char2StopFrameCount = 8;
const char2StopFrameWidth = 699 / char2StopFrameCount;
const char2StopFrameHeight = 190;
const char2ActionFrameCount = 16;
const char2ActionFrameWidth = 2171 / char2ActionFrameCount;
const char2ActionFrameHeight = 171;

const framesPerStep = 8;

// 關卡狀態：1 = 星辰注音+星焰射擊，2 = 互動自然科學實驗台，3 = 3D 極光星夜集章
let currentLevel = 1;
let isQuizAllSolved = false;
let fireShotsUsed = 0;
const requiredFireShots = 3;
let lockedFireWarningTimer = 0;
let isLevel1Cleared = false;
let level1To2Timer = 0;
let isMovementLockedByQuiz = false;

let currentQuestionIndex = 0;

const level1Quizzes = [
  {
    question: "星辰試煉 1：「蝴蝶」的正確注音是哪一個？",
    options: [
      { label: "A", text: "ㄏㄨˊ ㄉㄧㄝˊ" },
      { label: "B", text: "ㄈㄨˊ ㄉㄧㄝˊ" },
      { label: "C", text: "ㄏㄨˊ ㄊㄧㄝˊ" }
    ],
    answerIndex: 0
  },
  {
    question: "星辰試煉 2：「蜘蛛」的正確注音是哪一個？",
    options: [
      { label: "A", text: "ㄗ ㄗㄨ" },
      { label: "B", text: "ㄓ ㄓㄨ" },
      { label: "C", text: "ㄓ ㄗㄨ" }
    ],
    answerIndex: 1
  },
  {
    question: "星辰試煉 3：「蝙蝠」的正確注音是哪一個？",
    options: [
      { label: "A", text: "ㄅㄧㄢ ㄈㄨˇ" },
      { label: "B", text: "ㄆㄧㄢ ㄈㄨˊ" },
      { label: "C", text: "ㄅㄧㄢ ㄈㄨˊ" }
    ],
    answerIndex: 2
  }
];

let selectedOptionIndex = null;
let isCurrentQuestionSolved = false;
let isQuizPanelVisible = false;
let optionHitBoxes = [];
let nextActionHitBox = null;

// ==================== 第二關變數（互動自然科學實驗台） ====================
let sciLabIndex = 0;
let sciLabCompleted = [false, false, false];
let isLevel2Cleared = false;

let iceMeltProgress = 0;
let isHeatingIce = false;

let torchProximity = 0.25;
let lightTargetHit = false;

let magnetPushActive = false;
let magnetRepelOffset = 0;

let sciTabHitBoxes = [];
let sciBtnPrimaryHitBox = null;
let sciBtnSecondaryHitBox = null;
let sciBtnNextLabHitBox = null;
let sciBtnEnterLevel3HitBox = null;

// ==================== 第三關變數（3D Three.js 極光星夜集章） ====================
let scene, camera, renderer;
let clock;
let viewSize = 26;
let pitchDeg = 45;
let yawRad = Math.PI / 4;
let isLeftDragging = false;
let prevMouseX = 0;
let prevMouseY = 0;
let raycaster, mouseNDC;
let labelHitboxes = [];
let currentQuizSpot = null;
let gameStarted = false;
let endingTriggered = false;
let confettiParticles = [];
let level3Initialized = false;
let level3EventsBound = false;

let adventurerName = "星焰旅人";

let audioCtx = null;
let masterGain = null;
let bgmTimerId = null;
let bgmVolume = 0.4;
let bgmStepIndex = 0;

const bgmMelodyNotes = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 880.00, 698.46,
  523.25, 659.25, 783.99, 1046.50,
  783.99, 659.25, 587.33, 0
];

const bgmBassNotes = [
  130.81, 0, 196.00, 0,
  146.83, 0, 220.00, 0,
  130.81, 0, 196.00, 0,
  196.00, 0, 146.83, 0
];

// ==================== 原創自訂美術與特效繪製 ====================
function hasValidImage(img) {
  return img && img.width && img.width > 1;
}

function drawCustomLevel1Background(offsetX, drawW, drawH) {
  // 原創極光紫金夜空＋火山島背景
  for (let y = 0; y < drawH; y += 4) {
    const t = y / Math.max(1, drawH);
    const r = lerp(24, 91, pow(t, 1.25));
    const g = lerp(20, 46, pow(t, 1.1));
    const b = lerp(68, 122, t);
    fill(r, g, b);
    noStroke();
    rect(offsetX, y, drawW, 5);
  }

  // 柔和極光帶
  noStroke();
  fill(52, 211, 153, 45);
  ellipse(offsetX + drawW * 0.35, drawH * 0.24, drawW * 0.55, drawH * 0.14);
  fill(167, 139, 250, 45);
  ellipse(offsetX + drawW * 0.72, drawH * 0.28, drawW * 0.5, drawH * 0.14);

  // 遠月與遠山
  fill(253, 230, 138, 195);
  ellipse(offsetX + drawW * 0.78, drawH * 0.26, drawH * 0.16, drawH * 0.16);

  fill(30, 27, 75, 190);
  beginShape();
  vertex(offsetX, drawH * 0.72);
  vertex(offsetX + drawW * 0.24, drawH * 0.45);
  vertex(offsetX + drawW * 0.52, drawH * 0.64);
  vertex(offsetX + drawW * 0.82, drawH * 0.43);
  vertex(offsetX + drawW, drawH * 0.72);
  vertex(offsetX + drawW, drawH);
  vertex(offsetX, drawH);
  endShape(CLOSE);

  // 苔原草地與深岩層
  fill(20, 83, 45);
  rect(offsetX, drawH * 0.7, drawW, drawH * 0.3);
  fill(15, 23, 42);
  rect(offsetX, drawH * 0.76, drawW, drawH * 0.24);
}

function drawCustomHeroCharacter(x, y, scaleFactor, dir, walking, casting) {
  push();
  translate(x, y);
  scale(dir, 1);

  const bob = walking ? sin(frameCount * 0.35) * 6 * scaleFactor : sin(frameCount * 0.08) * 2.5 * scaleFactor;
  const legSwing = walking ? sin(frameCount * 0.35) * 14 * scaleFactor : 0;

  // 雙腿
  stroke(15, 23, 42);
  strokeWeight(max(3, 7 * scaleFactor));
  line(-12 * scaleFactor, 38 * scaleFactor, (-14 + legSwing) * scaleFactor, 76 * scaleFactor);
  line(12 * scaleFactor, 38 * scaleFactor, (14 - legSwing) * scaleFactor, 76 * scaleFactor);

  // 星焰披風
  noStroke();
  fill(casting ? color(245, 158, 11) : color(139, 92, 246));
  beginShape();
  vertex(-8 * scaleFactor, -16 * scaleFactor + bob);
  vertex(-46 * scaleFactor, (18 + sin(frameCount * 0.25) * 6) * scaleFactor + bob);
  vertex(-18 * scaleFactor, 44 * scaleFactor + bob);
  endShape(CLOSE);

  // 身體法袍
  fill(49, 46, 129);
  stroke(250, 204, 21);
  strokeWeight(max(2, 2.5 * scaleFactor));
  rectMode(CENTER);
  rect(0, 12 * scaleFactor + bob, 40 * scaleFactor, 52 * scaleFactor, 12 * scaleFactor);

  // 頭部與星冠
  fill(254, 243, 199);
  ellipse(0, -34 * scaleFactor + bob, 46 * scaleFactor, 42 * scaleFactor);

  fill(casting ? color(250, 204, 21) : color(249, 115, 22));
  beginShape();
  vertex(-24 * scaleFactor, -40 * scaleFactor + bob);
  vertex(-14 * scaleFactor, -72 * scaleFactor + bob);
  vertex(0, -56 * scaleFactor + bob);
  vertex(14 * scaleFactor, -76 * scaleFactor + bob);
  vertex(24 * scaleFactor, -40 * scaleFactor + bob);
  endShape(CLOSE);

  // 眼睛
  fill(15, 23, 42);
  noStroke();
  ellipse(10 * scaleFactor, -32 * scaleFactor + bob, 6 * scaleFactor, 8 * scaleFactor);

  // 施法星焰核心
  if (casting) {
    fill(251, 146, 60, 215);
    ellipse(36 * scaleFactor, 4 * scaleFactor + bob, 30 * scaleFactor, 30 * scaleFactor);
    fill(254, 249, 195);
    ellipse(36 * scaleFactor, 4 * scaleFactor + bob, 15 * scaleFactor, 15 * scaleFactor);
  }

  pop();
}

function drawCustomStarTotem(x, y, scaleFactor, activeNear) {
  push();
  translate(x, y);

  const pulse = activeNear ? sin(frameCount * 0.22) * 5 * scaleFactor : sin(frameCount * 0.08) * 2 * scaleFactor;

  // 圖騰底座光圈
  noStroke();
  fill(activeNear ? color(250, 204, 21, 120) : color(56, 189, 248, 75));
  ellipse(0, 74 * scaleFactor, 66 * scaleFactor, 16 * scaleFactor);

  // 星辰圖騰柱身
  fill(30, 41, 59);
  stroke(activeNear ? color(250, 204, 21) : color(125, 211, 252));
  strokeWeight(max(2, 3 * scaleFactor));
  rectMode(CENTER);
  rect(0, 12 * scaleFactor, 36 * scaleFactor, 116 * scaleFactor, 10 * scaleFactor);

  // 發光星晶核心
  fill(activeNear ? color(250, 204, 21) : color(52, 211, 153));
  noStroke();
  ellipse(0, -14 * scaleFactor + pulse, 22 * scaleFactor, 22 * scaleFactor);
  ellipse(0, 24 * scaleFactor - pulse * 0.6, 16 * scaleFactor, 16 * scaleFactor);

  // 頂端星冠
  fill(250, 204, 21);
  beginShape();
  vertex(-22 * scaleFactor, -46 * scaleFactor);
  vertex(0, -76 * scaleFactor + pulse);
  vertex(22 * scaleFactor, -46 * scaleFactor);
  endShape(CLOSE);

  pop();
}

function spawnFireSparks(x, y, dir, scaleFactor) {
  for (let i = 0; i < 10; i++) {
    sparkParticles.push({
      x: x,
      y: y,
      vx: dir * random(3.5, 8.5) * scaleFactor + random(-1.5, 1.5),
      vy: random(-3.2, 3.2) * scaleFactor,
      size: random(4, 9) * scaleFactor,
      life: 24,
      maxLife: 24,
      color: random([color(250, 204, 21), color(249, 115, 22), color(254, 249, 195)])
    });
  }
}

function updateAndDrawSparks() {
  for (let i = sparkParticles.length - 1; i >= 0; i--) {
    const sp = sparkParticles[i];
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.life--;

    push();
    noStroke();
    const alpha = map(sp.life, 0, sp.maxLife, 0, 230);
    fill(red(sp.color), green(sp.color), blue(sp.color), alpha);
    ellipse(sp.x, sp.y, sp.size, sp.size);
    pop();

    if (sp.life <= 0) {
      sparkParticles.splice(i, 1);
    }
  }
}

function drawCustomFireballEffect(x, y, scaleFactor, dir) {
  push();
  translate(x, y);
  scale(dir, 1);
  noStroke();
  fill(234, 88, 12, 165);
  ellipse(0, 0, 56 * scaleFactor, 26 * scaleFactor);
  fill(250, 204, 21, 225);
  ellipse(9 * scaleFactor, 0, 38 * scaleFactor, 17 * scaleFactor);
  fill(254, 249, 195);
  ellipse(16 * scaleFactor, 0, 18 * scaleFactor, 9 * scaleFactor);
  pop();
}

// ==================== 同步 Body 關卡/觸控狀態 ====================
function syncBodyModeClasses() {
  if (currentLevel === 1) {
    document.body.classList.add('level1-touch');
  } else {
    document.body.classList.remove('level1-touch');
  }
}

function triggerLevel1FireAttack() {
  if (currentLevel !== 1 || isLevel1Cleared) return;
  const introEl = document.getElementById('intro-screen');
  if (introEl && !introEl.classList.contains('hidden')) return;

  if (!isQuizAllSolved) {
    lockedFireWarningTimer = 90;
  } else if (!isCasting) {
    isCasting = true;
    magicStartFrame = frameCount;
    magicDirection = facingDirection;
  }
}

function bindTouchControlsL1() {
  if (touchControlsBound) return;
  touchControlsBound = true;

  const leftBtn = document.getElementById('touch-left-btn');
  const rightBtn = document.getElementById('touch-right-btn');
  const fireBtn = document.getElementById('touch-fire-btn');

  if (leftBtn) {
    const startLeft = (e) => {
      e.preventDefault();
      e.stopPropagation();
      touchLeftDown = true;
      leftBtn.classList.add('active');
      if (!isMovementLockedByQuiz) {
        facingDirection = -1;
        isWalking = true;
      }
    };
    const endLeft = (e) => {
      e.preventDefault();
      touchLeftDown = false;
      leftBtn.classList.remove('active');
    };
    leftBtn.addEventListener('pointerdown', startLeft);
    leftBtn.addEventListener('pointerup', endLeft);
    leftBtn.addEventListener('pointercancel', endLeft);
    leftBtn.addEventListener('pointerleave', endLeft);
  }

  if (rightBtn) {
    const startRight = (e) => {
      e.preventDefault();
      e.stopPropagation();
      touchRightDown = true;
      rightBtn.classList.add('active');
      if (!isMovementLockedByQuiz) {
        facingDirection = 1;
        isWalking = true;
      }
    };
    const endRight = (e) => {
      e.preventDefault();
      touchRightDown = false;
      rightBtn.classList.remove('active');
    };
    rightBtn.addEventListener('pointerdown', startRight);
    rightBtn.addEventListener('pointerup', endRight);
    rightBtn.addEventListener('pointercancel', endRight);
    rightBtn.addEventListener('pointerleave', endRight);
  }

  if (fireBtn) {
    const onFireDown = (e) => {
      e.preventDefault();
      e.stopPropagation();
      fireBtn.classList.add('active');
      triggerLevel1FireAttack();
    };
    const onFireUp = (e) => {
      e.preventDefault();
      fireBtn.classList.remove('active');
    };
    fireBtn.addEventListener('pointerdown', onFireDown);
    fireBtn.addEventListener('pointerup', onFireUp);
    fireBtn.addEventListener('pointercancel', onFireUp);
    fireBtn.addEventListener('pointerleave', onFireUp);
  }

  // 第 3 關雙指捏合縮放（支援手機／平板）
  document.addEventListener('touchstart', (e) => {
    if (currentLevel === 3 && gameStarted && e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastPinchDist = Math.hypot(dx, dy);
    }
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (currentLevel === 3 && gameStarted && e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (lastPinchDist && lastPinchDist > 0) {
        const diff = lastPinchDist - dist;
        viewSize = constrain(viewSize + diff * 0.06, 10, 60);
        updateCameraPosition();
      }
      lastPinchDist = dist;
    }
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) {
      lastPinchDist = null;
    }
  }, { passive: true });
}

// ==================== 音效、灑花與開場／結尾流程函式 ====================
function applyBgmGain() {
  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(bgmVolume * 0.16, audioCtx.currentTime, 0.03);
  }
}

function initBackgroundMusic() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = bgmVolume * 0.16;
    masterGain.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  applyBgmGain();
  if (!bgmTimerId) {
    bgmTimerId = setInterval(() => {
      playBgmStep();
    }, 340);
  }
}

function playBgmStep() {
  if (!audioCtx || !masterGain || bgmVolume <= 0 || audioCtx.state !== 'running') return;
  const now = audioCtx.currentTime;
  const melodyFreq = bgmMelodyNotes[bgmStepIndex % bgmMelodyNotes.length];
  const bassFreq = bgmBassNotes[bgmStepIndex % bgmBassNotes.length];

  if (melodyFreq > 0) {
    const osc = audioCtx.createOscillator();
    const noteGain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(melodyFreq, now);
    noteGain.gain.setValueAtTime(0.0001, now);
    noteGain.gain.exponentialRampToValueAtTime(0.45, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    osc.connect(noteGain);
    noteGain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  if (bassFreq > 0) {
    const bassOsc = audioCtx.createOscillator();
    const bassGain = audioCtx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(bassFreq, now);
    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.exponentialRampToValueAtTime(0.35, now + 0.03);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
    bassOsc.connect(bassGain);
    bassGain.connect(masterGain);
    bassOsc.start(now);
    bassOsc.stop(now + 0.33);
  }

  bgmStepIndex++;
}

function playCheerAndFanfareSound() {
  initBackgroundMusic();
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  const now = audioCtx.currentTime;
  const effectScale = bgmVolume > 0 ? Math.max(0.35, bgmVolume) : 0.35;

  const fanfareNotes = [
    { freq: 523.25, time: 0.0, dur: 0.18 },
    { freq: 659.25, time: 0.16, dur: 0.18 },
    { freq: 783.99, time: 0.32, dur: 0.18 },
    { freq: 1046.50, time: 0.50, dur: 0.75 }
  ];

  fanfareNotes.forEach((n) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(n.freq, now + n.time);
    gain.gain.setValueAtTime(0.0001, now + n.time);
    gain.gain.exponentialRampToValueAtTime(0.28 * effectScale, now + n.time + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.time + n.dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + n.time);
    osc.stop(now + n.time + n.dur + 0.02);
  });

  const cheerChord = [523.25, 659.25, 783.99, 1046.5];
  cheerChord.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.92, now + 0.45 + idx * 0.03);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.03, now + 1.1);
    gain.gain.setValueAtTime(0.0001, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.1 * effectScale, now + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now + 0.45);
    osc.stop(now + 1.9);
  });

  const bufferSize = Math.floor(audioCtx.sampleRate * 2.0);
  const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const t = i / audioCtx.sampleRate;
    const clapPulse = 0.55 + 0.45 * Math.sin(t * 28) * Math.cos(t * 17);
    output[i] = (Math.random() * 2 - 1) * clapPulse;
  }

  const whiteNoise = audioCtx.createBufferSource();
  whiteNoise.buffer = noiseBuffer;

  const bandpass = audioCtx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.value = 1200;
  bandpass.Q.value = 0.8;

  const clapGain = audioCtx.createGain();
  clapGain.gain.setValueAtTime(0.0001, now + 0.35);
  clapGain.gain.exponentialRampToValueAtTime(0.24 * effectScale, now + 0.6);
  clapGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.3);

  whiteNoise.connect(bandpass);
  bandpass.connect(clapGain);
  clapGain.connect(audioCtx.destination);
  whiteNoise.start(now + 0.35);
  whiteNoise.stop(now + 2.35);
}

function spawnConfettiBurst(count = 140) {
  const palette = [
    '#a78bfa', '#facc15', '#34d399', '#38bdf8',
    '#f472b6', '#fb923c', '#2dd4bf', '#c084fc'
  ];
  for (let i = 0; i < count; i++) {
    confettiParticles.push({
      x: random(width * 0.1, width * 0.9),
      y: random(-height * 0.35, -10),
      vx: random(-2.2, 2.2),
      vy: random(2.4, 5.6),
      w: random(8, 14),
      h: random(5, 10),
      angle: random(TWO_PI),
      vAngle: random(-0.14, 0.14),
      color: random(palette)
    });
  }
}

function updateAndDrawConfetti() {
  if (confettiParticles.length === 0) return;

  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    const p = confettiParticles[i];
    p.x += p.vx + Math.sin(frameCount * 0.06 + i) * 0.6;
    p.y += p.vy;
    p.angle += p.vAngle;

    push();
    translate(p.x, p.y);
    rotate(p.angle);
    noStroke();
    fill(p.color);
    rectMode(CENTER);
    rect(0, 0, p.w, p.h, 2);
    pop();

    if (p.y > height + 30) {
      confettiParticles.splice(i, 1);
    }
  }
}

function startAdventureFromIntro() {
  const nameInput = document.getElementById('intro-player-name');
  const slider = document.getElementById('intro-bgm-slider');
  const volLabel = document.getElementById('intro-bgm-label');

  if (slider) {
    const pct = Number(slider.value);
    if (!Number.isNaN(pct)) {
      bgmVolume = pct / 100;
      if (volLabel) volLabel.textContent = `${pct}%`;
    }
  }

  const rawName = nameInput ? nameInput.value.trim() : '';
  adventurerName = rawName || '星焰旅人';
  if (nameInput) nameInput.value = adventurerName;

  initBackgroundMusic();
  resetStateToLevel1(false);
}

function restartGameFromCertificate() {
  resetStateToLevel1(true);
}

function bindIntroScreenEvents() {
  bindTouchControlsL1();

  const nameInput = document.getElementById('intro-player-name');
  const slider = document.getElementById('intro-bgm-slider');
  const volLabel = document.getElementById('intro-bgm-label');
  const startBtn = document.getElementById('intro-start-btn');
  const certEndBtn = document.getElementById('cert-end-btn');

  if (slider && volLabel && !slider.dataset.bound) {
    slider.dataset.bound = '1';
    slider.addEventListener('input', () => {
      const pct = Number(slider.value);
      bgmVolume = pct / 100;
      volLabel.textContent = `${pct}%`;
      applyBgmGain();
    });
  }

  if (startBtn && !startBtn.dataset.bound) {
    startBtn.dataset.bound = '1';
    startBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      startAdventureFromIntro();
    });
  }

  if (nameInput && !nameInput.dataset.bound) {
    nameInput.dataset.bound = '1';
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        startAdventureFromIntro();
      }
    });
  }

  if (certEndBtn && !certEndBtn.dataset.bound) {
    certEndBtn.dataset.bound = '1';
    certEndBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      restartGameFromCertificate();
    });
  }
}

// 重置關卡狀態；showIntroScreen = true 時回到最一開始的開場畫面
function resetStateToLevel1(showIntroScreen = false) {
  endingTriggered = false;
  currentQuizSpot = null;
  confettiParticles = [];
  sparkParticles = [];
  gameStarted = false;
  currentLevel = 1;
  touchLeftDown = false;
  touchRightDown = false;

  document.body.classList.remove('level3-active');
  document.body.classList.remove('ending-mode');
  syncBodyModeClasses();

  const certOverlay = document.getElementById('certificate-overlay');
  if (certOverlay) {
    certOverlay.classList.remove('show');
  }

  const introEl = document.getElementById('intro-screen');
  if (showIntroScreen) {
    document.body.classList.remove('game-playing');
    document.body.classList.remove('level1-touch');
    if (introEl) introEl.classList.remove('hidden');
  } else {
    document.body.classList.add('game-playing');
    if (introEl) introEl.classList.add('hidden');
  }

  bgX = 0;
  characterX = (typeof width !== 'undefined' && width > 0) ? (width * 2) / 3 : 600;
  isWalking = false;
  facingDirection = 1;
  isCasting = false;
  activeEffects = [];
  isQuizAllSolved = false;
  fireShotsUsed = 0;
  lockedFireWarningTimer = 0;
  isLevel1Cleared = false;
  level1To2Timer = 0;
  isMovementLockedByQuiz = false;
  currentQuestionIndex = 0;
  selectedOptionIndex = null;
  isCurrentQuestionSolved = false;
  isQuizPanelVisible = false;

  sciLabIndex = 0;
  sciLabCompleted = [false, false, false];
  isLevel2Cleared = false;
  iceMeltProgress = 0;
  isHeatingIce = false;
  torchProximity = 0.25;
  lightTargetHit = false;
  magnetPushActive = false;
  magnetRepelOffset = 0;

  if (typeof resetAllStampsAndPlayer === 'function') {
    resetAllStampsAndPlayer();
  }
  if (typeof stampSpots !== 'undefined' && Array.isArray(stampSpots)) {
    const customNames = [
      '✨ 極光燈塔',
      '🌙 星月碼頭',
      '💎 紫晶觀測站',
      '🔥 餘燼祭壇',
      '🧭 銀河羅盤'
    ];
    stampSpots.forEach((spot, idx) => {
      if (customNames[idx]) {
        spot.labelText = customNames[idx];
      }
      spot.completed = false;
      spot.wrongAttempt = false;
      if (spot.ringMat) spot.ringMat.color.setHex(0xa78bfa);
      if (spot.fillMat) spot.fillMat.color.setHex(0xfacc15);
    });
  }

  const titleEl = document.getElementById('spot-title');
  const descEl = document.getElementById('spot-desc');
  const quizBox = document.getElementById('quiz-box');
  const feedback = document.getElementById('quiz-feedback');
  const ansInput = document.getElementById('quiz-answer');
  if (titleEl) titleEl.textContent = '探索極光星夜秘境';
  if (descEl) descEl.textContent = '拖曳旋轉視角、上下調整俯視角、雙指縮放；點擊星夜地標或地面讓旅人前往集章！';
  if (quizBox) quizBox.style.display = 'none';
  if (feedback) feedback.textContent = '';
  if (ansInput) ansInput.value = '';
}

function triggerEndingCelebration() {
  endingTriggered = true;
  document.body.classList.add('ending-mode');

  const nameEl = document.getElementById('cert-player-name');
  const dateEl = document.getElementById('cert-date');
  if (nameEl) nameEl.textContent = `${adventurerName} 同學`;
  if (dateEl) {
    const today = new Date();
    dateEl.textContent = `${today.getFullYear()} 年 ${today.getMonth() + 1} 月 ${today.getDate()} 日`;
  }

  const certOverlay = document.getElementById('certificate-overlay');
  if (certOverlay) {
    certOverlay.classList.add('show');
  }

  spawnConfettiBurst(160);
  playCheerAndFanfareSound();
}

function initLevel3ThreeScene() {
  if (level3Initialized) return;
  level3Initialized = true;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1e1b4b);
  scene.fog = new THREE.FogExp2(0x1e1b4b, 0.007);

  clock = new THREE.Clock();

  camera = new THREE.PerspectiveCamera(45, windowWidth / windowHeight, 0.1, 1000);
  updateCameraPosition();

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(windowWidth, windowHeight);
  renderer.domElement.classList.add('three-canvas');
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  raycaster = new THREE.Raycaster();
  mouseNDC = new THREE.Vector2();

  setupLights();
  buildWorld(scene);
  bindUIEvents();
}

function enterLevel2ScienceLab() {
  if (currentLevel === 2) return;
  currentLevel = 2;
  touchLeftDown = false;
  touchRightDown = false;
  activeEffects = [];
  sparkParticles = [];
  isCasting = false;
  cursor(ARROW);
  syncBodyModeClasses();

  sciLabIndex = 0;
  sciLabCompleted = [false, false, false];
  isLevel2Cleared = false;

  iceMeltProgress = 0;
  isHeatingIce = false;

  torchProximity = 0.25;
  lightTargetHit = false;

  magnetPushActive = false;
  magnetRepelOffset = 0;
}

function enterLevel3DynamicIsland() {
  if (currentLevel === 3) return;
  currentLevel = 3;
  touchLeftDown = false;
  touchRightDown = false;
  cursor(ARROW);
  syncBodyModeClasses();

  document.body.classList.add('level3-active');
  document.body.classList.remove('ending-mode');
  endingTriggered = false;
  gameStarted = true;

  initBackgroundMusic();
  initLevel3ThreeScene();
  if (typeof resetAllStampsAndPlayer === 'function') {
    resetAllStampsAndPlayer();
  }
  if (clock) {
    clock.start();
  }
}

function bindUIEvents() {
  if (level3EventsBound) return;
  level3EventsBound = true;

  const certEndBtn = document.getElementById('cert-end-btn');
  if (certEndBtn && !certEndBtn.dataset.bound) {
    certEndBtn.dataset.bound = '1';
    certEndBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      restartGameFromCertificate();
    });
  }

  const submitBtn = document.getElementById('quiz-submit');
  const answerInput = document.getElementById('quiz-answer');
  if (submitBtn && answerInput) {
    submitBtn.addEventListener('click', checkMathAnswer);
    answerInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        checkMathAnswer();
      }
    });
  }
}

function handleEnterSpot(spot) {
  if (!gameStarted || endingTriggered) return;

  const titleEl = document.getElementById('spot-title');
  const descEl = document.getElementById('spot-desc');
  const quizBox = document.getElementById('quiz-box');
  const qText = document.getElementById('quiz-question');
  const feedback = document.getElementById('quiz-feedback');
  const ansInput = document.getElementById('quiz-answer');

  const isNewSpot = !currentQuizSpot || currentQuizSpot.id !== spot.id;
  currentQuizSpot = spot;

  titleEl.textContent = `極光地標 ${spot.labelText}`;
  descEl.textContent = spot.desc;

  if (spot.completed) {
    spot.ringMat.color.setHex(0x34d399);
    spot.fillMat.color.setHex(0x10b981);
    quizBox.style.display = 'none';
  } else {
    quizBox.style.display = 'block';
    qText.textContent = `星夜謎題：${spot.problem.text}`;

    if (isNewSpot) {
      ansInput.value = '';
      feedback.textContent = spot.wrongAttempt
        ? '答錯囉請再試一次'
        : '請輸入正確整數答案即可點亮星徽！';
      feedback.style.color = spot.wrongAttempt ? '#dc2626' : '#0369a1';
    }
  }
}

function checkMathAnswer() {
  if (!currentQuizSpot) return;
  const ansInput = document.getElementById('quiz-answer');
  const feedback = document.getElementById('quiz-feedback');
  const quizBox = document.getElementById('quiz-box');
  const userVal = Number(ansInput.value);

  if (ansInput.value.trim() === '' || Number.isNaN(userVal)) {
    feedback.textContent = '請先輸入數字答案！';
    feedback.style.color = '#d97706';
    return;
  }

  if (userVal === currentQuizSpot.problem.answer) {
    currentQuizSpot.completed = true;
    currentQuizSpot.wrongAttempt = false;
    currentQuizSpot.ringMat.color.setHex(0x34d399);
    currentQuizSpot.fillMat.color.setHex(0x10b981);
    feedback.textContent = '恭喜答對!';
    feedback.style.color = '#15803d';
    quizBox.style.display = 'none';

    const allCompleted = stampSpots.length > 0 && stampSpots.every((s) => s.completed);
    if (allCompleted && !endingTriggered) {
      setTimeout(() => {
        triggerEndingCelebration();
      }, 450);
    }
  } else {
    currentQuizSpot.wrongAttempt = true;
    currentQuizSpot.ringMat.color.setHex(0xf43f5e);
    currentQuizSpot.fillMat.color.setHex(0xfb7185);
    feedback.textContent = '答錯囉請再試一次';
    feedback.style.color = '#dc2626';
  }
}

function setupLights() {
  const hemiLight = new THREE.HemisphereLight(0xc4b5fd, 0x34d399, 0.78);
  hemiLight.position.set(0, 50, 0);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfef08a, 0.95);
  dirLight.position.set(25, 40, 20);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  const d = 30;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.camera.near = 1;
  dirLight.shadow.camera.far = 100;
  dirLight.shadow.bias = -0.0005;
  scene.add(dirLight);
}

function updateCameraPosition() {
  const pitchRad = THREE.MathUtils.degToRad(pitchDeg);
  const radius = viewSize * 1.35;
  const horizDist = radius * Math.cos(pitchRad);
  const vertDist = Math.max(2.5, radius * Math.sin(pitchRad));
  const camX = horizDist * Math.cos(yawRad);
  const camZ = horizDist * Math.sin(yawRad);
  camera.position.set(camX, vertDist, camZ);
  camera.lookAt(0, 0, 0);
}

function projectToScreen(x, y, z) {
  const vec = new THREE.Vector3(x, y, z);
  vec.project(camera);
  return {
    x: (vec.x * 0.5 + 0.5) * width,
    y: (-vec.y * 0.5 + 0.5) * height,
    visible: vec.z < 1
  };
}

function drawTopLeftProgress() {
  const collected = stampSpots.filter((s) => s.completed).length;
  const total = stampSpots.length;
  const allDone = total > 0 && collected === total;

  push();
  rectMode(CORNER);
  stroke(167, 139, 250);
  strokeWeight(1.5);
  fill(30, 27, 75, 240);
  rect(16, 16, 294, allDone ? 86 : 62, 14);

  noStroke();
  fill(254, 240, 138);
  textSize(15);
  textStyle(BOLD);
  textAlign(LEFT, TOP);
  text(`${adventurerName}｜極光星徽：${collected} / ${total}`, 30, 26);

  fill(226, 232, 240);
  textSize(12);
  textStyle(NORMAL);
  text(allDone ? '極光星徽已全數點亮，恭喜制霸！' : '點擊星夜膠囊或地面前往解鎖星徽', 30, 48);

  if (allDone) {
    fill(52, 211, 153);
    textSize(13);
    textStyle(BOLD);
    text('★ 極光星夜秘境全制霸完成！ ★', 30, 68);
  }
  pop();
}

function drawCapsuleLabels() {
  labelHitboxes = [];

  const certOverlay = document.getElementById('certificate-overlay');
  if (endingTriggered || (certOverlay && certOverlay.classList.contains('show'))) {
    return;
  }

  stampSpots.forEach((spot) => {
    const pos = projectToScreen(spot.x, 1.5, spot.z);
    if (!pos.visible) return;

    push();
    rectMode(CORNER);
    textSize(13);
    textStyle(BOLD);
    const labelStr = spot.completed ? `★ ${spot.labelText}` : spot.labelText;
    const textW = textWidth(labelStr);
    const pillW = textW + 26;
    const pillH = 28;
    const pillX = pos.x - pillW / 2;
    const pillY = pos.y - pillH / 2;

    stroke(spot.completed ? color(52, 211, 153) : color(167, 139, 250));
    strokeWeight(1.5);
    fill(30, 27, 75, 242);
    rect(pillX, pillY, pillW, pillH, pillH / 2);

    noStroke();
    fill(spot.completed ? color(110, 231, 183) : color(254, 249, 195));
    textAlign(CENTER, CENTER);
    text(labelStr, pos.x, pos.y + 0.5);
    pop();

    labelHitboxes.push({
      x: pillX,
      y: pillY,
      w: pillW,
      h: pillH,
      spot: spot
    });
  });
}

// ==================== p5.js 生命週期（第 1 關 / 第 2 關 / 第 3 關） ====================
function preload() {
  characterSprite = loadImage("1/stop/stop.png");
  walkSprite = loadImage("1/walk/walk.png");
  magicSprite = loadImage("1/magic/magic.png");
  magicEffectSprite = loadImage("1/magic_effect/magic_effect.png");

  char2StopSprite = loadImage("2/stop/stop.png");
  char2ActionSprite = loadImage("2/action/action.png");

  bgImg = loadImage("bg/3.png");
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  imageMode(CENTER);
  rectMode(CORNER);
  characterX = (width * 2) / 3;
  frameRate(60);
  bindIntroScreenEvents();
  syncBodyModeClasses();
}

function draw() {
  rectMode(CORNER);

  if (currentLevel === 3 && level3Initialized) {
    clear();
    const deltaTime = clock.getDelta();
    if (gameStarted) {
      updatePlayerAndSpots(deltaTime, handleEnterSpot);
    }
    updateMovers(deltaTime);
    renderer.render(scene, camera);
    if (gameStarted) {
      drawCapsuleLabels();
      drawTopLeftProgress();
    }
    updateAndDrawConfetti();
    return;
  }

  if (currentLevel === 2) {
    drawLevel2ScienceLab();
    return;
  }

  drawLevel1();
}

// ==================== 第二關：動手操作的互動自然科學實驗台 ====================
function updateScienceLabPhysics() {
  if (sciLabIndex === 0) {
    if (isHeatingIce && iceMeltProgress < 100) {
      iceMeltProgress = min(100, iceMeltProgress + 0.8);
    }
    if (iceMeltProgress >= 100 && !sciLabCompleted[0]) {
      sciLabCompleted[0] = true;
      isHeatingIce = false;
    }
  }

  if (sciLabIndex === 1) {
    if (torchProximity >= 0.78 && !sciLabCompleted[1]) {
      sciLabCompleted[1] = true;
      lightTargetHit = true;
    }
  }

  if (sciLabIndex === 2) {
    if (magnetPushActive) {
      magnetRepelOffset = lerp(magnetRepelOffset, 1, 0.12);
      if (magnetRepelOffset > 0.82 && !sciLabCompleted[2]) {
        sciLabCompleted[2] = true;
      }
    } else {
      magnetRepelOffset = lerp(magnetRepelOffset, 0, 0.12);
    }
  }

  if (sciLabCompleted.every(Boolean)) {
    isLevel2Cleared = true;
  }
}

function drawLevel2ScienceLab() {
  updateScienceLabPhysics();

  sciTabHitBoxes = [];
  sciBtnPrimaryHitBox = null;
  sciBtnSecondaryHitBox = null;
  sciBtnNextLabHitBox = null;
  sciBtnEnterLevel3HitBox = null;

  rectMode(CORNER);

  for (let y = 0; y < height; y++) {
    const t = y / Math.max(1, height);
    stroke(lerp(224, 186, t), lerp(242, 230, t), lerp(254, 253, t));
    line(0, y, width, y);
  }

  push();
  rectMode(CORNER);

  const layoutW = constrain(width * 0.9, 320, 760);
  const layoutX = width / 2 - layoutW / 2;

  const headerY = 12;
  const headerH = 104;
  const doneCount = sciLabCompleted.filter(Boolean).length;

  fill(15, 23, 42, 236);
  stroke(56, 189, 248);
  strokeWeight(2);
  rect(layoutX, headerY, layoutW, headerH, 14);

  noStroke();
  fill(125, 211, 252);
  textAlign(LEFT, TOP);
  textSize(width < 560 ? 13 : 16);
  textStyle(BOLD);
  text(`【第 2 關】科學實驗台（${doneCount}/3）｜${adventurerName}`, layoutX + 14, headerY + 11);

  fill(226, 232, 240);
  textSize(11.5);
  textStyle(NORMAL);
  text("點擊操作實驗裝置觀察科學現象，完成 3 項實驗前往第 3 關！", layoutX + 14, headerY + 34);

  const labNames = ["1. 冰塊", "2. 影子", "3. 磁鐵"];
  const tabGap = 6;
  const tabW = (layoutW - 28 - tabGap * 2) / 3;
  const tabY = headerY + 60;
  const tabH = 30;

  for (let i = 0; i < 3; i++) {
    const lx = layoutX + 14 + i * (tabW + tabGap);
    const ok = sciLabCompleted[i];
    fill(ok ? color(34, 197, 94) : (i === sciLabIndex ? color(2, 132, 199) : color(51, 65, 85)));
    noStroke();
    rect(lx, tabY, tabW, tabH, 8);

    fill(255);
    textSize(12);
    textStyle(BOLD);
    textAlign(CENTER, CENTER);
    text(`${labNames[i]} ${ok ? "✓" : ""}`, lx + tabW / 2, tabY + tabH / 2 + 0.5);

    sciTabHitBoxes.push({ index: i, x: lx, y: tabY, w: tabW, h: tabH });
  }

  const stageX = layoutX;
  const stageY = headerY + headerH + 12;
  const stageW = layoutW;
  const stageH = max(340, height - stageY - 16);

  fill(255, 255, 255, 250);
  stroke(2, 132, 199);
  strokeWeight(2.5);
  rect(stageX, stageY, stageW, stageH, 18);

  const centerX = stageX + stageW / 2;
  const benchY = stageY + stageH * 0.58;

  if (sciLabIndex === 0) {
    drawIceMeltingExperiment(stageX, stageY, stageW, stageH, centerX, benchY);
  } else if (sciLabIndex === 1) {
    drawShadowExperiment(stageX, stageY, stageW, stageH, centerX, benchY);
  } else {
    drawMagnetRepelExperiment(stageX, stageY, stageW, stageH, centerX, benchY);
  }

  const hoveringClickable =
    sciTabHitBoxes.some(isHit) ||
    isHit(sciBtnPrimaryHitBox) ||
    isHit(sciBtnSecondaryHitBox) ||
    isHit(sciBtnNextLabHitBox) ||
    isHit(sciBtnEnterLevel3HitBox);
  cursor(hoveringClickable ? HAND : ARROW);

  pop();
}

function drawIceMeltingExperiment(stageX, stageY, stageW, stageH, centerX, benchY) {
  rectMode(CORNER);
  noStroke();
  fill(2, 132, 199);
  textAlign(LEFT, TOP);
  textSize(13.5);
  textStyle(BOLD);
  text("實驗一：物態變化・冰塊融化實驗", stageX + 18, stageY + 14);

  fill(15, 23, 42);
  textSize(13.5);
  textStyle(NORMAL);
  text("任務：按下「🔥 點擊開始加熱」，把冰塊融化成 100% 的水！", stageX + 18, stageY + 36);

  const lineW = min(240, stageW - 56);
  fill(148, 163, 184);
  rect(centerX - lineW / 2, benchY, lineW, 10, 5);

  const waterW = map(iceMeltProgress, 0, 100, 14, min(180, lineW * 0.78));
  fill(56, 189, 248, 195);
  noStroke();
  ellipse(centerX, benchY - 2, waterW, 16);

  const iceSize = map(iceMeltProgress, 0, 100, 74, 0);
  if (iceSize > 2) {
    push();
    translate(centerX, benchY - iceSize / 2 - 3);
    fill(186, 230, 253, 235);
    stroke(2, 132, 199);
    strokeWeight(2);
    rectMode(CENTER);
    rect(0, 0, iceSize, iceSize, 11);
    rectMode(CORNER);
    pop();
  }

  if (isHeatingIce && iceMeltProgress < 100) {
    for (let i = -2; i <= 2; i++) {
      const flicker = sin(frameCount * 0.35 + i) * 5;
      fill(i % 2 === 0 ? color(249, 115, 22) : color(250, 204, 21));
      noStroke();
      ellipse(centerX + i * 18, benchY + 20 + flicker, 16, 24);
    }
  }

  const barW = min(240, stageW - 48);
  const barX = centerX - barW / 2;
  const barY = benchY + 38;
  fill(226, 232, 240);
  noStroke();
  rect(barX, barY, barW, 15, 7.5);
  fill(14, 165, 233);
  rect(barX, barY, (barW * iceMeltProgress) / 100, 15, 7.5);

  fill(15, 23, 42);
  textAlign(CENTER, TOP);
  textSize(12.5);
  textStyle(BOLD);
  text(`融化進度：${floor(iceMeltProgress)}%（固態冰 ➔ 液態水）`, centerX, barY + 20);

  const btnY = stageY + stageH - 54;
  if (!sciLabCompleted[0]) {
    const bw = min(200, stageW - 36);
    const bx = centerX - bw / 2;
    fill(isHeatingIce ? color(234, 88, 12) : color(2, 132, 199));
    rect(bx, btnY, bw, 40, 10);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(14);
    text(isHeatingIce ? "🔥 加熱融化中..." : "🔥 點擊開始加熱", bx + bw / 2, btnY + 20);
    sciBtnPrimaryHitBox = { x: bx, y: btnY, w: bw, h: 40 };
  } else {
    drawNextLabOrLevel3Button(centerX, btnY, stageW, "✓ 冰塊完全融化！進行實驗二 ➔");
  }
}

function drawShadowExperiment(stageX, stageY, stageW, stageH, centerX, benchY) {
  rectMode(CORNER);
  noStroke();
  fill(2, 132, 199);
  textAlign(LEFT, TOP);
  textSize(13.5);
  textStyle(BOLD);
  text("實驗二：光與影子・靠近光源影子變大", stageX + 18, stageY + 14);

  fill(15, 23, 42);
  textSize(13.5);
  textStyle(NORMAL);
  text("任務：按「🔦 靠近物體」，把右邊牆上的影子放大到超過目標線！", stageX + 18, stageY + 36);

  const wallX = stageX + stageW - 36;
  const objX = centerX + min(24, stageW * 0.05);
  const minTorchX = stageX + 24;
  const maxTorchX = max(minTorchX + 20, objX - 42);
  const torchX = map(torchProximity, 0, 1, minTorchX, maxTorchX);

  stroke(100, 116, 139);
  strokeWeight(4);
  line(wallX, benchY - 115, wallX, benchY);

  const targetShadowH = 88;
  stroke(22, 163, 74);
  strokeWeight(2);
  drawingContext.setLineDash([6, 6]);
  line(wallX - 36, benchY - targetShadowH, wallX, benchY - targetShadowH);
  drawingContext.setLineDash([]);

  const shadowH = map(torchProximity, 0, 1, 38, 104);
  fill(254, 240, 138, 125);
  noStroke();
  beginShape();
  vertex(torchX + 12, benchY - 50);
  vertex(wallX, benchY - shadowH);
  vertex(wallX, benchY);
  vertex(torchX + 12, benchY - 34);
  endShape(CLOSE);

  fill(30, 41, 59, 215);
  rect(wallX - 8, benchY - shadowH, 8, shadowH, 3);

  fill(239, 68, 68);
  rect(objX - 9, benchY - 52, 18, 52, 4);

  push();
  rectMode(CORNER);
  translate(torchX, benchY - 42);
  fill(15, 23, 42);
  rect(-12, -8, 24, 16, 4);
  fill(250, 204, 21);
  rect(9, -11, 6, 22, 3);
  pop();

  noStroke();
  fill(15, 23, 42);
  textAlign(CENTER, TOP);
  textSize(12);
  textStyle(BOLD);
  text(`靠近：${round(torchProximity * 100)}%｜影子高：${round(shadowH)}px`, centerX, benchY + 14);

  const btnY = stageY + stageH - 54;
  if (!sciLabCompleted[1]) {
    const gap = 8;
    const bw = min(155, (stageW - 44 - gap) * 0.6);
    const bw2 = min(100, (stageW - 44 - gap) * 0.4);
    const totalW = bw + bw2 + gap;
    const bx = centerX - totalW / 2;

    fill(2, 132, 199);
    rect(bx, btnY, bw, 40, 10);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(13);
    text("🔦 靠近物體", bx + bw / 2, btnY + 20);
    sciBtnPrimaryHitBox = { x: bx, y: btnY, w: bw, h: 40 };

    const bx2 = bx + bw + gap;
    fill(100, 116, 139);
    rect(bx2, btnY, bw2, 40, 10);
    fill(255);
    text("↩️ 拉遠", bx2 + bw2 / 2, btnY + 20);
    sciBtnSecondaryHitBox = { x: bx2, y: btnY, w: bw2, h: 40 };
  } else {
    drawNextLabOrLevel3Button(centerX, btnY, stageW, "✓ 影子成功放大！進行實驗三 ➔");
  }
}

function drawMagnetRepelExperiment(stageX, stageY, stageW, stageH, centerX, benchY) {
  rectMode(CORNER);
  noStroke();
  fill(2, 132, 199);
  textAlign(LEFT, TOP);
  textSize(13.5);
  textStyle(BOLD);
  text("實驗三：磁鐵特性・同極相斥推開", stageX + 18, stageY + 14);

  fill(15, 23, 42);
  textSize(13.5);
  textStyle(NORMAL);
  text("任務：按下「🧲 推近 N 極測試排斥」，觀察兩塊磁鐵同極互相推開！", stageX + 18, stageY + 36);

  const padX = 20;
  const lineLeft = stageX + padX;
  const lineRight = stageX + stageW - padX;
  const usableW = lineRight - lineLeft;

  stroke(148, 163, 184);
  strokeWeight(4);
  line(lineLeft, benchY, lineRight, benchY);

  const magW = min(74, usableW * 0.24);
  const maxTravel = max(24, usableW - magW * 2 - 20);
  const repelSpan = min(96, maxTravel);
  const leftMagX = centerX - repelSpan * 0.45 - magW * 0.5;
  const baseRightX = leftMagX + magW + 10;
  const rightMagX = baseRightX + magnetRepelOffset * repelSpan;
  const magY = benchY - 20;

  drawBarMagnet(leftMagX, magY, magW, "S", "N", false);
  drawBarMagnet(rightMagX, magY, magW, "N", "S", true);

  noStroke();
  fill(15, 23, 42);
  textAlign(CENTER, TOP);
  textSize(12.5);
  textStyle(BOLD);
  const statusMsg = sciLabCompleted[2]
    ? "同極相斥成功！N 極與 N 極互相排斥把磁鐵推開了！"
    : "同極（N 對 N）靠近時會產生排斥力！";
  text(statusMsg, centerX, benchY + 16);

  const btnY = stageY + stageH - 54;
  if (!sciLabCompleted[2]) {
    const bw = min(210, stageW - 36);
    const bx = centerX - bw / 2;
    fill(220, 38, 38);
    rect(bx, btnY, bw, 40, 10);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(13.5);
    text("🧲 推近 N 極測試排斥", bx + bw / 2, btnY + 20);
    sciBtnPrimaryHitBox = { x: bx, y: btnY, w: bw, h: 40 };
  } else {
    drawNextLabOrLevel3Button(centerX, btnY, stageW, "🌌 三項實驗完成！前往第 3 關 ➔");
  }
}

function drawBarMagnet(x, y, w, leftPole, rightPole, isRightReversed) {
  push();
  translate(x, y);
  rectMode(CENTER);
  const h = 32;

  fill(!isRightReversed ? color(59, 130, 246) : color(239, 68, 68));
  stroke(15, 23, 42);
  strokeWeight(2);
  rect(-w / 4, 0, w / 2, h, 4);

  fill(!isRightReversed ? color(239, 68, 68) : color(59, 130, 246));
  rect(w / 4, 0, w / 2, h, 4);

  rectMode(CORNER);
  noStroke();
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(13);
  textStyle(BOLD);
  text(leftPole, -w / 4, 0.5);
  text(rightPole, w / 4, 0.5);
  pop();
}

function drawNextLabOrLevel3Button(centerX, btnY, stageW, labelText) {
  rectMode(CORNER);
  const bw = min(310, stageW - 28);
  const bx = centerX - bw / 2;
  fill(22, 163, 74);
  noStroke();
  rect(bx, btnY, bw, 40, 10);

  fill(255);
  textAlign(CENTER, CENTER);
  textSize(13);
  textStyle(BOLD);
  text(labelText, bx + bw / 2, btnY + 20);

  if (isLevel2Cleared) {
    sciBtnEnterLevel3HitBox = { x: bx, y: btnY, w: bw, h: 40 };
  } else {
    sciBtnNextLabHitBox = { x: bx, y: btnY, w: bw, h: 40 };
  }
}

// ==================== 第一關繪製 ====================
function drawLevel1() {
  rectMode(CORNER);

  const movementStep = constrain(width * 0.0045, 2.5, 8);

  let bgDrawWidth = width;
  if (hasValidImage(bgImg)) {
    bgDrawWidth = (bgImg.width / bgImg.height) * height;
  }

  let maxBgX = bgDrawWidth;
  let minBgX = -bgDrawWidth;

  const characterHeight = height / 3;
  const characterScale = characterHeight / frameHeight;
  const characterWidth = frameWidth * characterScale;

  const char2X = (bgX - bgDrawWidth) + bgDrawWidth / 2;
  const triggerDistance = characterWidth * 1.45;
  const isNearChar2 = abs(characterX - char2X) <= triggerDistance;

  isMovementLockedByQuiz = isNearChar2 && !isQuizAllSolved && !isLevel1Cleared;

  const movingRight = !isMovementLockedByQuiz && (keyIsDown(RIGHT_ARROW) || touchRightDown);
  const movingLeft = !isMovementLockedByQuiz && (keyIsDown(LEFT_ARROW) || touchLeftDown);
  isWalking = movingRight || movingLeft;

  if (movingRight) {
    facingDirection = 1;
    if (bgX > minBgX) {
      bgX -= movementStep;
    } else {
      characterX += movementStep;
      characterX = constrain(characterX, characterWidth / 2, width - characterWidth / 2);
    }
  } else if (movingLeft) {
    facingDirection = -1;
    if (bgX < maxBgX) {
      bgX += movementStep;
    } else {
      characterX -= movementStep;
      characterX = constrain(characterX, characterWidth / 2, width - characterWidth / 2);
    }
  }

  imageMode(CORNER);
  if (hasValidImage(bgImg)) {
    image(bgImg, bgX - bgDrawWidth, 0, bgDrawWidth, height);
    image(bgImg, bgX, 0, bgDrawWidth, height);
    image(bgImg, bgX + bgDrawWidth, 0, bgDrawWidth, height);
  } else {
    drawCustomLevel1Background(bgX - bgDrawWidth, bgDrawWidth, height);
    drawCustomLevel1Background(bgX, bgDrawWidth, height);
    drawCustomLevel1Background(bgX + bgDrawWidth, bgDrawWidth, height);
  }
  imageMode(CENTER);

  isQuizPanelVisible = isNearChar2;

  const char2ActiveSprite = isNearChar2 ? char2ActionSprite : char2StopSprite;
  const char2ActiveFrameCount = isNearChar2 ? char2ActionFrameCount : char2StopFrameCount;
  const char2ActiveFrameWidth = isNearChar2 ? char2ActionFrameWidth : char2StopFrameWidth;
  const char2ActiveFrameHeight = isNearChar2 ? char2ActionFrameHeight : char2StopFrameHeight;

  const char2FrameIndex = floor(frameCount / framesPerStep) % char2ActiveFrameCount;
  const char2SourceX = char2FrameIndex * char2ActiveFrameWidth;
  const char2DrawWidth = char2ActiveFrameWidth * characterScale;
  const char2DrawHeight = char2ActiveFrameHeight * characterScale;
  const char2Y = height - char2DrawHeight / 2;

  if (hasValidImage(char2ActiveSprite)) {
    push();
    translate(char2X, char2Y);
    image(
      char2ActiveSprite,
      0,
      0,
      char2DrawWidth,
      char2DrawHeight,
      char2SourceX,
      0,
      char2ActiveFrameWidth,
      char2ActiveFrameHeight
    );
    pop();
  } else {
    drawCustomStarTotem(char2X, height - characterHeight * 0.28, characterScale * 1.15, isNearChar2);
  }

  if (isCasting && frameCount - magicStartFrame >= magicFrameCount * framesPerStep) {
    isCasting = false;
    const muzzleX = characterX + magicDirection * characterWidth / 2;
    const muzzleY = height - characterHeight * 0.58;
    activeEffects.push({
      x: muzzleX,
      y: muzzleY,
      direction: magicDirection
    });
    spawnFireSparks(muzzleX, muzzleY, magicDirection, characterScale);

    if (isQuizAllSolved && !isLevel1Cleared) {
      fireShotsUsed++;
      if (fireShotsUsed >= requiredFireShots) {
        isLevel1Cleared = true;
        level1To2Timer = 45;
      }
    }
  }

  const activeSprite = isCasting ? magicSprite : isWalking ? walkSprite : characterSprite;
  const activeFrameCount = isCasting ? magicFrameCount : isWalking ? walkFrameCount : frameCountInSprite;
  const activeFrameWidth = isCasting ? magicFrameWidth : isWalking ? walkFrameWidth : frameWidth;
  const activeFrameHeight = isCasting ? magicFrameHeight : isWalking ? walkFrameHeight : frameHeight;
  const elapsedMagicFrames = frameCount - magicStartFrame;
  const frameIndex = isCasting
    ? floor(elapsedMagicFrames / framesPerStep)
    : floor(frameCount / framesPerStep) % activeFrameCount;
  const sourceX = frameIndex * activeFrameWidth;
  const activeWidth = activeFrameWidth * characterScale;
  const activeHeight = activeFrameHeight * characterScale;
  const characterY = height - activeHeight / 2;

  if (hasValidImage(activeSprite)) {
    push();
    translate(characterX, characterY);
    scale(isCasting ? magicDirection : facingDirection, 1);
    image(activeSprite, 0, 0, activeWidth, activeHeight, sourceX, 0, activeFrameWidth, activeFrameHeight);
    pop();
  } else {
    drawCustomHeroCharacter(
      characterX,
      height - characterHeight * 0.28,
      characterScale * 1.15,
      isCasting ? magicDirection : facingDirection,
      isWalking,
      isCasting
    );
  }

  const effectScale = characterScale;
  const effectWidth = effectFrameWidth * effectScale;
  const effectHeight = effectFrameHeight * effectScale;
  const effectSpeed = max(6, width * 0.008);
  for (let effectIndex = activeEffects.length - 1; effectIndex >= 0; effectIndex--) {
    const effect = activeEffects[effectIndex];
    effect.x += effect.direction * effectSpeed;
    if (effect.x > width || effect.x < 0) {
      activeEffects.splice(effectIndex, 1);
      continue;
    }
    const effectFrameIndex = floor(frameCount / framesPerStep) % effectFrameCount;
    if (hasValidImage(magicEffectSprite)) {
      push();
      translate(effect.x, effect.y);
      scale(effect.direction, 1);
      image(
        magicEffectSprite,
        0,
        0,
        effectWidth,
        effectHeight,
        effectFrameIndex * effectFrameWidth,
        0,
        effectFrameWidth,
        effectFrameHeight
      );
      pop();
    } else {
      drawCustomFireballEffect(effect.x, effect.y, effectScale * 1.2, effect.direction);
    }
  }

  updateAndDrawSparks();
  drawLevelStatusHUD();

  if (lockedFireWarningTimer > 0) {
    lockedFireWarningTimer--;
    drawLockedFireNotice();
  }

  if (isQuizPanelVisible && !isLevel1Cleared) {
    drawPhoneticQuizBox();
  } else {
    optionHitBoxes = [];
    nextActionHitBox = null;
  }

  if (isLevel1Cleared && level1To2Timer > 0) {
    drawLevel1To2Transition();
    level1To2Timer--;
    if (level1To2Timer === 0) {
      enterLevel2ScienceLab();
    }
  }
}

function drawLevel1To2Transition() {
  push();
  rectMode(CORNER);
  const bannerW = min(width * 0.88, 460);
  const bannerH = 92;
  const bannerX = width / 2 - bannerW / 2;
  const bannerY = height * 0.3;

  fill(30, 27, 75, 245);
  stroke(250, 204, 21);
  strokeWeight(2.5);
  rect(bannerX, bannerY, bannerW, bannerH, 16);

  noStroke();
  fill(52, 211, 153);
  textAlign(CENTER, CENTER);
  textSize(width < 560 ? 14 : 18);
  textStyle(BOLD);
  text("✦ 星焰試煉通過！前往第 2 關", width / 2, bannerY + 32);

  fill(241, 245, 249);
  textSize(12.5);
  textStyle(NORMAL);
  text("科學實驗台：冰塊、影子與磁鐵挑戰即將開始！", width / 2, bannerY + 62);
  pop();
}

function drawLockedFireNotice() {
  push();
  rectMode(CORNER);
  const boxW = min(350, width * 0.88);
  const boxH = 44;
  const boxX = width / 2 - boxW / 2;
  const boxY = height - 92;

  fill(45, 20, 20, 235);
  stroke(255, 110, 110);
  strokeWeight(2);
  rect(boxX, boxY, boxW, boxH, 10);

  noStroke();
  fill(255, 220, 220);
  textAlign(CENTER, CENTER);
  textSize(13);
  text("🔒 星焰尚未解鎖！請先點亮全部 3 座星辰試煉", width / 2, boxY + boxH / 2);
  pop();
}

function drawLevelStatusHUD() {
  push();
  rectMode(CORNER);
  const isCompact = width < 768;
  const hudX = 12;
  const hudY = 12;
  const hudW = isCompact ? min(width - 24, 340) : constrain(width * 0.27, 255, 340);
  const hudH = isCompact ? 98 : 114;

  fill(30, 27, 75, 245);
  stroke(167, 139, 250, 220);
  strokeWeight(1.5);
  rect(hudX, hudY, hudW, hudH, 12);

  noStroke();
  fill(253, 224, 71);
  textAlign(LEFT, TOP);
  textSize(13);
  textStyle(BOLD);
  const solvedCount = isQuizAllSolved ? 3 : currentQuestionIndex;
  text(`【第 1 關】${adventurerName}`, hudX + 12, hudY + 9);

  fill(167, 243, 208);
  textSize(11.5);
  text(`星辰試煉：${solvedCount}/3｜星焰：${fireShotsUsed}/${requiredFireShots}`, hudX + 12, hudY + 26);

  textStyle(NORMAL);
  textSize(11.5);
  if (isMovementLockedByQuiz) {
    fill(253, 224, 71);
    text("✦ 已抵達星辰圖騰，請解完 3 題", hudX + 12, hudY + 46);
    fill(252, 165, 165);
    text("星焰：🔒 完成 3 題試煉後解鎖", hudX + 12, hudY + 66);
  } else if (!isQuizAllSolved) {
    fill(241, 245, 249);
    text("用【◀ / ▶】或方向鍵靠近圖騰解 3 題", hudX + 12, hudY + 46);
    fill(252, 165, 165);
    text("星焰：🔒 完成 3 題試煉後解鎖", hudX + 12, hudY + 66);
  } else if (!isLevel1Cleared) {
    fill(52, 211, 153);
    text("★ 三題完成！星焰已解鎖", hudX + 12, hudY + 46);
    fill(253, 224, 71);
    text(`按【🔥 噴火】或空白鍵 ${requiredFireShots} 次通關`, hudX + 12, hudY + 66);
  } else {
    fill(167, 243, 208);
    text("🎉 星焰 3 次完成！前往第 2 關...", hudX + 12, hudY + 52);
  }
  pop();
}

function drawPhoneticQuizBox() {
  optionHitBoxes = [];
  nextActionHitBox = null;

  const currentQuiz = level1Quizzes[currentQuestionIndex];
  const isCompact = width < 768;

  const boxW = isCompact
    ? min(width - 24, 420)
    : constrain(width * 0.42, 320, min(480, width - 370 - 24));
  const boxH = max(height * (isCompact ? 0.46 : 0.54), 295);
  const boxX = isCompact
    ? (width - boxW) / 2
    : constrain(max(370 + boxW / 2 + 12, width * 0.58) - boxW / 2, 16, width - boxW - 16);
  const boxY = isCompact ? 118 : 18;

  push();
  rectMode(CORNER);
  fill(255, 255, 255, 252);
  stroke(124, 58, 237, 220);
  strokeWeight(2);
  rect(boxX, boxY, boxW, boxH, 14);

  const paddingX = max(14, boxW * 0.05);
  const contentW = boxW - paddingX * 2;

  noStroke();
  fill(109, 40, 217);
  textAlign(LEFT, TOP);
  textSize(12.5);
  textStyle(BOLD);
  text(
    `星辰試煉 ${currentQuestionIndex + 1} / ${level1Quizzes.length}（點擊選項作答）`,
    boxX + paddingX,
    boxY + 12
  );

  const questionSize = constrain(min(boxW * 0.045, boxH * 0.06), 14.5, 19.5);
  fill(15, 23, 42);
  textStyle(BOLD);
  textSize(questionSize);
  text(currentQuiz.question, boxX + paddingX, boxY + 34);

  const optionStartY = boxY + 72;
  const bottomReserve = 74;
  const availableOptionH = max(105, boxH - (optionStartY - boxY) - bottomReserve);
  const optionGap = 7;
  const optionH = max(
    30,
    (availableOptionH - optionGap * (currentQuiz.options.length - 1)) / currentQuiz.options.length
  );
  const optionTextSize = constrain(optionH * 0.44, 13.5, 18);

  for (let i = 0; i < currentQuiz.options.length; i++) {
    const opt = currentQuiz.options[i];
    const optY = optionStartY + i * (optionH + optionGap);

    if (selectedOptionIndex === i) {
      if (i === currentQuiz.answerIndex) {
        fill(187, 247, 208);
        stroke(22, 163, 74);
      } else {
        fill(254, 202, 202);
        stroke(220, 38, 38);
      }
      strokeWeight(1.5);
    } else {
      fill(248, 250, 252);
      stroke(148, 163, 184);
      strokeWeight(1.2);
    }

    rect(boxX + paddingX, optY, contentW, optionH, 9);

    noStroke();
    fill(15, 23, 42);
    textStyle(BOLD);
    textAlign(LEFT, CENTER);
    textSize(optionTextSize);
    text(`${opt.label}. ${opt.text}`, boxX + paddingX + 12, optY + optionH / 2 + 1);

    optionHitBoxes.push({
      index: i,
      x: boxX + paddingX,
      y: optY,
      w: contentW,
      h: optionH
    });
  }

  const feedbackY = optionStartY + currentQuiz.options.length * (optionH + optionGap) + 8;
  if (selectedOptionIndex !== null) {
    const isCorrect = selectedOptionIndex === currentQuiz.answerIndex;
    fill(isCorrect ? color(21, 128, 61) : color(185, 28, 28));
    textStyle(BOLD);
    textAlign(CENTER, TOP);
    textSize(13);

    if (!isCorrect) {
      text(
        `答錯了（${currentQuiz.options[selectedOptionIndex].label} 不正確），請再點選其他選項！`,
        boxX + boxW / 2,
        feedbackY
      );
    } else if (!isQuizAllSolved) {
      text("答對了！請點擊下方「下一題」繼續", boxX + boxW / 2, feedbackY);

      const btnW = min(contentW * 0.56, 200);
      const btnH = 34;
      const btnX = boxX + (boxW - btnW) / 2;
      const btnY = feedbackY + 22;

      fill(109, 40, 217);
      noStroke();
      rect(btnX, btnY, btnW, btnH, 8);

      fill(255);
      textAlign(CENTER, CENTER);
      textSize(14.5);
      text("下一題 ➔", btnX + btnW / 2, btnY + btnH / 2 + 1);

      nextActionHitBox = {
        type: "nextQuestion",
        x: btnX,
        y: btnY,
        w: btnW,
        h: btnH
      };
    } else {
      text("★ 三題全部答對！星焰已解鎖！", boxX + boxW / 2, feedbackY);
      fill(194, 65, 12);
      textSize(12);
      text(
        `請按【🔥 噴火】或空白鍵 ${requiredFireShots} 次前往第 2 關！`,
        boxX + boxW / 2,
        feedbackY + 21
      );
    }
  }

  pop();
}

function isHit(box) {
  return box && mouseX >= box.x && mouseX <= box.x + box.w && mouseY >= box.y && mouseY <= box.y + box.h;
}

function handleLevel2Click() {
  for (const tab of sciTabHitBoxes) {
    if (isHit(tab)) {
      sciLabIndex = tab.index;
      isHeatingIce = false;
      magnetPushActive = false;
      return true;
    }
  }

  if (isHit(sciBtnEnterLevel3HitBox)) {
    enterLevel3DynamicIsland();
    return true;
  }

  if (isHit(sciBtnNextLabHitBox)) {
    sciLabIndex = (sciLabIndex + 1) % 3;
    isHeatingIce = false;
    magnetPushActive = false;
    return true;
  }

  if (sciLabIndex === 0 && isHit(sciBtnPrimaryHitBox) && !sciLabCompleted[0]) {
    isHeatingIce = !isHeatingIce;
    return true;
  }

  if (sciLabIndex === 1) {
    if (isHit(sciBtnPrimaryHitBox) && !sciLabCompleted[1]) {
      torchProximity = min(1, torchProximity + 0.22);
      return true;
    }
    if (isHit(sciBtnSecondaryHitBox) && !sciLabCompleted[1]) {
      torchProximity = max(0.1, torchProximity - 0.15);
      return true;
    }
  }

  if (sciLabIndex === 2 && isHit(sciBtnPrimaryHitBox) && !sciLabCompleted[2]) {
    magnetPushActive = true;
    return true;
  }

  return false;
}

// ==================== 滑鼠與觸控事件（依關卡分流） ====================
function mousePressed() {
  const introEl = document.getElementById('intro-screen');
  if (introEl && !introEl.classList.contains('hidden')) return;

  if (currentLevel === 3) {
    if (!gameStarted || !level3Initialized) return;
    const certOverlay = document.getElementById('certificate-overlay');
    if (certOverlay && certOverlay.classList.contains('show')) return;
    const bottomHudEl = document.getElementById('bottom-hud');
    if (event && event.target && bottomHudEl && bottomHudEl.contains(event.target)) return;

    if (mouseButton === LEFT || mouseButton === 0 || typeof mouseButton === 'undefined') {
      isLeftDragging = true;
      prevMouseX = mouseX;
      prevMouseY = mouseY;

      for (let i = 0; i < labelHitboxes.length; i++) {
        const box = labelHitboxes[i];
        if (mouseX >= box.x && mouseX <= box.x + box.w && mouseY >= box.y && mouseY <= box.y + box.h) {
          commandPlayerMoveTo(box.spot.x, box.spot.z, box.spot.id);
          return;
        }
      }

      mouseNDC.x = (mouseX / width) * 2 - 1;
      mouseNDC.y = -(mouseY / height) * 2 + 1;
      raycaster.setFromCamera(mouseNDC, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      for (let i = 0; i < hits.length; i++) {
        if (hits[i].object.userData && hits[i].object.userData.isWalkable) {
          commandPlayerMoveTo(hits[i].point.x, hits[i].point.z, null);
          break;
        }
      }
    }
    return;
  }

  if (currentLevel === 2) {
    handleLevel2Click();
    return;
  }

  if (!isQuizPanelVisible || isLevel1Cleared) return;

  if (nextActionHitBox && isHit(nextActionHitBox)) {
    if (nextActionHitBox.type === "nextQuestion") {
      currentQuestionIndex++;
      selectedOptionIndex = null;
      isCurrentQuestionSolved = false;
    }
    return;
  }

  if (!isCurrentQuestionSolved) {
    const currentQuiz = level1Quizzes[currentQuestionIndex];
    for (const box of optionHitBoxes) {
      if (isHit(box)) {
        selectedOptionIndex = box.index;
        if (selectedOptionIndex === currentQuiz.answerIndex) {
          isCurrentQuestionSolved = true;
          if (currentQuestionIndex === level1Quizzes.length - 1) {
            isQuizAllSolved = true;
          }
        }
        break;
      }
    }
  }
}

function mouseReleased() {
  if (currentLevel === 3) {
    isLeftDragging = false;
  }
}

function mouseMoved() {
  if (currentLevel !== 3 || !gameStarted) return;
  const certOverlay = document.getElementById('certificate-overlay');
  if (certOverlay && certOverlay.classList.contains('show')) return;
  const active = document.activeElement;
  if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;

  const normY = constrain(mouseY / Math.max(1, height), 0, 1);
  pitchDeg = lerp(15, 90, normY);
  updateCameraPosition();
}

function mouseDragged() {
  if (currentLevel !== 3 || !gameStarted) return;
  const certOverlay = document.getElementById('certificate-overlay');
  if (certOverlay && certOverlay.classList.contains('show')) return;

  if (isLeftDragging) {
    const dx = mouseX - prevMouseX;
    const dy = mouseY - prevMouseY;
    yawRad -= dx * 0.008;
    pitchDeg = constrain(pitchDeg + dy * 0.25, 15, 90);
    prevMouseX = mouseX;
    prevMouseY = mouseY;
    updateCameraPosition();
  }
}

function mouseWheel(event) {
  if (currentLevel !== 3 || !gameStarted) return false;
  viewSize += event.delta * 0.02;
  viewSize = constrain(viewSize, 10, 60);
  updateCameraPosition();
  return false;
}

function keyPressed() {
  const active = document.activeElement;
  if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
    return true;
  }

  const introEl = document.getElementById('intro-screen');
  if (introEl && !introEl.classList.contains('hidden')) return false;

  if (currentLevel !== 1) return true;

  if (keyCode === RIGHT_ARROW) {
    if (!isMovementLockedByQuiz) {
      isWalking = true;
      facingDirection = 1;
    }
    return false;
  }
  if (keyCode === LEFT_ARROW) {
    if (!isMovementLockedByQuiz) {
      isWalking = true;
      facingDirection = -1;
    }
    return false;
  }
  if (keyCode === 32) {
    if (!spaceIsDown) {
      triggerLevel1FireAttack();
    }
    spaceIsDown = true;
    return false;
  }
}

function keyReleased() {
  if (keyCode === 32) {
    spaceIsDown = false;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (currentLevel === 3 && level3Initialized && camera && renderer) {
    camera.aspect = windowWidth / windowHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(windowWidth, windowHeight);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bindIntroScreenEvents);
} else {
  bindIntroScreenEvents();
}