#!/usr/bin/env node
// GitHub Actions 또는 로컬(.env) 환경변수에서 FIREBASE_API_KEY를 읽어
// 정적 배포 폴더(dist/)의 firebase-config.js에만 안전하게 주입합니다.
// 시크릿 값은 절대 콘솔에 출력하지 않습니다.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

function loadDotEnvIfPresent() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    const val = line.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry === '.DS_Store') continue;
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

loadDotEnvIfPresent();

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const DEPLOY_ENTRIES = [
  'index.html',
  'tailwind.css',
  'firebase-config.js',
  'firebase-sync.js',
  'pomodoro',
  'menu-picker',
  'guitar-fretboard',
  'guitar-practice'
];

for (const entry of DEPLOY_ENTRIES) {
  const srcPath = path.join(ROOT, entry);
  if (fs.existsSync(srcPath)) {
    copyRecursive(srcPath, path.join(DIST, entry));
  }
}

const configPath = path.join(DIST, 'firebase-config.js');
let configContent = fs.readFileSync(configPath, 'utf8');

const apiKey = (process.env.FIREBASE_API_KEY || '').trim();
if (apiKey) {
  configContent = configContent.replace('__FIREBASE_API_KEY__', apiKey);
  fs.writeFileSync(configPath, configContent, 'utf8');
  console.log('[build] Firebase API key injected into dist/firebase-config.js (value hidden).');
} else {
  console.log('[build] FIREBASE_API_KEY not set — deployed apps will run in local-storage mode.');
}
