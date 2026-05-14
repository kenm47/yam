import { Router } from 'express';
import fetch from 'node-fetch';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

const FA_URL = process.env.FUSIONAUTH_URL || 'http://localhost:9011';
const CLIENT_ID = process.env.FUSIONAUTH_CLIENT_ID;
const CLIENT_SECRET = process.env.FUSIONAUTH_CLIENT_SECRET;
const APP_URL = process.env.APP_URL || 'http://localhost:3000';
const REDIRECT_URI = `${APP_URL}/oauth-callback`;

router.get('/login', (req, res) => {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'openid profile email',
  });
  res.redirect(`${FA_URL}/oauth2/authorize?${params}`);
});

router.get('/oauth-callback', async (req, res) => {
  const { code, error } = req.query;

  if (error || !code) {
    return res.redirect('/');
  }

  try {
    const tokenRes = await fetch(`${FA_URL}/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        code,
      }),
    });

    const tokens = await tokenRes.json();

    if (!tokenRes.ok || !tokens.id_token) {
      console.error('Token exchange failed:', tokens);
      return res.redirect('/');
    }

    const payload = JSON.parse(
      Buffer.from(tokens.id_token.split('.')[1], 'base64url').toString('utf8')
    );

    const guessedAge = Math.floor(Math.random() * 51) + 20;

    req.session.user = {
      name: payload.fullName || payload.name || payload.email,
      age: payload.age ?? null,
      guessedAge,
      email: payload.email,
    };

    res.redirect('/profile');
  } catch (err) {
    console.error('OAuth callback error:', err);
    res.redirect('/');
  }
});

router.get('/profile', requireAuth, (req, res) => {
  res.render('profile', { user: req.session.user });
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    const params = new URLSearchParams({
      client_id: CLIENT_ID,
      post_logout_redirect_uri: APP_URL,
    });
    res.redirect(`${FA_URL}/oauth2/logout?${params}`);
  });
});

export default router;
