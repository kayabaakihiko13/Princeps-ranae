import { CONFIG, INPUT_KEYS } from '@/utils/constants.js';
import { Projectile } from '../Mechanicals/Projectile.js';

export class Entity {
    constructor(x, y, width, height, props = {}) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.dead = props.dead ?? false;
        this.visible = props.visible ?? true;
    }

    update(dt, game) { }
    draw(ctx) { }

    get bounds() {
        return {
            left: this.x,
            right: this.x + this.width,
            top: this.y,
            bottom: this.y + this.height,
        };
    }
}

export class Player extends Entity {
    constructor(x, y, game) {
        super(x, y, CONFIG.PLAYER.WIDTH, CONFIG.PLAYER.HEIGHT);
        this.game = game;

        // Physics
        this.dx = 0;
        this.dy = 0;
        this.speed = CONFIG.PLAYER.SPEED;
        this.jumpForce = CONFIG.PLAYER.JUMP_FORCE;
        this.gravity = CONFIG.PHYSICS.GRAVITY;

        // State
        this.isGrounded = false;
        this.isJumping = false;
        this.direction = 1;
        this.health = CONFIG.PLAYER.MAX_HEALTH;
        this.invincible = false;
        this.invincibleTimer = 0;

        // Animation
        this.animFrame = 0;
        this.animTimer = 0;
    }

    update(dt, keys, level) {
        this._handleInput(keys);
        this._applyPhysics(level);
        this._updateAnimation(dt);
        this._updateInvincibility();
    }

    _handleInput(keys) {
        const { MOVE_LEFT, MOVE_RIGHT, JUMP } = INPUT_KEYS;

        // Horizontal movement
        if (keys[MOVE_RIGHT[0]] || keys[MOVE_RIGHT[1]]) {
            this.dx = this.speed;
            this.direction = 1;
        } else if (keys[MOVE_LEFT[0]] || keys[MOVE_LEFT[1]]) {
            this.dx = -this.speed;
            this.direction = -1;
        } else {
            this.dx = 0;
        }

        // Jump
        if ((keys[JUMP[0]] || keys[JUMP[1]] || keys[JUMP[2]]) && this.isGrounded) {
            this.dy = this.jumpForce;
            this.isGrounded = false;
            this.isJumping = true;
        }
    }

    _applyPhysics(level) {
        this.dy += this.gravity;
        
        // Check platform collision BEFORE moving Y
        const platGrounded = this._checkPlatformCollisions(level.platforms);
        
        this.x += this.dx;
        
        if (!platGrounded) {
            this.y += this.dy;
        }
        
        // Ground collision
        const groundY = this.game.canvas.height - CONFIG.PHYSICS.GROUND_HEIGHT;
        if (this.y + this.height > groundY) {
            this.y = groundY - this.height;
            this.dy = 0;
            this.isGrounded = true;
            this.isJumping = false;
        } else if (platGrounded) {
            this.isGrounded = true;
        }

        // Screen bounds
        this.x = Math.max(0, Math.min(this.x, this.game.canvas.width - this.width));

        // Fall death
        if (this.y > this.game.canvas.height) {
            this.takeDamage();
        }
    }

    _checkPlatformCollisions(platforms) {
        let grounded = false;
        for (const plat of platforms) {
            if (this._wouldLandOnPlatform(plat)) {
                this.y = plat.y - this.height;
                this.dy = 0;
                grounded = true;
                this.isJumping = false;
                break;
            }
        }
        return grounded;
    }

    _wouldLandOnPlatform(platform) {
        const playerBottom = this.y + this.height;
        const playerNextBottom = playerBottom + this.dy;
        
        return (
            this.x + this.width > platform.x &&
            this.x < platform.x + platform.width &&
            playerBottom <= platform.y + 15 &&
            playerNextBottom >= platform.y &&
            this.dy >= 0
        );
    }

    _updateAnimation(dt) {
        this.animTimer += dt * 1000;
        if (this.animTimer > 100) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }
    }

    _updateInvincibility() {
        if (this.invincible) {
            this.invincibleTimer--;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }
    }

    shoot() {
        if (this.game.state !== 'playing') return;

        const spawnX = this.direction === 1
            ? this.x + this.width + 5
            : this.x - 15;

        const fireball = new Projectile(
            spawnX,
            this.y + this.height / 2 - 5,
            10 * this.direction,
            0
        );
        this.game.projectiles.push(fireball);
    }

    takeDamage() {
        if (this.invincible) return;

        this.health--;
        this.invincible = true;
        this.invincibleTimer = CONFIG.PLAYER.INVINCIBLE_DURATION;

        if (this.health <= 0) {
            this.game.state = 'gameover';
        }
    }

    draw(ctx) {
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) return;
        
        const x = this.x;
        const y = this.y;
        const w = this.width;
        const h = this.height;
        
        ctx.save();
        if (this.direction === -1) {
            ctx.translate(x + w, y);
            ctx.scale(-1, 1);
        } else {
            ctx.translate(x, y);
        }
        
        ctx.fillStyle = this.invincible ? 'rgba(100, 200, 100, 0.6)' : '#2E7D32';
        
        ctx.beginPath();
        ctx.ellipse(w/2, h/2 + 5, w/2 - 2, h/2 - 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#1B5E20';
        ctx.beginPath();
        ctx.ellipse(w/2, h - 5, w/3, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.ellipse(w/2 - 10, h/2 - 5, 8, 10, 0, 0, Math.PI * 2);
        ctx.ellipse(w/2 + 10, h/2 - 5, 8, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(w/2 - 10, h/2 - 3, 4, 0, Math.PI * 2);
        ctx.arc(w/2 + 10, h/2 - 3, 4, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#FF5722';
        ctx.beginPath();
        ctx.ellipse(w/2, h/2 + 8, 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#4CAF50';
        ctx.beginPath();
        ctx.ellipse(w/2 - 20, h/2 - 15, 12, 6, -0.5, 0, Math.PI * 2);
        ctx.ellipse(w/2 + 20, h/2 - 15, 12, 6, 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}