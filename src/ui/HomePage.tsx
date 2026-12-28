import { useState } from 'react';
import { LANGUAGES, findLanguage } from '../data/languages';
import { TUTORS } from '../data/scenes';
import { STARTERS } from '../data/starters';
import { setState, useStore } from '../lib/store';
import { Stage } from './Avatar';
import { LanguagePicker } from './LanguagePicker';
import { Cover, starterText } from './ReadPage';
import { Down } from './icons';

export function HomePage() {
  const s = useStore();
  const [picking, setPicking] = useState(false);
  const lang = findLanguage(s.lang);
  const starter = starterText(s.lang, s.home);
  const tutor = TUTORS.find((t) => t.id === s.tutor) ?? TUTORS[0];
  return <>
    <section className="hero">
      <div className="pitch">
        <h1>Learn <button onClick={() => setPicking(true)}>{lang.name}<Down /></button> by reading and talking</h1>
        <p>Pick from {LANGUAGES.length} languages, or type in your own.</p>
        <div className="row"><a className="btn light" href="#talk">Talk with {tutor.name}</a><a className="btn outline" href="#read">Read a story</a></div>
      </div>
      <a className="meet" href="#talk" aria-label={`Talk with ${tutor.name}`}>
        <Stage tutor={tutor} backdrop="cafe" mouth="wide" mood="idle" />
        {STARTERS[s.lang] && <span className="bubble" lang={s.lang} dir="auto">{STARTERS[s.lang].cafe[0]}</span>}
      </a>
    </section>
    {starter && <a className="preview" href="#read"><Cover />
      <div><h2 lang={s.lang} dir="auto">{starter.title}</h2>
        {starter.paragraphs[0].slice(0, 4).map((x, i) => <p key={i}><span lang={s.lang} dir="auto">{x.text}</span><small dir="auto">{x.tr}</small></p>)}
        <span className="btn">Read this story</span></div></a>}
    {picking && <LanguagePicker title="What do you want to learn?" value={s.lang} onPick={(code) => setState({ lang: code })} onClose={() => setPicking(false)} />}
  </>;
}
