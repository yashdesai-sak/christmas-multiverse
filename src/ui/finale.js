import gsap from 'gsap';
import { CUSTOMIZATION } from '../config/customization.js';
import { audio } from '../systems/audio.js';

function formatLoveLetter() {
  return CUSTOMIZATION.loveLetter
    .replaceAll('[Girlfriend Name]', CUSTOMIZATION.girlfriendName)
    .replaceAll('[Your Name]', CUSTOMIZATION.myName);
}

export function renderRomanticFinale(container, { kitty, onReplay }) {
  audio.playMusic('romance');
  kitty.say(
    "Okay... I'm stepping back for this one. Go click that magical gift box. You deserve it.",
    'waving',
    { badge: '💌', duration: 6000 }
  );

  let opened = false;
  let photoIdx = 0;

  container.innerHTML = `
    <section class="finale-stage" id="finale-stage">
      <div class="hearts-layer" id="hearts-layer" aria-hidden="true"></div>

      <!-- Phase 1: Magical Interactive Gift Box -->
      <div class="gift-intro-wrap" id="gift-intro-wrap">
        <p class="finale-kicker">✨ One last gift remains in the Christmas Multiverse ✨</p>
        <h2 class="finale-prompt">Click the Magical Gift Box</h2>

        <button class="magic-gift-box" id="magic-gift-box" aria-label="Open Magical Gift Box">
          <div class="gift-glow"></div>
          <div class="gift-lid" id="gift-lid">
            <div class="gift-bow" id="gift-bow">🎀</div>
          </div>
          <div class="gift-ribbon-v" id="gift-ribbon-v"></div>
          <div class="gift-ribbon-h" id="gift-ribbon-h"></div>
          <div class="gift-base"></div>
        </button>

        <p class="tap-hint" id="gift-tap-hint">Tap to open your surprise 💝</p>
      </div>

      <!-- Phase 2: One Last Surprise Banner -->
      <div class="one-last-banner hidden" id="one-last-banner">
        <h2>One last surprise...</h2>
      </div>

      <!-- Phase 3: Romantic Love Letter & Photo Gallery -->
      <div class="romance-reveal hidden" id="romance-reveal">
        <div class="romance-header">
          <span class="romance-tag">🎄 Merry Christmas, ${CUSTOMIZATION.girlfriendName} ❤️</span>
          <h2>${CUSTOMIZATION.christmasMessage}</h2>
        </div>

        <div class="romance-grid">
          <article class="love-letter-card parchment-card glass-card">
            <div class="wax-seal" aria-hidden="true">💌</div>
            <h3>A Letter For You</h3>
            <div class="letter-body">${formatLoveLetter()
              .split('\n\n')
              .map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`)
              .join('')}</div>
          </article>

          <aside class="gallery-card glass-card">
            <h3>📸 Our Moments</h3>
            <div class="polaroid-wrap">
              <div class="photo-frame" id="photo-frame">
                <img id="gallery-img" alt="Shared memory" />
                <div class="photo-fallback hidden" id="photo-fallback">
                  <span class="pf-icon">❄️ 💑 🎄</span>
                  <strong id="pf-date"></strong>
                  <p>Photo slot ready! Send your image and I will place it right here.</p>
                </div>
              </div>
              <p class="photo-caption polaroid-caption" id="photo-caption"></p>
            </div>
            <div class="gallery-controls">
              <button class="btn btn-secondary btn-sm" id="btn-photo-prev">◀ Prev</button>
              <span class="photo-counter" id="photo-counter">1 / ${CUSTOMIZATION.photos.length}</span>
              <button class="btn btn-secondary btn-sm" id="btn-photo-next">Next ▶</button>
            </div>
          </aside>
        </div>

        <div class="finale-actions">
          <button id="btn-finale-replay" class="btn btn-primary">✨ Play Another Ending</button>
        </div>
      </div>
    </section>
  `;

  const giftBox = container.querySelector('#magic-gift-box');
  const giftLid = container.querySelector('#gift-lid');
  const giftBow = container.querySelector('#gift-bow');
  const ribbonV = container.querySelector('#gift-ribbon-v');
  const ribbonH = container.querySelector('#gift-ribbon-h');
  const giftWrap = container.querySelector('#gift-intro-wrap');
  const banner = container.querySelector('#one-last-banner');
  const reveal = container.querySelector('#romance-reveal');
  const heartsLayer = container.querySelector('#hearts-layer');

  const spawnHearts = (count = 28) => {
    const emojis = ['❤️', '💖', '💕', '✨', '🌸'];
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'floating-heart';
      h.textContent = emojis[i % emojis.length];
      h.style.left = `${10 + Math.random() * 80}%`;
      h.style.bottom = `${10 + Math.random() * 25}%`;
      h.style.fontSize = `${18 + Math.random() * 22}px`;
      heartsLayer.appendChild(h);
      gsap.to(h, {
        y: -260 - Math.random() * 220,
        x: (Math.random() - 0.5) * 140,
        opacity: 0,
        rotation: (Math.random() - 0.5) * 50,
        duration: 2.4 + Math.random() * 1.4,
        delay: Math.random() * 0.6,
        ease: 'power1.out',
        onComplete: () => h.remove()
      });
    }
  };

  const renderPhoto = () => {
    const photos = CUSTOMIZATION.photos;
    if (!photos.length) return;
    const item = photos[photoIdx];
    const img = container.querySelector('#gallery-img');
    const fb = container.querySelector('#photo-fallback');
    const cap = container.querySelector('#photo-caption');
    const cnt = container.querySelector('#photo-counter');
    const pfDate = container.querySelector('#pf-date');

    img.classList.remove('hidden');
    fb.classList.add('hidden');
    img.src = item.src;
    img.onerror = () => {
      img.classList.add('hidden');
      fb.classList.remove('hidden');
      pfDate.textContent = item.date || 'Holiday Memory';
    };
    cap.textContent = item.caption;
    cnt.textContent = `${photoIdx + 1} / ${photos.length}`;
    const polaroid = container.querySelector('.polaroid-wrap');
    if (polaroid) {
      gsap.fromTo(polaroid, { opacity: 0.4, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
    }
  };

  giftBox.addEventListener('click', () => {
    if (opened) return;
    opened = true;
    audio.playSfx('openGift');

    const tl = gsap.timeline();
    // 1. Gift shakes
    tl.to(giftBox, { x: -8, rotation: -3, duration: 0.08, yoyo: true, repeat: 7, ease: 'sine.inOut' })
      // 2. Ribbon unties
      .to([giftBow, ribbonV, ribbonH], { scale: 1.25, opacity: 0, y: -24, duration: 0.45, ease: 'back.in' })
      // 3. Lid opens
      .to(giftLid, { y: -72, rotation: -18, opacity: 0, duration: 0.65, ease: 'power3.out' })
      // 4. Glowing hearts emerge
      .call(() => {
        spawnHearts(34);
      })
      .to(giftWrap, { opacity: 0, scale: 0.92, duration: 0.5, delay: 0.45 })
      .call(() => {
        giftWrap.classList.add('hidden');
        banner.classList.remove('hidden');
        gsap.fromTo(banner, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.8 });
      })
      .to(banner, { opacity: 0, duration: 0.6, delay: 1.5 })
      .call(() => {
        banner.classList.add('hidden');
        reveal.classList.remove('hidden');
        renderPhoto();
        spawnHearts(20);
        gsap.fromTo(reveal, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' });
        kitty.say(
          `Merry Christmas, ${CUSTOMIZATION.girlfriendName}! Okay... I'm officially tearing up.`,
          'crying',
          { badge: '❤️', duration: 6000 }
        );
      });
  });

  container.querySelector('#btn-photo-prev').addEventListener('click', () => {
    audio.playSfx('click');
    photoIdx = (photoIdx - 1 + CUSTOMIZATION.photos.length) % CUSTOMIZATION.photos.length;
    renderPhoto();
  });

  container.querySelector('#btn-photo-next').addEventListener('click', () => {
    audio.playSfx('click');
    photoIdx = (photoIdx + 1) % CUSTOMIZATION.photos.length;
    renderPhoto();
  });

  container.querySelector('#btn-finale-replay').addEventListener('click', () => {
    audio.playSfx('click');
    onReplay();
  });

  return () => {};
}
