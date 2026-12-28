import { useState } from 'react';
import { findLanguage } from '../data/languages';
import { canSpeak, speak, useVoices } from '../lib/speech';
import { putWord, removeWord, schedule, useStore, type Word } from '../lib/store';
import { Sound } from './icons';

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

export function WordsPage() {
  const s = useStore();
  useVoices(s.lang);
  const lang = findLanguage(s.lang);
  const all = Object.values(s.words[s.lang] ?? {});
  const learning = all.filter((w) => !w.known);
  const [now, setNow] = useState(Date.now);
  const due = learning.filter((w) => w.due <= now).sort((a, b) => a.due - b.due);
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState('');
  const card = due[0];

  const answer = (w: Word, ok: boolean) => {
    const t = Date.now();
    putWord(s.lang, schedule(w, ok, t));
    setNow(t);
    setShown(false);
  };
  const copy = () => navigator.clipboard
    .writeText(learning.map((w) => [w.text, w.meaning, w.context].map(csvCell).join(',')).join('\n'))
    .then(() => setCopied('Copied'), () => setCopied('Copying was blocked'));

  if (!all.length) return (
    <div className="page"><h1>Your {lang.name} words</h1>
      <p>Words you save while reading come back here for review, just before you would forget them.</p>
      <p><a className="btn" href="#read">Find something to read</a></p></div>
  );

  return (
    <div className="page">
      <h1>Your {lang.name} words</h1>
      {card ? (
        <div className="card">
          <small>{due.length === 1 ? '1 word to review' : `${due.length} words to review`}</small>
          <h2 lang={s.lang} dir="auto">{card.text}{canSpeak(s.lang) && <button className="plain" onClick={() => void speak(card.text, s.lang)} aria-label="Hear the word"><Sound /></button>}</h2>
          <p lang={s.lang} dir="auto">{card.context}</p>
          {shown ? <><p className="answer" dir="auto">{card.meaning || 'No meaning saved yet. Edit it from a text.'}</p>
            <div className="row center"><button className="btn quiet" onClick={() => answer(card, false)}>Again</button><button className="btn" onClick={() => answer(card, true)}>I remembered</button></div></>
            : <div className="row center"><button className="btn" onClick={() => setShown(true)}>Show meaning</button></div>}
        </div>
      ) : <p className="callout">Nothing to review right now. {learning.length > 0 && `Next one: ${new Date(Math.min(...learning.map((w) => w.due))).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}.`}</p>}
      <div className="bar"><h2>Learning {learning.length}, known {all.length - learning.length}</h2>
        {learning.length > 0 && <button className="btn quiet" onClick={() => void copy()}>{copied || 'Copy as CSV'}</button>}</div>
      <ul className="words">{all.map((w) => (
        <li key={w.text}><b lang={s.lang} dir="auto">{w.text}</b><span dir="auto">{w.known ? 'Known' : w.meaning}</span>
          <button className="remove" onClick={() => removeWord(s.lang, w.text)} aria-label={`Delete ${w.text}`}>Delete</button></li>
      ))}</ul>
    </div>
  );
}
