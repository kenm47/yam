import { Router } from 'express';
import fetch from 'node-fetch';

const router = Router();

const FA_URL = process.env.FUSIONAUTH_URL || 'http://localhost:9011';

const AGENTS = ['Clawdbot', 'Nemo', 'SteveVonAgent', 'WillburBot', 'Neo'];

function envKey(name) {
  return name.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

router.get('/', (req, res) => {
  res.render('agents', { agents: AGENTS, result: null, error: null });
});

router.post('/:name/token', async (req, res) => {
  const { name } = req.params;
  if (!AGENTS.includes(name)) {
    return res.status(404).send('Unknown agent');
  }

  const key = envKey(name);
  const clientId = process.env[`${key}_CLIENT_ID`];
  const clientSecret = process.env[`${key}_CLIENT_SECRET`];

  if (!clientId || !clientSecret) {
    return res.render('agents', {
      agents: AGENTS,
      result: null,
      error: `Agent "${name}" credentials not found. Run scripts/seed-agents.js first.`,
      active: name,
    });
  }

  try {
    const tokenRes = await fetch(`${FA_URL}/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
      }),
    });

    const data = await tokenRes.json();

    if (!tokenRes.ok || !data.access_token) {
      return res.render('agents', {
        agents: AGENTS,
        result: null,
        error: `Token request failed: ${data.error_description || JSON.stringify(data)}`,
        active: name,
      });
    }

    const payload = JSON.parse(
      Buffer.from(data.access_token.split('.')[1], 'base64url').toString('utf8')
    );

    const issuedAt = new Date(payload.iat * 1000).toLocaleString();
    const expiresAt = new Date(payload.exp * 1000).toLocaleString();
    const ttlSeconds = payload.exp - Math.floor(Date.now() / 1000);

    res.render('agents', {
      agents: AGENTS,
      active: name,
      error: null,
      result: {
        agentName: name,
        subject: payload.sub,
        issuedAt,
        expiresAt,
        ttlSeconds,
        scopes: payload.scope || '(none)',
        rawToken: data.access_token,
      },
    });
  } catch (err) {
    res.render('agents', {
      agents: AGENTS,
      result: null,
      error: `Request error: ${err.message}`,
      active: name,
    });
  }
});

export default router;
