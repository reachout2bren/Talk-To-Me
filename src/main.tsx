import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/gabarito/wght.css';
import '@fontsource-variable/figtree/wght.css';
import './style.css';
import { findLanguage } from './data/languages';
import { stopSpeaking } from './lib/speech';
import { setState, useStore } from './lib/store';
import { HomePage } from './ui/HomePage';
import { LanguagePicker } from './ui/LanguagePicker';
import { ReadPage } from './ui/ReadPage';
import { SetupPage } from './ui/SetupPage';
import { TalkPage } from './ui/TalkPage';
import { WordsPage } from './ui/WordsPage';
import { Down, Gear } from './ui/icons';

const PAGES = { read: ReadPage, talk: TalkPage, words: WordsPage, setup: SetupPage } as const;
type PageId = keyof typeof PAGES;

const current = () => location.hash.slice(1);

function App() {
  const s = useStore();
  const [page, setPage] = useState(current);
  const [visit, setVisit] = useState(0);
  const [picking, setPicking] = useState(false);
  useEffect(() => {
    const on = () => { stopSpeaking(); setPage(current()); scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  const Page = PAGES[page as PageId];
  const due = Object.values(s.words[s.lang] ?? {}).filter((w) => !w.known && w.due <= Date.now()).length;
  // Clicking the tab you are on goes back to its first screen.
  const tab = (id: PageId, label: React.ReactNode) => (
    <a href={`#${id}`} aria-current={page === id ? 'page' : undefined} onClick={() => { if (page === id) setVisit(visit + 1); }}>{label}</a>
  );
  return <>
    <header className="top">
      <a className="logo" href="#">Openparley</a>
      <nav aria-label="Main">{tab('read', 'Read')}{tab('talk', 'Talk')}{tab('words', <>Words{due > 0 && <i>{due}</i>}</>)}</nav>
      <button className="pick" onClick={() => setPicking(true)} aria-label={`Learning ${findLanguage(s.lang).name}. Change language`}><span>{findLanguage(s.lang).name}</span><Down /></button>
      <a className="gear" href="#setup" aria-label="Setup" aria-current={page === 'setup' ? 'page' : undefined}><Gear /></a>
    </header>
    <main>{Page ? <Page key={`${page}.${s.lang}.${visit}`} /> : <HomePage />}</main>
    {picking && <LanguagePicker title="What do you want to learn?" value={s.lang} onPick={(lang) => setState({ lang })} onClose={() => setPicking(false)} />}
  </>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
