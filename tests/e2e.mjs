// Drives the built app in Chromium. Wikipedia, Wiktionary, the AI and the microphone are stand-ins.
// Usage: npm run build && CHROME=/path/to/chrome npm run test:e2e
import assert from 'node:assert/strict';
import fs, { mkdirSync } from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, channel: process.env.CHROME ? undefined : 'chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const shot = (name) => shots && page.screenshot({ path: `${shots}/${name}.png` });

const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
await page.route('**/*', (r) => (r.request().url().startsWith('file:') || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
await page.route('https://es.wikipedia.org/**', (r) => {
  const q = new URL(r.request().url()).searchParams;
  const body = q.get('list') === 'search'
    ? { query: { search: [{ title: 'Café' }] } }
    : { query: { pages: [{ title: 'Café', extract: 'El café es una bebida. Se toma caliente.\nViene de África.', canonicalurl: 'https://es.wikipedia.org/wiki/Caf%C3%A9' }] } };
  return r.fulfill({ json: body, headers: cors });
});
await page.route('https://en.wiktionary.org/**', (r) => r.fulfill({
  headers: cors, json: { es: [{ partOfSpeech: 'Noun', language: 'Spanish', definitions: [{ definition: '<a href="x">Saturday</a>' }] }] },
}));
let sent;
const reply = { reply: '¿Quieres algo más?', reply_translation: 'Would you like anything else?', corrected: 'Quiero un café.', correction_note: 'Use “quiero” with I.', hints: [{ text: 'No, gracias.', translation: 'No, thank you.' }, { text: 'Sí, un té.', translation: 'Yes, a tea.' }] };
await page.route('https://api.anthropic.com/**', (r) => {
  if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
  sent = r.request().postDataJSON();
  return r.fulfill({ headers: cors, json: { id: 'm', type: 'message', role: 'assistant', model: sent.model, stop_reason: 'end_turn', usage: {}, content: [{ type: 'text', text: JSON.stringify(reply) }] } });
});
await page.route('http://localhost:11434/**', (r) => r.fulfill({ headers: cors, json: { choices: [{ message: { content: '```json\n{"word":"ready"}\n```' } }] } }));
await page.addInitScript(() => {
  globalThis.HEARD = 'un café por favor';
  class Fake {
    start() { setTimeout(() => { this.onresult({ results: [Object.assign([{ transcript: globalThis.HEARD }], { isFinal: true })] }); this.onend(); }, 150); }
    stop() {}
  }
  globalThis.SpeechRecognition = globalThis.webkitSpeechRecognition = Fake;
});

const text = (sel) => page.locator(sel).innerText();
await page.goto(`file://${fileURLToPath(new URL('../dist/index.html', import.meta.url))}`);
await page.waitForSelector('.hero');
await shot('home');

// Reading: story, dictionary, save
await page.click('nav >> text=Read');
await shot('read');
await page.click('.feature');
await page.click('.w:text-is("sábado")');
await page.waitForSelector('.def');
assert.match(await text('.panel'), /Saturday/);
assert.match(await text('.panel'), /Today is Saturday/);
await shot('reader');
await page.click('text=Save to learn');
assert.equal(await page.locator('.w.learning').count(), 1);

// Wikipedia
await page.click('text=All texts');
await page.fill('#wiki', 'cafe');
await page.click('button:text-is("Search")');
await page.click('.links button');
assert.match(await text('.text'), /Viene de África/);
assert.match(await text('article'), /CC BY-SA/);

// Own text survives a reload
await page.click('text=All texts');
await page.fill('#own-body', 'Hola mundo. Esto es mío.');
await page.click('text=Read it');
await page.reload();
assert.equal(await page.locator('.saved li').count(), 1);

// Review
await page.click('nav >> text=Words');
await page.click('text=Show meaning');
assert.equal(await text('.answer'), 'Saturday');
await shot('words');
await page.click('text=I remembered');
await page.waitForSelector('text=Nothing to review right now');

// Set dialogue, no AI
await page.click('nav >> text=Talk');
await shot('talk');
await page.click('.scene.warm');
await page.click('.mic');
await page.waitForSelector('.result.good');
await shot('guided');
await page.evaluate(() => { globalThis.HEARD = 'algo muy distinto'; });
await page.click('button:text-is("Continue")');
await page.click('.mic');
await page.waitForSelector('.result:not(.good)');
for (let i = 0; i < 4; i++) await page.click('text=I said it, continue');
await page.waitForSelector('text=You ordered a coffee in Spanish');

// Connect Claude, then talk
await page.click('.gear');
await page.click('#provider-openai');
await page.fill('#openaiModel', 'llama');
await page.click('text=Test connection');
await page.waitForSelector('text=It works');
await page.click('#provider-claude');
await page.fill('#claudeKey', 'test-key');
await shot('setup');
await page.click('nav >> text=Talk');
await page.click('.scene:has-text("Order at a café")');
await page.waitForSelector('.msg.tutor');
await page.fill('#say', 'Yo querer café');
await page.click('.send');
await page.waitForSelector('.fix');
assert.match(await text('.fix'), /Quiero un café/);
assert.equal(sent.messages.at(-1).content, 'Yo querer café');
assert.deepEqual(sent.messages.map((m) => m.role), ['user', 'assistant', 'user']);
await shot('live');

// Sound, with stand-ins for the browser's voices
const site = http.createServer((_, res) => { res.setHeader('content-type', 'text/html'); res.end(fs.readFileSync(new URL('../dist/index.html', import.meta.url))); }).listen(0);
const origin = `http://localhost:${site.address().port}/`;
async function voicePage(kind) {
  const p = await browser.newPage();
  await p.route('**/*', (r) => (r.request().url().startsWith(origin) || r.request().url().startsWith('data:') ? r.continue() : r.abort()));
  await p.addInitScript((k) => {
    const target = new EventTarget();
    let voices = [], cancelled = -1e9;
    const named = { late: 'es-ES', dead: 'es-ES', english: 'en-US' }[k];
    const fake = Object.assign(target, {
      said: [], speaking: false, pending: false, getVoices: () => voices, resume() {},
      cancel() { fake.speaking = false; cancelled = performance.now(); },
      speak(u) {
        if (u.text.trim() === '' || performance.now() - cancelled < 20) return; // dropped, as Chrome does after cancel()
        fake.said.push([u.text, u.lang]);
        if (k === 'dead') return;
        fake.speaking = true;
        setTimeout(() => { u.onstart?.(); setTimeout(() => { if (fake.speaking) { fake.speaking = false; u.onend?.(); } }, 400); }, 10);
      },
    });
    setTimeout(() => { voices = [{ name: 'V', lang: named, voiceURI: 'v', localService: true }]; target.dispatchEvent(new Event('voiceschanged')); }, 700);
    Object.defineProperty(globalThis, 'speechSynthesis', { value: fake });
    globalThis.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  }, kind);
  await p.goto(`${origin}#talk`);
  await p.click('.scene.warm');
  return p;
}
{
  const p = await voicePage('late'); // the tap comes before the browser has loaded its voices
  await p.waitForFunction(() => speechSynthesis.said.length === 1);
  await p.click('[aria-label="Hear it again"]');
  await p.click('[aria-label="Hear it again"]');
  await p.click('[aria-label="Hear your line"]'); // interrupts the lines before
  await p.waitForFunction(() => speechSynthesis.said.at(-1)[0] === 'Un café, por favor.');
  assert.equal((await p.evaluate(() => speechSynthesis.said))[0][1], 'es-ES');
  assert.equal(await p.locator('.voice-help').count(), 0);
  await p.close();
  const none = await voicePage('english');
  await none.waitForSelector('text=This device has no Spanish voice');
  await none.waitForSelector('text=Add a free Spanish voice');
  assert.equal((await none.evaluate(() => speechSynthesis.said)).length, 0, 'an English voice must not read Spanish');
  await none.click('text=Add a free Spanish voice');
  await none.waitForSelector('text=could not be downloaded');
  await none.close();
  const dead = await voicePage('dead');
  await dead.waitForSelector('text=The voice on this device did not play', { timeout: 15000 });
  await dead.close();
  site.close();
}

// Every starter language opens in the reader; phone width never scrolls sideways
await page.setViewportSize({ width: 390, height: 800 });
await shot('live-phone');
for (const [code, dir] of [['ar', 'rtl'], ['ja', 'auto'], ['hi', 'auto']]) {
  await page.click('.pick');
  await page.fill('#lang-search', { ar: 'Arabic', ja: '日本', hi: 'Hindi' }[code]);
  await page.click(`.lang:has(b[lang="${code}"])`);
  await page.click('nav >> text=Read');
  await page.click('.feature');
  assert.equal(await page.locator('.text').getAttribute('dir'), dir);
  await page.locator('.text .w').nth(1).click();
  await shot(`phone-${code}`);
  await page.click('.panel >> [aria-label=Close]');
}
for (const hash of ['', 'read', 'talk', 'words', 'setup']) {
  await page.evaluate((h) => { location.hash = h; }, hash);
  await page.waitForTimeout(150);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `#${hash} scrolls sideways`);
  await shot(`phone-${hash || 'home'}`);
}
// A typed-in language
await page.click('.pick');
await page.fill('#lang-search', 'Klingon');
await page.click('text=Learn “Klingon”');
await page.evaluate(() => { location.hash = 'read'; });
await page.waitForSelector('h1:text-is("Read in Klingon")');
await page.setViewportSize({ width: 1280, height: 800 });
await page.emulateMedia({ colorScheme: 'dark' });
await shot('dark');
await browser.close();
assert.deepEqual(errors.filter((e) => !/Failed to load resource/.test(e)), []);
console.log('All browser checks passed.');
