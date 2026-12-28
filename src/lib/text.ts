export interface Token { text: string; word: boolean }

function segmenter(lang: string, granularity: 'word' | 'sentence'): Intl.Segmenter {
  try {
    return new Intl.Segmenter(lang, { granularity });
  } catch {
    return new Intl.Segmenter(undefined, { granularity }); // tag the browser rejects
  }
}

/** Split text into tappable words and the text between them. Works for scripts without spaces. */
export function tokenize(text: string, lang: string): Token[] {
  return Array.from(segmenter(lang, 'word').segment(text), (s) => ({ text: s.segment, word: !!s.isWordLike }));
}

/** Split text into paragraphs of sentences. */
export function splitSentences(text: string, lang: string): string[][] {
  const seg = segmenter(lang, 'sentence');
  return text
    .split(/\n+/)
    .map((p) => Array.from(seg.segment(p), (s) => s.segment.trim()).filter(Boolean))
    .filter((p) => p.length > 0);
}

const normalize = (s: string) =>
  Array.from(s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, ''));

/** 0 to 1: how close what was heard is to the line that was asked for. */
export function similarity(a: string, b: string): number {
  const x = normalize(a), y = normalize(b);
  if (!x.length || !y.length) return 0;
  let prev = y.map((_, i) => i + 1);
  prev.unshift(0);
  for (let i = 1; i <= x.length; i++) {
    const row = [i];
    for (let j = 1; j <= y.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return 1 - prev[y.length] / Math.max(x.length, y.length);
}

export type Mouth = 'closed' | 'small' | 'open' | 'wide' | 'round';

const SHAPES: [Mouth, string][] = [
  ['open', 'aаяάαかさたなはまやらわあ아'],
  ['round', 'ouwоуюёοωоおうこそとのもよろ오우'],
  ['wide', 'eiyиеэыіїεηιυえいきしちにみり이에'],
  ['closed', 'mbpмбпμπβ'],
];

/** A mouth shape for one character. Rough on purpose: it only has to look alive. */
export function mouthFor(ch: string): Mouth {
  const base = ch.normalize('NFD')[0]?.toLowerCase() ?? '';
  if (!/[\p{L}\p{N}]/u.test(base)) return 'closed';
  for (const [shape, chars] of SHAPES) if (chars.includes(base)) return shape;
  if (base < '\u0250') return 'small'; // other Latin consonants
  return (['open', 'small', 'wide', 'round'] as const)[base.codePointAt(0)! % 4];
}

/** Rough speaking time in milliseconds. */
export function speakingTime(text: string, rate: number): number {
  let ms = 250;
  for (const ch of text) ms += /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(ch) ? 190 : 68;
  return ms / rate;
}

/** Parse the first JSON object in a model's reply, tolerating fences and stray prose. */
export function parseJson(raw: string): unknown {
  const start = raw.indexOf('{'), end = raw.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('The AI reply was not in the expected format. Please try again.');
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    throw new Error('The AI reply was not in the expected format. Please try again.');
  }
}
