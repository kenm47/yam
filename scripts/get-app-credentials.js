#!/usr/bin/env node
/**
 * Fetches the auth-demo application's client_id and client_secret from
 * FusionAuth and prints .env lines ready to paste (or copy into .env).
 *
 * Run once after `docker compose up -d` and before seed scripts.
 */
import fetch from 'node-fetch';

const FA_URL = process.env.FUSIONAUTH_URL || 'http://localhost:9011';
const API_KEY = process.env.FUSIONAUTH_API_KEY || 'demo-api-key-do-not-use-in-production';
const APP_ID = 'e9fdb985-9173-4e01-9d73-ac2d60d1dc8e';

const res = await fetch(`${FA_URL}/api/application/${APP_ID}`, {
  headers: { 'Authorization': API_KEY },
});

if (!res.ok) {
  console.error('Failed to fetch application:', res.status, await res.text());
  process.exit(1);
}

const { application } = await res.json();
const { clientId, clientSecret } = application.oauthConfiguration;

console.log('\nAdd these lines to your .env file:\n');
console.log(`FUSIONAUTH_CLIENT_ID=${clientId}`);
console.log(`FUSIONAUTH_CLIENT_SECRET=${clientSecret}`);
console.log('');
