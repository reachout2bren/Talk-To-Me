import { useEffect, useMemo, useRef, useState } from 'react';
import { findLanguage } from '../data/languages';
import { HOSTED, useAi } from '../lib/ai';
import { explainWord, translate } from '../lib/prompts';
import { canSpeak, speak, stopSpeaking, useVoices } from '../lib/speech';
import { putWord, removeWord, useStore, wordKey } from '../lib/store';
import { tokenize } from '../lib/text';
import { define, type Definition } from '../lib/wiki';
import { VoiceHelp } from './VoiceHelp';
import { Back, Close, Sound, Stop } from './icons';

export interface Sentence { text: string; tr?: string }
export interface ReadingText { title: string; paragraphs: Sentence[][]; source?: { label: string; url: string } }

interface Picked { word: string; para: number; index: number }

export function Reader({ text, onBack }: { text: ReadingText; onBack: () => void }) {
  const s = useStore();
  const lang = findLanguage(s.lang);
  useVoices(s.lang);
  const words = s.words[s.lang] ?? {};
  const [picked, setPicked] = useState<Picked | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const run = useRef(0);
  useEffect(() => () => { run.current++; stopSpeaking(); }, []);

  const tokens = useMemo(
    () => text.paragraphs.map((p) => p.map((x) => tokenize(x.text, s.lang))),
    [text, s.lang],
  );

  async function playAll() {
    if (playing) { run.current++; stopSpeaking(); setPlaying(null); return; }
    const mine = ++run.current;
    for (const [pi, p] of text.paragraphs.entries()) {
      for (const [si, x] of p.entries()) {
        if (run.current !== mine) return;
        setPlaying(`${pi}.${si}`);
        await speak(x.text, s.lang);
      }
    }
    if (run.current === mine) setPlaying(null);
  }

  return (
    <div className={picked ? 'reader with-panel' : 'reader'}>
      <article>
        <div className="bar">
          <button className="plain" onClick={onBack}><Back /> All texts</button>
          {canSpeak(s.lang) && <button className="btn quiet" onClick={() => void playAll()}>{playing ? <><Stop /> Stop</> : <><Sound /> Read aloud</>}</button>}
        </div>
        <VoiceHelp />
        <h1 lang={s.lang} dir={lang.rtl ? 'rtl' : 'auto'}>{text.title}</h1>
        <div className="text" lang={s.lang} dir={lang.rtl ? 'rtl' : 'auto'}>
          {tokens.map((p, pi) => (
            <p key={pi}>
              {p.map((sentence, si) => (
                <span key={si} className={playing === `${pi}.${si}` ? 'sentence playing' : picked?.para === pi && picked.index === si ? 'sentence picked' : 'sentence'}>
                  {sentence.map((t, ti) => {
                    if (!t.word) return t.text;
                    const saved = words[wordKey(t.text)];
                    const pick = () => setPicked({ word: t.text, para: pi, index: si });
                    return (
                      // A span, not a button: browsers never break lines correctly around inline buttons.
                      <span key={ti} role="button" tabIndex={0} className={saved && !saved.known ? 'w learning' : 'w'}
                        onClick={pick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } }}>{t.text}</span>
                    );
                  })}{/[\u3000-\u30ff\u3400-\u9fff]\s*$/.test(p[si].at(-1)?.text ?? '') ? '' : ' '}
                </span>
              ))}
            </p>
          ))}
        </div>
        {text.source && <p className="note">From <a href={text.source.url} target="_blank" rel="noreferrer">{text.source.label}</a>, CC BY-SA 4.0.</p>}
        {!picked && <p className="note">Tap any word for its meaning and the sentence around it.</p>}
      </article>
      {picked && (
        <WordPanel key={`${picked.para}.${picked.index}.${picked.word}`} word={picked.word}
          sentence={text.paragraphs[picked.para][picked.index]} onClose={() => setPicked(null)} />
      )}
    </div>
  );
}

function WordPanel({ word, sentence, onClose }: { word: string; sentence: Sentence; onClose: () => void }) {
  const s = useStore();
  const ai = useAi();
  const saved = s.words[s.lang]?.[wordKey(word)];
  const [defs, setDefs] = useState<Definition[] | null>(null);
  const [explained, setExplained] = useState<{ meaning: string; base_form: string; note: string } | null>(null);
  const [tr, setTr] = useState(sentence.tr ?? '');
  const [meaning, setMeaning] = useState(saved?.meaning ?? '');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const alive = useRef(true);
  const edited = useRef(!!saved?.meaning);
  // Wiktionary explains words in English and cannot be reached from a Claude artifact.
  const dictionary = !HOSTED && s.home === 'en' && !s.lang.startsWith('x:');

  const guess = (m: string) => { if (!edited.current) setMeaning(m); };

  async function attempt(name: string, job: () => Promise<void>) {
    setBusy(name);
    setError('');
    try { await job(); } catch (e) { if (alive.current) setError((e as Error).message); }
    if (alive.current) setBusy('');
  }

  const explain = () => attempt('explain', async () => {
    const r = await explainWord(word, sentence.text);
    if (!alive.current) return;
    setExplained(r);
    guess(r.meaning);
  });

  useEffect(() => {
    alive.current = true;
    if (dictionary) {
      void attempt('define', async () => {
        const d = await define(word, s.lang);
        if (!alive.current) return;
        setDefs(d);
        if (d[0]) guess(d[0].meanings[0]);
      });
    } else if (ai) void explain();
    return () => { alive.current = false; };
  }, []);

  const save = (known: boolean) => {
    putWord(s.lang, { text: word, meaning, context: sentence.text, box: saved?.box ?? 0, due: saved?.due ?? Date.now(), known });
    onClose();
  };

  return (
    <aside className="panel" aria-label="Word details">
      <header>
        <h2 lang={s.lang} dir="auto">{word}</h2>
        {canSpeak(s.lang) && <button className="round" onClick={() => void speak(word, s.lang)} aria-label="Hear the word"><Sound /></button>}
        <button className="plain" onClick={onClose} aria-label="Close"><Close /></button>
      </header>
      {explained && <div className="def"><b>{explained.meaning}</b>{explained.base_form && <span dir="auto">{explained.base_form}</span>}{explained.note && <p>{explained.note}</p>}</div>}
      {defs?.map((d, i) => <div className="def" key={i}><i>{d.part}</i><ul>{d.meanings.map((m, j) => <li key={j}>{m}</li>)}</ul></div>)}
      {defs?.length === 0 && !explained && <p className="note">Wiktionary has no entry for this form.</p>}
      {(busy === 'define' || busy === 'explain') && <p className="note" role="status">Looking it up…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {ai && !explained && busy !== 'explain' && <button className="btn quiet" onClick={() => void explain()}>Explain in this sentence</button>}
      {!ai && !dictionary && <p className="note">{HOSTED ? 'Allow Claude on this page to get word meanings.' : 'Connect an AI in Setup to get word meanings in this language.'}</p>}

      <div className="in-sentence">
        <p lang={s.lang} dir="auto">{sentence.text}</p>
        {tr ? <p className="tr" dir="auto">{tr}</p> : ai && (
          <button className="btn quiet" disabled={busy === 'translate'} onClick={() => void attempt('translate', async () => { const t = await translate(sentence.text); if (alive.current) setTr(t); })}>
            {busy === 'translate' ? 'Translating…' : 'Translate sentence'}
          </button>
        )}
        {canSpeak(s.lang) && <button className="btn quiet" onClick={() => void speak(sentence.text, s.lang)}><Sound /> Hear sentence</button>}
      </div>

      <label htmlFor="meaning">Meaning to remember</label>
      <input id="meaning" value={meaning} onChange={(e) => { edited.current = true; setMeaning(e.target.value); }} placeholder="Type or edit the meaning" />
      <div className="row">
        <button className="btn" onClick={() => save(false)}>{saved && !saved.known ? 'Update word' : 'Save to learn'}</button>
        {saved
          ? <button className="btn quiet" onClick={() => { removeWord(s.lang, word); onClose(); }}>Remove</button>
          : <button className="btn quiet" onClick={() => save(true)}>I know this</button>}
      </div>
    </aside>
  );
}
