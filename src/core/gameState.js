import { saveToStorage, loadFromStorage } from './saveSystem.js';

export function createInitialState() {
  return {
    hasStarted: false,
    currentChapter: 'menu', // 'menu' | 'intro' | 'game1' | 'game2' | 'game3' | 'game4' | 'ending' | 'finale'
    currentScene: 'village', // 'village' | 'workshop' | 'forest' | 'castle'
    stats: {
      kindness: 0,
      chaos: 0,
      mischief: 0,
      love: 0,
      secrets: 0
    },
    decisions: {
      naughtyNiceAnswers: [], // array of { id, choiceId, tag }
      naughtyNiceReport: null,
      castleChoices: [], // array of { nodeId, choiceId, label }
      sacrificedPresents: false,
      askedSanta: false,
      foundHiddenSolution: false,
      letKittyDecide: false,
      betrayedSanta: false,
      helpedKittyFirst: false
    },
    scores: {
      giftCatcherScore: 0,
      giftCatcherHighScore: 0,
      giftCatcherTier: 'none', // 'none' | 'bronze' | 'silver' | 'gold'
      frozenMemoriesBestTime: null,
      frozenMemoriesMoves: 0,
      frozenMemoriesMistakes: 0,
      frozenMemoriesPerfect: false,
      frozenMemoriesDifficulty: 'normal',
      foundHiddenMemoryCard: false
    },
    inventory: [], // array of item IDs
    achievements: [], // array of achievement IDs
    unlockedEndings: [], // array of ending IDs (persisted across replays)
    lastEndingId: null,
    secretsFound: [], // array of secret IDs clicked or discovered
    kittyStats: {
      clicks: 0,
      mood: 'happy',
      seenDialogues: []
    },
    settings: {
      musicEnabled: true,
      sfxEnabled: true,
      ttsEnabled: false,
      reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false
    },
    completedMiniGames: {
      game1: false,
      game2: false,
      game3: false,
      game4: false
    }
  };
}

class GameStateManager {
  constructor() {
    this.state = createInitialState();
    this.listeners = new Set();
    this.hydrate();
  }

  hydrate() {
    const saved = loadFromStorage();
    if (!saved) return;
    const base = createInitialState();
    this.state = {
      ...base,
      ...saved,
      stats: { ...base.stats, ...(saved.stats || {}) },
      decisions: { ...base.decisions, ...(saved.decisions || {}) },
      scores: { ...base.scores, ...(saved.scores || {}) },
      kittyStats: { ...base.kittyStats, ...(saved.kittyStats || {}) },
      settings: { ...base.settings, ...(saved.settings || {}) },
      completedMiniGames: { ...base.completedMiniGames, ...(saved.completedMiniGames || {}) },
      inventory: Array.isArray(saved.inventory) ? saved.inventory : [],
      achievements: Array.isArray(saved.achievements) ? saved.achievements : [],
      unlockedEndings: Array.isArray(saved.unlockedEndings) ? saved.unlockedEndings : [],
      secretsFound: Array.isArray(saved.secretsFound) ? saved.secretsFound : []
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    saveToStorage(this.state);
    this.listeners.forEach((fn) => fn(this.state));
  }

  get() {
    return this.state;
  }

  setChapter(chapter, scene = null) {
    this.state.currentChapter = chapter;
    if (scene) this.state.currentScene = scene;
    if (chapter !== 'menu') this.state.hasStarted = true;
    this.notify();
  }

  addStats(delta = {}) {
    for (const [key, val] of Object.entries(delta)) {
      if (key in this.state.stats && typeof val === 'number') {
        this.state.stats[key] = Math.max(0, this.state.stats[key] + val);
      }
    }
    this.notify();
  }

  addItem(itemId) {
    if (!this.state.inventory.includes(itemId)) {
      this.state.inventory.push(itemId);
      this.notify();
      return true;
    }
    return false;
  }

  removeItem(itemId) {
    const idx = this.state.inventory.indexOf(itemId);
    if (idx !== -1) {
      this.state.inventory.splice(idx, 1);
      this.notify();
      return true;
    }
    return false;
  }

  hasItem(itemId) {
    return this.state.inventory.includes(itemId);
  }

  unlockAchievement(achId) {
    if (!this.state.achievements.includes(achId)) {
      this.state.achievements.push(achId);
      this.notify();
      return true;
    }
    return false;
  }

  unlockEnding(endingId) {
    if (!this.state.unlockedEndings.includes(endingId)) {
      this.state.unlockedEndings.push(endingId);
    }
    this.state.lastEndingId = endingId;
    this.notify();
  }

  recordSecret(secretId) {
    if (!this.state.secretsFound.includes(secretId)) {
      this.state.secretsFound.push(secretId);
      this.state.stats.secrets += 1;
      this.notify();
      return true;
    }
    return false;
  }

  updateSetting(key, value) {
    this.state.settings[key] = value;
    this.notify();
  }

  resetRun(preserveCollection = true) {
    const fresh = createInitialState();
    if (preserveCollection) {
      fresh.unlockedEndings = [...this.state.unlockedEndings];
      fresh.achievements = [...this.state.achievements];
      fresh.scores.giftCatcherHighScore = this.state.scores.giftCatcherHighScore;
      fresh.settings = { ...this.state.settings };
    }
    this.state = fresh;
    this.notify();
  }
}

export const gameState = new GameStateManager();
