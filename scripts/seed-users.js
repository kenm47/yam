#!/usr/bin/env node
import fetch from 'node-fetch';

const FA_URL = process.env.FUSIONAUTH_URL || 'http://localhost:9011';
const API_KEY = process.env.FUSIONAUTH_API_KEY || 'demo-api-key-do-not-use-in-production';
const APP_ID = process.env.FUSIONAUTH_APPLICATION_ID || 'e9fdb985-9173-4e01-9d73-ac2d60d1dc8e';

const users = [
  { name: 'Marcus Chen',      email: 'marcus.chen@example.com' },
  { name: 'Priya Sharma',     email: 'priya.sharma@example.com' },
  { name: 'Elena Voss',       email: 'elena.voss@example.com' },
  { name: 'James Okoro',      email: 'james.okoro@example.com' },
  { name: 'Sofia Reyes',      email: 'sofia.reyes@example.com' },
  { name: 'Liam Fitzgerald',  email: 'liam.fitzgerald@example.com' },
  { name: 'Aiko Tanaka',      email: 'aiko.tanaka@example.com' },
  { name: 'David Petrov',     email: 'david.petrov@example.com' },
  { name: 'Nadia El-Amin',    email: 'nadia.elamin@example.com' },
  { name: 'Ryan Gallagher',   email: 'ryan.gallagher@example.com' },
  { name: 'Camille Dubois',   email: 'camille.dubois@example.com' },
  { name: 'Omar Hassan',      email: 'omar.hassan@example.com' },
  { name: 'Tessa Lindqvist',  email: 'tessa.lindqvist@example.com' },
  { name: 'Andre Williams',   email: 'andre.williams@example.com' },
  { name: 'Mei-Ling Wu',      email: 'meiling.wu@example.com' },
  { name: 'Carlos Medina',    email: 'carlos.medina@example.com' },
  { name: 'Hannah Brennan',   email: 'hannah.brennan@example.com' },
  { name: 'Yusuf Diallo',     email: 'yusuf.diallo@example.com' },
  { name: 'Rachel Stein',     email: 'rachel.stein@example.com' },
  { name: 'Kai Nakamura',     email: 'kai.nakamura@example.com' },
  { name: 'Isabella Conti',   email: 'isabella.conti@example.com' },
  { name: 'Ethan Morales',    email: 'ethan.morales@example.com' },
  { name: 'Zara Patel',       email: 'zara.patel@example.com' },
  { name: 'Oliver Krause',    email: 'oliver.krause@example.com' },
  { name: 'Fatima Al-Rashid', email: 'fatima.alrashid@example.com' },
  { name: 'Ben Townsend',     email: 'ben.townsend@example.com' },
  { name: 'Lucia Ferreira',   email: 'lucia.ferreira@example.com' },
  { name: 'Derek Chang',      email: 'derek.chang@example.com' },
  { name: 'Nina Kowalski',    email: 'nina.kowalski@example.com' },
  { name: 'Sam Okafor',       email: 'sam.okafor@example.com' },
];

function randomAge() {
  return Math.floor(Math.random() * 44) + 22; // 22–65
}

async function seedUser(user) {
  const [firstName, ...rest] = user.name.split(' ');
  const lastName = rest.join(' ');

  const body = {
    user: {
      email: user.email,
      fullName: user.name,
      firstName,
      lastName,
      password: 'password',
      data: { age: randomAge() },
    },
    registration: {
      applicationId: APP_ID,
    },
    sendSetPasswordEmail: false,
    skipVerification: true,
  };

  const res = await fetch(`${FA_URL}/api/user/registration`, {
    method: 'POST',
    headers: {
      'Authorization': API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (res.ok) {
    console.log(`✓ Created ${user.name} (age ${body.user.data.age})`);
  } else if (res.status === 400 && data.fieldErrors?.['user.email']) {
    console.log(`~ Skipped ${user.name} — already exists`);
  } else {
    console.error(`✗ Failed ${user.name}:`, JSON.stringify(data, null, 2));
  }
}

console.log(`Seeding ${users.length} users into FusionAuth at ${FA_URL}...\n`);

for (const user of users) {
  await seedUser(user);
}

console.log('\nDone.');
