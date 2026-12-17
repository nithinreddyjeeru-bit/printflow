const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const types = { '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml' };
const port = Number(process.env.PORT) || 3000;
http.createServer((request,response) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); } catch { response.writeHead(400).end('Bad request'); return; }
  const target = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  if (!target.startsWith(root + path.sep)) { response.writeHead(403).end('Forbidden'); return; }
  fs.readFile(target, (error, data) => { if (error) { response.writeHead(404).end('Not found'); return; } response.writeHead(200, { 'Content-Type':types[path.extname(target)] || 'application/octet-stream' }); response.end(data); });
}).listen(port, '127.0.0.1', () => console.log(`PrintFlow is running at http://localhost:${port}`));
