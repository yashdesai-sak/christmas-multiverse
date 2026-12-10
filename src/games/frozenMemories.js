import { gameState } from '../core/gameState.js';
import { audio } from '../systems/audio.js';
import { giveCollectible } from '../systems/inventory.js';
import { awardAchievement, evaluateStatAchievements } from '../systems/achievements.js';
import { CUSTOMIZATION } from '../config/customization.js';

const CARD_SYMBOLS = [
  {
    id: 'snowman',
    label: 'Snowman',
    color: '#72efdd',
    svg: `<svg viewBox="0 0 64 64" width="44" height="44"><circle cx="32" cy="44" r="14" fill="#fff" stroke="#90e0ef" stroke-width="2"/><circle cx="32" cy="24" r="10" fill="#fff" stroke="#90e0ef" stroke-width="2"/><rect x="23" y="10" width="18" height="4" rx="2" fill="#e63946"/><rect x="26" y="4" width="12" height="7" rx="1" fill="#1d3557"/><circle cx="29" cy="22" r="1.7" fill="#1d3557"/><circle cx="35" cy="22" r="1.7" fill="#1d3557"/><polygon points="32,24 39,26 32,27" fill="#f77f00"/><path d="M24 32 Q32 36 40 32" stroke="#e63946" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`
  },
  {
    id: 'reindeer',
    label: 'Reindeer',
    color: '#f4a261',
    svg: `<svg viewBox="0 0 64 64" width="44" height="44"><path d="M22 18 L16 8 M19 13 L13 13 M42 18 L48 8 M45 13 L51 13" stroke="#7f4f24" stroke-width="3" stroke-linecap="round"/><ellipse cx="32" cy="37" rx="15" ry="16" fill="#a47148"/><circle cx="26" cy="32" r="2.2" fill="#1a1423"/><circle cx="38" cy="32" r="2.2" fill="#1a1423"/><circle cx="32" cy="40" r="4.5" fill="#e63946"/><circle cx="30.5" cy="38.5" r="1.4" fill="#fff" opacity="0.7"/></svg>`
  },
  {
    id: 'tree',
    label: 'Christmas Tree',
    color: '#52b788',
    svg: `<svg viewBox="0 0 64 64" width="44" height="44"><rect x="28" y="48" width="8" height="10" rx="2" fill="#6f4518"/><polygon points="32,10 14,32 50,32" fill="#2d6a4f"/><polygon points="32,20 12,42 52,42" fill="#1b7a43"/><polygon points="32,30 10,50 54,50" fill="#14532d"/><polygon points="32,4 34,10 40,10 35,13 37,19 32,15 27,19 29,13 24,10 30,10" fill="#ffd166"/><circle cx="26" cy="36" r="2.3" fill="#ff4d6d"/><circle cx="38" cy="44" r="2.3" fill="#ffd166"/><circle cx="32" cy="28" r="2.3" fill="#72efdd"/></svg>`
  },
  {
    id: 'candy',
    label: 'Candy Cane',
    color: '#ff758f',
    svg: `<svg viewBox="0 0 64 64" width="44" height="44"><path d="M24 26 C24 12, 42 12, 42 24 L42 52" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M24 26 C24 12, 42 12, 42 24 L42 52" fill="none" stroke="#e63946" stroke-width="9" stroke-dasharray="6 6" stroke-linecap="round"/></svg>`
  },
  {
    id: 'gift',
    label: 'Gift Box',
    color: '#e63946',
    svg: `<svg viewBox="0 0 64 64" width="44" height="44"><rect x="14" y="24" width="36" height="28" rx="4" fill="#e63946"/><rect x="12" y="19" width="40" height="8" rx="3" fill="#ff4d6d"/><rect x="29" y="19" width="6" height="33" fill="#ffd166"/><rect x="14" y="35" width="36" height="6" fill="#ffd166"/><ellipse cx="26" cy="15" rx="6" ry="4" fill="#ffd166"/><ellipse cx="38" cy="15" rx="6" ry="4" fill="#ffd166"/></svg>`
  },
  {
    id: 'snowflake',
    label: 'Snowflake',
    color: '#90e0ef',
    svg: `<svg viewBox="0 0 64 64" width="44" height="44"><g stroke="#00b4d8" stroke-width="3.2" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="56"/><line x1="11" y1="20" x2="53" y2="44"/><line x1="53" y1="20" x2="11" y2="44"/><path d="M26 14 L32 20 L38 14 M26 50 L32 44 L38 50"/></g><circle cx="32" cy="32" r="4" fill="#caf0f8"/></svg>`
  },
  {
    id: 'star',
    label: 'Star',
    color: '#ffd166',
    svg: `<svg viewBox="0 0 64 64" width="44" height="44"><polygon points="32,6 39,23 58,24 43,36 48,55 32,45 16,55 21,36 6,24 25,23" fill="#ffd166" stroke="#f4a261" stroke-width="2"/><circle cx="32" cy="31" r="6" fill="#fff3b0" opacity="0.7"/></svg>`
  },
  {
    id: 'gingerbread',
    label: 'Gingerbread Man',
    color: '#d4a373',
    svg: `<svg viewBox="0 0 64 64" width="44" height="44"><circle cx="32" cy="17" r="9" fill="#c68b59"/><rect x="23" y="25" width="18" height="20" rx="6" fill="#c68b59"/><line x1="14" y1="30" x2="50" y2="30" stroke="#c68b59" stroke-width="7" stroke-linecap="round"/><line x1="26" y1="43" x2="22" y2="55" stroke="#c68b59" stroke-width="7" stroke-linecap="round"/><line x1="38" y1="43" x2="42" y2="55" stroke="#c68b59" stroke-width="7" stroke-linecap="round"/><circle cx="29" cy="15" r="1.6" fill="#fff"/><circle cx="35" cy="15" r="1.6" fill="#fff"/><circle cx="32" cy="32" r="2.2" fill="#e63946"/><circle cx="32" cy="39" r="2.2" fill="#52b788"/></svg>`
  }
];

const DIFFICULTIES = {
  cozy: { label: 'Cozy (6 Pairs)', pairs: 6, cols: 4 },
  classic: { label: 'Classic (8 Pairs)', pairs: 8, cols: 4 },
  master: { label: 'Frost Master (8 Pairs)', pairs: 8, cols: 4 }
};

export function renderFrozenMemories(container, { kitty, notifyToast, openModal, onComplete }) {
  audio.playMusic('forest');
  kitty.say(
    'Ooh, the Frozen Forest! Match the enchanted ice cards—and keep an eye out for anything glowing strangely...',
    'waving',
    { badge: '❄️', duration: 5400 }
  );

  let difficulty = 'classic';
  let timerInterval = null;
  let seconds = 0;
  let moves = 0;
  let mistakes = 0;
  let matchedPairs = 0;
  let totalPairs = 8;
  let flipped = [];
  let lockBoard = false;
  let secretCardOpened = gameState.get().scores.foundHiddenMemoryCard;

  const stopTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  };

  const startBoard = () => {
    stopTimer();
    const cfg = DIFFICULTIES[difficulty];
    totalPairs = cfg.pairs;
    seconds = 0;
    moves = 0;
    mistakes = 0;
    matchedPairs = 0;
    flipped = [];
    lockBoard = false;

    const chosen = CARD_SYMBOLS.slice(0, cfg.pairs);
    const deck = [...chosen, ...chosen]
      .map((item, idx) => ({ ...item, uid: `${item.id}_${idx}`, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort);

    container.innerHTML = `
      <section class="game-panel memory-panel glass-card">
        <div class="game-header compact">
          <div>
            <span class="chapter-badge">Chapter 3 · Magical Frozen Forest</span>
            <h2>❄️ Frozen Memories</h2>
          </div>
          <div class="difficulty-tabs">
            ${Object.entries(DIFFICULTIES)
              .map(
                ([k, v]) => `
              <button class="diff-btn ${k === difficulty ? 'active' : ''}" data-diff="${k}">${v.label}</button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="memory-hud">
          <span>⏱ Time: <strong id="mem-time">0s</strong></span>
          <span>🃏 Moves: <strong id="mem-moves">0</strong></span>
          <span>❌ Mistakes: <strong id="mem-mistakes">0</strong></span>
          <span>✨ Pairs: <strong id="mem-pairs">0/${totalPairs}</strong></span>
        </div>

        <div class="memory-grid" id="memory-grid" style="grid-template-columns: repeat(${cfg.cols}, minmax(0, 1fr));">
          ${deck
            .map(
              (c) => `
            <button class="memory-card" data-id="${c.id}" data-uid="${c.uid}" aria-label="Frozen memory card">
              <div class="card-inner">
                <div class="card-face card-front">
                  <span class="frost-crest">❄️</span>
                </div>
                <div class="card-face card-back" style="--card-glow:${c.color}">
                  <div class="card-svg-art">${c.svg}</div>
                  <span class="card-name">${c.label}</span>
                </div>
              </div>
            </button>
          `
            )
            .join('')}
        </div>

        <div class="secret-memory-row">
          <button id="secret-memory-card" class="secret-memory-card ${secretCardOpened ? 'discovered' : ''}">
            <span class="secret-card-glow">💖</span>
            <span>${
              secretCardOpened
                ? 'Secret Memory Discovered: Hidden Heart Locket'
                : '??? Mysterious Frozen Card (Hidden in the Snow)'
            }</span>
          </button>
          <button id="btn-mem-next" class="btn btn-primary ${
            gameState.get().completedMiniGames.game3 ? '' : 'hidden'
          }">Continue to Ice Castle ❤️</button>
        </div>
      </section>
    `;

    timerInterval = setInterval(() => {
      seconds += 1;
      const el = container.querySelector('#mem-time');
      if (el) el.textContent = `${seconds}s`;
    }, 1000);

    container.querySelectorAll('.diff-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        audio.playSfx('click');
        difficulty = btn.dataset.diff;
        startBoard();
      });
    });

    container.querySelector('#secret-memory-card').addEventListener('click', () => {
      audio.playSfx('sparkle');
      secretCardOpened = true;
      const s = gameState.get();
      s.scores.foundHiddenMemoryCard = true;
      gameState.recordSecret('hidden_memory_card');
      gameState.addStats({ love: 3 });
      giveCollectible('love_locket', notifyToast);
      evaluateStatAchievements();

      kitty.say("WAIT... this one isn't from Santa's collection.", 'surprised', {
        badge: '💌',
        duration: 6000
      });

      openModal(`
        <div class="secret-romantic-modal">
          <div class="secret-heart-icon">💝</div>
          <h3>A Hidden Memory</h3>
          <p class="romantic-quote">
            "No magic crystal in this forest shines half as bright as you do, ${CUSTOMIZATION.girlfriendName}."
          </p>
          <p class="small-note">— Whispered from a secret memory tucked behind the snow by ${CUSTOMIZATION.myName}.</p>
          <button class="btn btn-primary" id="btn-close-secret-mem">Keep This Close 💖</button>
        </div>
      `);
      document.getElementById('btn-close-secret-mem')?.addEventListener('click', () => {
        document.getElementById('modal-close')?.click();
      });

      const secBtn = container.querySelector('#secret-memory-card');
      if (secBtn) {
        secBtn.classList.add('discovered');
        secBtn.querySelector('span:last-child').textContent = 'Secret Memory Discovered: Hidden Heart Locket';
      }
    });

    container.querySelector('#btn-mem-next').addEventListener('click', () => {
      audio.playSfx('click');
      stopTimer();
      onComplete();
    });

    container.querySelectorAll('.memory-card').forEach((cardEl) => {
      cardEl.addEventListener('click', () => {
        if (lockBoard) return;
        if (cardEl.classList.contains('flipped') || cardEl.classList.contains('matched')) return;

        audio.playSfx('flip');
        cardEl.classList.add('flipped');
        flipped.push(cardEl);

        if (flipped.length === 2) {
          moves += 1;
          container.querySelector('#mem-moves').textContent = String(moves);
          const [a, b] = flipped;
          if (a.dataset.id === b.dataset.id) {
            a.classList.add('matched');
            b.classList.add('matched');
            flipped = [];
            matchedPairs += 1;
            container.querySelector('#mem-pairs').textContent = `${matchedPairs}/${totalPairs}`;
            audio.playSfx('match');

            if (matchedPairs === totalPairs) {
              handleVictory();
            }
          } else {
            mistakes += 1;
            container.querySelector('#mem-mistakes').textContent = String(mistakes);
            lockBoard = true;
            setTimeout(() => {
              a.classList.remove('flipped');
              b.classList.remove('flipped');
              flipped = [];
              lockBoard = false;
            }, 720);
          }
        }
      });
    });
  };

  const handleVictory = () => {
    stopTimer();
    audio.playSfx('victory');

    const s = gameState.get();
    s.scores.frozenMemoriesMoves = moves;
    s.scores.frozenMemoriesMistakes = mistakes;
    s.scores.frozenMemoriesDifficulty = difficulty;
    if (s.scores.frozenMemoriesBestTime === null || seconds < s.scores.frozenMemoriesBestTime) {
      s.scores.frozenMemoriesBestTime = seconds;
    }
    if (mistakes === 0) {
      s.scores.frozenMemoriesPerfect = true;
      gameState.addStats({ kindness: 1, love: 1 });
    }
    if (mistakes <= 2) {
      awardAchievement('memory_master');
    }
    s.completedMiniGames.game3 = true;
    gameState.notify();

    giveCollectible('ice_crystal', notifyToast);
    evaluateStatAchievements();

    kitty.say(
      mistakes === 0
        ? "ZERO MISTAKES?! Okay genius, are you secretly reading the DOM?!"
        : "THAT'S MY GIRL! Every frozen memory restored!",
      mistakes === 0 ? 'surprised' : 'celebrating',
      { badge: '🧠', duration: 5500 }
    );

    const nextBtn = container.querySelector('#btn-mem-next');
    if (nextBtn) nextBtn.classList.remove('hidden');

    openModal(`
      <div class="victory-modal">
        <h3>❄️ Frozen Memories Restored!</h3>
        <p>${mistakes === 0 ? '✨ PERFECT CLEAR (0 Mistakes)!' : 'All enchanted ice pairs matched!'}</p>
        <div class="report-stats-grid">
          <div class="r-stat"><span>⏱ Time</span><strong>${seconds}s</strong></div>
          <div class="r-stat"><span>🃏 Moves</span><strong>${moves}</strong></div>
          <div class="r-stat"><span>❌ Mistakes</span><strong>${mistakes}</strong></div>
        </div>
        <div class="panel-actions">
          <button id="btn-mem-again" class="btn btn-secondary">↻ Play Again</button>
          <button id="btn-mem-go" class="btn btn-primary">Enter Christmas Castle ❤️</button>
        </div>
      </div>
    `);

    document.getElementById('btn-mem-again')?.addEventListener('click', () => {
      document.getElementById('modal-close')?.click();
      startBoard();
    });
    document.getElementById('btn-mem-go')?.addEventListener('click', () => {
      document.getElementById('modal-close')?.click();
      onComplete();
    });
  };

  startBoard();

  return () => {
    stopTimer();
  };
}
