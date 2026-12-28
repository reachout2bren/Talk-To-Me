import { useState } from 'react';
import { findLanguage } from '../data/languages';
import { STARTERS } from '../data/starters';
import { HOSTED, useAi } from '../lib/ai';
import { writeStory } from '../lib/prompts';
import { setState, useStore, type SavedText } from '../lib/store';
import { splitSentences } from '../lib/text';
import { openArticle, randomArticle, searchArticles, type Article } from '../lib/wiki';
import { Reader, type ReadingText } from './Reader';

export function starterText(lang: string, home: string): ReadingText | null {
  const s = STARTERS[lang];
  if (!s) return null;
  const tr = STARTERS[home] ?? STARTERS.en;
  return { title: s.title, paragraphs: [s.story.map((text, i) => ({ text, tr: lang === home ? '' : tr.story[i] }))] };
}

export function ReadPage() {
  const s = useStore();
  const lang = findLanguage(s.lang);
  const ai = useAi();
  const [open, setOpen] = useState<ReadingText | null>(null);
  const [topic, setTopic] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ title: string }[] | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState<{ at: string; text: string } | null>(null);
  const mine = s.texts.filter((t) => t.lang === s.lang);
  const starter = starterText(s.lang, s.home);

  if (open) return <Reader text={open} onBack={() => setOpen(null)} />;

  const show = (t: ReadingText) => { setOpen(t); window.scrollTo(0, 0); };
  const keep = (t: Omit<SavedText, 'id' | 'lang'>) => {
    setState((st) => ({ texts: [{ ...t, id: crypto.randomUUID(), lang: s.lang }, ...st.texts] }));
    show({ title: t.title, paragraphs: t.sentences });
  };
  async function attempt(at: string, job: () => Promise<void>) {
    setBusy(at);
    setError(null);
    try { await job(); } catch (e) { setError({ at, text: (e as Error).message }); }
    setBusy('');
  }
  const showArticle = (a: Article | null) => {
    if (!a) throw new Error('That article has no readable text. Try another one.');
    show({
      title: a.title,
      paragraphs: splitSentences(a.text, s.lang).map((p) => p.map((text) => ({ text }))),
      source: { label: `${lang.name} Wikipedia`, url: a.url },
    });
  };
  const failed = (at: string) => error?.at === at && <p className="error" role="alert">{error.text}</p>;

  return (
    <div className="page">
      <h1>Read in {lang.name}</h1>
      {starter && (
        <button className="feature" onClick={() => show(starter)}>
          <Cover />
          <span><small>Starter story, A1</small><b lang={s.lang} dir="auto">{starter.title}</b>
            <span lang={s.lang} dir="auto">{starter.paragraphs[0].slice(0, 2).map((x) => x.text).join(' ')}</span></span>
        </button>
      )}
      <div className="sources">
        <section>
          <h2>A story made for you</h2>
          {ai ? (
            <form onSubmit={(e) => { e.preventDefault(); void attempt('story', async () => {
              const r = await writeStory(topic);
              if (!r.sentences.length) throw new Error('The story came back empty. Please try again.');
              keep({ title: r.title, sentences: [r.sentences.map((x) => ({ text: x.text, tr: x.translation }))] });
            }); }}>
              <label htmlFor="topic">What should it be about?</label>
              <input id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="A night train, football, my grandmother’s kitchen" />
              <button className="btn" disabled={!!busy}>{busy === 'story' ? 'Writing your story…' : 'Write my story'}</button>
            </form>
          ) : <p>{HOSTED ? 'Allow Claude on this page to have stories written at your level.' : <>AI can write stories at your level. <a href="#setup">Connect one in Setup</a>.</>}</p>}
          {failed('story')}
        </section>

        {!lang.custom && !HOSTED && (
          <section>
            <h2>Wikipedia in {lang.name}</h2>
            <form onSubmit={(e) => { e.preventDefault(); void attempt('wiki', async () => setResults(await searchArticles(s.lang, query))); }}>
              <label htmlFor="wiki">Find an article</label>
              <input id="wiki" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Coffee, Mexico, volcano" required />
              <div className="row">
                <button className="btn" disabled={!!busy}>{busy === 'wiki' ? 'Looking…' : 'Search'}</button>
                <button type="button" className="btn quiet" disabled={!!busy} onClick={() => void attempt('wiki', async () => showArticle(await randomArticle(s.lang)))}>Surprise me</button>
              </div>
            </form>
            {results?.length === 0 && <p className="note">Nothing found. Try a word in {lang.name}.</p>}
            {!!results?.length && <ul className="links">{results.map((r) => (
              <li key={r.title}><button lang={s.lang} dir="auto" disabled={!!busy} onClick={() => void attempt('wiki', async () => showArticle(await openArticle(s.lang, r.title)))}>{r.title}</button></li>
            ))}</ul>}
            {failed('wiki')}
          </section>
        )}

        <section>
          <h2>Your own text</h2>
          <form onSubmit={(e) => { e.preventDefault(); keep({
            title: title.trim() || body.trim().split('\n')[0].slice(0, 50),
            sentences: splitSentences(body, s.lang).map((p) => p.map((text) => ({ text }))),
          }); setTitle(''); setBody(''); }}>
            <label htmlFor="own-title">Title</label>
            <input id="own-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Optional" />
            <label htmlFor="own-body">Text in {lang.name}</label>
            <textarea id="own-body" rows={4} value={body} onChange={(e) => setBody(e.target.value)} dir="auto" placeholder="Paste a song, a news story, a letter" />
            <button className="btn" disabled={!body.trim()}>Read it</button>
          </form>
        </section>
      </div>

      {mine.length > 0 && <>
        <h2>Your texts</h2>
        <ul className="links saved">{mine.map((t) => (
          <li key={t.id}>
            <button lang={s.lang} dir="auto" onClick={() => show({ title: t.title, paragraphs: t.sentences })}>{t.title}</button>
            <button className="remove" onClick={() => setState((st) => ({ texts: st.texts.filter((x) => x.id !== t.id) }))} aria-label={`Delete ${t.title}`}>Delete</button>
          </li>
        ))}</ul>
      </>}
    </div>
  );
}

/** The starter story's picture: a small dog, a market stall, a loaf. */
export function Cover() {
  return (
    <svg className="cover" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="260" fill="#bfe3f5" /><circle cx="330" cy="52" r="26" fill="#fff3d6" />
      <path d="M0 190h400v70H0z" fill="#f5b06a" /><path d="M0 190h400v8H0z" fill="#c9743f" opacity=".4" />
      <path d="M28 92h8v110h-8zM196 92h8v110h-8z" fill="#8a4a2c" />
      <path d="M32 134h168v68H32z" fill="#a4562f" /><path d="M32 134h168v10H32z" fill="#c9743f" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${16 + i * 33.500} 50h33.500v44q-16.700 18-33.500 0z`} fill={i % 2 ? '#fff' : '#d93820'} />)}
      {[52, 78, 104, 65, 91].map((x, i) => <circle key={i} cx={x} cy={i > 2 ? 106 : 124} r="13" fill={i > 2 ? '#f2664c' : '#d93820'} />)}
      <path d="M130 134q0-20 27-20t27 20z" fill="#ffd23f" /><path d="M142 118l8 12M157 114l6 14" stroke="#c98a12" strokeWidth="3" strokeLinecap="round" />
      <g>
        <ellipse cx="292" cy="228" rx="66" ry="7" fill="#22223a" opacity=".16" />
        <path d="M344 176q26-14 20-36" fill="none" stroke="#8a4a2c" strokeWidth="10" strokeLinecap="round" />
        <path d="M262 226v-52q42-22 88 0v52h-18v-26h-50v26z" fill="#a85c36" /><path d="M326 170q14 0 24 4v52h-18v-26q4-16-6-30z" fill="#7a3f24" />
        <path d="M228 146q2-32 36-32 32 0 32 34 0 34-32 36-14 0-20-10-20 0-22-10 0-8 6-18z" fill="#a85c36" />
        <path d="M276 114q26 0 24 40-14 6-20-10z" fill="#7a3f24" /><circle cx="256" cy="140" r="4.500" fill="#22223a" /><circle cx="225" cy="160" r="6" fill="#22223a" />
        <path d="M262 182q14 6 30-6l4 9q-18 12-34 6z" fill="#1f6f8b" />
      </g>
    </svg>
  );
}
