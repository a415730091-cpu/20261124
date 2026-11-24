let characterSprite; // 儲存角色一的精靈圖
let walkSprite; // 儲存角色一的走路精靈圖
let magicSprite; // 儲存角色一的施法精靈圖
let magicEffectSprite; // 儲存角色一的魔法特效精靈圖

let char2StopSprite; // 儲存角色二的待機精靈圖
let char2ActionSprite; // 儲存角色二的互動動作精靈圖

let bgImg; // 儲存背景圖片
let bgX = 0; // 記錄背景目前的水平位移

let characterX; // 儲存角色一目前的水平中心位置
let isWalking = false; // 記錄角色是否已切換為走路動畫
let facingDirection = 1; // 記錄角色朝向（1 為右，-1 為左）
let isCasting = false; // 記錄角色是否正在播放施法動畫
let magicStartFrame = 0; // 記錄施法動畫開始時的畫面計數
let magicDirection = 1; // 記錄施法時鎖定的方向
let spaceIsDown = false; // 記錄空白鍵是否已按住以避免重複觸發
let activeEffects = []; // 儲存目前畫面上飛行中的魔法特效

// 角色一精靈圖參數
const frameCountInSprite = 10; // 設定精靈圖包含的影格數
const frameWidth = 139.5; // 設定每個影格的寬度（1395 除以 10）
const frameHeight = 196; // 設定每個影格的高度
const walkFrameCount = 9; // 設定走路精靈圖包含的影格數
const walkFrameWidth = 1246 / walkFrameCount; // 計算走路動畫每格的寬度
const walkFrameHeight = 198; // 設定走路動畫每格的高度
const magicFrameCount = 4; // 設定施法精靈圖包含的影格數
const magicFrameWidth = 1039 / magicFrameCount; // 計算施法動畫每格的寬度
const magicFrameHeight = 146; // 設定施法動畫每格的高度
const effectFrameCount = 5; // 設定魔法特效精靈圖包含的影格數
const effectFrameWidth = 740 / effectFrameCount; // 計算魔法特效每格的寬度
const effectFrameHeight = 19; // 設定魔法特效每格的高度

// 角色二精靈圖參數
const char2StopFrameCount = 8; // 角色二待機精靈圖影格數
const char2StopFrameWidth = 699 / char2StopFrameCount; // 全寬 699、8 張 -> 單格寬 87.375
const char2StopFrameHeight = 190; // 角色二待機精靈圖高度 190
const char2ActionFrameCount = 16; // 角色二動作精靈圖影格數
const char2ActionFrameWidth = 2171 / char2ActionFrameCount; // 全寬 2171、16 張 -> 單格寬 135.6875
const char2ActionFrameHeight = 171; // 角色二動作精靈圖高度 171

const framesPerStep = 8; // 設定動畫每隔幾個畫面更新一格

// 注音符號選擇題資料與作答狀態
const phoneticQuiz = {
  question: "「蝴蝶」的正確注音是哪一個？",
  options: [
    { label: "A", text: "ㄏㄨˊ ㄉㄧㄝˊ" },
    { label: "B", text: "ㄈㄨˊ ㄉㄧㄝˊ" },
    { label: "C", text: "ㄏㄨˊ ㄊㄧㄝˊ" }
  ],
  answerIndex: 0
};
let selectedOptionIndex = null;
let isQuizPanelVisible = false;
let optionHitBoxes = []; // 儲存各選項按鈕在畫面上的點擊區域

function preload() { // 在畫布建立前載入角色圖片與背景
  characterSprite = loadImage("1/stop/stop.png"); // 載入角色一的十格精靈圖
  walkSprite = loadImage("1/walk/walk.png"); // 載入角色一的九格走路精靈圖
  magicSprite = loadImage("1/magic/magic.png"); // 載入角色一的四格施法精靈圖
  magicEffectSprite = loadImage("1/magic_effect/magic_effect.png"); // 載入五格魔法特效精靈圖

  char2StopSprite = loadImage("2/stop/stop.png"); // 載入角色二的 8 格待機精靈圖
  char2ActionSprite = loadImage("2/action/action.png"); // 載入角色二的 16 格動作精靈圖

  bgImg = loadImage("bg/3.png"); // 載入背景圖片 bg/3.png
} // 結束圖片載入函式

function setup() { // 初始化畫布與繪圖模式
  createCanvas(windowWidth, windowHeight); // 建立符合視窗尺寸的畫布
  imageMode(CENTER); // 讓角色座標代表影格的中心點
  characterX = (width * 2) / 3; // 將角色一初始位置設在畫布寬度的三分之二處
  frameRate(60); // 將動畫更新速率設定為每秒六十格
} // 結束初始化函式

function draw() { // 每個畫面更新一次背景與角色
  const movingRight = keyIsDown(RIGHT_ARROW); // 檢查右方向鍵目前是否按住
  const movingLeft = keyIsDown(LEFT_ARROW); // 檢查左方向鍵目前是否按住
  isWalking = movingRight || movingLeft; // 沒有按住左右鍵時切換狀態

  const movementStep = constrain(width * 0.004, 2, 8); // 依畫布寬度計算移動速度

  // 計算背景圖片在畫布上的寬度（等比例縮放填滿畫布高度）
  let bgDrawWidth = width;
  if (bgImg) {
    bgDrawWidth = (bgImg.width / bgImg.height) * height;
  }

  // 設定背景滾動的極限範圍（左右端各複製一張，總共三張串接，總寬度為 bgDrawWidth * 3）
  let maxBgX = bgDrawWidth;
  let minBgX = -bgDrawWidth;

  if (movingRight) {
    isWalking = true;
    facingDirection = 1;
    if (bgX > minBgX) {
      bgX -= movementStep; // 背景往左移動
    } else {
      const characterHeight = height / 3;
      const characterScale = characterHeight / frameHeight;
      const characterWidth = frameWidth * characterScale;
      characterX += movementStep;
      characterX = constrain(characterX, characterWidth / 2, width - characterWidth / 2);
    }
  } else if (movingLeft) {
    isWalking = true;
    facingDirection = -1;
    if (bgX < maxBgX) {
      bgX += movementStep; // 背景往右移動
    } else {
      const characterHeight = height / 3;
      const characterScale = characterHeight / frameHeight;
      const characterWidth = frameWidth * characterScale;
      characterX -= movementStep;
      characterX = constrain(characterX, characterWidth / 2, width - characterWidth / 2);
    }
  }

  // --- 繪製三張串接的背景（中間主圖 + 左右端各複製一張） ---
  imageMode(CORNER);
  if (bgImg) {
    image(bgImg, bgX - bgDrawWidth, 0, bgDrawWidth, height); // 最左邊背景圖
    image(bgImg, bgX, 0, bgDrawWidth, height);               // 中間背景圖
    image(bgImg, bgX + bgDrawWidth, 0, bgDrawWidth, height); // 最右邊背景圖
  }
  imageMode(CENTER); // 恢復為角色使用的 CENTER 模式

  // --- 計算角色一尺寸與縮放倍率 ---
  const characterHeight = height / 3; // 角色高度為畫布高度的 1/3
  const characterScale = characterHeight / frameHeight; // 依原本圖片高度計算等比例縮放倍率
  const characterWidth = frameWidth * characterScale; // 依比例計算角色寬度

  // --- 繪製角色二（位於最左邊背景圖的正中間，即角色一的左邊） ---
  const char2X = (bgX - bgDrawWidth) + bgDrawWidth / 2; // 最左邊背景圖的水平中心點
  const triggerDistance = characterWidth * 1.5; // 角色一接近角色二的觸發距離
  const isNearChar2 = abs(characterX - char2X) < triggerDistance; // 判斷角色一是否接近角色二

  // 離開觸發範圍時重設作答狀態，下次靠近可重新作答
  if (!isNearChar2 && isQuizPanelVisible) {
    selectedOptionIndex = null;
  }
  isQuizPanelVisible = isNearChar2;

  const char2ActiveSprite = isNearChar2 ? char2ActionSprite : char2StopSprite;
  const char2ActiveFrameCount = isNearChar2 ? char2ActionFrameCount : char2StopFrameCount;
  const char2ActiveFrameWidth = isNearChar2 ? char2ActionFrameWidth : char2StopFrameWidth;
  const char2ActiveFrameHeight = isNearChar2 ? char2ActionFrameHeight : char2StopFrameHeight;

  const char2FrameIndex = floor(frameCount / framesPerStep) % char2ActiveFrameCount;
  const char2SourceX = char2FrameIndex * char2ActiveFrameWidth;
  const char2DrawWidth = char2ActiveFrameWidth * characterScale;
  const char2DrawHeight = char2ActiveFrameHeight * characterScale;
  const char2Y = height - char2DrawHeight / 2; // 將角色二底部對齊畫布底部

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

  // --- 繪製角色一 ---
  if (isCasting && frameCount - magicStartFrame >= magicFrameCount * framesPerStep) { // 檢查施法動畫是否已完整播放一次
    isCasting = false; // 結束施法動畫並恢復一般角色動作
    activeEffects.push({
      x: characterX + magicDirection * characterWidth / 2,
      y: height - characterHeight * 0.58,
      direction: magicDirection
    }); // 在角色前方建立朝施法方向飛行的特效
  }

  const activeSprite = isCasting ? magicSprite : isWalking ? walkSprite : characterSprite; // 根據角色狀態選擇精靈圖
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
  const characterY = height - activeHeight / 2; // 將角色底部對齊畫布底部

  push();
  translate(characterX, characterY);
  scale(isCasting ? magicDirection : facingDirection, 1);
  image(activeSprite, 0, 0, activeWidth, activeHeight, sourceX, 0, activeFrameWidth, activeFrameHeight);
  pop();

  // --- 處理魔法特效 ---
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
  }

  // --- 當角色一接近角色二時，在畫布上方顯示注音選擇題方框 ---
  if (isQuizPanelVisible) {
    drawPhoneticQuizBox();
  } else {
    optionHitBoxes = [];
  }
} // 結束繪圖函式

function drawPhoneticQuizBox() {
  optionHitBoxes = [];

  // 方框寬為畫布的 1/3，高為畫布的 1/2，水平置中，上方靠近畫布上方
  const boxW = width / 3;
  const boxH = height / 2;
  const boxX = width / 2 - boxW / 2;
  const boxY = 16;

  push();
  // 透明度為 90 的白色方框
  fill(255, 255, 255, 90);
  stroke(255, 255, 255, 180);
  strokeWeight(1.5);
  rect(boxX, boxY, boxW, boxH, 12);

  // 題目文字
  const paddingX = max(14, boxW * 0.06);
  const contentW = boxW - paddingX * 2;
  const questionSize = constrain(min(boxW * 0.055, boxH * 0.08), 15, 24);

  noStroke();
  fill(20);
  textAlign(LEFT, TOP);
  textSize(questionSize);
  text(phoneticQuiz.question, boxX + paddingX, boxY + 18, contentW, boxH * 0.28);

  // 選項按鈕配置
  const optionStartY = boxY + boxH * 0.34;
  const availableOptionH = boxH * 0.44;
  const optionGap = 8;
  const optionH = max(26, (availableOptionH - optionGap * (phoneticQuiz.options.length - 1)) / phoneticQuiz.options.length);
  const optionTextSize = constrain(optionH * 0.48, 13, 20);

  for (let i = 0; i < phoneticQuiz.options.length; i++) {
    const opt = phoneticQuiz.options[i];
    const optY = optionStartY + i * (optionH + optionGap);

    // 依作答狀態給予選項底色提示
    if (selectedOptionIndex === i) {
      if (i === phoneticQuiz.answerIndex) {
        fill(120, 220, 140, 210);
      } else {
        fill(245, 130, 130, 210);
      }
    } else {
      fill(255, 255, 255, 175);
    }

    stroke(80, 80, 80, 120);
    strokeWeight(1);
    rect(boxX + paddingX, optY, contentW, optionH, 8);

    noStroke();
    fill(20);
    textAlign(LEFT, CENTER);
    textSize(optionTextSize);
    text(`${opt.label}. ${opt.text}`, boxX + paddingX + 12, optY + optionH / 2);

    optionHitBoxes.push({
      index: i,
      x: boxX + paddingX,
      y: optY,
      w: contentW,
      h: optionH
    });
  }

  // 作答回饋訊息
  if (selectedOptionIndex !== null) {
    const feedbackY = optionStartY + phoneticQuiz.options.length * (optionH + optionGap) + 8;
    const isCorrect = selectedOptionIndex === phoneticQuiz.answerIndex;
    fill(isCorrect ? color(10, 110, 40) : color(170, 25, 25));
    textAlign(CENTER, TOP);
    textSize(constrain(optionTextSize * 0.95, 13, 18));
    text(
      isCorrect ? "答對了！" : `再試一次（正確答案：${phoneticQuiz.options[phoneticQuiz.answerIndex].label}）`,
      boxX + paddingX,
      feedbackY,
      contentW,
      36
    );
  }

  pop();
}

function mousePressed() {
  if (!isQuizPanelVisible) return;

  for (const box of optionHitBoxes) {
    if (
      mouseX >= box.x &&
      mouseX <= box.x + box.w &&
      mouseY >= box.y &&
      mouseY <= box.y + box.h
    ) {
      selectedOptionIndex = box.index;
      break;
    }
  }
}

function keyPressed() { // 按下方向鍵時切換角色狀態與朝向
  if (keyCode === RIGHT_ARROW) {
    isWalking = true;
    facingDirection = 1;
    return false;
  }
  if (keyCode === LEFT_ARROW) {
    isWalking = true;
    facingDirection = -1;
    return false;
  }
  if (keyCode === 32) { // 空白鍵施法
    if (!spaceIsDown && !isCasting) {
      isCasting = true;
      magicStartFrame = frameCount;
      magicDirection = facingDirection;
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
}