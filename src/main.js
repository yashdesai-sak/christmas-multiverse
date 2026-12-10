import './styles/main.css';
import gsap from 'gsap';
import { gameState } from './core/gameState.js';
import { hasSavedGame } from './core/saveSystem.js';
import { sceneManager } from './core/sceneManager.js';
import { getPrologueSlides } from './core/storyEngine.js';
import { WorldStage } from './scenes/worldStage.js';
import { KittyCompanion } from './kitty/kitty.js';
import { KITTY_DIALOGUES, pickRandom } from './kitty/dialogue.js';
import { renderNaughtyOrNice } from './games/naughtyNice.js';
import { renderGiftCatcher } from './games/giftCatcher.js';
import { renderFrozenMemories } from './games/frozenMemories.js';
import { renderSaveChristmas } from './games/saveChristmas.js';
import { evaluateEnding } from './systems/endings.js';
import {
  registerAchievementToast,
  awardAchievement,
  evaluateStatAchievements
} from './systems/achievements.js';
import { giveCollectible } from './systems/inventory.js';
import { audio } from './systems/audio.js';
import { HudController } from './ui/hud.js';
import { renderRomanticFinale } from './ui/finale.js';

let kitty;
let hud;
let world;

const notifyToast = (payload) => hud.showToast(payload);

function handleSecret3DClick(secretId, label) {
  const newlyFound = gameState.recordSecret(secretId);
  audio.playSfx('sparkle');
  if (secretId === 'village_secret_star') {
    giveCollectible('star_dust', notifyToast);
  } else if (secretId === 'workshop_candy_key') {
    giveCollectible('candy_key', notifyToast);
  } else if (secretId === 'forest_frost_heart') {
    giveCollectible('ice_crystal', notifyToast);
  } else if (secretId === 'castle_star_shard') {
    gameState.addStats({ love: 2 });
  }
  evaluateStatAchievements();

  kitty.say(
    newlyFound
      ? `${pickRandom(KITTY_DIALOGUES.secretFound)} (${label}!)`
      : `Ooh, admiring the ${label} again?`,
    'surprised',
    { badge: '🔍', duration: 4800 }
  );
}

function renderMainMenu(container) {
  audio.playMusic('menu');
  const canContinue = hasSavedGame();
  const s = gameState.get();

  kitty.show();
  kitty.say(
    canContinue
      ? pickRandom(KITTY_DIALOGUES.continueWelcome)
      : "Hi! Don't mind me, just standing dramatically in the snow waiting for you to press Start!",
    'waving',
    { badge: '🎀', duration: 5500 }
  );
  setTimeout(() => kitty.pointAtElement('#btn-start-adventure'), 900);

  container.innerHTML = `
    <section class="menu-hero">
      <div class="menu-emblem">🎄 ✨ 🎀</div>
      <h1 class="menu-title">CHRISTMAS MULTIVERSE</h1>
      <p class="menu-subtitle">"A little Christmas adventure, made with a lot of love."</p>

      <div class="menu-buttons">
        <button id="btn-start-adventure" class="btn btn-primary btn-lg">✨ START ADVENTURE</button>
        ${
          canContinue
            ? `<button id="btn-continue" class="btn btn-gold btn-lg">▶ CONTINUE (${s.currentChapter.toUpperCase()})</button>`
            : ''
        }
        <button id="btn-ending-collection" class="btn btn-secondary">🌟 ENDING COLLECTION (${s.unlockedEndings.length}/15)</button>
        <button id="btn-menu-settings" class="btn btn-secondary">⚙️ SETTINGS</button>
      </div>

      <div class="menu-audio-bar">
        <button id="menu-music-btn" class="hud-pill">${s.settings.musicEnabled ? '🎵 Music: ON' : '🔇 Music: OFF'}</button>
        <button id="menu-sfx-btn" class="hud-pill">${s.settings.sfxEnabled ? '🔊 Sound: ON' : '🔈 Sound: OFF'}</button>
      </div>
    </section>
  `;

  gsap.fromTo(
    container.querySelector('.menu-hero'),
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }
  );

  container.querySelector('#btn-start-adventure').addEventListener('click', () => {
    audio.ensureContext();
    audio.playSfx('click');
    if (canContinue) {
      gameState.resetRun(true);
    }
    awardAchievement('first_snowflake');
    goToIntro();
  });

  container.querySelector('#btn-continue')?.addEventListener('click', () => {
    audio.ensureContext();
    audio.playSfx('click');
    resumeSavedChapter();
  });

  container.querySelector('#btn-ending-collection').addEventListener('click', () => {
    audio.ensureContext();
    audio.playSfx('click');
    hud.openEndingsModal();
  });

  container.querySelector('#btn-menu-settings').addEventListener('click', () => {
    audio.ensureContext();
    audio.playSfx('click');
    hud.openSettingsModal();
  });

  container.querySelector('#menu-music-btn').addEventListener('click', (e) => {
    audio.ensureContext();
    const on = audio.toggleMusic();
    e.currentTarget.textContent = on ? '🎵 Music: ON' : '🔇 Music: OFF';
  });

  container.querySelector('#menu-sfx-btn').addEventListener('click', (e) => {
    audio.ensureContext();
    const on = audio.toggleSfx();
    e.currentTarget.textContent = on ? '🔊 Sound: ON' : '🔈 Sound: OFF';
  });
}

function renderIntro(container) {
  audio.playMusic('menu');
  const slides = getPrologueSlides();
  let idx = 0;

  const drawSlide = () => {
    const slide = slides[idx];
    kitty.say(
      idx === 0 ? pickRandom(KITTY_DIALOGUES.gameStart) : slide.text,
      slide.kittyAnim,
      { badge: '📜', duration: 5500 }
    );

    container.innerHTML = `
      <section class="game-panel intro-panel glass-card">
        <span class="chapter-badge">Prologue · ${idx + 1} / ${slides.length}</span>
        <h2>${slide.title}</h2>
        <div class="story-box">
          <div class="speaker-tag">${slide.speaker}</div>
          <p class="story-text">${slide.text}</p>
        </div>
        <div class="panel-actions">
          <button id="btn-intro-skip" class="btn btn-ghost">Skip Intro</button>
          <button id="btn-intro-next" class="btn btn-primary">
            ${idx === slides.length - 1 ? "Enter Santa's Workshop 🎅" : 'Next ▶'}
          </button>
        </div>
      </section>
    `;

    container.querySelector('#btn-intro-next').addEventListener('click', () => {
      audio.playSfx('click');
      idx += 1;
      if (idx < slides.length) drawSlide();
      else goToGame1();
    });

    container.querySelector('#btn-intro-skip').addEventListener('click', () => {
      audio.playSfx('click');
      goToGame1();
    });
  };

  drawSlide();
}

function renderEndingSequence(container) {
  const state = gameState.get();
  const ending = evaluateEnding(state);
  gameState.unlockEnding(ending.id);
  awardAchievement('christmas_legend');
  evaluateStatAchievements();

  audio.playMusic(ending.music || 'romance');
  audio.playSfx('victory');

  const lines = ending.story(gameState.get());
  kitty.say(
    `Ending #${ending.number} Unlocked: ${ending.title}!`,
    ending.kittyAnim || 'celebrating',
    { badge: '🌟', duration: 6000 }
  );

  container.innerHTML = `
    <section class="game-panel ending-panel glass-card ending-${ending.atmosphere}">
      <div class="ending-badge-big">${ending.badge}</div>
      <span class="chapter-badge">Ending #${ending.number} of 15 Unlocked</span>
      <h2 class="ending-title">${ending.title}</h2>
      <p class="ending-summary">${ending.summary}</p>

      <div class="ending-story-lines">
        ${lines.map((line) => `<p>${line}</p>`).join('')}
      </div>

      <div class="ending-actions">
        <button id="btn-end-collection" class="btn btn-secondary">🌟 View All Endings (${gameState.get().unlockedEndings.length}/15)</button>
        <button id="btn-end-finale" class="btn btn-primary btn-lg">🎁 Open Final Surprise 💌</button>
      </div>
    </section>
  `;

  gsap.fromTo(
    container.querySelector('.ending-panel'),
    { opacity: 0, scale: 0.94 },
    { opacity: 1, scale: 1, duration: 0.65, ease: 'back.out(1.2)' }
  );

  container.querySelector('#btn-end-collection').addEventListener('click', () => {
    audio.playSfx('click');
    hud.openEndingsModal();
  });

  container.querySelector('#btn-end-finale').addEventListener('click', () => {
    audio.playSfx('click');
    goToFinale();
  });
}

function goToMenu() {
  sceneManager.transitionTo((c) => renderMainMenu(c), { worldScene: 'village', chapter: 'menu' });
}

function goToIntro() {
  sceneManager.transitionTo((c) => renderIntro(c), { worldScene: 'village', chapter: 'intro' });
}

function goToGame1() {
  sceneManager.transitionTo(
    (c) =>
      renderNaughtyOrNice(c, {
        kitty,
        notifyToast,
        onComplete: goToGame2
      }),
    { worldScene: 'workshop', chapter: 'game1' }
  );
}

function goToGame2() {
  sceneManager.transitionTo(
    (c) =>
      renderGiftCatcher(c, {
        kitty,
        notifyToast,
        onComplete: goToGame3
      }),
    { worldScene: 'village', chapter: 'game2' }
  );
}

function goToGame3() {
  sceneManager.transitionTo(
    (c) =>
      renderFrozenMemories(c, {
        kitty,
        notifyToast,
        openModal: (html) => hud.openModal(html),
        onComplete: goToGame4
      }),
    { worldScene: 'forest', chapter: 'game3' }
  );
}

function goToGame4() {
  sceneManager.transitionTo(
    (c) =>
      renderSaveChristmas(c, {
        kitty,
        onComplete: goToEnding
      }),
    { worldScene: 'castle', chapter: 'game4' }
  );
}

function goToEnding() {
  sceneManager.transitionTo((c) => renderEndingSequence(c), {
    worldScene: 'castle',
    chapter: 'ending'
  });
}

function goToFinale() {
  sceneManager.transitionTo(
    (c) =>
      renderRomanticFinale(c, {
        kitty,
        onReplay: () => {
          gameState.resetRun(true);
          goToMenu();
        }
      }),
    { worldScene: 'village', chapter: 'finale' }
  );
}

function resumeSavedChapter() {
  const ch = gameState.get().currentChapter;
  switch (ch) {
    case 'intro':
      return goToIntro();
    case 'game1':
      return goToGame1();
    case 'game2':
      return goToGame2();
    case 'game3':
      return goToGame3();
    case 'game4':
      return goToGame4();
    case 'ending':
      return goToEnding();
    case 'finale':
      return goToFinale();
    default:
      return goToIntro();
  }
}

function bootstrap() {
  world = new WorldStage(
    document.getElementById('world-canvas'),
    document.getElementById('world-fallback'),
    document.getElementById('snow-overlay'),
    handleSecret3DClick
  );

  kitty = new KittyCompanion();

  hud = new HudController({
    kitty,
    onRestart: () => {
      gameState.resetRun(true);
      goToIntro();
    },
    onMainMenu: () => goToMenu()
  });

  registerAchievementToast(notifyToast);

  sceneManager.init({
    screenRoot: document.getElementById('screen-root'),
    curtain: document.getElementById('transition-curtain'),
    worldController: world
  });

  // Unlock Web Audio on first user interaction anywhere
  window.addEventListener(
    'pointerdown',
    () => {
      audio.ensureContext();
    },
    { once: true }
  );

  goToMenu();
}

bootstrap();
