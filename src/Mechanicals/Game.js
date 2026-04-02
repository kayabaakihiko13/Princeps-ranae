import { CONFIG, GAME_STATE } from '@/utils/constants.js';
import { InputHandler } from './inputPlayer.js';
import { Player } from '@/Entities/Entity.js';
import { Level1 } from '@/scenes/LevelDesign/Level1.js';
import { checkCollision } from '@/utils/collisions.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.canvas.width = CONFIG.CANVAS.WIDTH;
        this.canvas.height = CONFIG.CANVAS.HEIGHT;

        this.state = GAME_STATE.PLAYING;
        this.score = 0;
        this.currentLevel = 1;
        this.levelTransition = false;

        this.input = new InputHandler();
        this.entities = [];
        this.projectiles = [];

        this.loadLevel();

        this.lastTime = 0;
        this.accumulator = 0;
        this.fixedTimeStep = 1000 / CONFIG.GAME.FPS;
    }

    loadLevel() {
        this.level = new Level1(this);
        this.level.init();
        this.player = new Player(50, 200, this);
        this.entities = [...this.level.platforms, ...this.level.coins, ...this.level.enemies];
    }

    start() {
        this.input.bindControls({
            onAttack: () => this.player.shoot(),
            onRestart: () => this.restart(),
        });
        requestAnimationFrame((timestamp) => this.loop(timestamp));
    }

    loop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        this.accumulator += deltaTime;

        while (this.accumulator >= this.fixedTimeStep) {
            if (this.state === GAME_STATE.PLAYING && !this.levelTransition) {
                this.update(this.fixedTimeStep / 1000);
            }
            this.accumulator -= this.fixedTimeStep;
        }

        this.draw();
        requestAnimationFrame((ts) => this.loop(ts));
    }

    update(dt) {
        this.player.update(dt, this.input.keys, this.level);
        this.level.update(dt, this.player, this.projectiles);
        this.handleCollisions();
        this.checkWinCondition();
    }

    handleCollisions() {
        // Player vs Coins
        this.level.coins.forEach(coin => {
            if (!coin.collected && checkCollision(this.player, coin)) {
                coin.collect();
                this.score += 10;
                this.checkPortalOpen();
            }
        });

        // Player vs Enemies (damage)
        if (!this.player.invincible) {
            this.level.enemies.forEach(enemy => {
                if (!enemy.dead && checkCollision(this.player, enemy)) {
                    this.player.takeDamage();
                }
            });
        }

        // Projectiles vs Enemies
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            let hit = false;

            this.level.enemies.forEach(enemy => {
                if (!enemy.dead && checkCollision(projectile, enemy)) {
                    enemy.die();
                    this.score += enemy.points || 20;
                    hit = true;
                }
            });

            if (hit || projectile.isOffscreen(this.canvas.width)) {
                this.projectiles.splice(i, 1);
            } else {
                projectile.update(16 / 1000); // ~60fps
            }
        }

        // Player vs Portal
        if (this.level.portal?.isOpen && checkCollision(this.player, this.level.portal)) {
            this.completeLevel();
        }
    }

    checkPortalOpen() {
        const collected = this.level.coins.filter(c => c.collected).length;
        if (collected >= CONFIG.GAME.COINS_TO_OPEN_PORTAL && this.level.portal) {
            this.level.portal.isOpen = true;
        }
    }

    checkWinCondition() {
        if (this.player.health <= 0) {
            this.state = GAME_STATE.GAME_OVER;
        }
    }

    completeLevel() {
        this.state = GAME_STATE.WIN;
        this.levelTransition = true;
        // TODO: Load next level or show victory screen
    }

    restart() {
        if ([GAME_STATE.GAME_OVER, GAME_STATE.WIN].includes(this.state)) {
            this.state = GAME_STATE.PLAYING;
            this.levelTransition = false;
            this.score = 0;
            this.loadLevel();
        }
    }

    draw() {
        this.level.drawBackground(this.ctx);
        this.level.draw(this.ctx);
        this.player.draw(this.ctx);
        this.projectiles.forEach(p => p.draw(this.ctx));
        this.drawUI();

        if (this.state !== GAME_STATE.PLAYING) {
            this.drawOverlay();
        }
    }

    drawUI() {
        const { ctx, canvas } = this;
        const collected = this.level.coins.filter(c => c.collected).length;

        // Panel info
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(10, 10, 150, 35);
        ctx.fillRect(canvas.width - 120, 10, 110, 30);

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`Koin: ${collected}/12`, 20, 35);

        ctx.fillStyle = '#FFF';
        ctx.fillText(`❤️`.repeat(Math.max(0, this.player.health)), 20, 58);

        ctx.textAlign = 'right';
        ctx.fillText(`Skor: ${this.score}`, canvas.width - 20, 32);

        ctx.textAlign = 'center';
        ctx.fillText(`Level-${this.currentLevel}`, canvas.width / 2, 35);
    }

    drawOverlay() {
        const { ctx, canvas } = this;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.textAlign = 'center';
        if (this.state === GAME_STATE.GAME_OVER) {
            ctx.fillStyle = '#FF4444';
            ctx.font = 'bold 48px Arial';
            ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 30);
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 24px Arial';
            ctx.fillText(`Skor: ${this.score}`, canvas.width / 2, canvas.height / 2 + 20);
            ctx.font = '18px Arial';
            ctx.fillText('Tekan R untuk restart', canvas.width / 2, canvas.height / 2 + 60);
        } else if (this.state === GAME_STATE.WIN) {
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 48px Arial';
            ctx.fillText('LEVEL 1 SELESAI!', canvas.width / 2, canvas.height / 2 - 30);
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 24px Arial';
            ctx.fillText(`Skor: ${this.score}`, canvas.width / 2, canvas.height / 2 + 20);
            ctx.font = '18px Arial';
            ctx.fillText('Selamat! Kamu sudah menyelamatkan Fuulapi!', canvas.width / 2, canvas.height / 2 + 60);
        }
    }
}