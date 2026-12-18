// Optional real REST server for CampusFind (plain Node.js, no extra packages).
//
//   npm run server            -> http://localhost:4000
//
// It uses the SAME router as the app's built-in demo server (src/api/router.js)
// and saves data to server/db.json. To make the app use it, create a file `.env.local`:
//   EXPO_PUBLIC_API_URL=http://<your-computer-LAN-IP>:4000
// then restart `npx expo start`.

import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { handleRequest } from '../src/api/router.js';
import { createSeedItems } from '../src/api/seed.js';

const PORT = Number(process.env.PORT ?? 4000);
const DB_FILE = join(dirname(fileURLToPath(import.meta.url)), 'db.json');

let db = existsSync(DB_FILE) ? JSON.parse(readFileSync(DB_FILE, 'utf8')) : createSeedItems();

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

const server = createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.writeHead(204).end();

  try {
    const body = ['POST', 'PATCH'].includes(req.method) ? await readBody(req) : null;
    const result = handleRequest(db, req.method, req.url, body);
    if (result.db !== db) {
      db = result.db;
      writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }
    console.log(`${req.method} ${req.url} -> ${result.status}`);
    res.writeHead(result.status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result.body));
  } catch (error) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: error.message }));
  }
});

server.listen(PORT, process.env.HOST || "127.0.0.1", () => console.log(`CampusFind API running on http://localhost:${PORT}`));
