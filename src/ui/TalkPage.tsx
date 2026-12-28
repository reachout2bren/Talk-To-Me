import { useEffect, useRef, useState } from 'react';
import { findLanguage } from '../data/languages';
import { SCENES, TUTORS, type Scene } from '../data/scenes';
import { STARTERS } from '../data/starters';
import { HOSTED, useAi, type Turn } from '../lib/ai';
import { talk, type Reply } from '../lib/prompts';
import { canListen, canSpeak, listen, speak, stopSpeaking, useVoices } from '../lib/speech';
import { setState, useStore } from '../lib/store';
import { similarity, type Mouth } from '../lib/text';
import { Stage, type Mood } from './Avatar';
import { Back, Mic, Send, Sound, Stop } from './icons';

export function TalkPage() {
  const s = useStore();
  const ai = useAi();
  const [scene, setScene] = useState<Scene | 'guided' | null>(null);
  const tutor = TUTORS.find((t) => t.id === s.tutor) ?? TUTORS[0];
  const lang = findLanguage(s.lang);
  const guided = !!STARTERS[s.lang];

  if (scene === 'guided') return <Guided key={s.lang} onBack={() => setScene(null)} />;
  if (scene) return <Live key={s.lang + scene.id} scene={scene} onBack={() => setScene(null)} />;

  return (
    <div className="page">
      <h1>Talk with {tutor.name} in {lang.name}</h1>
      <div className="tutors" role="group" aria-label="Choose your partner">
        {TUTORS.map((t, i) => (
          <button key={t.id} aria-pressed={t.id === tutor.id} onClick={() => setState({ tutor: t.id })}>
            <Stage tutor={t} backdrop={(['cafe', 'street', 'park'] as const)[i]} mouth={t.id === tutor.id ? 'wide' : 'closed'} mood="idle" /><b>{t.name}</b>
          </button>
        ))}
      </div>
      {guided && <>
        <h2>Warm up with a set dialogue</h2>
        <button className="scene warm" onClick={() => setScene('guided')}><b>At the café</b><span>Five short lines to say, with translations. No AI needed.</span></button>
      </>}
      <h2>Have a real conversation</h2>
      {!ai && <p className="callout">{HOSTED ? 'Claude is not available in this view, so only the set dialogue works.' : <>These need an AI model: your own API key, or a free model on your computer. <a href="#setup">Connect one in Setup</a>.</>}</p>}
      <div className="scenes">
        {SCENES.map((x) => <button key={x.id} className="scene" disabled={!ai} onClick={() => setScene(x)}><b>{x.title}</b><span>{x.about}</span></button>)}
      </div>
    </div>
  );
}

/** Mouth, mood and voice of the avatar, shared by both kinds of conversation. */
function useAvatar() {
  const s = useStore();
  const [mouth, setMouth] = useState<Mouth>('closed');
  const [mood, setMood] = useState<Mood>('idle');
  useVoices(s.lang);
  useEffect(() => () => stopSpeaking(), []);
  const say = async (text: string) => {
    setMood('talking');
    const heard = await speak(text, s.lang, setMouth);
    setMood((m) => (m === 'talking' ? 'idle' : m));
    return heard;
  };
  return { mouth, mood, setMood, say };
}

/** Microphone button state. */
function useMic(onFinal: (heard: string) => void, setMood: (m: Mood) => void) {
  const { lang } = useStore();
  const [heard, setHeard] = useState('');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const stop = useRef<(() => void) | null>(null);
  const last = useRef('');
  useEffect(() => () => stop.current?.(), []);
  const toggle = () => {
    if (listening) { stop.current?.(); return; }
    last.current = '';
    setHeard('');
    setError('');
    setListening(true);
    setMood('listening');
    stop.current = listen(lang, {
      text: (t) => { last.current = t; setHeard(t); },
      end: (err) => {
        stop.current = null;
        setListening(false);
        setMood('idle');
        setHeard('');
        if (last.current.trim()) onFinal(last.current.trim());
        else if (err) setError(err);
      },
    });
  };
  return { heard, listening, error, toggle, available: canListen(lang) };
}

type Mic = ReturnType<typeof useMic>;
const MicButton = ({ mic, disabled }: { mic: Mic; disabled?: boolean }) => (
  <button type="button" className={mic.listening ? 'mic on' : 'mic'} onClick={mic.toggle} disabled={disabled} aria-label={mic.listening ? 'Stop listening' : 'Speak'}>
    {mic.listening ? <Stop /> : <Mic />}
  </button>
);

const VoiceNote = () => {
  const { lang } = useStore();
  if (canSpeak(lang)) return null;
  return <p className="note">This browser has no {findLanguage(lang).name} voice, so read along. Microsoft Edge has the most languages.</p>;
};

interface Message extends Partial<Reply> { from: 'tutor' | 'me'; text: string }

function Live({ scene, onBack }: { scene: Scene; onBack: () => void }) {
  const s = useStore();
  const tutor = TUTORS.find((t) => t.id === s.tutor) ?? TUTORS[0];
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showTr, setShowTr] = useState(s.level === 'A1');
  const av = useAvatar();
  const alive = useRef(true);
  const started = useRef(false);
  const end = useRef<HTMLDivElement>(null);

  async function ask(history: Message[]) {
    setMessages(history);
    setBusy(true);
    setError('');
    av.setMood('thinking');
    const turns: Turn[] = [
      { role: 'user', content: '(The learner has just arrived. Say your opening line.)' },
      ...history.map((m): Turn => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.text })),
    ];
    try {
      const r = await talk(tutor.name, scene.prompt, turns);
      if (!alive.current) return;
      if (!r.reply) throw new Error('The answer came back empty. Please try again.');
      const corrected = history.map((m, i) => (i === history.length - 1 && r.corrected && r.corrected !== m.text ? { ...m, corrected: r.corrected, correction_note: r.correction_note } : m));
      setMessages([...corrected, { from: 'tutor', text: r.reply, reply_translation: r.reply_translation, hints: r.hints }]);
      setBusy(false);
      void av.say(r.reply);
    } catch (e) {
      if (!alive.current) return;
      setBusy(false);
      setError((e as Error).message);
      av.setMood('idle');
    }
  }

  useEffect(() => {
    alive.current = true;
    if (!started.current) { started.current = true; void ask([]); }
    return () => { alive.current = false; };
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [messages, busy, error]);

  const send = (text: string) => {
    if (!text.trim() || busy) return;
    stopSpeaking();
    setDraft('');
    void ask([...messages, { from: 'me', text: text.trim() }]);
  };
  const mic = useMic(send, av.setMood);
  const last = messages.at(-1);

  return (
    <div className="talk">
      <div className="view">
        <button className="plain over" onClick={onBack}><Back /> Leave</button>
        <Stage tutor={tutor} backdrop={scene.backdrop} mouth={av.mouth} mood={av.mood} />
        <p className="state" role="status">{busy ? `${tutor.name} is thinking…` : mic.listening ? 'Listening…' : ''}</p>
      </div>
      <div className="chat">
        <div className="bar"><h1>{scene.title}</h1>
          <label className="check"><input id="show-tr" type="checkbox" checked={showTr} onChange={(e) => setShowTr(e.target.checked)} /> Translations</label></div>
        <div className="log">
          {messages.map((m, i) => (
            <div key={i} className={`msg ${m.from}`}>
              <p lang={s.lang} dir="auto">{m.text}{m.from === 'tutor' && canSpeak(s.lang) && <button className="plain" onClick={() => void av.say(m.text)} aria-label="Hear it again"><Sound /></button>}</p>
              {m.from === 'tutor' && showTr && <p className="tr" dir="auto">{m.reply_translation}</p>}
              {m.corrected && <div className="fix"><small>More natural</small><b lang={s.lang} dir="auto">{m.corrected}</b><span>{m.correction_note}</span></div>}
            </div>
          ))}
          {error && <p className="error" role="alert">{error} <button className="btn quiet" onClick={() => void ask(messages)}>Try again</button></p>}
          <div ref={end} />
        </div>
        <div className="compose">
          {last?.from === 'tutor' && !!last.hints?.length && (
            <div className="hints" aria-label="Ideas for what to say">{last.hints.slice(0, 2).map((h, i) => (
              <button key={i} onClick={() => setDraft(h.text)}><span lang={s.lang} dir="auto">{h.text}</span>{showTr && <small dir="auto">{h.translation}</small>}</button>
            ))}</div>
          )}
          {mic.error && <p className="note" role="alert">{mic.error}</p>}
          <VoiceNote />
          <form onSubmit={(e) => { e.preventDefault(); send(draft); }}>
            {mic.available && <MicButton mic={mic} disabled={busy} />}
            <input id="say" aria-label="Your answer" lang={s.lang} dir="auto" autoComplete="off" value={mic.listening ? mic.heard : draft} readOnly={mic.listening}
              onChange={(e) => setDraft(e.target.value)} placeholder={mic.available ? 'Speak or type your answer' : 'Type your answer'} />
            <button className="round send" disabled={busy || !draft.trim()} aria-label="Send"><Send /></button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Guided({ onBack }: { onBack: () => void }) {
  const s = useStore();
  const tutor = TUTORS.find((t) => t.id === s.tutor) ?? TUTORS[0];
  const lines = STARTERS[s.lang].cafe;
  const tr = (STARTERS[s.home] ?? STARTERS.en).cafe;
  const [at, setAt] = useState(0); // the tutor's current line, always even
  const [result, setResult] = useState<{ heard: string; score: number } | null>(null);
  const av = useAvatar();
  const done = at >= lines.length;
  useEffect(() => { if (!done) void av.say(lines[at]); }, [at]);
  const mic = useMic((heard) => setResult({ heard, score: similarity(heard, lines[at + 1]) }), av.setMood);
  const next = () => { setResult(null); setAt(at + 2); };
  const good = !!result && result.score >= 0.7;

  return (
    <div className="talk">
      <div className="view">
        <button className="plain over" onClick={onBack}><Back /> Leave</button>
        <Stage tutor={tutor} backdrop="cafe" mouth={done ? 'wide' : av.mouth} mood={av.mood} />
        <p className="state" role="status">{mic.listening ? 'Listening…' : ''}</p>
      </div>
      <div className="chat">
        <div className="bar"><h1>At the café</h1><span className="note">{Math.min(at / 2 + 1, lines.length / 2)} of {lines.length / 2}</span></div>
        <div className="log">
          {done ? <><h2>You ordered a coffee in {findLanguage(s.lang).name}.</h2><div className="row"><button className="btn" onClick={() => setAt(0)}>Do it again</button><button className="btn quiet" onClick={onBack}>Pick another scene</button></div></> : <>
            <div className="msg tutor">
              <p lang={s.lang} dir="auto">{lines[at]}{canSpeak(s.lang) && <button className="plain" onClick={() => void av.say(lines[at])} aria-label="Hear it again"><Sound /></button>}</p>
              <p className="tr">{tr[at]}</p>
            </div>
            <div className="your-line"><small>Your turn. Say:</small>
              <p lang={s.lang} dir="auto">{lines[at + 1]}{canSpeak(s.lang) && <button className="plain" onClick={() => void speak(lines[at + 1], s.lang)} aria-label="Hear your line"><Sound /></button>}</p>
              <p className="tr">{tr[at + 1]}</p>
            </div>
            {mic.listening && mic.heard && <p lang={s.lang} dir="auto">{mic.heard}</p>}
            {result && <p className={good ? 'result good' : 'result'} role="status"><b>{good ? 'That was clear.' : 'Not quite. Try once more, or carry on.'}</b> I heard: <span lang={s.lang} dir="auto">{result.heard}</span></p>}
          </>}
        </div>
        {!done && <div className="compose">
          {mic.error && <p className="note" role="alert">{mic.error}</p>}
          <VoiceNote />
          <div className="row center">{mic.available && <MicButton mic={mic} />}<button className={good || !mic.available ? 'btn' : 'btn quiet'} onClick={next}>{good ? 'Continue' : 'I said it, continue'}</button></div>
        </div>}
      </div>
    </div>
  );
}
