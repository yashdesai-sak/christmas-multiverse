import { gameState } from '../core/gameState.js';
import { audio } from '../systems/audio.js';
import { giveCollectible } from '../systems/inventory.js';
import { awardAchievement, evaluateStatAchievements } from '../systems/achievements.js';
import { KITTY_DIALOGUES, pickRandom } from '../kitty/dialogue.js';

/**
 * MINI-GAME 2: CATCH THE CHRISTMAS GIFTS
 * Rich Canvas 2D arcade game with winter skyline backdrop, detailed gift/bow art,
 * golden gift aura, combos, screen shake, desktop + mobile touch controls.
 */
export function renderGiftCatcher(container, { kitty, notifyToast, onComplete }) {
  audio.playMusic('arcade');
  kitty.say(pickRandom(KITTY_DIALOGUES.explainingControls), 'pointing', { badge: '🎮', duration: 5500 });

  container.innerHTML = `
    <section class="game-panel arcade-panel glass-card">
      <div class="game-header compact">
        <div class="arcade-title-row">
          <span class="chapter-badge">Chapter 2 · Snowy Village Arcade</span>
          <h2>🎁 Catch the Christmas Gifts</h2>
        </div>
        <div class="arcade-hud">
          <div class="arc-pill">Score: <strong id="arc-score">0</strong></div>
          <div class="arc-pill">Best: <strong id="arc-best">${gameState.get().scores.giftCatcherHighScore}</strong></div>
          <div class="arc-pill">Combo: <strong id="arc-combo">x1</strong></div>
          <div class="arc-pill timer">⏱ <strong id="arc-timer">45</strong>s</div>
        </div>
      </div>

      <div class="arcade-stage-wrap" id="arc-stage-wrap">
        <canvas id="gift-arcade-canvas" width="720" height="430"></canvas>
        <div id="arc-overlay" class="arc-overlay">
          <h3>Ready to Catch Falling Presents?</h3>
          <p>Catch 🎁 (+10) & ✨ Golden Gifts (+45)! Dodge 🪨 Coal (-25)!</p>
          <p class="controls-hint">Controls: <strong>← →</strong> / <strong>A D</strong> or <strong>Touch & Drag</strong></p>
          <div class="tier-legend">
            <span>🥉 Bronze: 120</span>
            <span>🥈 Silver: 210</span>
            <span>🥇 Gold: 300+</span>
          </div>
          <button id="btn-arc-start" class="btn btn-primary btn-lg">Start Arcade Run ▶</button>
        </div>
      </div>

      <div class="arcade-footer">
        <div class="touch-buttons">
          <button id="btn-touch-left" class="btn btn-secondary">◀ Left</button>
          <button id="btn-touch-right" class="btn btn-secondary">Right ▶</button>
        </div>
        <button id="btn-arc-skip-next" class="btn btn-ghost hidden">Continue to Frozen Forest ❄️</button>
      </div>
    </section>
  `;

  const canvas = container.querySelector('#gift-arcade-canvas');
  const ctx = canvas.getContext('2d');
  const overlay = container.querySelector('#arc-overlay');
  const scoreEl = container.querySelector('#arc-score');
  const bestEl = container.querySelector('#arc-best');
  const comboEl = container.querySelector('#arc-combo');
  const timerEl = container.querySelector('#arc-timer');
  const nextBtn = container.querySelector('#btn-arc-skip-next');

  if (gameState.get().completedMiniGames.game2) {
    nextBtn.classList.remove('hidden');
  }

  let running = false;
  let rafId = null;
  let lastTime = 0;
  let timeLeft = 45;
  let score = 0;
  let combo = 0;
  let spawnTimer = 0;
  let shakeTime = 0;
  let items = [];
  let popups = [];
  let particles = [];

  const bgStars = Array.from({ length: 42 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * 210,
    r: 0.9 + Math.random() * 1.5,
    phase: Math.random() * Math.PI * 2
  }));

  const bgFlakes = Array.from({ length: 34 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: 1 + Math.random() * 2,
    vy: 26 + Math.random() * 34
  }));

  const basket = {
    x: canvas.width / 2,
    y: canvas.height - 46,
    w: 112,
    h: 36,
    speed: 500
  };

  const keys = { left: false, right: false };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keys.left = true;
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keys.right = true;
  };
  const onKeyUp = (e) => {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') keys.left = false;
    if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') keys.right = false;
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  let dragging = false;
  const moveToClientX = (clientX) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (clientX - rect.left) * scaleX;
    basket.x = Math.max(basket.w / 2 + 8, Math.min(canvas.width - basket.w / 2 - 8, x));
  };
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    moveToClientX(e.clientX);
  });
  window.addEventListener('pointermove', (e) => {
    if (dragging && running) moveToClientX(e.clientX);
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  const leftBtn = container.querySelector('#btn-touch-left');
  const rightBtn = container.querySelector('#btn-touch-right');
  const bindHold = (btn, dir) => {
    btn.addEventListener('pointerdown', () => (keys[dir] = true));
    btn.addEventListener('pointerup', () => (keys[dir] = false));
    btn.addEventListener('pointerleave', () => (keys[dir] = false));
  };
  bindHold(leftBtn, 'left');
  bindHold(rightBtn, 'right');

  const spawnItem = () => {
    const elapsed = 45 - timeLeft;
    const diffBoost = 1 + elapsed / 32;
    const roll = Math.random();
    let type = 'gift';
    if (roll < 0.14) type = 'golden';
    else if (roll < 0.34) type = 'coal';

    const colors = ['#e63946', '#1b7a43', '#f472b6', '#7b2cbf'];
    items.push({
      type,
      x: 36 + Math.random() * (canvas.width - 72),
      y: -30,
      r: type === 'golden' ? 23 : 20,
      vy: (165 + Math.random() * 115) * diffBoost,
      rot: Math.random() * 0.6 - 0.3,
      vRot: (Math.random() - 0.5) * 2.4,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  };

  const addBurst = (x, y, color, count = 14) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 75 + Math.random() * 140;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        life: 0.58,
        color
      });
    }
  };

  const drawBackdrop = (nowSec) => {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, '#071029');
    grad.addColorStop(0.58, '#132452');
    grad.addColorStop(1, '#223a70');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Moon with soft glow
    const moonGrad = ctx.createRadialGradient(600, 74, 8, 600, 74, 72);
    moonGrad.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
    moonGrad.addColorStop(0.35, 'rgba(255, 232, 165, 0.35)');
    moonGrad.addColorStop(1, 'rgba(255, 232, 165, 0)');
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(600, 74, 72, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling stars
    for (const st of bgStars) {
      ctx.globalAlpha = 0.4 + 0.55 * Math.abs(Math.sin(nowSec * 2 + st.phase));
      ctx.fillStyle = '#fff9db';
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Distant snowy pine silhouettes
    ctx.fillStyle = '#0e1b3d';
    for (let x = 20; x < canvas.width; x += 68) {
      const h = 42 + ((x * 13) % 28);
      ctx.beginPath();
      ctx.moveTo(x, canvas.height - 28);
      ctx.lineTo(x + 26, canvas.height - 28 - h);
      ctx.lineTo(x + 52, canvas.height - 28);
      ctx.closePath();
      ctx.fill();
    }

    // Cozy lit village cabin silhouette
    ctx.fillStyle = '#141e3c';
    ctx.fillRect(48, canvas.height - 76, 66, 44);
    ctx.beginPath();
    ctx.moveTo(40, canvas.height - 76);
    ctx.lineTo(81, canvas.height - 104);
    ctx.lineTo(122, canvas.height - 76);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(62, canvas.height - 62, 14, 14);
    ctx.fillRect(88, canvas.height - 62, 14, 14);

    // Background falling snow
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (const fl of bgFlakes) {
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Snowy foreground hill
    const snowGrad = ctx.createLinearGradient(0, canvas.height - 56, 0, canvas.height);
    snowGrad.addColorStop(0, '#f4f9ff');
    snowGrad.addColorStop(1, '#c7dcf7');
    ctx.fillStyle = snowGrad;
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, canvas.height + 24, canvas.width * 0.66, 60, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawWrappedGift = (x, y, size, boxColor, ribbonColor, isGolden) => {
    const half = size / 2;
    if (isGolden) {
      ctx.shadowColor = '#ffd166';
      ctx.shadowBlur = 22;
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 8;
    }

    // Main box
    ctx.fillStyle = boxColor;
    ctx.beginPath();
    ctx.roundRect(-half, -half + 4, size, size - 4, 5);
    ctx.fill();

    // Top lid overhang
    ctx.fillStyle = boxColor;
    ctx.beginPath();
    ctx.roundRect(-half - 2, -half, size + 4, 9, 4);
    ctx.fill();

    // Ribbons
    ctx.shadowBlur = 0;
    ctx.fillStyle = ribbonColor;
    ctx.fillRect(-3.5, -half, 7, size);
    ctx.fillRect(-half, -2, size, 6);

    // Bow loops on top
    ctx.beginPath();
    ctx.ellipse(-6, -half - 3, 6, 4, -0.35, 0, Math.PI * 2);
    ctx.ellipse(6, -half - 3, 6, 4, 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Gloss highlight
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-half + 3, -half + 11, 5, size - 15);
  };

  const updateHud = () => {
    scoreEl.textContent = String(score);
    comboEl.textContent = `x${Math.min(4, 1 + Math.floor(combo / 4))}`;
    timerEl.textContent = String(Math.max(0, Math.ceil(timeLeft)));
  };

  const finishRun = () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);

    const s = gameState.get();
    s.scores.giftCatcherScore = score;
    if (score > s.scores.giftCatcherHighScore) {
      s.scores.giftCatcherHighScore = score;
    }
    bestEl.textContent = String(s.scores.giftCatcherHighScore);

    let tier = 'none';
    let tierLabel = 'Snowball Rookie';
    if (score >= 300) {
      tier = 'gold';
      tierLabel = '🥇 GOLD CHAMPION';
      awardAchievement('gift_collector');
      awardAchievement('golden_reflexes');
      giveCollectible('golden_ornament', notifyToast);
      giveCollectible('royal_ribbon', notifyToast);
      gameState.addStats({ love: 2, kindness: 1 });
    } else if (score >= 210) {
      tier = 'silver';
      tierLabel = '🥈 SILVER CATCHER';
      awardAchievement('gift_collector');
      giveCollectible('golden_ornament', notifyToast);
    } else if (score >= 120) {
      tier = 'bronze';
      tierLabel = '🥉 BRONZE CATCHER';
      awardAchievement('gift_collector');
    }

    const order = { none: 0, bronze: 1, silver: 2, gold: 3 };
    if (order[tier] >= order[s.scores.giftCatcherTier]) {
      s.scores.giftCatcherTier = tier;
    }

    const won = score >= 120;
    s.completedMiniGames.game2 = true;
    gameState.notify();
    evaluateStatAchievements();

    if (score >= 300) {
      audio.playSfx('victory');
      kitty.say(
        "WAIT—300+ POINTS?! You unlocked a secret high-score bonus AND my spare bow!",
        'celebrating',
        { badge: '🥇', duration: 6000 }
      );
    } else if (won) {
      audio.playSfx('victory');
      kitty.say(pickRandom(KITTY_DIALOGUES.playerWins), 'clapping', { badge: '🎁', duration: 5000 });
    } else {
      audio.playSfx('fail');
      kitty.say(pickRandom(KITTY_DIALOGUES.playerLoses), 'laughing', { badge: '🪨', duration: 5000 });
    }

    nextBtn.classList.remove('hidden');
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <h3>${won ? '🎉 Festive Run Complete!' : '😅 Too Much Coal!'}</h3>
      <p class="final-score-big">${score} pts · <strong>${tierLabel}</strong></p>
      <p>${
        score >= 300
          ? 'Secret High-Score Scene Unlocked: Santa’s sleigh just dropped extra stardust!'
          : won
          ? 'Awesome reflexes! Want to chase Gold (300+) or continue onward?'
          : 'Try dodging the dark coal rocks to keep your combo multiplier alive!'
      }</p>
      <div class="overlay-btns">
        <button id="btn-arc-retry" class="btn btn-secondary">↻ Play Again</button>
        <button id="btn-arc-continue" class="btn btn-primary">Next: Frozen Forest ❄️</button>
      </div>
    `;
    overlay.querySelector('#btn-arc-retry').addEventListener('click', startRun);
    overlay.querySelector('#btn-arc-continue').addEventListener('click', () => {
      audio.playSfx('click');
      onComplete();
    });
  };

  const loop = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateHud();
      finishRun();
      return;
    }

    if (keys.left) basket.x -= basket.speed * dt;
    if (keys.right) basket.x += basket.speed * dt;
    basket.x = Math.max(basket.w / 2 + 8, Math.min(canvas.width - basket.w / 2 - 8, basket.x));

    for (const fl of bgFlakes) {
      fl.y += fl.vy * dt;
      if (fl.y > canvas.height) {
        fl.y = -4;
        fl.x = Math.random() * canvas.width;
      }
    }

    spawnTimer -= dt;
    const interval = Math.max(0.28, 0.72 - (45 - timeLeft) * 0.009);
    if (spawnTimer <= 0) {
      spawnItem();
      spawnTimer = interval;
    }

    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      it.y += it.vy * dt;
      it.rot += it.vRot * dt;

      const hitX = Math.abs(it.x - basket.x) < basket.w * 0.56;
      const hitY = it.y + it.r >= basket.y - 8 && it.y - it.r <= basket.y + basket.h;

      if (hitX && hitY) {
        items.splice(i, 1);
        if (it.type === 'coal') {
          score = Math.max(0, score - 25);
          combo = 0;
          shakeTime = 0.25;
          audio.playSfx('coal');
          addBurst(it.x, basket.y, '#6c757d', 14);
          popups.push({ x: it.x, y: basket.y - 20, text: '-25 COAL!', color: '#ff6b6b', life: 0.85 });
        } else {
          combo += 1;
          const mult = Math.min(4, 1 + Math.floor(combo / 4));
          const pts = (it.type === 'golden' ? 45 : 10) * mult;
          score += pts;
          audio.playSfx(it.type === 'golden' ? 'golden' : 'gift');
          addBurst(it.x, basket.y, it.type === 'golden' ? '#ffd166' : '#f7a8d8', it.type === 'golden' ? 22 : 12);
          popups.push({
            x: it.x,
            y: basket.y - 20,
            text: `+${pts}${mult > 1 ? ` x${mult}!` : ''}`,
            color: it.type === 'golden' ? '#ffd166' : '#80ed99',
            life: 0.9
          });
        }
        continue;
      }

      if (it.y > canvas.height + 35) {
        items.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 280 * dt;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 45 * dt;
      pop.life -= dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }

    ctx.save();
    if (shakeTime > 0) {
      shakeTime -= dt;
      ctx.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
    }

    drawBackdrop(now / 1000);

    for (const it of items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.rot);
      if (it.type === 'coal') {
        ctx.fillStyle = '#2b2d42';
        ctx.beginPath();
        ctx.moveTo(-15, -4);
        ctx.lineTo(-6, -15);
        ctx.lineTo(10, -13);
        ctx.lineTo(16, 2);
        ctx.lineTo(6, 15);
        ctx.lineTo(-11, 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5c677d';
        ctx.beginPath();
        ctx.arc(-4, -4, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (it.type === 'golden') {
        drawWrappedGift(0, 0, 36, '#ffb703', '#d62839', true);
      } else {
        drawWrappedGift(0, 0, 32, it.color, '#ffd166', false);
      }
      ctx.restore();
    }

    // Detailed sleigh-basket with gold runners & fur trim
    ctx.save();
    ctx.translate(basket.x, basket.y);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-basket.w / 2 - 6, basket.h - 14, basket.w + 12, 5);
    const sleighGrad = ctx.createLinearGradient(0, -12, 0, basket.h - 10);
    sleighGrad.addColorStop(0, '#e63946');
    sleighGrad.addColorStop(1, '#9b2226');
    ctx.fillStyle = sleighGrad;
    ctx.beginPath();
    ctx.roundRect(-basket.w / 2, -10, basket.w, basket.h - 2, 14);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(-basket.w / 2 + 8, 2, basket.w - 16, 5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(-basket.w / 2 - 4, -15, basket.w + 8, 9, 5);
    ctx.fill();
    ctx.restore();

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life * 1.8);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = 'bold 18px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    for (const pop of popups) {
      ctx.globalAlpha = Math.max(0, pop.life);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    updateHud();
    rafId = requestAnimationFrame(loop);
  };

  const startRun = () => {
    audio.playSfx('click');
    overlay.classList.add('hidden');
    items = [];
    popups = [];
    particles = [];
    score = 0;
    combo = 0;
    timeLeft = 45;
    running = true;
    lastTime = performance.now();
    updateHud();
    rafId = requestAnimationFrame(loop);
  };

  container.querySelector('#btn-arc-start').addEventListener('click', startRun);
  nextBtn.addEventListener('click', () => {
    audio.playSfx('click');
    onComplete();
  });

  drawBackdrop(0);

  return () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
  };
}
