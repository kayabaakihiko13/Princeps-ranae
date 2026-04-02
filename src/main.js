import { Game } from '@/Mechanicals/Game.js';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    console.error('Canvas element not found!');
    return;
  }

  const game = new Game(canvas);
  game.start();

  // Optional: Expose for debugging
  if (import.meta.env?.DEV) {
    window.__GAME__ = game;
  }
});