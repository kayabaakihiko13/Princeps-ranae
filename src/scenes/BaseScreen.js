import { CONFIG } from '@/utils/constants.js';
import { EventEmitter } from '../utils/EventEmitter.js';

/**
 * BaseScene - Abstract base class for all game scenes/levels
 * Provides common functionality: entities management, rendering, updates
 */
export class BaseScene extends EventEmitter {
    constructor(game, sceneConfig = {}) {
        super();

        this.game = game;
        this.canvas = game.canvas;
        this.ctx = game.ctx;

        // Scene metadata
        this.name = sceneConfig.name || 'UnnamedScene';
        this.levelNumber = sceneConfig.levelNumber || 1;
        this.description = sceneConfig.description || '';

        // Scene state
        this.isActive = false;
        this.isPaused = false;
        this.isLoaded = false;

        // Entity collections
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        this.decorations = [];
        this.hazards = [];
        this.portal = null;
        this.spawnPoint = { x: 50, y: 200 };

        // Background layers (for parallax)
        this.backgroundLayers = [];

        // Scene-specific config
        this.config = sceneConfig;

        // Timing
        this.time = 0;
        this.deltaTime = 0;
    }

    /**
     * Initialize scene - load data, setup entities
     * Override in child classes
     */
    async init() {
        console.log(`[${this.name}] Initializing...`);
        this.setupBackground();
        this.isLoaded = true;
        this.emit('loaded', this);
    }

    /**
     * Called when scene becomes active
     */
    onEnter(previousScene) {
        console.log(`[${this.name}] Entering scene...`);
        this.isActive = true;
        this.isPaused = false;
        this.time = 0;
        this.emit('enter', { scene: this, previousScene });
    }

    /**
     * Called when scene is exited
     */
    onExit(nextScene) {
        console.log(`[${this.name}] Exiting scene...`);
        this.isActive = false;
        this.emit('exit', { scene: this, nextScene });
    }

    /**
     * Pause the scene
     */
    pause() {
        this.isPaused = true;
        this.emit('pause', this);
    }

    /**
     * Resume the scene
     */
    resume() {
        this.isPaused = false;
        this.emit('resume', this);
    }

    /**
     * Main update loop
     * @param {number} dt - Delta time in seconds
     * @param {Player} player - Player instance
     * @param {Array} projectiles - Active projectiles
     */
    update(dt, player, projectiles) {
        if (!this.isActive || this.isPaused) return;

        this.time += dt;
        this.deltaTime = dt;

        // Update entities
        this.platforms.forEach(platform => platform.update(dt, this));
        this.coins.forEach(coin => coin.update(dt, this));
        this.enemies.forEach(enemy => {
            if (!enemy.dead) enemy.update(dt, this, player);
        });
        this.hazards.forEach(hazard => hazard.update(dt, this));
        this.decorations.forEach(decor => decor.update(dt, this));

        if (this.portal) {
            this.portal.update(dt, this);
        }

        // Cleanup dead enemies
        this.enemies = this.enemies.filter(enemy => !enemy.dead || enemy.respawnTime > 0);

        // Emit update event for listeners
        this.emit('update', { dt, player, time: this.time });
    }

    /**
     * Main render loop
     */
    draw(ctx) {
        if (!this.isLoaded) return;

        // Draw background layers (parallax)
        this.drawBackground(ctx);

        // Draw decorations (behind entities)
        this.decorations.forEach(decor => decor.draw(ctx));

        // Draw platforms
        this.platforms.forEach(platform => platform.draw(ctx));

        // Draw hazards
        this.hazards.forEach(hazard => hazard.draw(ctx));

        // Draw coins
        this.coins.forEach(coin => coin.draw(ctx));

        // Draw enemies
        this.enemies.forEach(enemy => {
            if (!enemy.dead || enemy.showDeathAnimation) {
                enemy.draw(ctx);
            }
        });

        // Draw portal
        if (this.portal) {
            this.portal.draw(ctx);
        }

        // Draw spawn point (debug)
        if (this.game.debugMode) {
            this.drawDebugInfo(ctx);
        }
    }

    /**
     * Setup background layers
     * Override in child classes
     */
    setupBackground() {
        // Default: single color background
        this.backgroundLayers = [
            {
                type: 'color',
                color: '#1a1a2e',
                parallaxFactor: 0
            }
        ];
    }

    /**
     * Draw background with parallax effect
     */
    drawBackground(ctx) {
        const cameraX = this.game.camera?.x || 0;

        this.backgroundLayers.forEach(layer => {
            if (layer.type === 'color') {
                ctx.fillStyle = layer.color;
                ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            } else if (layer.type === 'gradient') {
                const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
                layer.stops.forEach((stop, i) => {
                    gradient.addColorStop(stop.position, stop.color);
                });
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            } else if (layer.type === 'image' || layer.type === 'sprites') {
                // TODO: Implement image/parallax scrolling
                const offsetX = (cameraX * layer.parallaxFactor) % this.canvas.width;
                this.drawParallaxLayer(ctx, layer, offsetX);
            }
        });
    }

    /**
     * Draw parallax layer
     */
    drawParallaxLayer(ctx, layer, offsetX) {
        // Override in child classes for specific layer rendering
    }

    /**
     * Draw debug information
     */
    drawDebugInfo(ctx) {
        ctx.fillStyle = '#0f0';
        ctx.font = '12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`Spawn: ${this.spawnPoint.x}, ${this.spawnPoint.y}`, 10, this.canvas.height - 10);
        ctx.fillText(`Entities: P:${this.platforms.length} C:${this.coins.length} E:${this.enemies.length}`, 10, this.canvas.height - 25);
    }

    /**
     * Get all collidable entities
     */
    getCollidables() {
        return [
            ...this.platforms,
            ...this.hazards,
            ...(this.portal ? [this.portal] : []),
        ].filter(entity => entity && !entity.dead);
    }

    /**
     * Get collectible entities
     */
    getCollectibles() {
        return this.coins.filter(coin => !coin.collected);
    }

    /**
     * Check if level is complete
     */
    isComplete() {
        const allCoinsCollected = this.coins.every(coin => coin.collected);
        return allCoinsCollected && this.portal?.isOpen;
    }

    /**
     * Reset scene to initial state
     */
    reset() {
        this.time = 0;
        this.isPaused = false;

        // Reset coins
        this.coins.forEach(coin => coin.collected = false);

        // Reset enemies
        this.enemies.forEach(enemy => enemy.reset());

        // Close portal
        if (this.portal) {
            this.portal.isOpen = false;
        }

        this.emit('reset', this);
    }

    /**
     * Cleanup resources
     */
    destroy() {
        this.removeAllListeners();
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        this.decorations = [];
        this.hazards = [];
        this.backgroundLayers = [];
        this.isActive = false;
        this.isLoaded = false;
    }
}