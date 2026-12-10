import { gameState } from '../core/gameState.js';
import { CHAPTER_META } from '../core/storyEngine.js';
import { ITEMS } from '../systems/inventory.js';
import { ACHIEVEMENTS } from '../systems/achievements.js';
import { ENDINGS } from '../systems/endings.js';
import { audio } from '../systems/audio.js';

export class HudController {
  constructor({ kitty, onRestart, onMainMenu }) {
    this.kitty = kitty;
    this.onRestart = onRestart;
    this.onMainMenu = onMainMenu;

    this.hudBar = document.getElementById('hud-bar');
    this.chapterLabel = document.getElementById('hud-chapter-label');
    this.progressFill = document.getElementById('hud-progress-fill');
    this.statKind = document.getElementById('stat-kindness');
    this.statLove = document.getElementById('stat-love');
    this.statChaos = document.getElementById('stat-chaos');
    this.statMischief = document.getElementById('stat-mischief');
    this.bagCount = document.getElementById('hud-bag-count');
    this.achCount = document.getElementById('hud-ach-count');
    this.btnMusic = document.getElementById('btn-toggle-music');
    this.btnSfx = document.getElementById('btn-toggle-sfx');
    this.toastContainer = document.getElementById('toast-container');

    this.modalBackdrop = document.getElementById('modal-backdrop');
    this.modalBody = document.getElementById('modal-body');
    this.modalClose = document.getElementById('modal-close');

    this.bindEvents();
    gameState.subscribe((s) => this.render(s));
    this.render(gameState.get());
  }

  bindEvents() {
    this.modalClose.addEventListener('click', () => this.closeModal());
    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) this.closeModal();
    });

    this.btnMusic.addEventListener('click', () => {
      audio.toggleMusic();
      this.render(gameState.get());
    });
    this.btnSfx.addEventListener('click', () => {
      audio.toggleSfx();
      this.render(gameState.get());
    });

    document.getElementById('btn-hud-bag').addEventListener('click', () => {
      audio.playSfx('click');
      this.openInventoryModal();
    });
    document.getElementById('btn-hud-achievements').addEventListener('click', () => {
      audio.playSfx('click');
      this.openAchievementsModal();
    });
    document.getElementById('btn-hud-menu').addEventListener('click', () => {
      audio.playSfx('click');
      this.openPauseModal();
    });
  }

  render(s) {
    const isMenu = s.currentChapter === 'menu';
    this.hudBar.classList.toggle('hidden', isMenu);

    const meta = CHAPTER_META[s.currentChapter] || { label: 'Adventure', progress: 15 };
    this.chapterLabel.textContent = meta.label;
    this.progressFill.style.width = `${meta.progress}%`;

    this.statKind.textContent = String(s.stats.kindness);
    this.statLove.textContent = String(s.stats.love);
    this.statChaos.textContent = String(s.stats.chaos);
    this.statMischief.textContent = String(s.stats.mischief);
    this.bagCount.textContent = String(s.inventory.length);
    this.achCount.textContent = String(s.achievements.length);

    this.btnMusic.textContent = s.settings.musicEnabled ? '🎵' : '🔇';
    this.btnMusic.classList.toggle('muted', !s.settings.musicEnabled);
    this.btnSfx.textContent = s.settings.sfxEnabled ? '🔊' : '🔈';
    this.btnSfx.classList.toggle('muted', !s.settings.sfxEnabled);
  }

  showToast({ icon = '✨', title, subtitle = '', variant = 'achievement' }) {
    const el = document.createElement('div');
    el.className = `toast-card toast-${variant}`;
    el.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <div class="toast-copy">
        <strong>${title}</strong>
        ${subtitle ? `<span>${subtitle}</span>` : ''}
      </div>
    `;
    this.toastContainer.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 350);
    }, 3900);
  }

  openModal(html) {
    this.modalBody.innerHTML = html;
    this.modalBackdrop.classList.remove('hidden');
  }

  closeModal() {
    this.modalBackdrop.classList.add('hidden');
    this.modalBody.innerHTML = '';
  }

  openInventoryModal() {
    const s = gameState.get();
    const list = Object.values(ITEMS);
    this.openModal(`
      <h3>🎒 Inventory & Hidden Quests</h3>
      <p class="modal-sub">Collectibles found: ${s.inventory.length} / ${list.length} · Hidden Secrets: ${s.secretsFound.length}</p>
      <div class="collection-grid">
        ${list
          .map((item) => {
            const owned = s.inventory.includes(item.id);
            return `
              <div class="coll-card ${owned ? 'unlocked' : 'locked'}">
                <div class="coll-icon">${owned ? item.icon : '❓'}</div>
                <div class="coll-info">
                  <strong>${owned ? item.name : 'Locked Collectible'}</strong>
                  <span>${owned ? item.desc : 'Keep exploring mini-games and 3D glowing secrets!'}</span>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `);
  }

  openAchievementsModal() {
    const s = gameState.get();
    this.openModal(`
      <h3>🏆 Achievements & Scoreboard</h3>
      <div class="scoreboard-strip">
        <div>🎁 Gift Catcher Best: <strong>${s.scores.giftCatcherHighScore}</strong> (${s.scores.giftCatcherTier.toUpperCase()})</div>
        <div>❄️ Memory Best Time: <strong>${s.scores.frozenMemoriesBestTime !== null ? `${s.scores.frozenMemoriesBestTime}s` : '—'}</strong></div>
        <div>🌟 Endings Unlocked: <strong>${s.unlockedEndings.length} / ${ENDINGS.length}</strong></div>
      </div>
      <div class="collection-grid">
        ${ACHIEVEMENTS.map((ach) => {
          const unlocked = s.achievements.includes(ach.id);
          return `
            <div class="coll-card ${unlocked ? 'unlocked' : 'locked'}">
              <div class="coll-icon">${unlocked ? ach.icon : '🔒'}</div>
              <div class="coll-info">
                <strong>${ach.title}</strong>
                <span>${ach.desc}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `);
  }

  openEndingsModal() {
    const s = gameState.get();
    this.openModal(`
      <h3>🌟 Ending Collection (${s.unlockedEndings.length} / ${ENDINGS.length})</h3>
      <p class="modal-sub">Every choice, collectible, and secret shapes a deterministic ending.</p>
      <div class="collection-grid endings-grid">
        ${ENDINGS.slice()
          .sort((a, b) => a.number - b.number)
          .map((e) => {
            const unlocked = s.unlockedEndings.includes(e.id);
            return `
              <div class="coll-card ${unlocked ? 'unlocked' : 'locked'}">
                <div class="coll-icon">${unlocked ? e.badge : '🔒'}</div>
                <div class="coll-info">
                  <strong>#${e.number} · ${unlocked ? e.title : 'Locked Ending'}</strong>
                  <span>${unlocked ? e.summary : `Hint: ${e.hint}`}</span>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `);
  }

  openSettingsModal() {
    const s = gameState.get();
    this.openModal(`
      <h3>⚙️ Settings</h3>
      <div class="settings-list">
        <label class="setting-row">
          <span>🎵 Background Music</span>
          <input type="checkbox" id="set-music" ${s.settings.musicEnabled ? 'checked' : ''} />
        </label>
        <label class="setting-row">
          <span>🔊 Sound Effects</span>
          <input type="checkbox" id="set-sfx" ${s.settings.sfxEnabled ? 'checked' : ''} />
        </label>
        <label class="setting-row">
          <span>🗣️ Kitty Voice (Text-to-Speech)</span>
          <input type="checkbox" id="set-tts" ${s.settings.ttsEnabled ? 'checked' : ''} />
        </label>
        <label class="setting-row">
          <span>🫧 Reduced Motion</span>
          <input type="checkbox" id="set-motion" ${s.settings.reducedMotion ? 'checked' : ''} />
        </label>
      </div>
      <div class="settings-danger">
        <button id="btn-set-reset" class="btn btn-danger">↻ Restart Current Adventure</button>
      </div>
    `);

    document.getElementById('set-music').addEventListener('change', (e) => {
      gameState.updateSetting('musicEnabled', e.target.checked);
      audio.syncVolumes();
      if (e.target.checked && audio.currentTheme) audio.playMusic(audio.currentTheme);
    });
    document.getElementById('set-sfx').addEventListener('change', (e) => {
      gameState.updateSetting('sfxEnabled', e.target.checked);
      audio.syncVolumes();
    });
    document.getElementById('set-tts').addEventListener('change', (e) => {
      gameState.updateSetting('ttsEnabled', e.target.checked);
      this.kitty.syncTtsButton();
    });
    document.getElementById('set-motion').addEventListener('change', (e) => {
      gameState.updateSetting('reducedMotion', e.target.checked);
    });
    document.getElementById('btn-set-reset').addEventListener('click', () => {
      this.confirmRestart();
    });
  }

  openPauseModal() {
    this.openModal(`
      <h3>⏸️ Adventure Paused</h3>
      <div class="pause-menu-btns">
        <button id="pm-resume" class="btn btn-primary">▶ Resume Adventure</button>
        <button id="pm-endings" class="btn btn-secondary">🌟 Ending Collection</button>
        <button id="pm-settings" class="btn btn-secondary">⚙️ Settings</button>
        <button id="pm-main" class="btn btn-secondary">🏠 Main Menu</button>
        <button id="pm-restart" class="btn btn-danger">↻ Restart Adventure</button>
      </div>
    `);
    document.getElementById('pm-resume').addEventListener('click', () => this.closeModal());
    document.getElementById('pm-endings').addEventListener('click', () => this.openEndingsModal());
    document.getElementById('pm-settings').addEventListener('click', () => this.openSettingsModal());
    document.getElementById('pm-main').addEventListener('click', () => {
      this.closeModal();
      this.onMainMenu();
    });
    document.getElementById('pm-restart').addEventListener('click', () => this.confirmRestart());
  }

  confirmRestart() {
    this.openModal(`
      <h3>↻ Restart Adventure?</h3>
      <p class="modal-sub">Your current run stats and chapter progress will reset. Unlocked Endings & Achievements stay saved in your collection!</p>
      <div class="panel-actions">
        <button id="cr-cancel" class="btn btn-secondary">Keep Playing</button>
        <button id="cr-confirm" class="btn btn-danger">Yes, Restart</button>
      </div>
    `);
    document.getElementById('cr-cancel').addEventListener('click', () => this.closeModal());
    document.getElementById('cr-confirm').addEventListener('click', () => {
      this.closeModal();
      this.onRestart();
    });
  }
}
