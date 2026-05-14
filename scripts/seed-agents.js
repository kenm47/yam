#!/usr/bin/env node
/**
 * Creates 5 AI Agent entities in FusionAuth and writes their
 * client_id + client_secret into the project .env file.
 *
 * Run AFTER FusionAuth is up and kickstart has completed.
 */
import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENV_PATH = path.join(__dirname, '..', '.env');

const FA_URL = process.env.FUSIONAUTH_URL || 'http://localhost:9011';
const API_KEY = process.env.FUSIONAUTH_API_KEY || 'demo-api-key-do-not-use-in-production';
const ENTITY_TYPE_ID = process.env.FUSIONAUTH_ENTITY_TYPE_ID || 'b6a43e15-cb28-4e2d-9a3d-a0d5e88d47ff';

const AGENTS = ['Clawdbot', 'Nemo', 'SteveVonAgent', 'WillburBot', 'Neo'];

function envKey(name) {
  return name.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

async function createAgent(name) {
  const createRes = await fetch(`${FA_URL}/api/entity`, {
    method: 'POST',
    headers: {
      'Authorization': API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      entity: {
        name,
        type: { id: ENTITY_TYPE_ID },
      },
    }),
  });

  const createData = await createRes.json();

  if (!createRes.ok) {
    if (createRes.status === 400) {
      console.log(`~ ${name} may already exist, skipping creation`);
      return null;
    }
    throw new Error(`Failed to create ${name}: ${JSON.stringify(createData)}`);
  }

  const entityId = createData.entity.id;
  const clientId = createData.entity.clientId;

  const secretRes = await fetch(`${FA_URL}/api/entity/${entityId}/secret`, {
    method: 'POST',
    headers: { 'Authorization': API_KEY },
  });

  const secretData = await secretRes.json();

  if (!secretRes.ok) {
    throw new Error(`Failed to get secret for ${name}: ${JSON.stringify(secretData)}`);
  }

  return {
    name,
    entityId,
    clientId,
    clientSecret: secretData.secret,
  };
}

function updateEnvFile(entries) {
  let content = '';
  if (fs.existsSync(ENV_PATH)) {
    content = fs.readFileSync(ENV_PATH, 'utf8');
  }

  for (const { name, clientId, clientSecret } of entries) {
    const key = envKey(name);
    const idLine = `${key}_CLIENT_ID=${clientId}`;
    const secretLine = `${key}_CLIENT_SECRET=${clientSecret}`;

    const idPattern = new RegExp(`^${key}_CLIENT_ID=.*$`, 'm');
    const secretPattern = new RegExp(`^${key}_CLIENT_SECRET=.*$`, 'm');

    if (idPattern.test(content)) {
      content = content.replace(idPattern, idLine);
    } else {
      content += `\n${idLine}`;
    }

    if (secretPattern.test(content)) {
      content = content.replace(secretPattern, secretLine);
    } else {
      content += `\n${secretLine}`;
    }
  }

  fs.writeFileSync(ENV_PATH, content.trimStart());
  console.log(`\n.env updated at ${ENV_PATH}`);
}

console.log(`Creating ${AGENTS.length} agent entities in FusionAuth at ${FA_URL}...\n`);

const created = [];
for (const name of AGENTS) {
  try {
    const agent = await createAgent(name);
    if (agent) {
      console.log(`✓ ${name}  client_id=${agent.clientId}`);
      created.push(agent);
    }
  } catch (err) {
    console.error(`✗ ${err.message}`);
  }
}

if (created.length > 0) {
  updateEnvFile(created);
}

console.log('\nDone. Restart your app container to pick up the new credentials.');
