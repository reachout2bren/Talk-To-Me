import { useEffect, useRef, useState } from 'react';
import { findLanguage } from '../data/languages';
import { HOSTED } from '../lib/ai';
import { addVoice, downloadSize } from '../lib/piper';
import { canSpeak, clearSoundFailure, soundFailed, useVoices } from '../lib/speech';
import { setState, useStore } from '../lib/store';

const phone = /Android|iPhone|iPad/i.test(globalThis.navigator?.userAgent ?? '');

/** Shown when the avatar cannot be heard: says why and offers the fix. */
export function VoiceHelp({ always, onAdded }: { always?: boolean; onAdded?: () => void }) {
  const { lang, added } = useStore();
  useVoices(lang);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const name = findLanguage(lang).name;
  const size = downloadSize(lang);
  const failed = soundFailed(lang);
  const missing = !canSpeak(lang);
  if (added[lang] && !failed) return always ? <p className="note">Using the downloaded {name} voice.</p> : null;
  if (!missing && !failed && (!always || !size)) return null;

  async function add() {
    setError('');
    setProgress(0);
    try {
      await addVoice(lang, (f) => { if (alive.current) setProgress(f); });
      clearSoundFailure(lang);
      setState((s) => ({ added: { ...s.added, [lang]: true } }));
      if (alive.current) onAdded?.();
    } catch (e) { if (alive.current) setError((e as Error).message); }
    if (alive.current) setProgress(null);
  }

  return (
    <div className="callout voice-help">
      {missing ? <b>This device has no {name} voice, so there is no sound.</b> : failed && <b>The voice on this device did not play.</b>}
      {size > 0 && !added[lang] ? <>
        <button className="btn" disabled={progress !== null} onClick={() => void add()}>
          {progress === null ? `Add a free ${name} voice` : progress < 1 ? `Downloading ${Math.round(progress * 100)}%` : 'Getting it ready…'}</button>
        <span className="note">About {size} MB, once for each language. Use Wi-Fi.</span>
      </> : (missing || failed) && <span className="note">{HOSTED
        ? 'Open the public website in Microsoft Edge or Chrome instead.'
        : phone ? `Add ${name} under text-to-speech in your phone’s settings, then reload this page.`
          : 'Open this page in Microsoft Edge, which has voices for most languages.'}</span>}
      {failed && phone && <span className="note">Also check that the volume is up and silent mode is off.</span>}
      {error && <span className="error" role="alert">{error}</span>}
    </div>
  );
}
