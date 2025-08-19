const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

let selectedFireworkType = 'normal';
const fireworks = [];
const particles = [];

class Particle {
    constructor(x, y, color, velocity, type = 'normal', z = 0) {
        this.x = x;
        this.y = y;
        this.z = z;
        this.initialZ = z;
        this.color = color;
        this.velocity = velocity;
        this.type = type;
        this.alpha = 1;
        this.decay = 0.01;
        this.size = 2;
        this.trail = [];
        this.trailLength = 10;
        this.perspective = 800;
    }

    update() {
        const scale = this.perspective / (this.perspective + this.z);
        const screenX = canvas.width / 2 + (this.x - canvas.width / 2) * scale;
        const screenY = canvas.height / 2 + (this.y - canvas.height / 2) * scale;
        
        this.trail.push({ x: screenX, y: screenY, z: this.z });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }

        this.velocity.x *= 0.99;
        this.velocity.y *= 0.99;
        this.velocity.y += 0.15;

        this.x += this.velocity.x;
        this.y += this.velocity.y;
        
        if (this.velocity.z) {
            this.z += this.velocity.z;
            if (this.z > 0) {
                this.velocity.z *= 1.05;
            } else {
                this.velocity.z *= 0.98;
            }
        }
        
        this.alpha -= this.decay;

        if (this.type === 'willow') {
            this.velocity.y += 0.1;
            this.decay = 0.005;
        }
        
        if (this.z > this.perspective * 2) {
            this.alpha = 0;
        }
    }

    draw() {
        ctx.save();
        
        for (let i = 0; i < this.trail.length; i++) {
            const trail = this.trail[i];
            const trailScale = this.perspective / (this.perspective + trail.z);
            const trailSize = this.size * 0.5 * trailScale;
            const trailAlpha = (i / this.trail.length) * this.alpha * 0.5;
            
            ctx.globalAlpha = trailAlpha;
            ctx.fillStyle = this.color;
            ctx.fillRect(trail.x - trailSize/2, trail.y - trailSize/2, trailSize, trailSize);
        }
        
        const scale = this.perspective / (this.perspective + this.z);
        const screenX = canvas.width / 2 + (this.x - canvas.width / 2) * scale;
        const screenY = canvas.height / 2 + (this.y - canvas.height / 2) * scale;
        const screenSize = this.size * scale * (1 + this.z / 200) * 2;
        
        ctx.globalAlpha = this.alpha * (1 - Math.max(0, this.z / (this.perspective * 2)));
        ctx.fillStyle = this.color;
        
        if (screenSize > 15) {
            ctx.shadowBlur = screenSize;
            ctx.shadowColor = this.color;
            const gradient = ctx.createRadialGradient(screenX, screenY, 0, screenX, screenY, screenSize);
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(0.3, this.color);
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.fillRect(screenX - screenSize, screenY - screenSize, screenSize * 2, screenSize * 2);
            ctx.shadowBlur = 0;
        } else {
            ctx.fillRect(screenX - screenSize/2, screenY - screenSize/2, screenSize, screenSize);
        }
        
        ctx.restore();
    }
}

class Firework {
    constructor(x, y, targetY, type = 'normal') {
        this.x = x;
        this.y = y;
        this.targetY = targetY;
        this.type = type;
        this.velocity = { x: 0, y: -15 };
        this.trail = [];
        this.trailLength = 20;
        this.exploded = false;
    }

    update() {
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.trailLength) {
            this.trail.shift();
        }

        this.velocity.y += 0.3;
        this.y += this.velocity.y;

        if (this.velocity.y >= 0 || this.y <= this.targetY) {
            this.explode();
        }
    }

    explode() {
        this.exploded = true;
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffffff'];
        
        switch(this.type) {
            case 'normal':
                this.createNormalExplosion(colors);
                break;
            case 'chrysanthemum':
                this.createChrysanthemumExplosion(colors);
                break;
            case 'willow':
                this.createWillowExplosion(['#ffcc00', '#ff9900', '#ff6600']);
                break;
            case 'heart':
                this.createHeartExplosion(['#ff1493', '#ff69b4', '#ffb6c1']);
                break;
        }
    }

    createNormalExplosion(colors) {
        const particleCount = 200;
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 / particleCount) * i;
            const elevation = (Math.random() - 0.5) * Math.PI;
            const speed = 3 + Math.random() * 7;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            const zSpeed = Math.random() < 0.7 ? Math.random() * 30 - 5 : 0;
            const initialZ = Math.random() < 0.3 ? -200 - Math.random() * 300 : 0;
            
            particles.push(new Particle(
                this.x,
                this.y,
                color,
                {
                    x: Math.cos(angle) * Math.cos(elevation) * speed * 0.5,
                    y: Math.sin(angle) * Math.cos(elevation) * speed * 0.5,
                    z: zSpeed
                },
                'normal',
                initialZ
            ));
        }
        
        for (let i = 0; i < 20; i++) {
            const color = colors[Math.floor(Math.random() * colors.length)];
            particles.push(new Particle(
                this.x + (Math.random() - 0.5) * 50,
                this.y + (Math.random() - 0.5) * 50,
                color,
                {
                    x: (Math.random() - 0.5) * 2,
                    y: (Math.random() - 0.5) * 2,
                    z: 50 + Math.random() * 30
                },
                'normal',
                -100
            ));
        }
    }

    createChrysanthemumExplosion(colors) {
        const layers = 2;
        const particlesPerLayer = [50, 100];
        const speeds = [8, 4];
        
        for (let layer = 0; layer < layers; layer++) {
            setTimeout(() => {
                for (let i = 0; i < particlesPerLayer[layer]; i++) {
                    const angle = (Math.PI * 2 / particlesPerLayer[layer]) * i;
                    const speed = speeds[layer] + Math.random() * 2;
                    const color = colors[Math.floor(Math.random() * colors.length)];
                    
                    const zSpeed = layer === 0 ? Math.random() * 25 - 5 : Math.random() * 15;
                    const initialZ = layer === 0 ? -150 - Math.random() * 150 : 0;
                    
                    particles.push(new Particle(
                        this.x,
                        this.y,
                        color,
                        {
                            x: Math.cos(angle) * speed * 0.6,
                            y: Math.sin(angle) * speed * 0.6,
                            z: zSpeed
                        },
                        'chrysanthemum',
                        initialZ
                    ));
                }
            }, layer * 100);
        }
    }

    createWillowExplosion(colors) {
        const particleCount = 80;
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 / particleCount) * i;
            const speed = 3 + Math.random() * 3;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            particles.push(new Particle(
                this.x,
                this.y,
                color,
                {
                    x: Math.cos(angle) * speed * 0.7,
                    y: Math.sin(angle) * speed * 0.7 - 2,
                    z: Math.random() * 20 - 2
                },
                'willow',
                -100 - Math.random() * 100
            ));
        }
    }

    createHeartExplosion(colors) {
        const particleCount = 100;
        for (let i = 0; i < particleCount; i++) {
            const t = (i / particleCount) * Math.PI * 2;
            const heartX = 16 * Math.pow(Math.sin(t), 3);
            const heartY = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
            
            const speed = 0.5;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            particles.push(new Particle(
                this.x,
                this.y,
                color,
                {
                    x: heartX * speed * 0.8,
                    y: heartY * speed * 0.8,
                    z: Math.random() * 40 + 10
                },
                'heart',
                -200
            ));
        }
    }

    draw() {
        if (!this.exploded) {
            ctx.save();
            
            for (let i = 0; i < this.trail.length; i++) {
                const alpha = i / this.trail.length;
                ctx.globalAlpha = alpha;
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(this.trail[i].x, this.trail[i].y, 2, 2);
            }
            
            ctx.globalAlpha = 1;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(this.x, this.y, 3, 3);
            ctx.restore();
        }
    }
}

document.querySelectorAll('.type-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.type-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        selectedFireworkType = e.target.dataset.type;
    });
});

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const targetY = y - 100 - Math.random() * 100;
    
    fireworks.push(new Firework(x, canvas.height, targetY, selectedFireworkType));
});

function animate() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let i = fireworks.length - 1; i >= 0; i--) {
        const firework = fireworks[i];
        firework.update();
        firework.draw();
        
        if (firework.exploded) {
            fireworks.splice(i, 1);
        }
    }

    particles.sort((a, b) => b.z - a.z);
    
    for (let i = particles.length - 1; i >= 0; i--) {
        const particle = particles[i];
        particle.update();
        particle.draw();
        
        if (particle.alpha <= 0) {
            particles.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}

animate();