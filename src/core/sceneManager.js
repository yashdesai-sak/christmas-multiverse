import gsap from 'gsap';
import { gameState } from './gameState.js';

/**
 * Manages screen transitions, cinematic curtains, and syncing 3D world scenes.
 */
class SceneManager {
  constructor() {
    this.screenRoot = null;
    this.curtain = null;
    this.worldController = null;
    this.currentCleanup = null;
  }

  init({ screenRoot, curtain, worldController }) {
    this.screenRoot = screenRoot;
    this.curtain = curtain;
    this.worldController = worldController;
  }

  async transitionTo(renderFn, { worldScene = null, chapter = null, duration = 0.42 } = {}) {
    const reduced = gameState.get().settings.reducedMotion;

    if (this.curtain && !reduced) {
      this.curtain.classList.add('active');
      await gsap.to(this.curtain, { opacity: 1, duration: duration * 0.65, ease: 'power2.inOut' });
    }

    if (typeof this.currentCleanup === 'function') {
      try {
        this.currentCleanup();
      } catch (err) {
        console.warn('Cleanup error:', err);
      }
      this.currentCleanup = null;
    }

    if (worldScene && this.worldController) {
      this.worldController.setScene(worldScene);
    }
    if (chapter) {
      gameState.setChapter(chapter, worldScene);
    }

    this.screenRoot.innerHTML = '';
    const cleanup = await renderFn(this.screenRoot);
    if (typeof cleanup === 'function') {
      this.currentCleanup = cleanup;
    }

    if (this.curtain && !reduced) {
      await gsap.to(this.curtain, { opacity: 0, duration: duration * 0.75, ease: 'power2.out' });
      this.curtain.classList.remove('active');
    }
  }
}

export const sceneManager = new SceneManager();
