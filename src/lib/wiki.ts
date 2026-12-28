// Free reading material and dictionary entries from Wikimedia projects.
// Texts are CC BY-SA 4.0, so the reader always links back to the article.

export interface Article { title: string; text: string; url: string }

async function getJson(url: string): Promise<any> {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    throw new Error('Could not reach Wikipedia. Check your connection.');
  }
  if (res.status === 404) return null;
  if (res.status === 429) throw new Error('Wikipedia asked us to slow down. Wait a moment and try again.');
  if (!res.ok) throw new Error(`Wikipedia answered with an error (${res.status}).`);
  return res.json();
}

const api = (lang: string, params: Record<string, string>) =>
  getJson(`https://${lang}.wikipedia.org/w/api.php?${new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params })}`);

const EXTRACT = { action: 'query', prop: 'extracts|info', explaintext: '1', exsectionformat: 'plain', inprop: 'url' };

export function toArticle(page: any): Article | null {
  if (!page?.extract?.trim()) return null;
  // Enough for one sitting, cut at a paragraph.
  let text = '';
  for (const p of page.extract.split(/\n+/)) {
    if (text && text.length + p.length > 3500) break;
    text += p + '\n';
  }
  return { title: page.title, text: text.trim(), url: page.canonicalurl ?? page.fullurl ?? '' };
}

export async function searchArticles(lang: string, query: string): Promise<{ title: string }[]> {
  const data = await api(lang, { action: 'query', list: 'search', srsearch: query, srlimit: '8' });
  return data?.query?.search ?? [];
}

export async function openArticle(lang: string, title: string): Promise<Article | null> {
  const data = await api(lang, { ...EXTRACT, titles: title, redirects: '1' });
  return toArticle(data?.query?.pages?.[0]);
}

export async function randomArticle(lang: string): Promise<Article | null> {
  // The longest of a few random intros, because most random pages are stubs.
  const data = await api(lang, {
    ...EXTRACT, generator: 'random', grnnamespace: '0', grnlimit: '10', exintro: '1', exlimit: 'max',
  });
  const pages: any[] = data?.query?.pages ?? [];
  pages.sort((a, b) => (b.extract?.length ?? 0) - (a.extract?.length ?? 0));
  return toArticle(pages[0]);
}

export interface Definition { part: string; meanings: string[] }

const plain = (html: string) =>
  (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '').replace(/\s+/g, ' ').trim();

// Where Wiktionary files a language under other codes than Wikipedia does.
const OTHER_CODES: Record<string, string[]> = {
  no: ['nb', 'no'], als: ['gsw'], 'zh-yue': ['yue', 'zh'], 'zh-min-nan': ['nan', 'zh'], 'zh-classical': ['lzh', 'zh'],
};

export function toDefinitions(data: any, lang: string): Definition[] {
  const entries: any[] = (OTHER_CODES[lang] ?? [lang]).flatMap((c) => data?.[c] ?? []);
  return entries
    .map((e) => ({
      part: String(e.partOfSpeech ?? ''),
      meanings: (e.definitions ?? []).map((d: any) => plain(String(d.definition ?? ''))).filter(Boolean).slice(0, 3),
    }))
    .filter((e) => e.meanings.length > 0)
    .slice(0, 3);
}

/** English definitions of a word in any language, from English Wiktionary. */
export async function define(word: string, lang: string): Promise<Definition[]> {
  for (const form of new Set([word, word.toLowerCase()])) {
    const data = await getJson(`https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(form)}`);
    const found = toDefinitions(data, lang);
    if (found.length) return found;
  }
  return [];
}
