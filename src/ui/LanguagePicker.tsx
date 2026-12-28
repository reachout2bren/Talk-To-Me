import { useEffect, useRef, useState } from 'react';
import { findLanguage, searchLanguages, type Language } from '../data/languages';
import { STARTERS } from '../data/starters';
import { Close } from './icons';

export function LanguagePicker({ title, value, onPick, onClose }: {
  title: string; value: string; onPick: (code: string) => void; onClose: () => void;
}) {
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const found = searchLanguages(q);
  const starters = found.filter((l) => STARTERS[l.code]);
  const rest = found.filter((l) => !STARTERS[l.code]).sort((a, b) => a.name.localeCompare(b.name));
  const typed = q.trim();
  const pick = (code: string) => { onPick(code); onClose(); };
  const row = (l: Language) => (
    <li key={l.code}>
      <button className={l.code === value ? 'lang on' : 'lang'} onClick={() => pick(l.code)}>
        <b lang={l.code} dir="auto">{l.native}</b>{l.native !== l.name && <span>{l.name}</span>}
      </button>
    </li>
  );
  return (
    <dialog ref={ref} className="picker" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <header><h2>{title}</h2><button className="plain" onClick={onClose} aria-label="Close"><Close /></button></header>
      <input id="lang-search" type="search" placeholder="Search languages" aria-label="Search languages" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
      <div className="picker-list">
        {starters.length > 0 && <><h3>With a starter story and dialogue</h3><ul>{starters.map(row)}</ul></>}
        {rest.length > 0 && <><h3>With Wikipedia, your own texts and AI</h3><ul>{rest.map(row)}</ul></>}
        {typed && !found.some((l) => l.name.toLowerCase() === typed.toLowerCase()) && (
          <><h3>Not in the list?</h3><button className="btn" onClick={() => pick(`x:${typed}`)}>Learn “{typed}”</button>
            <p className="note">Your own texts work for any language. Conversation depends on how well the AI knows it.</p></>
        )}
      </div>
    </dialog>
  );
}

export function LanguageButton({ value, onPick, title, id }: { value: string; onPick: (c: string) => void; title: string; id?: string }) {
  const [open, setOpen] = useState(false);
  return <>
    <button id={id} className="btn quiet" onClick={() => setOpen(true)}>{findLanguage(value).name}</button>
    {open && <LanguagePicker title={title} value={value} onPick={onPick} onClose={() => setOpen(false)} />}
  </>;
}
