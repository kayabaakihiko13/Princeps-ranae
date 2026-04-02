import { INPUT_KEYS } from '@/utils/constants.js';

export class InputHandler {
    constructor() {
        this.keys = {};
        this.callbacks = {};
        this._bindKeyboard();
    }

    _bindKeyboard() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;

            // Prevent scroll for game keys
            if (Object.values(INPUT_KEYS).flat().includes(e.code)) {
                e.preventDefault();
            }

            // Trigger attack
            if (INPUT_KEYS.ATTACK.includes(e.code) && this.callbacks.onAttack) {
                this.callbacks.onAttack();
            }

            // Trigger restart
            if (INPUT_KEYS.RESTART.includes(e.code) && this.callbacks.onRestart) {
                this.callbacks.onRestart();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    bindControls(callbacks) {
        this.callbacks = { ...this.callbacks, ...callbacks };
    }

    isPressed(keyGroup) {
        return keyGroup.some(key => this.keys[key]);
    }

    destroy() {
        // TODO: Remove event listeners if needed
        this.callbacks = {};
    }
}