import { useSyncExternalStore } from 'react';

export interface Word {
  text: string;
  meaning: string;
  context: string;
  /** Spaced repetition box, 0 to 5. */
  box: number;
  /** When to review next (ms since epoch) */
  due: number;
  known: boolean;
}

export interface SavedText { id: string; lang: string; title: string; sentences: { text: string; tr?: string }[][] }

export type ProviderId = 'none' | 'claude' | 'openai';

export interface State {
  lang: string;
  /** Language used for translations and explanations */
  home: string;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  tutor: string;
  rate: number;
  voices: Record<string, string>;
  /** Languages whose voice was downloaded to this browser */
  added: Record<string, boolean>;
  provider: ProviderId;
  claudeKey: string;
  claudeModel: string;
  openaiUrl: string;
  openaiKey: string;
  openaiModel: string;
  words: Record<string, Record<string, Word>>;
  texts: SavedText[];
}

const KEY = 'talk-to-me:v1'; // was 'openparley:v1' before the app was renamed

const DEFAULTS: State = {
  lang: 'es', home: 'en', level: 'A1', tutor: 'mara', rate: 0.9, voices: {}, added: {},
  provider: 'none', claudeKey: '', claudeModel: 'claude-opus-5-6',
  openaiUrl: 'http://localhost:11434/v1', openaiKey: '', openaiModel: '',
  words: {}, texts: [],
};

function load(): State {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem('openparley:v1') ?? '{}') };
  } catch {
    return DEFAULTS;
  }
}

let state = load();
const listeners = new Set<() => void>();

export const getState = () => state;

export function setState(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* private mode or full: keep going in memory */ }
  listeners.forEach((l) => l());
}

export function useStore(): State {
  return useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), getState);
}

export const wordKey = (w: string) => w.normalize('NFC').toLowerCase();

const DAY = 86_400_000;
const STEPS = [0, 1, 3, 7, 16, 35];

/** Next review state. "Again" goes back to the first box and is due right away. */
export function schedule(w: Word, remembered: boolean, now = Date.now()): Word {
  if (!remembered) return { ...w, box: 0, due: now, known: false };
  const box = Math.min(w.box + 1, STEPS.length - 1);
  return { ...w, box, due: now + STEPS[box] * DAY };
}

export function putWord(lang: string, w: Word) {
  setState((s) => ({ words: { ...s.words, [lang]: { ...s.words[lang], [wordKey(w.text)]: w } } }));
}

export function removeWord(lang: string, text: string) {
  setState((s) => {
    const rest = { ...s.words[lang] };
    delete rest[wordKey(text)];
    return { words: { ...s.words, [lang]: rest } };
  });
}
