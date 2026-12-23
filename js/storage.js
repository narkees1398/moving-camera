const STORAGE_KEY = 'shifted_reality_save_v1';

const DEFAULT_SAVE = {
  unlockedLevel: 1,
  bestScores: {},
  completedLevels: [],
  settings: {
    masterVolume: 0.7,
    sfxEnabled: true,
    screenShake: true,
    particles: true,
  },
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      settings: { ...DEFAULT_SAVE.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function writeSave(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}
