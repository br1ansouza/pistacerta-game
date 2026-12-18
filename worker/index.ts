import { z } from 'zod';
import { buildChoices, isChoiceOf } from '@/domain/round/choices';
import { pickFromDeck } from '@/domain/round/deck';
import { describeVehicle, toSafeVehicle, toVehicleIdentity } from '@/domain/vehicle/safe-vehicle';
import { VEHICLES } from '@/generated/vehicles';
import {
  MAX_TOKEN_LENGTH,
  readDeckDigests,
  signDeckToken,
  signRoundToken,
  verifyRoundToken,
} from './round-token';

type RateLimiter = { limit: (options: { key: string }) => Promise<{ success: boolean }> };

type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  ROUND_TOKEN_SECRET?: string;
  ALLOWED_COUNTRIES?: string;
  ROUND_LIMIT?: RateLimiter;
};

const NO_STORE = { 'Cache-Control': 'no-store' } as const;
const DECK_COOKIE_MAX_AGE = 180 * 24 * 60 * 60;

function deckCookieName(kind: string): string {
  return `pc_deck_${kind}`;
}

function deckFromCookie(request: Request, kind: string): string | null {
  const header = request.headers.get('cookie');

  if (!header) {
    return null;
  }

  const wanted = deckCookieName(kind);

  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');

    if (name === wanted && rest.length > 0) {
      return rest.join('=');
    }
  }

  return null;
}

function json(body: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  return Response.json(body, { status, headers: { ...NO_STORE, ...extraHeaders } });
}

function deckCookie(kind: string, deck: string): string {
  return `${deckCookieName(kind)}=${deck}; Path=/; Max-Age=${DECK_COOKIE_MAX_AGE}; SameSite=Lax; Secure; HttpOnly`;
}

const roundSchema = z.object({
  mode: z.enum(['solo', 'duo']).default('solo'),
  kind: z.enum(['car', 'truck', 'motorcycle']).default('car'),
  deck: z.string().max(MAX_TOKEN_LENGTH).nullish().default(null),
});

const revealSchema = z.object({
  token: z.string().min(1).max(MAX_TOKEN_LENGTH),
  choiceId: z.string().min(1).max(120).nullable().default(null),
});

// O maior corpo legítimo é um token de MAX_TOKEN_LENGTH e alguns campos curtos.
const MAX_BODY_BYTES = MAX_TOKEN_LENGTH * 2;

const TOO_LARGE = Symbol('corpo grande demais');

async function readJsonBody(request: Request): Promise<unknown> {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return TOO_LARGE;
  }

  const reader = request.body?.getReader();

  if (!reader) {
    return {};
  }

  const decoder = new TextDecoder();
  let text = '';
  let total = 0;

  for (;;) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    total += value.byteLength;

    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return TOO_LARGE;
    }

    text += decoder.decode(value, { stream: true });
  }

  try {
    return JSON.parse(text + decoder.decode());
  } catch {
    return {};
  }
}

function tooLarge(): Response {
  return json({ error: 'Requisição grande demais' }, 413);
}

async function handleRound(request: Request, secret: string): Promise<Response> {
  const body = await readJsonBody(request);

  if (body === TOO_LARGE) {
    return tooLarge();
  }

  const parsed = roundSchema.safeParse(body);

  if (!parsed.success) {
    return json({ error: 'Requisição inválida' }, 400);
  }

  const { mode, kind, deck } = parsed.data;
  const pool = VEHICLES.filter((vehicle) => vehicle.kind === kind);
  const slugs = pool.map((vehicle) => vehicle.slug);
  const [fromBody, fromCookie] = await Promise.all([
    readDeckDigests(deck, secret, slugs),
    readDeckDigests(deckFromCookie(request, kind), secret, slugs),
  ]);
  const state = fromCookie.seen.length > fromBody.seen.length ? fromCookie : fromBody;
  const picked = pickFromDeck(pool, state.seen);

  if (!picked) {
    return json({ error: 'Nenhum veículo disponível' }, 503);
  }

  const { vehicle } = picked;
  const nextDeck = await signDeckToken(picked.seen, secret, state.carry);

  return json(
    {
      token: await signRoundToken(vehicle.slug, secret),
      deck: nextDeck,
      reshuffled: picked.reshuffled,
      mode,
      clues: toSafeVehicle(vehicle),
      identity: mode === 'duo' ? toVehicleIdentity(vehicle) : null,
      choices: mode === 'solo' ? buildChoices(vehicle, pool) : null,
    },
    200,
    { 'Set-Cookie': deckCookie(kind, nextDeck) },
  );
}

async function handleReveal(request: Request, secret: string): Promise<Response> {
  const body = await readJsonBody(request);

  if (body === TOO_LARGE) {
    return tooLarge();
  }

  const parsed = revealSchema.safeParse(body);

  if (!parsed.success) {
    return json({ error: 'Requisição inválida' }, 400);
  }

  const payload = await verifyRoundToken(parsed.data.token, secret);

  if (!payload) {
    return json({ error: 'Token inválido ou expirado' }, 401);
  }

  const vehicle = VEHICLES.find((entry) => entry.slug === payload.slug);

  if (!vehicle) {
    return json({ error: 'Veículo não encontrado' }, 404);
  }

  return json({
    identity: toVehicleIdentity(vehicle),
    correct: parsed.data.choiceId === null ? null : isChoiceOf(parsed.data.choiceId, vehicle),
  });
}

function handleCredits(): Response {
  const credits = VEHICLES.filter((vehicle) => vehicle.image !== null)
    .map((vehicle) => ({
      vehicle: describeVehicle(vehicle),
      author: vehicle.image?.author ?? null,
      license: vehicle.image?.license ?? null,
      sourceUrl: vehicle.image?.sourceUrl ?? null,
    }))
    .toSorted((a, b) => a.vehicle.localeCompare(b.vehicle));

  return json({ credits });
}

const DEFAULT_COUNTRIES = 'BR';

const BLOCK_PAGE = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>PistaCerta</title>
<style>
  body{margin:0;min-height:100dvh;display:grid;place-items:center;background:#12101a;color:#e8e6f0;
       font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-align:center;padding:2rem}
  h1{font-size:1rem;letter-spacing:.08em;margin:0 0 .75rem}
  p{font-size:.75rem;color:#8e89a6;margin:0;max-width:26rem;line-height:1.6}
</style></head>
<body><div><h1>PISTACERTA</h1>
<p>Este jogo só atende acessos do Brasil.</p></div></body></html>`;

function requestCountry(request: Request): string | null {
  return (request as { cf?: { country?: string } }).cf?.country ?? null;
}

function countryAllowed(request: Request, env: Env): boolean {
  const country = requestCountry(request);

  if (!country) {
    return true;
  }

  return (env.ALLOWED_COUNTRIES ?? DEFAULT_COUNTRIES)
    .split(',')
    .map((entry) => entry.trim().toUpperCase())
    .filter(Boolean)
    .includes(country.toUpperCase());
}

function blocked(pathname: string): Response {
  if (pathname.startsWith('/api/')) {
    return json({ error: 'Acesso permitido apenas do Brasil' }, 403);
  }

  return new Response(BLOCK_PAGE, {
    status: 403,
    headers: { 'content-type': 'text/html; charset=utf-8', ...NO_STORE },
  });
}

async function withinRateLimit(request: Request, env: Env): Promise<boolean> {
  const limiter = env.ROUND_LIMIT;

  if (!limiter) {
    return true;
  }

  const key = request.headers.get('cf-connecting-ip') ?? 'sem-ip';
  const { success } = await limiter.limit({ key });

  return success;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (!countryAllowed(request, env)) {
      return blocked(pathname);
    }

    if (!pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    const secret = env.ROUND_TOKEN_SECRET;

    if (!secret) {
      return json({ error: 'ROUND_TOKEN_SECRET não configurado' }, 500);
    }

    if (pathname === '/api/health') {
      return json({
        ok: true,
        vehicleCount: VEHICLES.length,
        byKind: VEHICLES.reduce<Record<string, number>>((acc, vehicle) => {
          acc[vehicle.kind] = (acc[vehicle.kind] ?? 0) + 1;
          return acc;
        }, {}),
      });
    }

    if (pathname === '/api/credits') {
      return handleCredits();
    }

    if (request.method !== 'POST') {
      return json({ error: 'Método não permitido' }, 405);
    }

    if (!(await withinRateLimit(request, env))) {
      return json({ error: 'Muitas rodadas seguidas. Espere um pouco.' }, 429);
    }

    if (pathname === '/api/round') {
      return handleRound(request, secret);
    }

    if (pathname === '/api/reveal') {
      return handleReveal(request, secret);
    }

    return json({ error: 'Rota não encontrada' }, 404);
  },
};
