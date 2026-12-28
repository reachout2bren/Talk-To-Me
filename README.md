# Talk To Me

**[Open the app](https://reachout2bren.github.io/Talk-To-Me/)**

Learn a language by **reading** and by **talking with an AI avatar**. It runs entirely in your browser: no account, no server, no tracking.

- **Read** a starter story, any Wikipedia article, your own text, or a story an AI writes at your level. Tap a word for its meaning, tap through sentences, listen, and save words.
- **Talk** with Mara, Kofi or Linh at a café, a market, on the street or in the park. Speak or type. They answer aloud, correct you gently and suggest what to say next.
- **Words** you save come back as spaced flashcards.

## Start

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev
```

Open the address it prints. `npm run build` makes a single file, `dist/index.html`, that you can double-click or put on any static web host. Use Chrome or Edge for voice input; Edge usually has the most voices.

## What works for which language

| | Languages |
|---|---|
| Starter story and spoken café dialogue, no AI needed | 32 |
| Wikipedia reading | 300+, one per Wikipedia edition listed in `src/data/languages.ts` |
| Your own texts | any |
| AI conversation and stories | whatever your AI model knows; quality drops for small languages |
| Voices | your browser and system, or a free [Piper](https://github.com/rhasspy/piper) voice (34 languages) that the learner adds with one tap |
| Speech recognition | whatever your browser and system provide |

The menus are in English. Explanations can be in any language once an AI is connected.

## Connect an AI (optional)

Open **Setup** in the app.

- **Claude**: paste an API key from the [Claude Console](https://platform.claude.com/). Usage is billed to you, so set a spending limit.
- **Local, free**: run [Ollama](https://ollama.com), pull a model, and enter its name. If you open the built file directly or from another site, allow that origin with Ollama's `OLLAMA_ORIGINS` setting.
- **Other**: any server with an OpenAI-style `/chat/completions` endpoint that accepts requests from browsers.

Keys are stored unencrypted in your browser's local storage and sent only to the service you choose. If you host Talk To Me for other people, never build your own key into it.

## Privacy

Your words, texts and settings stay in your browser. Word lookups go to Wiktionary, articles come from Wikipedia, and conversations go to the AI you connect. Some browsers, Chrome among them, send microphone audio to their own speech service.

## Develop

```bash
npm test                 # unit tests
npm run build && npm run test:e2e   # browser test, needs Chrome (or set CHROME to its path)
```

See [CONTRIBUTING.md](CONTRIBUTING.md). Corrections from native speakers are the most useful help: the starter texts are machine-written and have not been checked by native speakers yet.

## Downloaded voices

When a device has no voice for a language, the app offers a free one (28 to 77 MB, kept in the browser). It is fetched from Hugging Face, and it runs on the device, so the text being spoken is not sent anywhere. The code that runs it comes from cdnjs and jsDelivr. This needs the hosted site or a web server, not a file opened from disk.

Each voice has its own license, listed in the [voice collection](https://huggingface.co/rhasspy/piper-voices). The pronunciation step uses eSpeak NG (GPL-3.0). It is loaded at run time and is not part of this repository.

## License

[MIT](LICENSE), including the starter texts and drawings. Wikipedia and Wiktionary content is CC BY-SA 4.0 and is loaded live, not included here. The Gabarito and Figtree fonts are under the SIL Open Font License.
