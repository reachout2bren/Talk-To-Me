// Free voices for devices that have none for a language. These are Piper voices: they are downloaded once,
// when the learner asks, kept in the browser, and run on the device.
import { HOSTED } from './ai';

/** Piper voice and its size in MB for each language. */
const VOICES: Record<string, [string, number]> = {
  ar: ['ar_JO-kareem-medium', 63], ca: ['ca_ES-upc_ona-medium', 63], cs: ['cs_CZ-jirka-medium', 63],
  cy: ['cy_GB-gwryw_gogleddol-medium', 64], da: ['da_DK-talesyntese-medium', 63], de: ['de_DE-thorsten-medium', 63],
  el: ['el_GR-rapunzelina-low', 63], en: ['en_US-hfc_female-medium', 63], es: ['es_ES-davefx-medium', 63],
  fa: ['fa_IR-amir-medium', 64], fi: ['fi_FI-harri-medium', 63], fr: ['fr_FR-siwis-medium', 63],
  hu: ['hu_HU-anna-medium', 63], is: ['is_IS-ugla-medium', 76], it: ['it_IT-paola-medium', 64],
  ka: ['ka_GE-natia-medium', 63], kk: ['kk_KZ-raya-x_low', 28], lb: ['lb_LU-marylux-medium', 63],
  ne: ['ne_NP-google-x_low', 28], nl: ['nl_BE-nathalie-medium', 63], no: ['no_NO-talesyntese-medium', 63],
  pl: ['pl_PL-gosia-medium', 63], pt: ['pt_BR-faber-medium', 63], ro: ['ro_RO-mihai-medium', 63],
  ru: ['ru_RU-irina-medium', 63], sk: ['sk_SK-lili-medium', 63], sl: ['sl_SI-artur-medium', 63],
  sr: ['sr_RS-serbski_institut-medium', 77], sv: ['sv_SE-nst-medium', 63], sw: ['sw_CD-lanfrica-medium', 63],
  tr: ['tr_TR-dfki-medium', 63], uk: ['uk_UA-ukrainian_tts-medium', 77], vi: ['vi_VN-vais1000-medium', 63],
  zh: ['zh_CN-huayan-medium', 63],
};

/** Claude artifacts cannot reach the download site. A page opened from disk and older browsers cannot store a voice. */
const supported = !HOSTED && globalThis.location?.protocol !== 'file:'
  && typeof FileSystemFileHandle !== 'undefined' && 'createWritable' in FileSystemFileHandle.prototype;

/** Download size in MB, or 0 when no voice can be added. */
export const downloadSize = (code: string) => (supported ? VOICES[code]?.[1] ?? 0 : 0);

type Session = { predict(text: string): Promise<Blob> };
let session: { code: string; ready: Promise<Session> } | null = null;

function open(code: string): Promise<Session> {
  if (session?.code === code) return session.ready;
  const ready = import('@mintplex-labs/piper-tts-web').then(({ TtsSession }) => {
    TtsSession._instance = null; // the library reuses its first voice otherwise
    return TtsSession.create({ voiceId: VOICES[code][0] });
  });
  const mine = { code, ready };
  session = mine;
  ready.catch(() => { if (session === mine) session = null; });
  return ready;
}

/** Turn text into a WAV file with a voice that was downloaded before. */
export async function synthesize(text: string, code: string): Promise<Blob> {
  return (await open(code)).predict(text);
}

/** Download a voice, keep it, and make sure it really produces sound. */
export async function addVoice(code: string, onProgress: (fraction: number) => void): Promise<void> {
  const [id, mb] = VOICES[code];
  const { HF_BASE, PATH_MAP } = await import('@mintplex-labs/piper-tts-web') as unknown as { HF_BASE: string; PATH_MAP: Record<string, string> };
  let dir: FileSystemDirectoryHandle;
  try {
    // The folder and names the library reads from.
    dir = await (await navigator.storage.getDirectory()).getDirectoryHandle('piper', { create: true });
  } catch {
    throw new Error('This browser does not let the app keep a voice. Try an up-to-date Edge or Chrome, not in private mode.');
  }
  for (const [url, size] of [[`${HF_BASE}/${PATH_MAP[id]}.json`, 0], [`${HF_BASE}/${PATH_MAP[id]}`, mb * 1e6]] as const) {
    let res: Response;
    try { res = await fetch(url); } catch { throw new Error('The voice could not be downloaded. Check your connection and try again.'); }
    if (!res.ok || !res.body) throw new Error(`The voice could not be downloaded (error ${res.status}). Try again later.`);
    const parts: Uint8Array<ArrayBuffer>[] = [];
    let got = 0;
    try {
      for (const reader = res.body.getReader(); ;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        got += value.length;
        if (size) onProgress(Math.min(got / size, 1));
      }
    } catch { throw new Error('The download was interrupted. Try again.'); }
    try {
      const out = await (await dir.getFileHandle(url.split('/').at(-1)!, { create: true })).createWritable();
      await out.write(new Blob(parts));
      await out.close();
    } catch { throw new Error('The voice could not be saved. Your device may be out of space.'); }
  }
  try { await synthesize('1, 2, 3.', code); } catch { throw new Error('The voice was downloaded but does not run in this browser. Try Edge or Chrome.'); }
}
