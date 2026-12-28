import { useState } from 'react';
import { HOSTED, askJson, useAi } from '../lib/ai';
import { speak, useVoices } from '../lib/speech';
import { setState, useStore, type ProviderId, type State } from '../lib/store';
import { STARTERS } from '../data/starters';
import { LanguageButton } from './LanguagePicker';

const CLAUDE_MODELS = [
  ['claude-opus-5-6', 'Claude Opus 5.6, best quality'],
  ['claude-sonnet-5-6', 'Claude Sonnet 5.6, cheaper'],
  ['claude-haiku-5-5', 'Claude Haiku 5.5, cheapest and quick'],
];

export function SetupPage() {
  const s = useStore();
  const ai = useAi();
  const voices = useVoices(s.lang);
  const [test, setTest] = useState('');
  const field = (k: keyof State) => ({ id: k, value: s[k] as string, onChange: (e: { target: { value: string } }) => { setTest(''); setState({ [k]: e.target.value.trim() }); } });

  async function check() {
    setTest('Asking…');
    try {
      await askJson('This is a connection test.', [{ role: 'user', content: 'Put the word "ready" in the field.' }], { word: 'string' });
      setTest('It works. You can start talking.');
    } catch (e) { setTest((e as Error).message); }
  }

  return (
    <div className="page setup">
      <h1>Setup</h1>
      <section>
        <h2>You</h2>
        <div className="field"><label htmlFor="home">Explain things in</label><LanguageButton id="home" title="Which language do you know well?" value={s.home} onPick={(home) => setState({ home })} /></div>
        <div className="field"><label htmlFor="level">Your level</label>
          <select id="level" value={s.level} onChange={(e) => setState({ level: e.target.value as State['level'] })}>
            <option value="A1">A1, just starting</option><option value="A2">A2, basics</option><option value="B1">B1, getting by</option><option value="B2">B2, comfortable</option><option value="C1">C1, advanced</option>
          </select></div>
      </section>
      <section>
        <h2>Voice</h2>
        {voices.length > 0 ? (
          <div className="field"><label htmlFor="voice">Speaker</label>
            <select id="voice" value={s.voices[s.lang] ?? voices[0].voiceURI} onChange={(e) => setState({ voices: { ...s.voices, [s.lang]: e.target.value } })}>
              {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
            </select></div>
        ) : <p className="note">This browser has no voice for this language. Microsoft Edge has the most, and you can add voices in your system’s speech settings.</p>}
        <div className="field"><label htmlFor="rate">Speed</label><input id="rate" type="range" min="0.5" max="1.3" step="0.1" value={s.rate} onChange={(e) => setState({ rate: Number(e.target.value) })} /></div>
        {voices.length > 0 && <button className="btn quiet" onClick={() => void speak(STARTERS[s.lang]?.cafe[0] ?? '1, 2, 3', s.lang)}>Hear it</button>}
      </section>
      <section>
        <h2>AI for conversation</h2>
        {HOSTED ? <p>{ai ? 'This page uses Claude through your own Claude account, within your plan’s limits. No key is needed.' : 'Claude is not available in this view.'}</p> : <>
          <p>Reading Wikipedia, your own texts and the set dialogue work without this.</p>
          <div className="choices" role="radiogroup" aria-label="AI provider">
            {([['none', 'None', 'Free'], ['claude', 'Claude', 'Your Anthropic API key, billed to you'], ['openai', 'Local or other', 'Ollama on this computer is free; other servers may charge']] as [ProviderId, string, string][]).map(([id, name, about]) => (
              <label key={id} className={s.provider === id ? 'on' : ''}><input type="radio" name="provider" id={`provider-${id}`} checked={s.provider === id} onChange={() => { setTest(''); setState({ provider: id }); }} /><b>{name}</b><span>{about}</span></label>
            ))}
          </div>
          {s.provider === 'claude' && <>
            <div className="field"><label htmlFor="claudeKey">API key</label><input type="password" autoComplete="off" placeholder="sk-ant-…" {...field('claudeKey')} /></div>
            <div className="field"><label htmlFor="claudeModel">Model</label><select {...field('claudeModel')}>{CLAUDE_MODELS.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></div>
            <p className="note">Create a key and see prices in the <a href="https://platform.claude.com/" target="_blank" rel="noreferrer">Claude Console</a>. Set a spending limit there.</p>
          </>}
          {s.provider === 'openai' && <>
            <div className="field"><label htmlFor="openaiUrl">Server address</label><input {...field('openaiUrl')} /></div>
            <div className="field"><label htmlFor="openaiModel">Model</label><input placeholder="The name shown by “ollama list”" {...field('openaiModel')} /></div>
            <div className="field"><label htmlFor="openaiKey">API key</label><input type="password" autoComplete="off" placeholder="Leave empty for Ollama" {...field('openaiKey')} /></div>
          </>}
          {s.provider !== 'none' && <>
            <div className="row"><button className="btn" disabled={!ai} onClick={() => void check()}>Test connection</button><span role="status">{test}</span></div>
            <p className="note">Keys stay in this browser, unencrypted, and go only to the service you chose. Do not enter one on a shared computer.</p>
          </>}
        </>}
      </section>
    </div>
  );
}
