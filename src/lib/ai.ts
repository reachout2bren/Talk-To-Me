import Anthropic from '@anthropic-ai/sdk';
import { useEffect, useState } from 'react';
import { getState, useStore, type State } from './store';
import { parseJson } from './text';

/**
 * AI is optional and pluggable:
 *  - hosted: the app is opened as a Claude artifact, so it uses the viewer's own Claude account
 *  - claude: the learner's own Anthropic API key
 *  - openai: any server with an OpenAI-style /chat/completions endpoint, such as a local Ollama
 */

export interface Turn { role: 'user' | 'assistant'; content: string }

type Sample = (
  input: Turn[],
  opts?: { cache?: boolean; signal?: AbortSignal },
) => Promise<{ text: string; truncated: boolean }>;

interface ClaudeHost { use(name: string): Promise<unknown> }
const host = (globalThis as { claude?: ClaudeHost }).claude;

/** Opened as a Claude artifact, where other websites cannot be reached. */
export const HOSTED = typeof host?.use === 'function';

let sample: Sample | null = null;
const hosted: Promise<unknown> = HOSTED
  ? host!.use('sample').then((s) => { sample = s as Sample | null; }).catch(() => {})
  : Promise.resolve();

export function configured(s: State): boolean {
  if (HOSTED) return !!sample;
  if (s.provider === 'claude') return !!s.claudeKey && !!s.claudeModel;
  if (s.provider === 'openai') return !!s.openaiUrl && !!s.openaiModel;
  return false;
}

/** Whether AI features can be used right now. */
export function useAi(): boolean {
  const s = useStore();
  const [, ready] = useState(!HOSTED);
  useEffect(() => { void hosted.then(() => ready(true)); }, []);
  return configured(s);
}

/** Every answer is a flat JSON object; lists are arrays of objects of strings. */
export type Schema = Record<string, 'string' | Record<string, 'string'>[]>;

function jsonSchema(schema: Schema): Record<string, unknown> {
  const properties = Object.fromEntries(
    Object.entries(schema).map(([k, v]) => [
      k, v === 'string' ? { type: 'string' } : { type: 'array', items: jsonSchema(v[0]) },
    ]),
  );
  return { type: 'object', properties, required: Object.keys(schema), additionalProperties: false };
}

/** Make sure every promised field exists with the right type, whatever the model sent. */
export function conform<T>(value: unknown, schema: Schema): T {
  const src = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(schema).map(([k, v]) => [
      k,
      v === 'string'
        ? (typeof src[k] === 'string' ? src[k] : src[k] == null ? '' : String(src[k]))
        : (Array.isArray(src[k]) ? src[k].map((i) => conform(i, v[0])) : []),
    ]),
  ) as T;
}

export async function askJson<T>(system: string, turns: Turn[], schema: Schema): Promise<T> {
  const s = getState();
  const format = `Reply with only one JSON object, no other text, in exactly this shape: ${JSON.stringify(schema)}`;
  let raw: string;
  if (HOSTED) {
    await hosted;
    if (!sample) throw new Error('Claude is not available in this view.');
    raw = await askHosted(sample, [{ role: 'user', content: `${system}\n\n${format}` }, ...turns]);
  } else if (s.provider === 'claude') {
    raw = await askClaude(s, system, turns, schema);
  } else if (s.provider === 'openai') {
    raw = await askOpenAi(s, `${system}\n\n${format}`, turns);
  } else {
    throw new Error('Connect an AI in Setup first.');
  }
  return conform<T>(parseJson(raw), schema);
}

async function askHosted(ask: Sample, turns: Turn[]): Promise<string> {
  try {
    return (await ask(turns, { cache: false })).text;
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === 'not_granted') throw new Error('Claude was not allowed for this page. Reload it to be asked again.');
    if (code === 'rate_limited') throw new Error('Your Claude usage limit was reached. Try again later.');
    if (code === 'refused') throw new Error('Claude declined to answer that. Try saying something else.');
    throw new Error('Claude did not answer. Please try again.');
  }
}

async function askClaude(s: State, system: string, turns: Turn[], schema: Schema): Promise<string> {
  // The key belongs to the person using this browser and is sent only to Anthropic.
  const client = new Anthropic({ apiKey: s.claudeKey, dangerouslyAllowBrowser: true });
  try {
    const res = await client.beta.messages.create({
      // If a safety check stops a harmless line, let another Claude model answer it. Haiku has no such fallback.
      ...(s.claudeModel.includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01' as const], fallbacks: 'default' as const }),
      model: s.claudeModel,
      max_tokens: 16000,
      system,
      messages: turns,
      // Low effort keeps a conversation quick.
      output_config: { effort: 'low', format: { type: 'json_schema', schema: jsonSchema(schema) } },
    });
    if (res.stop_reason === 'refusal') throw new Error('Claude declined to answer that. Try saying something else.');
    if (res.stop_reason !== 'end_turn') throw new Error('The answer was incomplete. Please try again.');
    return res.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new Error('Anthropic rejected the API key. Check it in Setup.');
    if (e instanceof Anthropic.NotFoundError) throw new Error(`The model "${s.claudeModel}" was not found. Check it in Setup.`);
    if (e instanceof Anthropic.RateLimitError) throw new Error('Too many requests to Claude. Wait a moment and try again.');
    if (e instanceof Anthropic.APIConnectionError) throw new Error('Could not reach Anthropic. Check your connection.');
    if (e instanceof Anthropic.APIError) throw new Error(`Claude could not answer: ${e.message}`);
    throw e;
  }
}

async function askOpenAi(s: State, system: string, turns: Turn[]): Promise<string> {
  const url = `${s.openaiUrl.replace(/\/+$/, '')}/chat/completions`;
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(s.openaiKey ? { authorization: `Bearer ${s.openaiKey}` } : {}),
      },
      body: JSON.stringify({ model: s.openaiModel, messages: [{ role: 'system', content: system }, ...turns] }),
    });
  } catch {
    throw new Error(`Could not reach ${url}. Is the server running, and does it allow requests from this page?`);
  }
  if (!res.ok) throw new Error(`The AI server answered with an error (${res.status}). Check the address, key and model in Setup.`);
  const data = await res.json();
  return data?.choices?.[0]?.message?.content ?? '';
}
