// 宣告儲存所有會移動的路人與腳踏車騎士的陣列
let movers = [];
// 宣告儲存 5 個集章點資料與 3D 圓圈物件的陣列
let stampSpots = [];
// 宣告玩家角色群組與各部位參考（球頭 + 膠囊身體/手腳）
let playerRig = {
  group: null,       // 玩家整體 3D 群組
  leftArm: null,     // 左膠囊手臂
  rightArm: null,    // 右膠囊手臂
  leftLeg: null,     // 左膠囊腳
  rightLeg: null,    // 右膠囊腳
  flameBadge: null,  // 延續第一關火焰試煉氣息的頭頂火苗裝飾
  targetPos: null,   // 玩家移動目標座標
  isMoving: false,   // 玩家是否正在移動中
  activeSpotId: null // 玩家目前正在挑戰或已抵達的集章點 ID
};

// 建立膠囊造型網格（圓柱 + 兩端半球），軸向預設沿 Y 軸
function createCapsuleMesh(radius, length, material) {
  const capGroup = new THREE.Group();

  const cylGeo = new THREE.CylinderGeometry(radius, radius, length, 14);
  const cylMesh = new THREE.Mesh(cylGeo, material);
  cylMesh.castShadow = true;
  cylMesh.receiveShadow = true;
  capGroup.add(cylMesh);

  const capGeo = new THREE.SphereGeometry(radius, 14, 10);
  const topCap = new THREE.Mesh(capGeo, material);
  topCap.position.y = length / 2;
  topCap.castShadow = true;
  capGroup.add(topCap);

  const botCap = new THREE.Mesh(capGeo, material);
  botCap.position.y = -length / 2;
  botCap.castShadow = true;
  capGroup.add(botCap);

  return capGroup;
}

// 建立並回傳包含黃黑斜條紋的 Canvas 材質貼圖
function createHazardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#222222';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 16, 128);
    ctx.lineTo(i - 32, 128);
    ctx.closePath();
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 1);
  return texture;
}

// 建立單一正方形浮動平台（含側面黃黑斜條紋）
function createPlatform(x, z, size, height) {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(size, height, size);
  const topMat = new THREE.MeshStandardMaterial({ color: 0x95d5b2, roughness: 0.8 });
  const sideMat = new THREE.MeshStandardMaterial({ map: createHazardTexture(), roughness: 0.6 });
  const materials = [sideMat, sideMat, topMat, topMat, sideMat, sideMat];
  const mesh = new THREE.Mesh(geo, materials);
  mesh.position.set(x, -height / 2, z);
  mesh.userData.isWalkable = true;
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  group.add(mesh);
  return group;
}

// 建立連接兩座平台的木頭橋樑與木頭欄杆
function createBridge(x1, z1, x2, z2, width) {
  const bridgeGroup = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);

  const woodMat = new THREE.MeshStandardMaterial({ color: 0xa47148, roughness: 0.85 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x6f4518, roughness: 0.9 });

  const deckGeo = new THREE.BoxGeometry(width, 0.3, length);
  const deck = new THREE.Mesh(deckGeo, woodMat);
  deck.position.y = 0.05;
  deck.userData.isWalkable = true;
  deck.castShadow = true;
  deck.receiveShadow = true;
  bridgeGroup.add(deck);

  const railHeight = 0.9;
  const railGeo = new THREE.BoxGeometry(0.15, 0.15, length);
  const leftRail = new THREE.Mesh(railGeo, woodMat);
  leftRail.position.set(-width / 2 + 0.15, railHeight, 0);
  leftRail.castShadow = true;
  bridgeGroup.add(leftRail);

  const rightRail = new THREE.Mesh(railGeo, woodMat);
  rightRail.position.set(width / 2 - 0.15, railHeight, 0);
  rightRail.castShadow = true;
  bridgeGroup.add(rightRail);

  const postCount = Math.floor(length / 1.5);
  const postGeo = new THREE.BoxGeometry(0.18, railHeight, 0.18);
  for (let i = 0; i <= postCount; i++) {
    const zPos = -length / 2 + (length / postCount) * i;
    const leftPost = new THREE.Mesh(postGeo, darkWoodMat);
    leftPost.position.set(-width / 2 + 0.15, railHeight / 2, zPos);
    leftPost.castShadow = true;
    bridgeGroup.add(leftPost);

    const rightPost = new THREE.Mesh(postGeo, darkWoodMat);
    rightPost.position.set(width / 2 - 0.15, railHeight / 2, zPos);
    rightPost.castShadow = true;
    bridgeGroup.add(rightPost);
  }

  bridgeGroup.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
  bridgeGroup.rotation.y = angle;
  return bridgeGroup;
}

// 建立低多邊形樹木
function createLowPolyTree(x, z, isPurple = false) {
  const tree = new THREE.Group();
  tree.position.set(x, 0, z);

  const trunkGeo = new THREE.CylinderGeometry(0.25, 0.4, 2.2, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7f4f24, flatShading: true });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  const colors = isPurple
    ? [0x9d4edd, 0x7b2cbf, 0xc77dff]
    : [0x52b788, 0x40916c, 0x74c69d];

  const foliageSpecs = [
    { radius: 1.3, y: 2.6, x: 0, z: 0, color: colors[0] },
    { radius: 0.95, y: 3.4, x: 0.45, z: 0.3, color: colors[1] },
    { radius: 0.75, y: 2.9, x: -0.55, z: -0.35, color: colors[2] }
  ];

  foliageSpecs.forEach((spec) => {
    const leafGeo = new THREE.IcosahedronGeometry(spec.radius, 0);
    const leafMat = new THREE.MeshStandardMaterial({ color: spec.color, flatShading: true });
    const leafMesh = new THREE.Mesh(leafGeo, leafMat);
    leafMesh.position.set(spec.x, spec.y, spec.z);
    leafMesh.rotation.set(Math.random(), Math.random(), Math.random());
    leafMesh.castShadow = true;
    leafMesh.receiveShadow = true;
    tree.add(leafMesh);
  });

  return tree;
}

// 建立公園長椅
function createBench(x, z, rotationY = 0) {
  const bench = new THREE.Group();
  bench.position.set(x, 0, z);
  bench.rotation.y = rotationY;

  const woodMat = new THREE.MeshStandardMaterial({ color: 0xd4a373, flatShading: true });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x333333, flatShading: true });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.15, 0.8), woodMat);
  seat.position.set(0, 0.55, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;
  bench.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 0.15), woodMat);
  back.position.set(0, 0.95, -0.35);
  back.rotation.x = -0.15;
  back.castShadow = true;
  back.receiveShadow = true;
  bench.add(back);

  const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.55, 6);
  const legPositions = [[-0.9, 0.25], [0.9, 0.25], [-0.9, -0.25], [0.9, -0.25]];
  legPositions.forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, metalMat);
    leg.position.set(lx, 0.275, lz);
    leg.castShadow = true;
    bench.add(leg);
  });

  return bench;
}

// 建立復古路燈
function createStreetLamp(x, z) {
  const lamp = new THREE.Group();
  lamp.position.set(x, 0, z);

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2b2d42, flatShading: true });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 0.4, 8), poleMat);
  base.position.y = 0.2;
  base.castShadow = true;
  lamp.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.6, 8), poleMat);
  pole.position.y = 1.8;
  pole.castShadow = true;
  lamp.add(pole);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffd166,
    emissiveIntensity: 0.8,
    flatShading: true
  });
  const bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), bulbMat);
  bulb.position.y = 3.7;
  lamp.add(bulb);

  return lamp;
}

// 建立延續第一關火焰闖關者風格的角色：球當頭、膠囊當身體與手腳（可愛頭身比）
function createPlayerCharacter(scene, startPos) {
  const group = new THREE.Group();
  group.position.copy(startPos);

  // 延續第一關火焰試煉的暖橘/深藍配色
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffd6a5, roughness: 0.5 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 });
  const limbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3 });
  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xffbe0b,
    emissive: 0xf97316,
    emissiveIntensity: 0.65
  });

  // 1. 膠囊雙腳（底部著地 y = 0.24，膠囊半高約 0.24）
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.34, 0);
  const leftLegMesh = createCapsuleMesh(0.085, 0.16, limbMat);
  leftLegMesh.position.y = -0.12;
  leftLegPivot.add(leftLegMesh);
  group.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.34, 0);
  const rightLegMesh = createCapsuleMesh(0.085, 0.16, limbMat);
  rightLegMesh.position.y = -0.12;
  rightLegPivot.add(rightLegMesh);
  group.add(rightLegPivot);

  // 2. 膠囊身體（圓潤膠囊造型，位於雙腳上方）
  const torsoMesh = createCapsuleMesh(0.21, 0.26, bodyMat);
  torsoMesh.position.set(0, 0.64, 0);
  group.add(torsoMesh);

  // 3. 膠囊雙手（掛在身體兩側）
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.28, 0.74, 0);
  const leftArmMesh = createCapsuleMesh(0.068, 0.2, limbMat);
  leftArmMesh.position.y = -0.11;
  leftArmPivot.add(leftArmMesh);
  group.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.28, 0.74, 0);
  const rightArmMesh = createCapsuleMesh(0.068, 0.2, limbMat);
  rightArmMesh.position.y = -0.11;
  rightArmPivot.add(rightArmMesh);
  group.add(rightArmPivot);

  // 4. 球當頭（Q版大頭比例，半徑 0.34）
  const headRadius = 0.34;
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 20, 16), headMat);
  headMesh.position.set(0, 1.24, 0);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  group.add(headMesh);

  // 眼睛（朝 +Z 前方看）
  const eyeGeo = new THREE.SphereGeometry(0.045, 10, 10);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.11, 1.26, headRadius - 0.03);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.11, 1.26, headRadius - 0.03);
  group.add(eyeL);
  group.add(eyeR);

  // 頭頂小火苗裝飾（呼應第一關噴火能力）
  const flameBadge = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 10), flameMat);
  flameBadge.position.set(0, 1.68, 0);
  flameBadge.castShadow = true;
  group.add(flameBadge);

  scene.add(group);

  playerRig.group = group;
  playerRig.leftArm = leftArmPivot;
  playerRig.rightArm = rightArmPivot;
  playerRig.leftLeg = leftLegPivot;
  playerRig.rightLeg = rightLegPivot;
  playerRig.flameBadge = flameBadge;
}

// 產生簡單的加減乘數學題目與答案
function generateMathProblem(index) {
  const a = 3 + index * 2 + Math.floor(Math.random() * 5);
  const b = 2 + index + Math.floor(Math.random() * 6);
  if (index % 3 === 0) {
    return { text: `${a} + ${b} = ?`, answer: a + b };
  } else if (index % 3 === 1) {
    return { text: `${a + b} - ${b} = ?`, answer: a };
  } else {
    const smallA = 2 + Math.floor(Math.random() * 5);
    const smallB = 2 + Math.floor(Math.random() * 4);
    return { text: `${smallA} × ${smallB} = ?`, answer: smallA * smallB };
  }
}

// 建立 5 個集章點
function createStampSpots(scene) {
  const defs = [
    { id: 1, name: '北岸觀景台', x: -12, z: -6, desc: '位於左上方主島的觀景處，可俯瞰水面與黃黑斜條紋平台邊緣。' },
    { id: 2, name: '紫櫻林蔭道', x: -13, z: -10, desc: '種植著低多邊形綠色與紫色多面體樹的靜謐角落，適合稍作停留。' },
    { id: 3, name: '東島長椅區', x: 10, z: -7, desc: '右上方島嶼設有木頭長椅與復古路燈，是島上騎單車旅人的熱門休息點。' },
    { id: 4, name: '南灣木橋口', x: 0, z: 8, desc: '靠近連接橋樑的南側平台入口，能看見來往穿梭的步行者與騎士。' },
    { id: 5, name: '燈塔廣場', x: 2, z: 12, desc: '下方島嶼深處的集章終點，完成這裡的挑戰就能集滿全部 5 枚印章！' }
  ];

  defs.forEach((d, idx) => {
    const radius = 1.45;
    const ringGeo = new THREE.RingGeometry(radius - 0.16, radius, 32);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(d.x, 0.03, d.z);
    scene.add(ringMesh);

    const fillGeo = new THREE.CircleGeometry(radius - 0.16, 32);
    const fillMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide
    });
    const fillMesh = new THREE.Mesh(fillGeo, fillMat);
    fillMesh.rotation.x = -Math.PI / 2;
    fillMesh.position.set(d.x, 0.025, d.z);
    scene.add(fillMesh);

    stampSpots.push({
      id: d.id,
      labelText: `${d.id}. ${d.name}`,
      name: d.name,
      desc: d.desc,
      x: d.x,
      z: d.z,
      radius: radius,
      ringMat: ringMat,
      fillMat: fillMat,
      completed: false,
      wrongAttempt: false,
      problem: generateMathProblem(idx)
    });
  });
}

// 讓玩家角色走向指定座標
function commandPlayerMoveTo(x, z, spotId = null) {
  if (!playerRig.group) return;
  playerRig.targetPos = new THREE.Vector3(x, 0, z);
  playerRig.isMoving = true;
  playerRig.activeSpotId = spotId;
}

// 建立步行路人或騎腳踏車的人
function createMover(type, startPos, endPos, speed, colorHex) {
  const group = new THREE.Group();
  group.position.copy(startPos);

  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, flatShading: true });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffcdb2, flatShading: true });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1d3557, flatShading: true });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.25), bodyMat);
  torso.position.y = type === 'cyclist' ? 1.05 : 0.85;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), headMat);
  head.position.y = type === 'cyclist' ? 1.6 : 1.4;
  head.castShadow = true;
  group.add(head);

  const legGeo = new THREE.BoxGeometry(0.16, 0.5, 0.16);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.12, 0.35, 0);
  rightLeg.position.set(0.12, 0.35, 0);
  leftLeg.castShadow = true;
  rightLeg.castShadow = true;
  group.add(leftLeg);
  group.add(rightLeg);

  let frontWheel = null;
  let backWheel = null;
  if (type === 'cyclist') {
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xe63946, flatShading: true });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222, flatShading: true });

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 1.3), frameMat);
    frame.position.set(0, 0.55, 0);
    frame.castShadow = true;
    group.add(frame);

    const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.08), frameMat);
    handlebar.position.set(0, 0.95, 0.45);
    handlebar.castShadow = true;
    group.add(handlebar);

    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.1, 12);
    wheelGeo.rotateZ(Math.PI / 2);

    frontWheel = new THREE.Mesh(wheelGeo, wheelMat);
    frontWheel.position.set(0, 0.32, 0.6);
    frontWheel.castShadow = true;
    group.add(frontWheel);

    backWheel = new THREE.Mesh(wheelGeo, wheelMat);
    backWheel.position.set(0, 0.32, -0.6);
    backWheel.castShadow = true;
    group.add(backWheel);
  }

  group.lookAt(endPos);

  movers.push({
    mesh: group,
    type: type,
    start: startPos.clone(),
    end: endPos.clone(),
    speed: speed,
    progress: Math.random(),
    direction: 1,
    leftLeg: leftLeg,
    rightLeg: rightLeg,
    frontWheel: frontWheel,
    backWheel: backWheel
  });

  return group;
}

// 初始化整個 3D 場景
function buildWorld(scene) {
  movers = [];
  stampSpots = [];

  const waterGeo = new THREE.PlaneGeometry(300, 300);
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x7bdff2,
    roughness: 0.25,
    metalness: 0.1
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = -0.8;
  water.receiveShadow = true;
  scene.add(water);

  scene.add(createPlatform(-12, -8, 12, 1.6));
  scene.add(createPlatform(10, -8, 11, 1.6));
  scene.add(createPlatform(0, 11, 13, 1.6));

  scene.add(createBridge(-6, -8, 4.5, -8, 2.6));
  scene.add(createBridge(7, -2.5, 3, 4.5, 2.6));
  scene.add(createBridge(-3, 4.5, -8, -2, 2.6));

  scene.add(createLowPolyTree(-15, -11, false));
  scene.add(createLowPolyTree(-10, -12, true));
  scene.add(createLowPolyTree(-16, -5, false));

  scene.add(createLowPolyTree(13, -11, true));
  scene.add(createLowPolyTree(8, -11, false));
  scene.add(createLowPolyTree(13, -5, false));

  scene.add(createLowPolyTree(-4, 14, false));
  scene.add(createLowPolyTree(4, 14, true));
  scene.add(createLowPolyTree(0, 15, false));

  scene.add(createBench(-12, -11.5, 0));
  scene.add(createStreetLamp(-9.5, -10.5));
  scene.add(createStreetLamp(-7, -6.2));

  scene.add(createBench(11, -10.2, -Math.PI / 4));
  scene.add(createStreetLamp(6, -6.2));

  scene.add(createBench(0, 14.2, Math.PI));
  scene.add(createStreetLamp(-3.5, 12.8));
  scene.add(createStreetLamp(3.5, 12.8));

  createStampSpots(scene);

  createPlayerCharacter(scene, new THREE.Vector3(-9, 0, -7));

  scene.add(createMover('cyclist', new THREE.Vector3(-11, 0, -8), new THREE.Vector3(9, 0, -8), 0.22, 0xffbe0b));
  scene.add(createMover('cyclist', new THREE.Vector3(8, 0, -4), new THREE.Vector3(2, 0, 7), 0.2, 0x3a86ff));
  scene.add(createMover('walker', new THREE.Vector3(-2, 0, 7), new THREE.Vector3(-9, 0, -3), 0.15, 0xfb5607));
  scene.add(createMover('walker', new THREE.Vector3(-4.5, 0, 9.5), new THREE.Vector3(4.5, 0, 9.5), 0.18, 0x8338ec));
}

// 更新玩家移動、膠囊手腳擺動與集章圓圈感應
function updatePlayerAndSpots(deltaTime, onEnterSpot) {
  if (!playerRig.group) return;
  const time = performance.now() * 0.008;

  if (playerRig.flameBadge) {
    playerRig.flameBadge.rotation.y += deltaTime * 3.2;
    playerRig.flameBadge.position.y = 1.68 + Math.sin(time * 1.5) * 0.03;
  }

  if (playerRig.isMoving && playerRig.targetPos) {
    const current = playerRig.group.position;
    const toTarget = new THREE.Vector3().subVectors(playerRig.targetPos, current);
    toTarget.y = 0;
    const dist = toTarget.length();
    const moveSpeed = 5.5 * deltaTime;

    if (dist <= moveSpeed || dist < 0.08) {
      current.x = playerRig.targetPos.x;
      current.z = playerRig.targetPos.z;
      playerRig.isMoving = false;
      playerRig.leftLeg.rotation.x = 0;
      playerRig.rightLeg.rotation.x = 0;
      if (playerRig.leftArm) playerRig.leftArm.rotation.x = 0;
      if (playerRig.rightArm) playerRig.rightArm.rotation.x = 0;
    } else {
      toTarget.normalize();
      current.x += toTarget.x * moveSpeed;
      current.z += toTarget.z * moveSpeed;
      playerRig.group.lookAt(current.x + toTarget.x, current.y, current.z + toTarget.z);

      const swing = Math.sin(time * 2.0) * 0.6;
      playerRig.leftLeg.rotation.x = swing;
      playerRig.rightLeg.rotation.x = -swing;
      if (playerRig.leftArm) playerRig.leftArm.rotation.x = -swing * 0.85;
      if (playerRig.rightArm) playerRig.rightArm.rotation.x = swing * 0.85;
    }
  }

  stampSpots.forEach((spot) => {
    const dx = playerRig.group.position.x - spot.x;
    const dz = playerRig.group.position.z - spot.z;
    const distance = Math.hypot(dx, dz);

    if (distance <= spot.radius * 0.85 && !spot.completed) {
      if (typeof onEnterSpot === 'function') {
        onEnterSpot(spot);
      }
    }
  });
}

// 每幀更新所有路人與腳踏車的移動位置與動畫
function updateMovers(deltaTime) {
  const time = performance.now() * 0.008;

  movers.forEach((m) => {
    m.progress += m.speed * deltaTime * m.direction;

    if (m.progress >= 1) {
      m.progress = 1;
      m.direction = -1;
      m.mesh.lookAt(m.start);
    } else if (m.progress <= 0) {
      m.progress = 0;
      m.direction = 1;
      m.mesh.lookAt(m.end);
    }

    m.mesh.position.lerpVectors(m.start, m.end, m.progress);

    if (m.type === 'walker') {
      m.leftLeg.rotation.x = Math.sin(time * 1.5) * 0.5;
      m.rightLeg.rotation.x = -Math.sin(time * 1.5) * 0.5;
    } else if (m.type === 'cyclist') {
      if (m.frontWheel && m.backWheel) {
        m.frontWheel.rotation.x += deltaTime * 8;
        m.backWheel.rotation.x += deltaTime * 8;
      }
    }
  });
}

// 重置 5 個集章點顏色狀態與玩家座標
function resetAllStampsAndPlayer() {
  stampSpots.forEach((spot) => {
    spot.completed = false;
    spot.wrongAttempt = false;
    if (spot.ringMat) spot.ringMat.color.setHex(0xffffff);
    if (spot.fillMat) spot.fillMat.color.setHex(0xffffff);
  });

  if (playerRig.group) {
    playerRig.group.position.set(-9, 0, -7);
    playerRig.targetPos = null;
    playerRig.isMoving = false;
    playerRig.activeSpotId = null;
    if (playerRig.leftLeg) playerRig.leftLeg.rotation.x = 0;
    if (playerRig.rightLeg) playerRig.rightLeg.rotation.x = 0;
    if (playerRig.leftArm) playerRig.leftArm.rotation.x = 0;
    if (playerRig.rightArm) playerRig.rightArm.rotation.x = 0;
  }
}