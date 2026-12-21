// Progress and settings, stored with Capacitor Preferences (falls back to localStorage on the web).
import { Preferences } from '@capacitor/preferences';

const KEY = 'tidyroomdd.save.v1';
const DEFAULT = {
  stars: {}, // levelId -> best stars (1..3)
  settings: { sound: true, music: true, haptics: true, reducedMotion: false },
};

let state = structuredClone(DEFAULT);

export async function loadSave() {
  try {
    const { value } = await Preferences.get({ key: KEY });
    if (value) {
      const parsed = JSON.parse(value);
      state = { ...structuredClone(DEFAULT), ...parsed, settings: { ...DEFAULT.settings, ...(parsed.settings || {}) } };
    }
  } catch (e) {
    console.warn('[save] load failed', e);
  }
  return state;
}

function persist() {
  Preferences.set({ key: KEY, value: JSON.stringify(state) }).catch((e) => console.warn('[save] write failed', e));
}

export const save = {
  get state() {
    return state;
  },
  starsFor(levelId) {
    return state.stars[levelId] || 0;
  },
  isUnlocked(levels, index) {
    return index === 0 || !!state.stars[levels[index - 1].id];
  },
  totalStars() {
    return Object.values(state.stars).reduce((a, b) => a + b, 0);
  },
  recordStars(levelId, stars) {
    const best = Math.max(stars, state.stars[levelId] || 0);
    const improved = best !== (state.stars[levelId] || 0);
    state.stars[levelId] = best;
    persist();
    return improved;
  },
  setSetting(name, value) {
    state.settings[name] = value;
    persist();
  },
  get settings() {
    return state.settings;
  },
  reset() {
    state = structuredClone(DEFAULT);
    persist();
  },
};
