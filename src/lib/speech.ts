import { useEffect, useState } from 'react';
import { findLanguage } from '../data/languages';
import { HOSTED } from './ai';
import { downloadSize, synthesize } from './piper';
import { getState } from './store';
import { mouthFor, speakingTime, type Mouth } from './text';

const synth: SpeechSynthesis | undefined = globalThis.speechSynthesis;

// Some engines use another code for the same language.
const ALIASES: Record<string, string[]> = { no: ['nb', 'no'], tl: ['fil', 'tl'], 'zh-yue': ['yue', 'zh-hk'], he: ['he', 'iw'], id: ['id', 'in'] };

export function voicesFor(code: string, all = synth?.getVoices() ?? []): SpeechSynthesisVoice[] {
  const lang = findLanguage(code);
  if (lang.custom) return [];
  const tags = ALIASES[code] ?? [code];
  const want = lang.speech.toLowerCase();
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|premium|enhanced/i.test(v.name) ? 4 : 0) +
    (v.lang.replace('_', '-').toLowerCase() === want ? 2 : 0) +
    (/google/i.test(v.name) ? 1 : 0);
  return all
    .filter((v) => {
      const tag = v.lang.replace('_', '-').toLowerCase();
      return tags.some((t) => tag === t || tag.startsWith(`${t}-`));
    })
    .sort((a, b) => score(b) - score(a));
}

// Tell the interface when the ways to make sound change.
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());
synth?.addEventListener?.('voiceschanged', changed);

/** Browsers load voices in the background, and only once they are asked for. Wait briefly for them. */
const voicesReady: Promise<unknown> = !synth || synth.getVoices().length ? Promise.resolve() : Promise.race([
  new Promise((r) => synth.addEventListener?.('voiceschanged', r, { once: true })),
  new Promise((r) => setTimeout(r, 1500)),
]);

export function useVoices(code: string): SpeechSynthesisVoice[] {
  const [, bump] = useState(0);
  useEffect(() => {
    const on = () => bump((n) => n + 1);
    listeners.add(on);
    return () => { listeners.delete(on); };
  }, []);
  return voicesFor(code);
}

interface HostedTts { speak(text: string, opts?: { rate?: number }): Promise<void>; stop(): void }
let hostedTts: HostedTts | null = null;
const hostedReady: Promise<unknown> = HOSTED
  ? (globalThis as any).claude.use('tts').then((t: HostedTts | null) => { hostedTts = t; changed(); }).catch(() => {})
  : Promise.resolve();

// Phones only allow sound that starts from a tap, but a tutor's answer arrives seconds later. Using the voice and
// the audio player once inside the first tap unlocks both for the rest of the visit.
const player = typeof Audio === 'undefined' ? null : new Audio();
const SILENCE = `data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAG${'A'.repeat(2136)}`;
if (typeof document !== 'undefined') {
  document.addEventListener('click', () => {
    if (synth && !synth.speaking) synth.speak(new SpeechSynthesisUtterance(' '));
    if (player && player.paused) { player.src = SILENCE; player.play().catch(() => {}); }
  }, { capture: true, once: true });
}

/** Mouth movement for one line. */
interface Lips { start(): void; at(charIndex: number): void }
/** One way of making sound. Resolves when the line was spoken and rejects when it could not be. */
interface Engine { play(text: string, lips: Lips, stopped: () => boolean): Promise<void>; stop(): void }

let cancelledAt = -Infinity;
const silence = () => { synth?.cancel(); cancelledAt = performance.now(); };

/** Set once a browser that lists no voices turned out not to speak either, so later lines need not wait. */
let noVoices = false;
const systemEngine = (code: string): Engine | null => {
  if (!synth || findLanguage(code).custom) return null;
  const voices = voicesFor(code);
  const voice = voices.find((v) => v.voiceURI === getState().voices[code]) ?? voices[0];
  // Some phones speak well but list no voices at all. With a list that lacks the language, the wrong voice would read it.
  if (!voice && (synth.getVoices().length > 0 || HOSTED || noVoices)) return null;
  return {
    stop: silence,
    play: async (text, lips, stopped) => {
      if (synth.speaking || synth.pending) silence();
      const wait = 100 - (performance.now() - cancelledAt); // Chrome drops a line that directly follows cancel()
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      if (stopped()) return;
      synth.resume();
      const rate = getState().rate;
      return new Promise<void>((resolve, reject) => {
        const u = new SpeechSynthesisUtterance(text);
        alive.line = u;
        if (voice) u.voice = voice;
        u.lang = voice?.lang ?? findLanguage(code).speech;
        u.rate = rate;
        const never = setTimeout(() => { dead(); silence(); reject(new Error('The voice did not start.')); }, 5000);
        // Some voices never report that they ended.
        let late: ReturnType<typeof setTimeout>;
        const dead = () => { if (!voice) noVoices = true; };
        const settle = (then: () => void) => { clearTimeout(never); clearTimeout(late); then(); };
        u.onstart = () => { clearTimeout(never); lips.start(); late = setTimeout(() => { silence(); resolve(); }, speakingTime(text, rate) * 3 + 8000); };
        u.onboundary = (e) => lips.at(e.charIndex);
        u.onend = () => settle(resolve);
        u.onerror = (e) => settle(() => { if (e.error !== 'not-allowed') dead(); reject(new Error(e.error)); });
        synth.speak(u);
      });
    },
  };
};
// Chrome can discard a line that nothing refers to before it is finished.
const alive: { line?: SpeechSynthesisUtterance } = {};

const hostedEngine = (): Engine | null => hostedTts && {
  stop: () => hostedTts!.stop(),
  play: (text, lips) => { lips.start(); return hostedTts!.speak(text.slice(0, 2000), { rate: Math.max(0.7, getState().rate) }); },
};

const downloadedEngine = (code: string): Engine | null => (!player || !getState().added[code] || !downloadSize(code) ? null : {
  stop: () => player.pause(),
  play: async (text, lips, stopped) => {
    const wav = await synthesize(text, code);
    if (stopped()) return;
    const url = URL.createObjectURL(wav);
    try {
      player.src = url;
      player.playbackRate = player.defaultPlaybackRate = getState().rate;
      await player.play();
      lips.start();
      await new Promise<void>((resolve, reject) => {
        player.ontimeupdate = () => { if (player.duration) lips.at((player.currentTime / player.duration) * text.length); };
        player.onended = () => resolve();
        player.onpause = () => resolve();
        player.onerror = () => reject(new Error('The sound could not be played.'));
      });
    } finally {
      player.ontimeupdate = player.onended = player.onpause = player.onerror = null;
      URL.revokeObjectURL(url);
    }
  },
});

let stopCurrent: (() => void) | null = null;
export const stopSpeaking = () => stopCurrent?.();

/** Languages whose last line could not be heard. */
const failed = new Set<string>();
export const soundFailed = (code: string) => failed.has(code);
export const clearSoundFailure = (code: string) => { failed.delete(code); changed(); };

/**
 * Speak a line and move a mouth along with it. Tries each way of making sound until one works. Resolves false when
 * it was stopped. If nothing works the mouth still moves, and soundFailed() lets the page say so.
 */
export async function speak(text: string, code: string, onMouth: (m: Mouth) => void = () => {}): Promise<boolean> {
  stopSpeaking();
  let stopped = false, timer = 0, engine: Engine | null = null, wake = () => {};
  const halted = new Promise<void>((r) => { wake = r; });
  const stop = () => { stopped = true; wake(); engine?.stop(); };
  stopCurrent = stop;

  // Position in the text is estimated from the clock and corrected by the voice's own progress.
  const total = speakingTime(text, getState().rate);
  let from = 0, since = 0;
  const lips: Lips = {
    start: () => {
      from = 0;
      since = performance.now();
      clearInterval(timer);
      timer = window.setInterval(() => {
        const at = Math.floor(from + ((performance.now() - since) / total) * text.length);
        onMouth(at < text.length ? mouthFor(String.fromCodePoint(text.codePointAt(at)!)) : 'closed');
      }, 85);
    },
    at: (i) => { from = i; since = performance.now(); },
  };

  await Promise.race([Promise.all([voicesReady, hostedReady]), halted]);
  let heard = false;
  // A voice the learner chose to download comes first.
  for (const make of [() => downloadedEngine(code), () => systemEngine(code), hostedEngine]) {
    if (stopped || heard) break;
    engine = make();
    if (!engine) continue;
    try {
      await Promise.race([engine.play(text, lips, () => stopped), halted]);
      heard = true;
    } catch (e) {
      clearInterval(timer);
      if (!stopped) console.warn('Voice failed, trying the next one:', (e as { message?: string })?.message ?? e);
    }
  }
  if (!stopped) {
    if (failed.has(code) === heard) { if (heard) failed.delete(code); else failed.add(code); changed(); }
    if (!heard) { lips.start(); await Promise.race([new Promise((r) => setTimeout(r, total)), halted]); }
  }
  clearInterval(timer);
  if (stopCurrent === stop) { stopCurrent = null; onMouth('closed'); }
  return !stopped;
}

export const canSpeak = (code: string) =>
  !!getState().added[code] || voicesFor(code).length > 0 || !!hostedTts || (!!synth && !synth.getVoices().length && !noVoices && !HOSTED && !findLanguage(code).custom);

const Recognition: any = (globalThis as any).SpeechRecognition ?? (globalThis as any).webkitSpeechRecognition;
export const canListen = (code: string) => !!Recognition && !findLanguage(code).custom;

/** Listen for one utterance. Returns a function that stops listening. */
export function listen(
  code: string,
  on: { text: (heard: string, final: boolean) => void; end: (error?: string) => void },
): () => void {
  stopSpeaking();
  const r = new Recognition();
  r.lang = findLanguage(code).speech;
  r.interimResults = true;
  r.continuous = false;
  let error: string | undefined;
  r.onresult = (e: any) => {
    const results = Array.from(e.results as ArrayLike<any>);
    on.text(results.map((x) => x[0].transcript).join(''), results.every((x) => x.isFinal));
  };
  r.onerror = (e: any) => {
    error = {
      'not-allowed': 'The microphone is not allowed here. You can type instead.',
      'service-not-allowed': 'Voice input is not available here. You can type instead.',
      'audio-capture': 'No microphone was found. You can type instead.',
      'language-not-supported': 'This browser cannot understand speech in this language. You can type instead.',
      network: 'Voice input needs an internet connection in this browser. You can type instead.',
      'no-speech': 'I did not hear anything. Try again.',
    }[e.error as string];
    if (!error && e.error !== 'aborted') error = 'Voice input stopped. Try again or type instead.';
  };
  r.onend = () => on.end(error);
  try {
    r.start();
  } catch {
    on.end('Voice input could not start. You can type instead.');
  }
  return () => r.stop();
}
