// Three.js シーンのセットアップ
let scene, camera, renderer, controls;
let leftDoor, rightDoor;
let leftDoorMaterial, rightDoorMaterial;
let leds = [];
let isDoorsOpen = false;

// テクスチャローダー
const textureLoader = new THREE.TextureLoader();

// デフォルトテクスチャの作成
function createDefaultTexture() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = 512;
    canvas.height = 1024;
    
    // グラデーション背景
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#e0e0e0');
    gradient.addColorStop(0.5, '#c0c0c0');
    gradient.addColorStop(1, '#a0a0a0');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 縦線パターン
    ctx.strokeStyle = 'rgba(150, 150, 150, 0.3)';
    ctx.lineWidth = 2;
    for (let x = 20; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
}

function init() {
    // シーンの作成
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);
    scene.fog = new THREE.Fog(0x1a1a1a, 1, 100);
    
    // カメラの設定
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 0, 15);
    
    // レンダラーの設定
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.getElementById('canvas-container').appendChild(renderer.domElement);
    
    // OrbitControlsの設定
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 30;
    controls.minDistance = 5;
    
    // ライトの追加
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    scene.add(directionalLight);
    
    // エレベーターの作成
    createElevator();
    
    // イベントリスナーの設定
    setupEventListeners();
    
    // アニメーションループ
    animate();
}

function createElevator() {
    // エレベーターフレーム
    const frameGroup = new THREE.Group();
    
    // 背面壁
    const backWallGeometry = new THREE.BoxGeometry(4, 6, 0.1);
    const backWallMaterial = new THREE.MeshPhongMaterial({ color: 0x2a2a2a });
    const backWall = new THREE.Mesh(backWallGeometry, backWallMaterial);
    backWall.position.z = -1;
    backWall.receiveShadow = true;
    frameGroup.add(backWall);
    
    // 側面壁
    const sideWallGeometry = new THREE.BoxGeometry(0.1, 6, 2);
    const sideWallMaterial = new THREE.MeshPhongMaterial({ color: 0x2a2a2a });
    
    const leftWall = new THREE.Mesh(sideWallGeometry, sideWallMaterial);
    leftWall.position.x = -2;
    leftWall.receiveShadow = true;
    frameGroup.add(leftWall);
    
    const rightWall = new THREE.Mesh(sideWallGeometry, sideWallMaterial);
    rightWall.position.x = 2;
    rightWall.receiveShadow = true;
    frameGroup.add(rightWall);
    
    // 床
    const floorGeometry = new THREE.BoxGeometry(4, 0.1, 2);
    const floorMaterial = new THREE.MeshPhongMaterial({ color: 0x1a1a1a });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.position.y = -3;
    floor.receiveShadow = true;
    frameGroup.add(floor);
    
    // 天井
    const ceilingGeometry = new THREE.BoxGeometry(4, 0.1, 2);
    const ceilingMaterial = new THREE.MeshPhongMaterial({ color: 0x1a1a1a });
    const ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
    ceiling.position.y = 3;
    ceiling.receiveShadow = true;
    frameGroup.add(ceiling);
    
    scene.add(frameGroup);
    
    // エレベータードアの作成
    createDoors();
    
    // LEDライトの作成
    createLEDs();
}

function createDoors() {
    const doorGeometry = new THREE.BoxGeometry(1.9, 5.5, 0.02);
    
    // デフォルトテクスチャ
    const defaultTexture = createDefaultTexture();
    
    // 左ドア
    leftDoorMaterial = new THREE.MeshPhongMaterial({
        map: defaultTexture,
        metalness: 0.3,
        roughness: 0.4
    });
    leftDoor = new THREE.Mesh(doorGeometry, leftDoorMaterial);
    leftDoor.position.x = -0.95;
    leftDoor.position.z = 0;
    leftDoor.castShadow = true;
    scene.add(leftDoor);
    
    // 右ドア
    rightDoorMaterial = new THREE.MeshPhongMaterial({
        map: defaultTexture.clone(),
        metalness: 0.3,
        roughness: 0.4
    });
    rightDoor = new THREE.Mesh(doorGeometry, rightDoorMaterial);
    rightDoor.position.x = 0.95;
    rightDoor.position.z = 0;
    rightDoor.castShadow = true;
    scene.add(rightDoor);
}

function createLEDs() {
    const ledGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    
    // 上部LED
    for (let i = 0; i < 12; i++) {
        const ledMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 0
        });
        const led = new THREE.Mesh(ledGeometry, ledMaterial);
        led.position.x = -5 + i * 0.9;
        led.position.y = 6.5;
        led.position.z = 0;
        scene.add(led);
        leds.push({ mesh: led, phase: Math.random() * Math.PI * 2 });
    }
    
    // 左側LED
    for (let i = 0; i < 15; i++) {
        const ledMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 0
        });
        const led = new THREE.Mesh(ledGeometry, ledMaterial);
        led.position.x = -4.5;
        led.position.y = 2.5 - i * 0.35;
        led.position.z = 0;
        scene.add(led);
        leds.push({ mesh: led, phase: Math.random() * Math.PI * 2 });
    }
    
    // 右側LED
    for (let i = 0; i < 15; i++) {
        const ledMaterial = new THREE.MeshPhongMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 0
        });
        const led = new THREE.Mesh(ledGeometry, ledMaterial);
        led.position.x = 4.5;
        led.position.y = 2.5 - i * 0.35;
        led.position.z = 0;
        scene.add(led);
        leds.push({ mesh: led, phase: Math.random() * Math.PI * 2 });
    }
}

function openDoors() {
    if (!isDoorsOpen) {
        isDoorsOpen = true;
        // ドアの開閉アニメーション用にgsapライブラリを使用
        animateDoor(leftDoor, -2.75);
        animateDoor(rightDoor, 2.75);
    }
}

function closeDoors() {
    if (isDoorsOpen) {
        isDoorsOpen = false;
        animateDoor(leftDoor, -0.95);
        animateDoor(rightDoor, 0.95);
    }
}

function animateDoor(door, targetX) {
    const startX = door.position.x;
    const duration = 1500; // ミリ秒
    const startTime = Date.now();
    
    function updatePosition() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // イージング関数
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        door.position.x = startX + (targetX - startX) * easeProgress;
        
        if (progress < 1) {
            requestAnimationFrame(updatePosition);
        }
    }
    
    updatePosition();
}

function handleImageUpload(file, material) {
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = function(e) {
            textureLoader.load(e.target.result, function(texture) {
                material.map = texture;
                material.needsUpdate = true;
            });
        };
        reader.readAsDataURL(file);
    }
}

function setupEventListeners() {
    // ボタンイベント
    document.getElementById('openButton').addEventListener('click', openDoors);
    document.getElementById('closeButton').addEventListener('click', closeDoors);
    
    // 画像アップロード
    document.getElementById('leftDoorUpload').addEventListener('change', function(e) {
        handleImageUpload(e.target.files[0], leftDoorMaterial);
    });
    
    document.getElementById('rightDoorUpload').addEventListener('change', function(e) {
        handleImageUpload(e.target.files[0], rightDoorMaterial);
    });
    
    // リセットボタン
    document.getElementById('resetButton').addEventListener('click', function() {
        const defaultTexture = createDefaultTexture();
        leftDoorMaterial.map = defaultTexture;
        rightDoorMaterial.map = defaultTexture.clone();
        leftDoorMaterial.needsUpdate = true;
        rightDoorMaterial.needsUpdate = true;
        
        document.getElementById('leftDoorUpload').value = '';
        document.getElementById('rightDoorUpload').value = '';
    });
    
    // ウィンドウリサイズ
    window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    
    controls.update();
    
    // LEDアニメーション
    const time = Date.now() * 0.001;
    leds.forEach((led) => {
        const intensity = (Math.sin(time * 2 + led.phase) + 1) * 0.5;
        led.mesh.material.emissiveIntensity = intensity * 0.8;
    });
    
    renderer.render(scene, camera);
}

// 初期化
window.addEventListener('DOMContentLoaded', init);