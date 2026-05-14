# YAM is a markup language, except it's not because it's a tuber

Introduction
------------

The yam language enables people who are sick of YAML to comfortably write 
in a markup language they're familiar with. Except instead of writing
markup, they can just, you know, yam it out.


Compatibility
-------------

The yam language is compatible with raw, baked, and fried yams.
Please don't boil yam.


Installation and usage
----------------------

1) Purchase yam
2) Consume yam
3) Profit

API documentation
-----------------

Don't API, just enjoy your yam.

Also APIs for yams? Seems tuber determined at some future date.

License
-------

The yam language is licensed under the Apache License 2.0. Please see the LICENSE file for details.


Example
-------

mmmmm.....


---

## Auth Demo App

A local demo app showcasing [FusionAuth](https://fusionauth.io) with human users and AI agent authentication.

### What it does

- 30 human users log in via OAuth2 Authorization Code flow
- After login, each user sees their **name**, **real age**, and the computer's **random guess** at their age
- 5 AI agent profiles (Clawdbot, Nemo, SteveVonAgent, WillburBot, Neo) authenticate via **OAuth2 Client Credentials** (machine-to-machine)

### Prerequisites

- Docker and Docker Compose
- Node.js 20+

### Quick start

**1. Start FusionAuth**

```bash
docker compose up -d
```

Wait ~60 seconds for FusionAuth to finish its first-boot kickstart setup.

**2. Copy and populate .env**

```bash
cp .env.example .env
```

Fetch the auto-generated OAuth2 credentials:

```bash
node scripts/get-app-credentials.js
```

Paste the printed `FUSIONAUTH_CLIENT_ID` and `FUSIONAUTH_CLIENT_SECRET` into `.env`.

**3. Seed human users**

```bash
cd scripts
node seed-users.js
```

This creates all 30 users with password `password` and a randomly assigned age.

**4. Seed agent entities**

```bash
node seed-agents.js
```

This creates the 5 AI agent entities and writes their credentials into `.env`.

**5. Install app dependencies and start**

```bash
cd app
npm install
node server.js
```

Or with Docker (rebuilds the image after seeding):

```bash
docker compose up --build app
```

**6. Open the app**

- Human login: http://localhost:3000
- Agent panel: http://localhost:3000/agents
- FusionAuth admin: http://localhost:9011 (set up admin account on first visit)

### User passwords

All 30 demo users share the password: `password`

### Project layout

```
├── docker-compose.yml       FusionAuth + PostgreSQL
├── kickstart/
│   └── kickstart.json       Auto-configures FusionAuth on first boot
├── app/
│   ├── server.js            Express entry point
│   ├── routes/
│   │   ├── auth.js          /login  /oauth-callback  /logout  /profile
│   │   └── agents.js        /agents  /agents/:name/token
│   └── views/               EJS templates
└── scripts/
    ├── get-app-credentials.js   Prints client_id/secret for .env
    ├── seed-users.js            Creates 30 human users
    └── seed-agents.js           Creates 5 agent entities
```
