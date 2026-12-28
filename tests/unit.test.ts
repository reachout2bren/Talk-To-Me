import { describe, expect, it } from 'vitest';
import { LANGUAGES, findLanguage, searchLanguages } from '../src/data/languages';
import { STARTERS } from '../src/data/starters';
import { conform } from '../src/lib/ai';
import { schedule, type Word } from '../src/lib/store';
import { mouthFor, parseJson, similarity, splitSentences, tokenize } from '../src/lib/text';
import { toArticle } from '../src/lib/wiki';

describe('content', () => {
  it.each(Object.entries(STARTERS))('%s has every line, so packs can translate each other', (code, p) => {
    expect(p.story).toHaveLength(7);
    expect(p.cafe).toHaveLength(10);
    expect([p.title, ...p.story, ...p.cafe].every(Boolean)).toBe(true);
    expect(findLanguage(code).custom).toBeUndefined();
  });
  it('lists each language once', () => {
    expect(new Set(LANGUAGES.map((l) => l.code)).size).toBe(LANGUAGES.length);
    expect(LANGUAGES.every((l) => l.name)).toBe(true);
  });
  it('finds a language by its English or own name, without accents', () => {
    expect(searchLanguages('francais')[0].code).toBe('fr');
    expect(searchLanguages('日本')[0].code).toBe('ja');
    expect(findLanguage('x:Klingon')).toMatchObject({ name: 'Klingon', custom: true });
  });
});

describe('text', () => {
  it('keeps every character and finds words in scripts without spaces', () => {
    for (const [code, p] of Object.entries(STARTERS)) {
      for (const line of p.story) {
        const t = tokenize(line, code);
        expect(t.map((x) => x.text).join('')).toBe(line);
        expect(t.filter((x) => x.word).length).toBeGreaterThan(1);
      }
    }
  });
  it('survives language codes the browser rejects', () => {
    expect(tokenize('ciao mondo', 'roa-tara').filter((t) => t.word)).toHaveLength(2);
    expect(tokenize('nuq neH', 'x:Klingon').filter((t) => t.word)).toHaveLength(2);
  });
  it('splits paragraphs and sentences', () => {
    expect(splitSentences('Hola. Adiós.\n\nFin.', 'es')).toEqual([['Hola.', 'Adiós.'], ['Fin.']]);
  });
  it('scores speech without caring about punctuation or capitals', () => {
    expect(similarity('¿Tiene pan?', 'tiene pan')).toBe(1);
    expect(similarity('有，很新鲜。', '有很新鲜')).toBe(1);
    expect(similarity('Un café, por favor.', 'buenas noches')).toBeLessThan(0.5);
    expect(similarity('', 'x')).toBe(0);
  });
  it('gives a mouth shape for any script', () => {
    expect(mouthFor('á')).toBe('open');
    expect(mouthFor('М')).toBe('closed');
    expect(mouthFor(' ')).toBe('closed');
    expect(['open', 'small', 'wide', 'round']).toContain(mouthFor('我'));
  });
});

describe('AI answers', () => {
  it('reads JSON inside fences and fills gaps', () => {
    const raw = parseJson('Sure!\n```json\n{"reply":"Hola","hints":[{"text":"Sí"}]}\n```');
    expect(conform(raw, { reply: 'string', note: 'string', hints: [{ text: 'string', translation: 'string' }] }))
      .toEqual({ reply: 'Hola', note: '', hints: [{ text: 'Sí', translation: '' }] });
  });
  it('explains a reply that is not JSON', () => { expect(() => parseJson('Hello')).toThrow(/expected format/); });
});

describe('review', () => {
  const w: Word = { text: 'pan', meaning: 'bread', context: '', box: 0, due: 0, known: false };
  it('waits longer after each success and starts over after a miss', () => {
    const one = schedule(w, true, 0), two = schedule(one, true, 0);
    expect(one.due).toBe(86_400_000);
    expect(two.due).toBe(3 * 86_400_000);
    expect(schedule(two, false, 5)).toMatchObject({ box: 0, due: 5 });
  });
});

it('cuts long articles at a paragraph and rejects empty ones', () => {
  expect(toArticle({ title: 'x', extract: '' })).toBeNull();
  const a = toArticle({ title: 'x', extract: `${'a'.repeat(3000)}\n${'b'.repeat(3000)}`, canonicalurl: 'u' })!;
  expect(a.text).toBe('a'.repeat(3000));
});
