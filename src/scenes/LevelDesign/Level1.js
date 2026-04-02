import { BaseScene } from '../BaseScreen.js';
import { CONFIG } from '@/utils/constants.js';

export class Level1 extends BaseScene {
    constructor(game) {
        super(game, {
            name: 'Level 1',
            levelNumber: 1,
            description: 'Taman Ajaib - Temukan 12 koin untuk membuka portal!',
        });
        this.enemySpawnTimer = 0;
    }

    init() {
        this.setupBackground();
        this._createPlatforms();
        this._createCoins();
        this._createEnemies();
        this._createPortal();
        this._createDecorations();
        this.isLoaded = true;
    }

    setupBackground() {
        this.backgroundLayers = [
            { type: 'gradient', colors: ['#0d1b2a', '#1b263b', '#415a77', '#778da9'] },
            { type: 'stars', count: 50 },
            { type: 'moon', x: 850, y: 80, radius: 35 },
            { type: 'mountains', color: '#2d3e50' },
            { type: 'cityscape', color: '#1a252f' },
        ];
    }

    _drawStars(ctx) {
        const stars = [];
        for (let i = 0; i < 50; i++) {
            const x = (i * 73 + 17) % 1000;
            const y = (i * 41 + 13) % 150 + 20;
            const size = (i % 3) + 1;
            const twinkle = Math.sin(Date.now() / 500 + i) * 0.5 + 0.5;
            ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.8 + 0.2})`;
            ctx.beginPath();
            ctx.arc(x, y, size * 0.8, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    _drawMoon(ctx) {
        ctx.fillStyle = '#f5f5dc';
        ctx.beginPath();
        ctx.arc(850, 80, 35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0d1b2a';
        ctx.beginPath();
        ctx.arc(865, 70, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 200, 0.3)';
        ctx.beginPath();
        ctx.arc(850, 80, 45, 0, Math.PI * 2);
        ctx.fill();
    }

    _drawMountains(ctx) {
        const mountains = [
            { x: 0, width: 300, height: 180, color: '#2d3e50' },
            { x: 150, width: 250, height: 220, color: '#243342' },
            { x: 350, width: 280, height: 200, color: '#2d3e50' },
            { x: 550, width: 300, height: 240, color: '#1f2b36' },
            { x: 750, width: 250, height: 180, color: '#2d3e50' },
        ];
        mountains.forEach(mt => {
            ctx.fillStyle = mt.color;
            ctx.beginPath();
            ctx.moveTo(mt.x, 440);
            ctx.lineTo(mt.x + mt.width / 2, 440 - mt.height);
            ctx.lineTo(mt.x + mt.width, 440);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.beginPath();
            ctx.moveTo(mt.x + mt.width / 2, 440 - mt.height);
            ctx.lineTo(mt.x + mt.width / 2 - 30, 440 - mt.height + 50);
            ctx.lineTo(mt.x + mt.width / 2 + 30, 440 - mt.height + 50);
            ctx.closePath();
            ctx.fill();
        });
    }

    _drawCityscape(ctx) {
        const buildings = [
            { x: 30, w: 60, h: 120, windows: 3 },
            { x: 100, w: 45, h: 80, windows: 2 },
            { x: 160, w: 70, h: 150, windows: 4 },
            { x: 250, w: 50, h: 90, windows: 2 },
            { x: 320, w: 80, h: 130, windows: 3 },
            { x: 420, w: 55, h: 100, windows: 2 },
            { x: 500, w: 65, h: 140, windows: 3 },
            { x: 580, w: 45, h: 70, windows: 1 },
            { x: 640, w: 75, h: 160, windows: 4 },
            { x: 740, w: 50, h: 85, windows: 2 },
            { x: 810, w: 60, h: 110, windows: 3 },
            { x: 890, w: 55, h: 95, windows: 2 },
        ];
        buildings.forEach(b => {
            ctx.fillStyle = '#1a252f';
            ctx.fillRect(b.x, 440 - b.h, b.w, b.h);
            ctx.fillStyle = 'rgba(255, 223, 0, 0.7)';
            for (let i = 0; i < b.windows; i++) {
                for (let j = 0; j < 3; j++) {
                    if (Math.random() > 0.3) {
                        const wy = 440 - b.h + 15 + j * 25;
                        const wx = b.x + 10 + i * (b.w - 15) / b.windows;
                        ctx.fillRect(wx, wy, 8, 12);
                    }
                }
            }
            ctx.strokeStyle = '#2c3e50';
            ctx.lineWidth = 2;
            ctx.strokeRect(b.x, 440 - b.h, b.w, b.h);
        });
    }

    _createDecorations() {
        this.clouds = [
            { x: 80, y: 60, size: 60, speed: 0.2 },
            { x: 300, y: 40, size: 80, speed: 0.15 },
            { x: 550, y: 70, size: 50, speed: 0.25 },
            { x: 800, y: 50, size: 70, speed: 0.18 },
        ];
        
        this.trees = [
            { x: 50, type: 'pine' },
            { x: 200, type: 'oak' },
            { x: 450, type: 'pine' },
            { x: 700, type: 'oak' },
            { x: 900, type: 'pine' },
        ];
        
        this.flowers = [];
        for (let i = 0; i < 15; i++) {
            this.flowers.push({
                x: 30 + i * 65 + Math.random() * 20,
                color: ['#ff6b6b', '#ffe66d', '#ff9ff3', '#ffffff'][Math.floor(Math.random() * 4)],
                size: 3 + Math.random() * 3
            });
        }
    }

    _createPlatforms() {
        this.platforms = [
            { x: 0, y: CONFIG.CANVAS.HEIGHT - 60, width: 1000, height: 60, draw: (ctx, p) => {
                ctx.fillStyle = '#4a7c59';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#5d9c6f';
                ctx.fillRect(p.x, p.y, p.width, 10);
                for (let i = 0; i < 20; i++) {
                    ctx.fillStyle = i % 2 === 0 ? '#3d6b4a' : '#4a7c59';
                    ctx.fillRect(p.x + i * 50, p.y + 10, 50, 50);
                }
            }},
            { x: 30, y: 320, width: 60, height: 20, name: 'Blok A', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 100, y: 280, width: 45, height: 20, name: 'Blok B', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 160, y: 250, width: 70, height: 20, name: 'Blok C', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 250, y: 320, width: 50, height: 20, name: 'Blok D', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 320, y: 260, width: 80, height: 20, name: 'Blok E', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 420, y: 340, width: 55, height: 20, name: 'Blok F', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 500, y: 280, width: 65, height: 20, name: 'Blok G', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 580, y: 220, width: 45, height: 20, name: 'Blok H', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 640, y: 300, width: 75, height: 20, name: 'Blok I', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 740, y: 250, width: 50, height: 20, name: 'Blok J', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 810, y: 320, width: 60, height: 20, name: 'Blok K', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 890, y: 270, width: 55, height: 20, name: 'Blok L', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 200, y: 140, width: 80, height: 20, name: 'Blok M', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
            { x: 650, y: 110, width: 80, height: 20, name: 'Blok N', draw: (ctx, p) => {
                ctx.fillStyle = '#5D4037';
                ctx.fillRect(p.x, p.y, p.width, p.height);
                ctx.fillStyle = '#795548';
                ctx.fillRect(p.x, p.y, p.width, 6);
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 10px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(p.name, p.x + p.width/2, p.y + p.height/2 + 4);
            }},
        ];
    }

    _createCoins() {
        const coinPositions = [
            { x: 220, y: 340 }, { x: 250, y: 340 }, { x: 280, y: 340 },
            { x: 410, y: 280 }, { x: 440, y: 280 },
            { x: 590, y: 220 }, { x: 620, y: 220 }, { x: 650, y: 220 },
            { x: 790, y: 310 }, { x: 820, y: 310 }, { x: 850, y: 310 },
            { x: 50, y: 390 },
            { x: 220, y: 140 },
            { x: 670, y: 110 },
        ];
        this.coins = coinPositions.map((pos, i) => ({
            x: pos.x, y: pos.y, width: 24, height: 24,
            collected: false,
            animOffset: Math.random() * Math.PI * 2,
            collect() { this.collected = true; },
            update(dt) { this.animOffset += dt * 3; },
            draw: (ctx, c) => {
                if (c.collected) return;
                const bounceY = Math.sin(c.animOffset) * 3;
                const cx = c.x + 12;
                const cy = c.y + 12 + bounceY;
                
                ctx.save();
                ctx.shadowColor = '#FFD700';
                ctx.shadowBlur = 10;
                
                ctx.fillStyle = '#FFD700';
                ctx.beginPath();
                ctx.ellipse(cx, cy, 12, 12, 0, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#FFEB3B';
                ctx.beginPath();
                ctx.ellipse(cx - 3, cy - 3, 5, 4, -0.3, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.strokeStyle = '#B8860B';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(cx, cy, 12, 12, 0, 0, Math.PI * 2);
                ctx.stroke();
                
                ctx.fillStyle = '#FFF';
                ctx.font = 'bold 14px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('★', cx, cy + 5);
                
                ctx.restore();
            }
        }));
    }

    _createEnemies() {
        this.enemies = [];
        this.eagleSpawnX = -50;
    }

    spawnEagle() {
        const eagle = {
            x: this.eagleSpawnX,
            y: 50 + Math.random() * 80,
            width: 50,
            height: 30,
            dead: false,
            points: 30,
            dx: 2 + Math.random() * 1.5,
            attackTimer: 0,
            state: 'flying',
            die() { this.dead = true; },
            reset() { this.dead = false; this.x = -50; this.state = 'flying'; },
            update(dt, scene, player) {
                if (this.dead) return;
                
                if (this.state === 'flying') {
                    this.x += this.dx;
                    
                    const distToPlayer = Math.abs(this.x - player.x);
                    const heightDiff = Math.abs(this.y - player.y);
                    
                    if (distToPlayer < 120 && heightDiff < 100) {
                        this.state = 'diving';
                        this.attackTimer = 0;
                    }
                    
                    if (this.x > scene.canvas.width + 50) {
                        this.x = -50;
                        this.y = 50 + Math.random() * 80;
                    }
                } else if (this.state === 'diving') {
                    this.attackTimer += dt;
                    const diveSpeed = 3.5;
                    const targetY = player.y;
                    const dy = (targetY - this.y) * 0.08;
                    this.y += Math.min(diveSpeed, Math.max(-diveSpeed, dy));
                    this.x += this.dx * 1.5;
                    
                    if (this.x > scene.canvas.width + 50) {
                        this.state = 'flying';
                        this.x = -50;
                        this.y = 50 + Math.random() * 80;
                    }
                }
            },
            draw: (ctx, e) => {
                if (e.dead) return;
                
                ctx.fillStyle = '#5D4037';
                ctx.beginPath();
                ctx.ellipse(e.x + e.width/2, e.y + e.height/2 + 5, e.width/2, e.height/3, 0, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#8D6E63';
                ctx.beginPath();
                ctx.ellipse(e.x + e.width/2, e.y + e.height/2, e.width/2 - 5, e.height/2, 0, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#FFEB3B';
                ctx.beginPath();
                ctx.ellipse(e.x + e.width/2, e.y + e.height/2 - 2, 12, 8, 0, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.arc(e.x + e.width/2 + 4, e.y + e.height/2 - 2, 3, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#000';
                ctx.beginPath();
                ctx.moveTo(e.x + e.width - 5, e.y + e.height/2 - 5);
                ctx.lineTo(e.x + e.width + 8, e.y + e.height/2 - 10);
                ctx.lineTo(e.x + e.width - 5, e.y + e.height/2);
                ctx.fill();
                
                ctx.strokeStyle = '#8D6E63';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(e.x, e.y + e.height/2);
                ctx.lineTo(e.x - 20, e.y + e.height/2 - 10);
                ctx.moveTo(e.x, e.y + e.height/2);
                ctx.lineTo(e.x - 20, e.y + e.height/2 + 10);
                ctx.stroke();
                
                if (e.state === 'diving') {
                    ctx.fillStyle = '#FF5722';
                    ctx.beginPath();
                    ctx.moveTo(e.x + e.width + 5, e.y + e.height/2);
                    ctx.lineTo(e.x + e.width + 15, e.y + e.height/2 - 5);
                    ctx.lineTo(e.x + e.width + 15, e.y + e.height/2 + 5);
                    ctx.fill();
                }
            }
        };
        this.enemies.push(eagle);
    }

    _createPortal() {
        this.portal = {
            x: 920, y: 180, width: 50, height: 80,
            isOpen: false,
            animTimer: 0,
            update(dt) { this.animTimer += dt * 2; },
            draw: (ctx, p) => {
                const glow = Math.sin(p.animTimer) * 0.3 + 0.7;
                
                if (p.isOpen) {
                    ctx.save();
                    ctx.shadowColor = '#00FF00';
                    ctx.shadowBlur = 20 * glow;
                    ctx.fillStyle = `rgba(0, 255, 100, ${glow * 0.8})`;
                    ctx.fillRect(p.x, p.y, p.width, p.height);
                    
                    ctx.fillStyle = '#00FF00';
                    ctx.beginPath();
                    ctx.ellipse(p.x + p.width/2, p.y + p.height/2, 15, p.height/2 - 5, 0, 0, Math.PI * 2);
                    ctx.fill();
                    
                    ctx.strokeStyle = '#00FF00';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(p.x, p.y, p.width, p.height);
                    ctx.restore();
                } else {
                    ctx.fillStyle = '#37474F';
                    ctx.fillRect(p.x, p.y, p.width, p.height);
                    
                    ctx.strokeStyle = '#546E7A';
                    ctx.lineWidth = 3;
                    ctx.strokeRect(p.x, p.y, p.width, p.height);
                    
                    ctx.fillStyle = '#263238';
                    ctx.beginPath();
                    ctx.arc(p.x + p.width/2, p.y + p.height/2, 15, 0, Math.PI * 2);
                    ctx.fill();
                    
                    ctx.fillStyle = '#78909C';
                    ctx.font = 'bold 10px Arial';
                    ctx.textAlign = 'center';
                    ctx.fillText('? ', p.x + p.width/2, p.y + p.height/2 + 4);
                }
            }
        };
    }

    update(dt, player, projectiles) {
        super.update(dt, player, projectiles);
        
        this.enemySpawnTimer += dt;
        if (this.enemySpawnTimer > 4 && this.enemies.length < 3) {
            this.spawnEagle();
            this.enemySpawnTimer = 0;
        }
        
        this.enemies.forEach(enemy => {
            if (!enemy.dead) enemy.update(dt, this, player);
        });
    }

    draw(ctx) {
        this.drawBackground(ctx);
        this._drawDecorations(ctx);
        this._drawGround(ctx);
        
        this.platforms.forEach(p => p.draw(ctx, p));
        this.coins.forEach(c => c.draw(ctx, c));
        this.enemies.forEach(e => e.draw(ctx, e));
        if (this.portal) this.portal.draw(ctx, this.portal);
    }

    drawBackground(ctx) {
        const gradient = ctx.createLinearGradient(0, 0, 0, 500);
        gradient.addColorStop(0, '#0d1b2a');
        gradient.addColorStop(0.3, '#1b263b');
        gradient.addColorStop(0.6, '#415a77');
        gradient.addColorStop(1, '#778da9');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 1000, 500);
        
        this._drawStars(ctx);
        this._drawMoon(ctx);
        this._drawMountains(ctx);
        this._drawCityscape(ctx);
    }

    _drawDecorations(ctx) {
        this.clouds.forEach(cloud => {
            cloud.x += cloud.speed;
            if (cloud.x > 1050) cloud.x = -100;
            ctx.fillStyle = 'rgba(200, 210, 230, 0.25)';
            ctx.beginPath();
            ctx.arc(cloud.x, cloud.y, cloud.size * 0.5, 0, Math.PI * 2);
            ctx.arc(cloud.x + cloud.size * 0.4, cloud.y - 10, cloud.size * 0.4, 0, Math.PI * 2);
            ctx.arc(cloud.x + cloud.size * 0.8, cloud.y, cloud.size * 0.45, 0, Math.PI * 2);
            ctx.arc(cloud.x + cloud.size * 0.4, cloud.y + 15, cloud.size * 0.35, 0, Math.PI * 2);
            ctx.fill();
        });
        
        this.trees.forEach(tree => this._drawTree(ctx, tree));
        
        this.flowers.forEach(flower => {
            ctx.fillStyle = '#2e7d32';
            ctx.fillRect(flower.x, 380, 2, 10);
            ctx.fillStyle = flower.color;
            for (let i = 0; i < 5; i++) {
                const angle = (i / 5) * Math.PI * 2;
                ctx.beginPath();
                ctx.arc(flower.x + Math.cos(angle) * flower.size, 375 + Math.sin(angle) * flower.size, flower.size * 0.6, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = '#ffe066';
            ctx.beginPath();
            ctx.arc(flower.x, 375, flower.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    _drawGround(ctx) {
        const groundY = 440;
        
        ctx.fillStyle = '#1a472a';
        ctx.fillRect(0, groundY, 1000, 12);
        
        ctx.fillStyle = '#2d5a3d';
        ctx.fillRect(0, groundY + 12, 1000, 18);
        
        ctx.fillStyle = '#3d6b4d';
        ctx.fillRect(0, groundY + 30, 1000, 15);
        
        ctx.fillStyle = '#4a7a5a';
        ctx.fillRect(0, groundY + 45, 1000, 15);
    }

    _drawTree(ctx, tree) {
        const groundY = 440;
        
        ctx.fillStyle = '#4a3728';
        ctx.fillRect(tree.x + 20, groundY - 50, 18, 50);
        
        if (tree.type === 'pine') {
            ctx.fillStyle = '#1b5e20';
            ctx.beginPath();
            ctx.moveTo(tree.x + 29, groundY - 160);
            ctx.lineTo(tree.x - 5, groundY - 50);
            ctx.lineTo(tree.x + 63, groundY - 50);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(tree.x + 29, groundY - 130);
            ctx.lineTo(tree.x + 5, groundY - 60);
            ctx.lineTo(tree.x + 53, groundY - 60);
            ctx.closePath();
            ctx.fill();
        } else {
            ctx.fillStyle = '#2e7d32';
            ctx.beginPath();
            ctx.arc(tree.x + 29, groundY - 90, 45, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#1b5e20';
            ctx.beginPath();
            ctx.arc(tree.x + 12, groundY - 80, 25, 0, Math.PI * 2);
            ctx.arc(tree.x + 46, groundY - 85, 28, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
