let scene, camera, renderer;
let cube;
let cubeFaceMaterials = [];
let cubeFaceVideos = { front: null, back: null, left: null, right: null };
let walls = [];
let wallEdges = []; // 壁のエッジ線用
let ceiling;
let moveForward = false, moveBackward = false, moveLeft = false, moveRight = false;
let prevTime = performance.now();
let velocity = new THREE.Vector3();
let direction = new THREE.Vector3();

// キューブ変形用の変数
let raycaster = new THREE.Raycaster();
let mouse = new THREE.Vector2();
let isMouseDown = false;
let deformationStart = 0;
let currentDeformation = 1.0;
let maxDeformation = 0.3; // 最小30%まで縮小
let originalCubeScale = new THREE.Vector3(1, 1, 1);
let originalWallPositions = [];
let originalWallScales = [];

function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 1.6, 3);

    renderer = new THREE.WebGLRenderer({ 
        canvas: document.getElementById('canvas'),
        antialias: true 
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4); // 環境光を少し減らす
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.3);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.camera.near = 0.1;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -10;
    directionalLight.shadow.camera.right = 10;
    directionalLight.shadow.camera.top = 10;
    directionalLight.shadow.camera.bottom = -10;
    scene.add(directionalLight);
    
    // ポイントライトを追加（各面を照らす）
    const pointLight1 = new THREE.PointLight(0xffffff, 0.3, 8);
    pointLight1.position.set(3, 3, 3);
    scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xffffff, 0.3, 8);
    pointLight2.position.set(-3, 3, -3);
    scene.add(pointLight2);

    createRoom();
    createCube();
    setupControls();
    setupFileUpload();
    setupColorControls();
    setupCubeInteraction();

    window.addEventListener('resize', onWindowResize, false);
}

function createRoom() {
    const roomSize = 10;
    const wallHeight = 5;
    
    // 床
    const floorGeometry = new THREE.PlaneGeometry(roomSize, roomSize);
    const floorMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xf0f0f0,
        roughness: 0.8,
        metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    
    // 天井
    const ceilingGeometry = new THREE.PlaneGeometry(roomSize, roomSize);
    const ceilingMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xf5f5f5,
        side: THREE.DoubleSide
    });
    ceiling = new THREE.Mesh(ceilingGeometry, ceilingMaterial);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = wallHeight;
    scene.add(ceiling);
    
    // 壁のマテリアル（光を反射するマテリアルに変更）
    const wallBaseMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        roughness: 0.8,
        metalness: 0.1
    });
    
    // 北壁（z = -5） - 少し暗め
    const northWallGeometry = new THREE.PlaneGeometry(roomSize, wallHeight);
    const northWallMaterial = wallBaseMaterial.clone();
    northWallMaterial.color = new THREE.Color(0xf8f8f8); // 微妙に暗い
    const northWall = new THREE.Mesh(northWallGeometry, northWallMaterial);
    northWall.position.set(0, wallHeight/2, -roomSize/2);
    northWall.receiveShadow = true;
    scene.add(northWall);
    walls.push(northWall);
    originalWallPositions.push(northWall.position.clone());
    originalWallScales.push(northWall.scale.clone());
    
    // 南壁（z = 5） - 明るめ
    const southWallGeometry = new THREE.PlaneGeometry(roomSize, wallHeight);
    const southWallMaterial = wallBaseMaterial.clone();
    southWallMaterial.color = new THREE.Color(0xffffff);
    const southWall = new THREE.Mesh(southWallGeometry, southWallMaterial);
    southWall.position.set(0, wallHeight/2, roomSize/2);
    southWall.rotation.y = Math.PI;
    southWall.receiveShadow = true;
    scene.add(southWall);
    walls.push(southWall);
    originalWallPositions.push(southWall.position.clone());
    originalWallScales.push(southWall.scale.clone());
    
    // 東壁（x = 5） - 少し暖色系
    const eastWallGeometry = new THREE.PlaneGeometry(roomSize, wallHeight);
    const eastWallMaterial = wallBaseMaterial.clone();
    eastWallMaterial.color = new THREE.Color(0xfffaf5);
    const eastWall = new THREE.Mesh(eastWallGeometry, eastWallMaterial);
    eastWall.position.set(roomSize/2, wallHeight/2, 0);
    eastWall.rotation.y = -Math.PI / 2;
    eastWall.receiveShadow = true;
    scene.add(eastWall);
    walls.push(eastWall);
    originalWallPositions.push(eastWall.position.clone());
    originalWallScales.push(eastWall.scale.clone());
    
    // 西壁（x = -5） - 少し寒色系
    const westWallGeometry = new THREE.PlaneGeometry(roomSize, wallHeight);
    const westWallMaterial = wallBaseMaterial.clone();
    westWallMaterial.color = new THREE.Color(0xf5f8ff);
    const westWall = new THREE.Mesh(westWallGeometry, westWallMaterial);
    westWall.position.set(-roomSize/2, wallHeight/2, 0);
    westWall.rotation.y = Math.PI / 2;
    westWall.receiveShadow = true;
    scene.add(westWall);
    walls.push(westWall);
    originalWallPositions.push(westWall.position.clone());
    originalWallScales.push(westWall.scale.clone());
    
    // 壁のエッジ線を追加
    createWallEdges(roomSize, wallHeight);
}

function createCube() {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    
    // デフォルトのマテリアル（青色）
    const defaultMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x4a9eff,
        roughness: 0.5,
        metalness: 0.5
    });
    
    // 6面分のマテリアル配列を作成
    // 順序: right(+X), left(-X), top(+Y), bottom(-Y), front(+Z), back(-Z)
    cubeFaceMaterials = [
        defaultMaterial.clone(), // right
        defaultMaterial.clone(), // left  
        defaultMaterial.clone(), // top
        defaultMaterial.clone(), // bottom
        defaultMaterial.clone(), // front
        defaultMaterial.clone()  // back
    ];
    
    cube = new THREE.Mesh(geometry, cubeFaceMaterials);
    cube.position.set(0, 2, 0);
    cube.castShadow = true;
    cube.receiveShadow = true;
    scene.add(cube);
}

function setupControls() {
    const canvas = renderer.domElement;
    
    canvas.addEventListener('click', () => {
        canvas.requestPointerLock();
    });

    document.addEventListener('pointerlockchange', () => {
        if (document.pointerLockElement === canvas) {
            document.addEventListener('mousemove', onMouseMove, false);
        } else {
            document.removeEventListener('mousemove', onMouseMove, false);
        }
    });

    document.addEventListener('keydown', onKeyDown, false);
    document.addEventListener('keyup', onKeyUp, false);
}

function onMouseMove(event) {
    const movementX = event.movementX || event.mozMovementX || event.webkitMovementX || 0;
    const movementY = event.movementY || event.mozMovementY || event.webkitMovementY || 0;

    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.setFromQuaternion(camera.quaternion);
    
    euler.y -= movementX * 0.002;
    euler.x -= movementY * 0.002;
    euler.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.x));
    
    camera.quaternion.setFromEuler(euler);
}

function onKeyDown(event) {
    switch (event.code) {
        case 'KeyW':
            moveForward = true;
            break;
        case 'KeyS':
            moveBackward = true;
            break;
        case 'KeyA':
            moveLeft = true;
            break;
        case 'KeyD':
            moveRight = true;
            break;
    }
}

function onKeyUp(event) {
    switch (event.code) {
        case 'KeyW':
            moveForward = false;
            break;
        case 'KeyS':
            moveBackward = false;
            break;
        case 'KeyA':
            moveLeft = false;
            break;
        case 'KeyD':
            moveRight = false;
            break;
    }
}

function setupFileUpload() {
    // キューブの各面用のファイルアップロード
    const faceInputs = document.querySelectorAll('.cube-face-upload input[type="file"]');
    faceInputs.forEach(input => {
        input.addEventListener('change', (event) => {
            const file = event.target.files[0];
            const faceName = event.target.dataset.face;
            const fileNameDiv = document.getElementById(`${faceName}FileName`);
            
            if (file) {
                fileNameDiv.textContent = file.name;
                
                const fileType = file.type.split('/')[0];
                
                if (fileType === 'image') {
                    loadCubeFaceImage(file, faceName);
                } else if (fileType === 'video') {
                    loadCubeFaceVideo(file, faceName);
                }
            }
        });
    });
}

function loadCubeFaceImage(file, faceName) {
    // 既存の動画を停止
    if (cubeFaceVideos[faceName]) {
        cubeFaceVideos[faceName].pause();
        cubeFaceVideos[faceName] = null;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(
            e.target.result,
            (texture) => {
                texture.wrapS = THREE.RepeatWrapping;
                texture.wrapT = THREE.RepeatWrapping;
                
                // 面のインデックスを取得
                const faceIndex = getFaceIndex(faceName);
                if (faceIndex !== -1) {
                    cubeFaceMaterials[faceIndex] = new THREE.MeshStandardMaterial({
                        map: texture,
                        roughness: 0.5,
                        metalness: 0.3
                    });
                    cube.material = cubeFaceMaterials;
                    console.log(`${faceName}面への画像貼り付けに成功しました`);
                }
            },
            undefined,
            (error) => {
                console.error(`${faceName}面への画像読み込みエラー:`, error);
            }
        );
    };
    reader.readAsDataURL(file);
}

function loadCubeFaceVideo(file, faceName) {
    // 既存の動画を停止
    if (cubeFaceVideos[faceName]) {
        cubeFaceVideos[faceName].pause();
        cubeFaceVideos[faceName] = null;
    }
    
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.src = url;
    video.loop = true;
    video.muted = true;
    video.crossOrigin = 'anonymous';
    
    video.addEventListener('loadeddata', () => {
        video.play();
        cubeFaceVideos[faceName] = video;
        
        const videoTexture = new THREE.VideoTexture(video);
        videoTexture.minFilter = THREE.LinearFilter;
        videoTexture.magFilter = THREE.LinearFilter;
        videoTexture.format = THREE.RGBAFormat;
        
        // 面のインデックスを取得
        const faceIndex = getFaceIndex(faceName);
        if (faceIndex !== -1) {
            cubeFaceMaterials[faceIndex] = new THREE.MeshStandardMaterial({
                map: videoTexture,
                roughness: 0.5,
                metalness: 0.3
            });
            cube.material = cubeFaceMaterials;
            console.log(`${faceName}面への動画貼り付けに成功しました`);
        }
    });
    
    video.addEventListener('error', (error) => {
        console.error(`${faceName}面への動画読み込みエラー:`, error);
    });
}

function getFaceIndex(faceName) {
    // Three.jsのBoxGeometryの面の順序
    // 0: right(+X), 1: left(-X), 2: top(+Y), 3: bottom(-Y), 4: front(+Z), 5: back(-Z)
    switch (faceName) {
        case 'right': return 0;
        case 'left': return 1;
        case 'front': return 4;
        case 'back': return 5;
        default: return -1;
    }
}

function updateMovement() {
    const time = performance.now();
    const delta = (time - prevTime) / 1000;

    velocity.x -= velocity.x * 10.0 * delta;
    velocity.z -= velocity.z * 10.0 * delta;

    direction.z = Number(moveForward) - Number(moveBackward);
    direction.x = Number(moveRight) - Number(moveLeft);
    direction.normalize();

    if (moveForward || moveBackward) velocity.z -= direction.z * 2.5 * delta;
    if (moveLeft || moveRight) velocity.x -= direction.x * 2.5 * delta;

    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.setFromQuaternion(camera.quaternion);
    euler.x = 0;
    
    const moveDirection = new THREE.Vector3(-velocity.x, 0, velocity.z);
    moveDirection.applyEuler(euler);
    
    const newPosition = camera.position.clone().add(moveDirection);
    
    const boundary = 4.5;
    if (Math.abs(newPosition.x) < boundary && Math.abs(newPosition.z) < boundary) {
        camera.position.copy(newPosition);
    }

    prevTime = time;
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    
    updateMovement();
    updateDeformation();
    
    const floatY = Math.sin(Date.now() * 0.001) * 0.1;
    cube.position.y = 2 + floatY;
    
    renderer.render(scene, camera);
}


function setupColorControls() {
    const wallColorInput = document.getElementById('wallColor');
    const ceilingColorInput = document.getElementById('ceilingColor');
    
    wallColorInput.addEventListener('input', (event) => {
        const color = new THREE.Color(event.target.value);
        walls.forEach(wall => {
            wall.material.color = color;
        });
    });
    
    ceilingColorInput.addEventListener('input', (event) => {
        const color = new THREE.Color(event.target.value);
        ceiling.material.color = color;
    });
}

function setupCubeInteraction() {
    const canvas = renderer.domElement;
    
    // マウスダウンイベント
    canvas.addEventListener('mousedown', (event) => {
        // ポインターロックされていない場合のみ変形機能を有効化
        if (document.pointerLockElement !== canvas) {
            updateMousePosition(event);
            checkCubeIntersection();
        }
    });
    
    // マウスアップイベント
    canvas.addEventListener('mouseup', () => {
        if (isMouseDown) {
            isMouseDown = false;
            // ゆっくり元に戻す
            restoreDeformation();
        }
    });
    
    // マウス移動イベント
    canvas.addEventListener('mousemove', (event) => {
        if (!document.pointerLockElement) {
            updateMousePosition(event);
        }
    });
}

function updateMousePosition(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function checkCubeIntersection() {
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(cube);
    
    if (intersects.length > 0) {
        isMouseDown = true;
        deformationStart = Date.now();
        // キューブの色を変える（押されている感を出す）
        cubeFaceMaterials.forEach(material => {
            if (material.color) {
                material.emissive = new THREE.Color(0xff0000);
                material.emissiveIntensity = 0.2;
            }
        });
    }
}

function updateDeformation() {
    if (isMouseDown) {
        // 押している時間に応じて変形量を計算
        const elapsed = Date.now() - deformationStart;
        const deformProgress = Math.min(elapsed / 2000, 1); // 2秒で最大変形
        
        // イージング関数（押し始めは遅く、後半は速く）
        const eased = 1 - Math.pow(1 - deformProgress, 3);
        currentDeformation = 1 - (eased * (1 - maxDeformation));
        
        // キューブを変形
        cube.scale.set(
            originalCubeScale.x * currentDeformation,
            originalCubeScale.y * currentDeformation,
            originalCubeScale.z * currentDeformation
        );
        
        // 部屋の壁も連動して大きく変形（最大60%まで中心に移動）
        const wallDeformation = 1 - (eased * 0.6); // 壁は60%まで
        walls.forEach((wall, index) => {
            const originalPos = originalWallPositions[index];
            
            // 壁を中心に向かって大きく移動
            wall.position.set(
                originalPos.x * wallDeformation,
                originalPos.y * (0.7 + 0.3 * wallDeformation), // Y位置も少し下げる
                originalPos.z * wallDeformation
            );
            
            // 壁を大きく歪める（高さを50%まで縮小）
            wall.scale.y = originalWallScales[index].y * (0.5 + 0.5 * wallDeformation);
            
            // 壁を少し内側に傾ける
            if (index === 0) wall.rotation.x = -0.2 * eased; // 北壁
            if (index === 1) wall.rotation.x = 0.2 * eased;  // 南壁
            if (index === 2) wall.rotation.z = -0.2 * eased; // 東壁
            if (index === 3) wall.rotation.z = 0.2 * eased;  // 西壁
        });
        
        // 天井も大きく下がる（最大で半分の高さまで）
        ceiling.position.y = 5 * (0.5 + 0.5 * wallDeformation);
        
        // 床も少し上がる（圧迫感を演出）
        const floor = scene.children.find(child => child.position.y === 0);
        if (floor && floor.rotation.x === -Math.PI / 2) {
            floor.position.y = -0.5 * eased;
        }
    }
}

function restoreDeformation() {
    // 元に戻すアニメーション
    const restoreDuration = 700; // 0.7秒で復元（少し長めに）
    const startTime = Date.now();
    const startDeformation = currentDeformation;
    
    function restore() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / restoreDuration, 1);
        
        // イージング（バウンス効果）
        const eased = 1 - Math.pow(1 - progress, 2);
        currentDeformation = startDeformation + (1 - startDeformation) * eased;
        
        // キューブを復元
        cube.scale.set(
            originalCubeScale.x * currentDeformation,
            originalCubeScale.y * currentDeformation,
            originalCubeScale.z * currentDeformation
        );
        
        // 壁を復元
        const wallRestoreProgress = eased;
        walls.forEach((wall, index) => {
            const originalPos = originalWallPositions[index];
            const currentPos = wall.position;
            
            wall.position.set(
                currentPos.x + (originalPos.x - currentPos.x) * wallRestoreProgress,
                currentPos.y + (originalPos.y - currentPos.y) * wallRestoreProgress,
                currentPos.z + (originalPos.z - currentPos.z) * wallRestoreProgress
            );
            
            wall.scale.y = wall.scale.y + (originalWallScales[index].y - wall.scale.y) * wallRestoreProgress;
            
            // 回転も元に戻す
            wall.rotation.x = wall.rotation.x * (1 - wallRestoreProgress);
            wall.rotation.z = wall.rotation.z * (1 - wallRestoreProgress);
        });
        
        // 天井を復元
        ceiling.position.y = ceiling.position.y + (5 - ceiling.position.y) * wallRestoreProgress;
        
        // 床を復元
        const floor = scene.children.find(child => child.position.y !== 0 && child.rotation.x === -Math.PI / 2);
        if (floor) {
            floor.position.y = floor.position.y * (1 - wallRestoreProgress);
        }
        
        // 色を元に戻す
        if (progress >= 1) {
            cubeFaceMaterials.forEach(material => {
                if (material.emissive) {
                    material.emissive = new THREE.Color(0x000000);
                    material.emissiveIntensity = 0;
                }
            });
        } else {
            requestAnimationFrame(restore);
        }
    }
    
    restore();
}

function createWallEdges(roomSize, wallHeight) {
    const edgeMaterial = new THREE.LineBasicMaterial({ 
        color: 0x888888,
        linewidth: 2
    });
    
    // 床と壁の境界線
    const floorEdgePoints = [];
    floorEdgePoints.push(new THREE.Vector3(-roomSize/2, 0, -roomSize/2));
    floorEdgePoints.push(new THREE.Vector3(roomSize/2, 0, -roomSize/2));
    floorEdgePoints.push(new THREE.Vector3(roomSize/2, 0, roomSize/2));
    floorEdgePoints.push(new THREE.Vector3(-roomSize/2, 0, roomSize/2));
    floorEdgePoints.push(new THREE.Vector3(-roomSize/2, 0, -roomSize/2));
    
    const floorEdgeGeometry = new THREE.BufferGeometry().setFromPoints(floorEdgePoints);
    const floorEdge = new THREE.Line(floorEdgeGeometry, edgeMaterial);
    scene.add(floorEdge);
    wallEdges.push(floorEdge);
    
    // 天井と壁の境界線
    const ceilingEdgePoints = [];
    ceilingEdgePoints.push(new THREE.Vector3(-roomSize/2, wallHeight, -roomSize/2));
    ceilingEdgePoints.push(new THREE.Vector3(roomSize/2, wallHeight, -roomSize/2));
    ceilingEdgePoints.push(new THREE.Vector3(roomSize/2, wallHeight, roomSize/2));
    ceilingEdgePoints.push(new THREE.Vector3(-roomSize/2, wallHeight, roomSize/2));
    ceilingEdgePoints.push(new THREE.Vector3(-roomSize/2, wallHeight, -roomSize/2));
    
    const ceilingEdgeGeometry = new THREE.BufferGeometry().setFromPoints(ceilingEdgePoints);
    const ceilingEdge = new THREE.Line(ceilingEdgeGeometry, edgeMaterial);
    scene.add(ceilingEdge);
    wallEdges.push(ceilingEdge);
    
    // 垂直エッジ（四隅）
    const cornerPositions = [
        [-roomSize/2, -roomSize/2],
        [roomSize/2, -roomSize/2],
        [roomSize/2, roomSize/2],
        [-roomSize/2, roomSize/2]
    ];
    
    cornerPositions.forEach(([x, z]) => {
        const verticalEdgePoints = [];
        verticalEdgePoints.push(new THREE.Vector3(x, 0, z));
        verticalEdgePoints.push(new THREE.Vector3(x, wallHeight, z));
        
        const verticalEdgeGeometry = new THREE.BufferGeometry().setFromPoints(verticalEdgePoints);
        const verticalEdge = new THREE.Line(verticalEdgeGeometry, edgeMaterial);
        scene.add(verticalEdge);
        wallEdges.push(verticalEdge);
    });
}

init();
animate();