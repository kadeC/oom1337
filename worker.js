// OOM // 1337 — Cloudflare Worker + Global D1 Leaderboard API

const ALLOWED_SECTORS = new Set(['SEC-01', 'SEC-02', 'SEC-03', 'SEC-04', 'SEC-05']);
const MAX_SCORE = 50_000_000;
const TOP_LIMIT = 8;
const UPSTREAM_HTML_URL =
  'https://raw.githubusercontent.com/kadeC/oom1337/main/public/index.html';

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
    },
  });
}

function sanitizeHandle(raw) {
  const cleaned = String(raw ?? 'SRE')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 3);
  return (cleaned || 'SRE').padEnd(3, 'X');
}

function sanitizeSector(raw) {
  const s = String(raw ?? 'SEC-01').toUpperCase().trim().slice(0, 8);
  if (ALLOWED_SECTORS.has(s) || /^L([2-9]|[1-9]\d)-S[1-5]$/.test(s)) {
    return s;
  }
  return 'SEC-01';
}

async function getTopScores(db) {
  const { results } = await db
    .prepare(
      `SELECT id, handle, score, sector, kills, racks, god_mode AS godMode, created_at AS createdAt
       FROM scores
       ORDER BY score DESC, created_at ASC
       LIMIT ?`
    )
    .bind(TOP_LIMIT)
    .all();
  return results || [];
}

async function serveGameHtml(request, env, ctx) {
  // Primary path when deployed via wrangler with Workers Assets bound
  if (env.ASSETS) {
    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set('Cache-Control', 'no-cache');
    return new Response(res.body, { status: res.status, headers });
  }

  // Edge-cached fallback serving public/index.html directly from the GitHub repo
  const cache = caches.default;
  const cacheKey = new Request(UPSTREAM_HTML_URL, { method: 'GET' });
  const cached = await cache.match(cacheKey);
  if (cached) {
    const headers = new Headers(cached.headers);
    headers.set('Cache-Control', 'no-cache');
    return new Response(cached.body, { status: 200, headers });
  }

  const upstream = await fetch(UPSTREAM_HTML_URL, {
    headers: { 'User-Agent': 'oom1337-cloudflare-worker' },
  });
  if (!upstream.ok) {
    console.error(JSON.stringify({ event: 'upstream_html_error', status: upstream.status }));
    return new Response('503 Service Unavailable — Cold Aisle HTML unreachable', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const [forCache, forClient] = upstream.body.tee();
  const cacheHeaders = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'public, max-age=300',
  });
  ctx.waitUntil(cache.put(cacheKey, new Response(forCache, { status: 200, headers: cacheHeaders })));

  return new Response(forClient, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
    },
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Global cross-device leaderboard API (Cloudflare D1)
    if (url.pathname === '/api/leaderboard') {
      if (!env.DB) {
        return jsonResponse({ ok: false, error: 'Leaderboard database not bound' }, 503);
      }

      if (request.method === 'GET') {
        try {
          const scores = await getTopScores(env.DB);
          return jsonResponse({ ok: true, scores });
        } catch (err) {
          console.error(JSON.stringify({ event: 'leaderboard_get_error', message: String(err) }));
          return jsonResponse({ ok: false, error: 'Failed to load leaderboard' }, 500);
        }
      }

      if (request.method === 'POST') {
        try {
          const body = await request.json();
          const handle = sanitizeHandle(body?.handle);
          const score = Math.floor(Number(body?.score));
          const sector = sanitizeSector(body?.sector);
          const kills = Math.max(0, Math.min(100_000, Math.floor(Number(body?.kills) || 0)));
          const racks = Math.max(0, Math.min(10_000, Math.floor(Number(body?.racks) || 0)));
          const godMode = body?.godMode ? 1 : 0;

          if (!Number.isFinite(score) || score <= 0 || score > MAX_SCORE) {
            return jsonResponse({ ok: false, error: 'Invalid score' }, 400);
          }

          const insertRes = await env.DB
            .prepare(
              `INSERT INTO scores (handle, score, sector, kills, racks, god_mode)
               VALUES (?, ?, ?, ?, ?, ?)`
            )
            .bind(handle, score, sector, kills, racks, godMode)
            .run();

          const insertedId = insertRes.meta?.last_row_id ?? null;

          await env.DB
            .prepare(
              `DELETE FROM scores
               WHERE id NOT IN (
                 SELECT id FROM scores ORDER BY score DESC, created_at ASC LIMIT 100
               )`
            )
            .run();

          const scores = await getTopScores(env.DB);
          const rankIdx = insertedId !== null ? scores.findIndex((s) => s.id === insertedId) : -1;

          console.log(
            JSON.stringify({
              event: 'leaderboard_score_saved',
              handle,
              score,
              sector,
              kills,
              racks,
              godMode,
              rank: rankIdx >= 0 ? rankIdx + 1 : null,
            })
          );

          return jsonResponse({
            ok: true,
            insertedId,
            rank: rankIdx >= 0 ? rankIdx + 1 : null,
            scores,
          });
        } catch (err) {
          console.error(JSON.stringify({ event: 'leaderboard_post_error', message: String(err) }));
          return jsonResponse({ ok: false, error: 'Failed to save score' }, 400);
        }
      }

      return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
    }

    if (url.pathname === '/' || url.pathname === '/index.html') {
      return serveGameHtml(request, env, ctx);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('404 Not Found', { status: 404 });
  },
};
