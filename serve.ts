// Amberfield Farm — serve.ts
// Tiny static server for local play-testing: serves game/ on localhost:8080
// (Node 22, standard library only). No build step, no dependencies.

import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = 8080;
const GAME_DIR = join(new URL('.', import.meta.url).pathname, 'game');
// The file served for a bare directory request.
const DEFAULT_FILE = 'index.html';

// Content types for the files the game actually serves.
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname);
  const rel = normalize(urlPath).replace(/^(\.\.[\/\\])+/, '').replace(/^\/+/, '');
  const filePath = join(GAME_DIR, rel === '' ? DEFAULT_FILE : rel);
  if (!filePath.startsWith(GAME_DIR) || !existsSync(filePath)) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found\n');
    return;
  }
  const ext = extname(filePath).toLowerCase();
  res.writeHead(200, { 'content-type': MIME_TYPES[ext] || 'application/octet-stream' });
  res.end(readFileSync(filePath));
});

server.listen(PORT, () => {
  console.log('Amberfield Farm at http://localhost:' + PORT + '/');
});
