const USERNAME = /^[a-zA-Z0-9][a-zA-Z0-9_-]{2,19}$/;
const PLAYER_TOKEN = /^[a-f0-9]{64}$/;
const json = (body, status = 200) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store' },
});

async function updateScore(request, db) {
  const body = await request.text();
  if (body.length > 1024) return json({ error: 'Score submission is too large.' }, 413);
  let submission;
  try { submission = JSON.parse(body); } catch { return json({ error: 'Invalid score submission.' }, 400); }
  const { username, token, distance } = submission ?? {};
  if (typeof username !== 'string' || !USERNAME.test(username) ||
      typeof token !== 'string' || !PLAYER_TOKEN.test(token) ||
      !Number.isSafeInteger(distance) || distance < 0 || distance > 100000000) {
    return json({ error: 'Enter a valid username and score.' }, 400);
  }

  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const owner = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const saved = await db.prepare(
    `INSERT INTO scores (username, owner, distance, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(username) DO UPDATE SET
       distance = MAX(scores.distance, excluded.distance),
       updated_at = CASE WHEN excluded.distance > scores.distance THEN excluded.updated_at ELSE scores.updated_at END
     WHERE scores.owner = excluded.owner
     RETURNING username, distance`
  ).bind(username, owner, distance, Date.now()).first();
  return saved ? json(saved) : json({ error: 'That username is taken. Choose another.' }, 409);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/scores') {
      try {
        if (request.method === 'POST') return await updateScore(request, env.DB);
        if (request.method === 'GET') {
          const { results } = await env.DB.prepare(
            'SELECT username, distance FROM scores WHERE distance > 0 ORDER BY distance DESC, updated_at ASC, username ASC LIMIT 50'
          ).all();
          return json({ scores: results });
        }
        return json({ error: 'Method not allowed.' }, 405);
      } catch (error) {
        console.error('Scoreboard request failed', error);
        return json({ error: 'The scoreboard is temporarily unavailable.' }, 503);
      }
    }
    if (url.pathname !== '/') return new Response('Not found', { status: 404 });
    return new Response(page, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  },
};
