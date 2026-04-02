export const CONFIG = {
    CANVAS: {
        WIDTH: 1000,
        HEIGHT: 500,
    },
    PHYSICS: {
        GRAVITY: 0.4,
        FRICTION: 0.8,
        GROUND_HEIGHT: 60,
    },
    PLAYER: {
        WIDTH: 50,
        HEIGHT: 50,
        SPEED: 3,
        JUMP_FORCE: -14,
        MAX_HEALTH: 3,
        INVINCIBLE_DURATION: 60, // frames
    },
    GAME: {
        COINS_TO_OPEN_PORTAL: 12,
        FPS: 60,
    },
};

export const GAME_STATE = {
    PLAYING: 'playing',
    WIN: 'win',
    GAME_OVER: 'gameover',
    PAUSED: 'paused',
};

export const INPUT_KEYS = {
    MOVE_LEFT: ['KeyA', 'ArrowLeft'],
    MOVE_RIGHT: ['KeyD', 'ArrowRight'],
    JUMP: ['Space', 'KeyW', 'ArrowUp'],
    ATTACK: ['KeyJ', 'ControlLeft', 'ControlRight'],
    RESTART: ['KeyR'],
};