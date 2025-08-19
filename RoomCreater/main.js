import * as THREE from 'three';

class RoomCreator {
    constructor() {
        this.gridSize = 30;
        this.cellSize = 20;
        this.scale = 1;
        this.wallHeight = 2.5;
        
        this.gridData = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(0));
        
        this.isDrawing = false;
        this.isErasing = false;
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.isFirstPerson = false;
        
        this.movement = {
            forward: false,
            backward: false,
            left: false,
            right: false,
            shift: false
        };
        
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        
        this.init();
    }
    
    init() {
        this.setupEditor2D();
        this.setup3DViewer();
        this.setupEventListeners();
        this.drawGrid();
        this.animate();
    }
    
    setupEditor2D() {
        this.canvas2D = document.getElementById('editor2D');
        this.ctx = this.canvas2D.getContext('2d');
        
        this.canvas2D.width = this.gridSize * this.cellSize;
        this.canvas2D.height = this.gridSize * this.cellSize;
        
        this.canvas2D.addEventListener('mousedown', this.handleMouseDown.bind(this));
        this.canvas2D.addEventListener('mousemove', this.handleMouseMove.bind(this));
        this.canvas2D.addEventListener('mouseup', this.handleMouseUp.bind(this));
        this.canvas2D.addEventListener('mouseleave', this.handleMouseUp.bind(this));
    }
    
    setup3DViewer() {
        const container = document.getElementById('viewer3D');
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0xf0f0f0);
        this.scene.fog = new THREE.Fog(0xf0f0f0, 10, 50);
        
        this.camera = new THREE.PerspectiveCamera(
            75,
            container.clientWidth / container.clientHeight,
            0.1,
            1000
        );
        this.camera.position.set(15, 15, 15);
        this.camera.lookAt(0, 0, 0);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(container.clientWidth, container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(this.renderer.domElement);
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.4);
        directionalLight.position.set(10, 20, 10);
        directionalLight.castShadow = true;
        directionalLight.shadow.camera.left = -20;
        directionalLight.shadow.camera.right = 20;
        directionalLight.shadow.camera.top = 20;
        directionalLight.shadow.camera.bottom = -20;
        this.scene.add(directionalLight);
        
        const gridHelper = new THREE.GridHelper(30, 30, 0x999999, 0xcccccc);
        this.scene.add(gridHelper);
        
        this.orbitControls = {
            theta: 0,
            phi: Math.PI / 4,
            radius: 25
        };
        
        this.updateCameraPosition();
        
        window.addEventListener('resize', () => {
            const container = document.getElementById('viewer3D');
            this.camera.aspect = container.clientWidth / container.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(container.clientWidth, container.clientHeight);
        });
    }
    
    updateCameraPosition() {
        if (!this.isFirstPerson) {
            this.camera.position.x = this.orbitControls.radius * Math.sin(this.orbitControls.theta) * Math.cos(this.orbitControls.phi);
            this.camera.position.y = this.orbitControls.radius * Math.sin(this.orbitControls.phi);
            this.camera.position.z = this.orbitControls.radius * Math.cos(this.orbitControls.theta) * Math.cos(this.orbitControls.phi);
            this.camera.lookAt(0, 0, 0);
        }
    }
    
    setupEventListeners() {
        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clearGrid();
        });
        
        document.getElementById('generate3DBtn').addEventListener('click', () => {
            this.generate3DRoom();
        });
        
        document.getElementById('toggleViewBtn').addEventListener('click', () => {
            this.toggleView();
        });
        
        const heightSlider = document.getElementById('wallHeight');
        const heightValue = document.getElementById('heightValue');
        
        heightSlider.addEventListener('input', (e) => {
            this.wallHeight = parseFloat(e.target.value);
            heightValue.textContent = this.wallHeight.toFixed(1);
            
            if (this.scene.getObjectByName('walls')) {
                this.generate3DRoom();
            }
        });
        
        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };
        
        this.renderer.domElement.addEventListener('mousedown', (e) => {
            if (!this.isFirstPerson) {
                isDragging = true;
                previousMousePosition = { x: e.clientX, y: e.clientY };
            }
        });
        
        this.renderer.domElement.addEventListener('mousemove', (e) => {
            if (!this.isFirstPerson && isDragging) {
                const deltaX = e.clientX - previousMousePosition.x;
                const deltaY = e.clientY - previousMousePosition.y;
                
                this.orbitControls.theta -= deltaX * 0.01;
                this.orbitControls.phi = Math.max(0.1, Math.min(Math.PI - 0.1, this.orbitControls.phi - deltaY * 0.01));
                
                this.updateCameraPosition();
                
                previousMousePosition = { x: e.clientX, y: e.clientY };
            }
            
            if (this.isFirstPerson && document.pointerLockElement === this.renderer.domElement) {
                const sensitivity = 0.002;
                this.camera.rotation.y -= e.movementX * sensitivity;
                const newRotationX = this.camera.rotation.x - e.movementY * sensitivity;
                this.camera.rotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, newRotationX));
                this.camera.rotation.z = 0;
            }
        });
        
        this.renderer.domElement.addEventListener('mouseup', () => {
            isDragging = false;
        });
        
        this.renderer.domElement.addEventListener('wheel', (e) => {
            if (!this.isFirstPerson) {
                this.orbitControls.radius = Math.max(5, Math.min(50, this.orbitControls.radius + e.deltaY * 0.05));
                this.updateCameraPosition();
            }
        });
        
        document.addEventListener('keydown', (e) => {
            if (this.isFirstPerson) {
                switch(e.key.toLowerCase()) {
                    case 'w': this.movement.forward = true; break;
                    case 's': this.movement.backward = true; break;
                    case 'a': this.movement.left = true; break;
                    case 'd': this.movement.right = true; break;
                    case 'shift': this.movement.shift = true; break;
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (this.isFirstPerson) {
                switch(e.key.toLowerCase()) {
                    case 'w': this.movement.forward = false; break;
                    case 's': this.movement.backward = false; break;
                    case 'a': this.movement.left = false; break;
                    case 'd': this.movement.right = false; break;
                    case 'shift': this.movement.shift = false; break;
                }
            }
        });
        
        this.renderer.domElement.addEventListener('click', () => {
            if (this.isFirstPerson && document.pointerLockElement !== this.renderer.domElement) {
                this.renderer.domElement.requestPointerLock();
            }
        });
        
        document.addEventListener('pointerlockchange', () => {
            if (document.pointerLockElement !== this.renderer.domElement && this.isFirstPerson) {
                console.log('Pointer lock released');
            }
        });
    }
    
    handleMouseDown(e) {
        const rect = this.canvas2D.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / this.cellSize);
        const y = Math.floor((e.clientY - rect.top) / this.cellSize);
        
        if (x >= 0 && x < this.gridSize && y >= 0 && y < this.gridSize) {
            this.isDrawing = true;
            this.isErasing = this.gridData[y][x] === 1;
            this.toggleCell(x, y);
        }
    }
    
    handleMouseMove(e) {
        if (this.isDrawing) {
            const rect = this.canvas2D.getBoundingClientRect();
            const x = Math.floor((e.clientX - rect.left) / this.cellSize);
            const y = Math.floor((e.clientY - rect.top) / this.cellSize);
            
            if (x >= 0 && x < this.gridSize && y >= 0 && y < this.gridSize) {
                if (this.isErasing) {
                    this.gridData[y][x] = 0;
                } else {
                    this.gridData[y][x] = 1;
                }
                this.drawGrid();
                this.updateRoomSize();
            }
        }
    }
    
    handleMouseUp() {
        this.isDrawing = false;
        this.isErasing = false;
    }
    
    toggleCell(x, y) {
        this.gridData[y][x] = this.gridData[y][x] === 0 ? 1 : 0;
        this.drawGrid();
        this.updateRoomSize();
    }
    
    clearGrid() {
        this.gridData = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(0));
        this.drawGrid();
        this.updateRoomSize();
        
        const wallsGroup = this.scene.getObjectByName('walls');
        if (wallsGroup) {
            this.scene.remove(wallsGroup);
        }
        
        const floor = this.scene.getObjectByName('floor');
        if (floor) {
            this.scene.remove(floor);
        }
        
        document.getElementById('toggleViewBtn').style.display = 'none';
        document.querySelector('.view-controls').style.display = 'none';
    }
    
    drawGrid() {
        this.ctx.clearRect(0, 0, this.canvas2D.width, this.canvas2D.height);
        
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= this.gridSize; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.cellSize, 0);
            this.ctx.lineTo(i * this.cellSize, this.gridSize * this.cellSize);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.cellSize);
            this.ctx.lineTo(this.gridSize * this.cellSize, i * this.cellSize);
            this.ctx.stroke();
        }
        
        this.ctx.fillStyle = '#667eea';
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                if (this.gridData[y][x] === 1) {
                    this.ctx.fillRect(x * this.cellSize, y * this.cellSize, this.cellSize, this.cellSize);
                }
            }
        }
    }
    
    updateRoomSize() {
        let minX = this.gridSize, maxX = 0, minY = this.gridSize, maxY = 0;
        let hasWalls = false;
        
        for (let y = 0; y < this.gridSize; y++) {
            for (let x = 0; x < this.gridSize; x++) {
                if (this.gridData[y][x] === 1) {
                    hasWalls = true;
                    minX = Math.min(minX, x);
                    maxX = Math.max(maxX, x);
                    minY = Math.min(minY, y);
                    maxY = Math.max(maxY, y);
                }
            }
        }
        
        if (hasWalls) {
            const width = (maxX - minX + 1) * this.scale;
            const height = (maxY - minY + 1) * this.scale;
            document.getElementById('roomSize').textContent = `部屋サイズ: ${width}m x ${height}m`;
        } else {
            document.getElementById('roomSize').textContent = '部屋サイズ: 0m x 0m';
        }
    }
    
    generate3DRoom() {
        const existingWalls = this.scene.getObjectByName('walls');
        if (existingWalls) {
            this.scene.remove(existingWalls);
        }
        
        const existingFloor = this.scene.getObjectByName('floor');
        if (existingFloor) {
            this.scene.remove(existingFloor);
        }
        
        const wallsGroup = new THREE.Group();
        wallsGroup.name = 'walls';
        
        const wallMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x8888aa,
            roughness: 0.8,
            metalness: 0.2
        });
        
        const wallGeometry = new THREE.BoxGeometry(1, this.wallHeight, 1);
        
        let minX = this.gridSize, maxX = 0, minZ = this.gridSize, maxZ = 0;
        
        for (let z = 0; z < this.gridSize; z++) {
            for (let x = 0; x < this.gridSize; x++) {
                if (this.gridData[z][x] === 1) {
                    minX = Math.min(minX, x);
                    maxX = Math.max(maxX, x);
                    minZ = Math.min(minZ, z);
                    maxZ = Math.max(maxZ, z);
                    
                    const wall = new THREE.Mesh(wallGeometry, wallMaterial);
                    wall.position.set(
                        x - this.gridSize / 2,
                        this.wallHeight / 2,
                        z - this.gridSize / 2
                    );
                    wall.castShadow = true;
                    wall.receiveShadow = true;
                    wallsGroup.add(wall);
                }
            }
        }
        
        const floorWidth = maxX - minX + 3;
        const floorDepth = maxZ - minZ + 3;
        const floorGeometry = new THREE.PlaneGeometry(floorWidth, floorDepth);
        const floorMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xffffff,
            roughness: 0.9,
            metalness: 0.1
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(
            (minX + maxX) / 2 - this.gridSize / 2,
            0,
            (minZ + maxZ) / 2 - this.gridSize / 2
        );
        floor.receiveShadow = true;
        floor.name = 'floor';
        
        this.scene.add(wallsGroup);
        this.scene.add(floor);
        
        document.getElementById('toggleViewBtn').style.display = 'inline-block';
    }
    
    toggleView() {
        this.isFirstPerson = !this.isFirstPerson;
        const btn = document.getElementById('toggleViewBtn');
        const viewControls = document.querySelector('.view-controls');
        
        if (this.isFirstPerson) {
            this.camera.position.set(0, 1.6, 0);
            this.camera.rotation.x = 0;
            this.camera.rotation.y = 0;
            this.camera.rotation.z = 0;
            this.camera.rotation.order = 'YXZ';
            btn.textContent = '俯瞰視点';
            viewControls.style.display = 'block';
            
            this.renderer.domElement.requestPointerLock();
        } else {
            this.updateCameraPosition();
            btn.textContent = '一人称視点';
            viewControls.style.display = 'none';
            
            if (document.pointerLockElement === this.renderer.domElement) {
                document.exitPointerLock();
            }
        }
    }
    
    updateFirstPersonMovement() {
        if (!this.isFirstPerson) return;
        
        const speed = this.movement.shift ? 0.3 : 0.1;
        
        this.velocity.x *= 0.9;
        this.velocity.z *= 0.9;
        
        if (this.movement.forward) {
            this.velocity.x -= Math.sin(this.camera.rotation.y) * speed;
            this.velocity.z -= Math.cos(this.camera.rotation.y) * speed;
        }
        if (this.movement.backward) {
            this.velocity.x += Math.sin(this.camera.rotation.y) * speed;
            this.velocity.z += Math.cos(this.camera.rotation.y) * speed;
        }
        if (this.movement.left) {
            this.velocity.x -= Math.cos(this.camera.rotation.y) * speed;
            this.velocity.z += Math.sin(this.camera.rotation.y) * speed;
        }
        if (this.movement.right) {
            this.velocity.x += Math.cos(this.camera.rotation.y) * speed;
            this.velocity.z -= Math.sin(this.camera.rotation.y) * speed;
        }
        
        this.camera.position.x += this.velocity.x;
        this.camera.position.z += this.velocity.z;
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        this.updateFirstPersonMovement();
        
        this.renderer.render(this.scene, this.camera);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new RoomCreator();
});