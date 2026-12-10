const SAVE_KEY = 'christmas_multiverse_save_v1';

export function saveToStorage(stateSnapshot) {
  try {
    const payload = JSON.stringify({
      version: 1,
      savedAt: Date.now(),
      data: stateSnapshot
    });
    localStorage.setItem(SAVE_KEY, payload);
    return true;
  } catch (err) {
    console.warn('Could not save game state to LocalStorage:', err);
    return false;
  }
}

export function loadFromStorage() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.data) return null;
    return parsed.data;
  } catch (err) {
    console.warn('Could not load game state from LocalStorage:', err);
    return null;
  }
}

export function hasSavedGame() {
  const data = loadFromStorage();
  if (!data) return false;
  return Boolean(data.hasStarted && data.currentChapter !== 'menu');
}

export function clearRunStorage(keepMeta = true) {
  if (!keepMeta) {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    return null;
  }
  const existing = loadFromStorage();
  return existing;
}
