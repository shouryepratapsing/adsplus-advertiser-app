'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const login = fs.readFileSync('src/main.js', 'utf8');
const loginHtml = fs.readFileSync('index.html', 'utf8');
const dashboardGate = fs.readFileSync('dashboard/index.html', 'utf8');
const dashboardApp = fs.readFileSync('dashboard/app.js', 'utf8');

test('Studio uses the canonical Ads+ Better Auth API', () => {
  assert.match(login, /https:\/\/api\.adsplusprof\.me/);
  assert.match(login, /\$\{AUTH_URL\}\/get-session/);
  assert.match(login, /\$\{AUTH_URL\}\/sign-out/);
});

test('email sign-in and sign-up use credentialed requests', () => {
  assert.match(login, /sign-in\/email/);
  assert.match(login, /sign-up\/email/);
  assert.match(login, /credentials:\s*"include"/);
  assert.match(login, /callbackURL:\s*window\.location\.origin\s*\+\s*window\.location\.pathname/);
});

test('Google sign-in returns to the Studio origin', () => {
  assert.match(login, /sign-in\/social/);
  assert.match(login, /provider:\s*"google"/);
  assert.match(login, /callbackURL:\s*window\.location\.href/);
});

test('TOTP challenge is completed before opening the dashboard', () => {
  assert.match(loginHtml, /id="totpCode"/);
  assert.match(login, /two-factor\/verify-totp/);
  assert.match(login, /await getSessionUser\(\)/);
  assert.match(login, /twoFactorRedirect/);
  assert.ok(login.includes(String.raw`if (!/^\\d{6,8}$/.test(code)) {`));
});

test('dashboard independently verifies the same server session', () => {
  assert.match(dashboardGate, /\/api\/auth\/get-session/);
  assert.match(dashboardGate, /credentials\s*:\s*"include"/);
  assert.match(dashboardGate, /session\.user/);
});

test('dashboard sign-out revokes the server session', () => {
  assert.match(dashboardApp, /AUTH\s*\+\s*"\/sign-out"/);
  assert.match(dashboardApp, /credentials\s*:\s*"include"/);
});

test('no browser localStorage token persistence is introduced', () => {
  assert.doesNotMatch(login, /localStorage\.(?:setItem|getItem)\([^\n]*(?:token|auth)/i);
});
