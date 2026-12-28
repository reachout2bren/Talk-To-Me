import { useEffect, useState } from 'react';
import { findLanguage } from '../data/languages';
import { HOSTED } from './ai';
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

/** Voices arrive late in some browsers, so this re-renders when they do. */
export function useVoices(code: string): SpeechSynthesisVoice[] {
  const [, bump] = useState(0);
  useEffect(() => {
    const on = () => bump((n) => n + 1);
    synth?.addEventListener?.('voiceschanged', on);
    return () => synth?.removeEventListener?.('voiceschanged', on);
  }, []);
  return voicesFor(code);
}

interface HostedTts { speak(text: string, opts?: { rate?: number }): Promise<void>; stop(): void }
let hostedTts: HostedTts | null = null;
if (HOSTED) {
  void (globalThis as any).claude.use('tts').then((t: HostedTts | null) => { hostedTts = t; }).catch(() => {});
}

let stopCurrent: (() => void) | null = null;
export const stopSpeaking = () => stopCurrent?.();

/**
 * Speak a line and move a mouth along with it. Resolves true when it was heard to the end, false when it
 * was stopped. With no voice for the language the mouth still moves, so the avatar never freezes.
 */
export function speak(text: string, code: string, onMouth: (m: Mouth) => void = () => {}): Promise<boolean> {
  stopSpeaking();
  const s = getState();
  const chars = Array.from(text);
  const total = speakingTime(text, s.rate);

  return new Promise((resolve) => {
    let timer = 0, watchdog = 0, done = false;
    // Position in the text is estimated from the clock and corrected by the voice's own word events.
    let from = 0, since = 0;

    const finish = (heard: boolean) => {
      if (done) return;
      done = true;
      clearInterval(timer);
      clearTimeout(watchdog);
      if (stopCurrent === stop) stopCurrent = null;
      onMouth('closed');
      resolve(heard);
    };
    const start = () => {
      if (timer || done) return;
      since = performance.now();
      timer = window.setInterval(() => {
        const at = from + ((performance.now() - since) / total) * chars.length;
        onMouth(at < chars.length ? mouthFor(chars[Math.floor(at)]) : 'closed');
      }, 85);
    };
    const silent = () => { start(); watchdog = window.setTimeout(() => finish(true), total); };
    const stop = () => { finish(false); synth?.cancel(); hostedTts?.stop(); };
    stopCurrent = stop;

    const voices = voicesFor(code);
    const voice = voices.find((v) => v.voiceURI === s.voices[code]) ?? voices[0];

    if (voice && synth) {
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = s.rate;
      u.onstart = start;
      u.onboundary = (e) => { from = Array.from(text.slice(0, e.charIndex)).length; since = performance.now(); };
      u.onend = () => finish(true);
      u.onerror = () => finish(false);
      synth.cancel();
      synth.speak(u);
      // Some voices never report that they ended.
      watchdog = window.setTimeout(() => { synth.cancel(); finish(true); }, total * 3 + 8000);
    } else if (hostedTts) {
      start();
      hostedTts.speak(text.slice(0, 2000), { rate: Math.max(0.7, s.rate) }).then(() => finish(true), () => finish(false));
    } else {
      silent();
    }
  });
}

export const canSpeak = (code: string) => voicesFor(code).length > 0 || !!hostedTts;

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
