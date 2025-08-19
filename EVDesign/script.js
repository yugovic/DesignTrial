document.addEventListener('DOMContentLoaded', function() {
    const leftDoorUpload = document.getElementById('leftDoorUpload');
    const rightDoorUpload = document.getElementById('rightDoorUpload');
    const leftDoorImage = document.getElementById('leftDoorImage');
    const rightDoorImage = document.getElementById('rightDoorImage');
    const leftDoor = document.getElementById('leftDoor');
    const rightDoor = document.getElementById('rightDoor');
    const openButton = document.getElementById('openButton');
    const closeButton = document.getElementById('closeButton');
    const resetButton = document.getElementById('resetButton');
    const floorNumber = document.querySelector('.floor-number');

    let currentFloor = 1;
    let isDoorsOpen = false;

    // 初期画像を生成
    function generateDefaultImage() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = 170;
        canvas.height = 520;
        
        // グラデーション背景
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#e0e0e0');
        gradient.addColorStop(0.5, '#c0c0c0');
        gradient.addColorStop(1, '#a0a0a0');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 縦線パターン
        ctx.strokeStyle = 'rgba(150, 150, 150, 0.3)';
        ctx.lineWidth = 1;
        for (let x = 10; x < canvas.width; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        return canvas.toDataURL();
    }

    // 初期画像を設定
    const defaultImage = generateDefaultImage();
    leftDoorImage.style.backgroundImage = `url(${defaultImage})`;
    rightDoorImage.style.backgroundImage = `url(${defaultImage})`;
    leftDoorImage.classList.add('has-image');
    rightDoorImage.classList.add('has-image');

    function handleImageUpload(fileInput, imageContainer) {
        const file = fileInput.files[0];
        
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                imageContainer.style.backgroundImage = `url(${e.target.result})`;
                imageContainer.classList.add('has-image');
            };
            
            reader.readAsDataURL(file);
        } else {
            alert('画像ファイルを選択してください。');
        }
    }

    function openDoors() {
        if (!isDoorsOpen) {
            leftDoor.classList.add('open');
            rightDoor.classList.add('open');
            isDoorsOpen = true;
            
            // フロア番号を変更するシミュレーション
            setTimeout(() => {
                currentFloor = Math.floor(Math.random() * 10) + 1;
                floorNumber.textContent = currentFloor;
            }, 1000);
        }
    }

    function closeDoors() {
        if (isDoorsOpen) {
            leftDoor.classList.remove('open');
            rightDoor.classList.remove('open');
            isDoorsOpen = false;
        }
    }

    leftDoorUpload.addEventListener('change', function() {
        handleImageUpload(leftDoorUpload, leftDoorImage);
    });

    rightDoorUpload.addEventListener('change', function() {
        handleImageUpload(rightDoorUpload, rightDoorImage);
    });

    resetButton.addEventListener('click', function() {
        leftDoorImage.style.backgroundImage = `url(${defaultImage})`;
        rightDoorImage.style.backgroundImage = `url(${defaultImage})`;
        leftDoorImage.classList.add('has-image');
        rightDoorImage.classList.add('has-image');
        leftDoorUpload.value = '';
        rightDoorUpload.value = '';
    });

    leftDoorImage.addEventListener('click', function() {
        if (!isDoorsOpen) {
            leftDoorUpload.click();
        }
    });

    rightDoorImage.addEventListener('click', function() {
        if (!isDoorsOpen) {
            rightDoorUpload.click();
        }
    });

    openButton.addEventListener('click', openDoors);
    closeButton.addEventListener('click', closeDoors);

    // キーボードショートカット
    document.addEventListener('keydown', function(e) {
        if (e.key === 'o' || e.key === 'O') {
            openDoors();
        } else if (e.key === 'c' || e.key === 'C') {
            closeDoors();
        }
    });
});