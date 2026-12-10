import { gameState } from '../core/gameState.js';
import { CUSTOMIZATION } from '../config/customization.js';

/**
 * Web Audio API procedural Christmas synthesizer + optional custom audio file loader.
 * Respects browser autoplay restrictions and provides independent Music & SFX toggles.
 */
class AudioSystem {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.currentTheme = null;
    this.loopTimer = null;
    this.stepIndex = 0;
    this.customAudio = null;
    this.unlocked = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.syncVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return this.ctx;
  }

  syncVolumes() {
    const { musicEnabled, sfxEnabled } = gameState.get().settings;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(musicEnabled ? 0.16 : 0, this.ctx.currentTime, 0.08);
    }
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(sfxEnabled ? 0.32 : 0, this.ctx.currentTime, 0.05);
    }
    if (this.customAudio) {
      this.customAudio.muted = !musicEnabled;
    }
  }

  toggleMusic() {
    const cur = gameState.get().settings.musicEnabled;
    gameState.updateSetting('musicEnabled', !cur);
    this.syncVolumes();
    if (!cur && this.currentTheme) {
      this.playMusic(this.currentTheme);
    }
    return !cur;
  }

  toggleSfx() {
    const cur = gameState.get().settings.sfxEnabled;
    gameState.updateSetting('sfxEnabled', !cur);
    this.syncVolumes();
    if (!cur) this.playSfx('click');
    return !cur;
  }

  stopMusic() {
    if (this.loopTimer) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio.currentTime = 0;
      this.customAudio = null;
    }
  }

  playMusic(theme = 'menu') {
    this.currentTheme = theme;
    const { musicEnabled } = gameState.get().settings;
    this.stopMusic();
    if (!musicEnabled) return;

    // Check optional custom track first
    const customUrl =
      theme === 'romance'
        ? CUSTOMIZATION.optionalSongUrl || CUSTOMIZATION.sceneMusicUrls?.romance
        : CUSTOMIZATION.sceneMusicUrls?.[theme];

    if (customUrl) {
      try {
        const audio = new Audio(customUrl);
        audio.loop = true;
        audio.volume = 0.45;
        audio.play().catch(() => {
          this.startProceduralTheme(theme);
        });
        this.customAudio = audio;
        return;
      } catch {
        // Fallback to procedural
      }
    }

    this.startProceduralTheme(theme);
  }

  startProceduralTheme(theme) {
    if (!this.ensureContext()) return;
    this.syncVolumes();
    this.stepIndex = 0;

    // Frequencies (Hz) for festive melodies
    const themes = {
      menu: {
        tempoMs: 360,
        wave: 'triangle',
        notes: [659.25, 659.25, 659.25, 0, 659.25, 659.25, 659.25, 0, 659.25, 783.99, 523.25, 587.33, 659.25, 0, 0, 0,
                698.46, 698.46, 698.46, 698.46, 698.46, 659.25, 659.25, 659.25, 659.25, 587.33, 587.33, 659.25, 587.33, 0, 783.99, 0],
        bass: [261.63, 0, 196.0, 0, 261.63, 0, 196.0, 0, 261.63, 0, 196.0, 0, 261.63, 0, 220.0, 0]
      },
      workshop: {
        tempoMs: 260,
        wave: 'square',
        notes: [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 0],
        bass: [261.63, 392.0, 261.63, 392.0, 220.0, 329.63, 196.0, 293.66]
      },
      arcade: {
        tempoMs: 190,
        wave: 'triangle',
        notes: [587.33, 739.99, 880.0, 1174.66, 880.0, 739.99, 659.25, 783.99, 987.77, 1174.66, 987.77, 783.99, 659.25, 587.33, 659.25, 739.99],
        bass: [146.83, 220.0, 146.83, 220.0, 196.0, 246.94, 220.0, 293.66]
      },
      forest: {
        tempoMs: 460,
        wave: 'sine',
        notes: [523.25, 783.99, 987.77, 1046.5, 987.77, 783.99, 659.25, 0, 440.0, 659.25, 880.0, 987.77, 880.0, 659.25, 587.33, 0],
        bass: [130.81, 0, 196.0, 0, 110.0, 0, 174.61, 0]
      },
      castle: {
        tempoMs: 380,
        wave: 'sawtooth',
        notes: [392.0, 493.88, 587.33, 783.99, 739.99, 587.33, 493.88, 440.0, 392.0, 440.0, 493.88, 659.25, 587.33, 493.88, 440.0, 0],
        bass: [196.0, 196.0, 146.83, 146.83, 164.81, 164.81, 130.81, 146.83]
      },
      romance: {
        tempoMs: 430,
        wave: 'sine',
        notes: [523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 880.0, 783.99, 659.25, 523.25, 0],
        bass: [261.63, 0, 220.0, 0, 174.61, 0, 196.0, 0]
      }
    };

    const spec = themes[theme] || themes.menu;
    this.loopTimer = setInterval(() => {
      if (!this.ctx || !gameState.get().settings.musicEnabled) return;
      const note = spec.notes[this.stepIndex % spec.notes.length];
      const bassNote = spec.bass[this.stepIndex % spec.bass.length];
      if (note > 0) {
        this.playTone(note, spec.tempoMs / 1100, spec.wave, this.musicGain, theme === 'castle' ? 0.14 : 0.28);
      }
      if (bassNote > 0) {
        this.playTone(bassNote, spec.tempoMs / 900, 'sine', this.musicGain, 0.22);
      }
      this.stepIndex += 1;
    }, spec.tempoMs);
  }

  playTone(freq, duration, wave, dest, peak = 0.25, delay = 0) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(peak, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env);
    env.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  playSfx(type = 'click') {
    if (!gameState.get().settings.sfxEnabled) return;
    if (!this.ensureContext()) return;
    this.syncVolumes();

    switch (type) {
      case 'click':
        this.playTone(740, 0.08, 'sine', this.sfxGain, 0.22);
        this.playTone(980, 0.09, 'triangle', this.sfxGain, 0.14, 0.03);
        break;
      case 'gift':
        this.playTone(523.25, 0.1, 'triangle', this.sfxGain, 0.28, 0);
        this.playTone(659.25, 0.1, 'triangle', this.sfxGain, 0.28, 0.05);
        this.playTone(1046.5, 0.18, 'sine', this.sfxGain, 0.3, 0.1);
        break;
      case 'golden':
        [659.25, 880, 1046.5, 1318.5].forEach((f, i) =>
          this.playTone(f, 0.18, 'sine', this.sfxGain, 0.26, i * 0.055)
        );
        break;
      case 'coal':
        this.playTone(190, 0.16, 'sawtooth', this.sfxGain, 0.24, 0);
        this.playTone(130, 0.22, 'sawtooth', this.sfxGain, 0.24, 0.08);
        break;
      case 'flip':
        this.playTone(540, 0.07, 'sine', this.sfxGain, 0.18, 0);
        this.playTone(720, 0.07, 'sine', this.sfxGain, 0.15, 0.04);
        break;
      case 'match':
        this.playTone(659.25, 0.12, 'triangle', this.sfxGain, 0.24, 0);
        this.playTone(880.0, 0.18, 'triangle', this.sfxGain, 0.26, 0.07);
        break;
      case 'victory':
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.playTone(f, 0.28, 'triangle', this.sfxGain, 0.28, i * 0.1)
        );
        break;
      case 'fail':
        [392, 349.23, 311.13, 261.63].forEach((f, i) =>
          this.playTone(f, 0.22, 'sawtooth', this.sfxGain, 0.18, i * 0.11)
        );
        break;
      case 'sparkle':
        [880, 1174.66, 1396.91, 1760].forEach((f, i) =>
          this.playTone(f, 0.16, 'sine', this.sfxGain, 0.18, i * 0.045)
        );
        break;
      case 'achievement':
        [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) =>
          this.playTone(f, 0.24, 'triangle', this.sfxGain, 0.25, i * 0.07)
        );
        break;
      case 'openGift':
        [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) =>
          this.playTone(f, 0.35, 'sine', this.sfxGain, 0.25, i * 0.09)
        );
        break;
      case 'kitty':
        this.playTone(920, 0.08, 'sine', this.sfxGain, 0.22, 0);
        this.playTone(1180, 0.1, 'sine', this.sfxGain, 0.22, 0.07);
        break;
      default:
        this.playTone(660, 0.08, 'sine', this.sfxGain, 0.18);
    }
  }
}

export const audio = new AudioSystem();
