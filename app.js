// File: app.js
// Wrapper for Phusion Passenger (Serv00 public_nodejs)
// Tries to require a Several possible entry points in order:
// 1. ./index.js (compiled at repo root)
// 2. ./dist/index.js (compiled output)
// 3. ./src/index.ts via `tsx/register` (if `tsx` is installed)
// If none of the above succeed, a small fallback HTTP server will run
// so Passenger can report the process is alive and you can see the error logs.

function tryRequire(path) {
  try {
    require(path);
    console.log(`Loaded application from ${path}`);
    return true;
  } catch (err) {
    console.error(`Failed to load ${path}:`, err && err.message ? err.message : err);
    return false;
  }
}

(async () => {
  // 1) try root index.js
  if (tryRequire('./index.js')) return;

  // 2) try dist/index.js
  if (tryRequire('./dist/index.js')) return;

  // 3) try to use tsx register to load TypeScript directly (requires `tsx` in node_modules)
  try {
    // `tsx` exposes a register hook when required as 'tsx/register'
    // If unavailable this will throw and fall through to fallback server.
    require('tsx/register');
    if (tryRequire('./src/index.ts')) return;
  } catch (e) {
    console.error('Unable to use tsx/register to load TypeScript entry:', e && e.message ? e.message : e);
  }

  // If we reached here, none of the entry points could be loaded.
  // Start a simple HTTP server so Passenger has a listening process.
  const http = require('http');
  const port = process.env.PORT ? Number(process.env.PORT) : 3000;
  const server = http.createServer(function (req, res) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('WA Gateway failed to start. Check application logs for details.');
  });
  server.listen(port, () => {
    console.error(`Fallback server running on port ${port}. Application failed to start.`);
  });
})();
