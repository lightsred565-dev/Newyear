const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer, WebSocket } = require('ws');
const PORT = Number(process.env.PORT) || 3000;
const root = path.join(__dirname, 'public');
const store = path.join(__dirname, 'drawing.json');
let lines = [];
try { lines = JSON.parse(fs.readFileSync(store, 'utf8')); if (!Array.isArray(lines)) lines = []; } catch {}
const server = http.createServer((req, res) => {
  if (req.url !== '/' && req.url !== '/index.html') { res.writeHead(404); res.end('Not found'); return; }
  fs.readFile(path.join(root, 'index.html'), (err, data) => {
    if (err) { res.writeHead(500); res.end('Server error'); return; }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(data);
  });
});
const wss = new WebSocketServer({ server, maxPayload: 2048 });
let saveTimer;
function save() { fs.writeFile(store, JSON.stringify(lines), err => { if (err) console.error('Could not save drawing:', err.message); }); }
function scheduleSave() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 1000); }
function validPoint(p) { return p && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 0 && p.x <= 1600 && p.y >= 0 && p.y <= 900; }
function validLine(l) { return l && validPoint(l.a) && validPoint(l.b) && /^#[0-9a-fA-F]{6}$/.test(l.ink) && Number.isFinite(l.width) && l.width >= 1 && l.width <= 60; }
wss.on('connection', ws => {
  ws.send(JSON.stringify({ type: 'snapshot', lines }));
  let count = 0; let windowStart = Date.now();
  ws.on('message', raw => {
    let msg; try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type !== 'line' || !validLine(msg.line)) return;
    if (Date.now() - windowStart > 1000) { windowStart = Date.now(); count = 0; }
    if (++count > 120) return;
    const l = msg.line;
    const line = { a: {x:l.a.x,y:l.a.y}, b: {x:l.b.x,y:l.b.y}, ink:l.ink, width:l.width };
    lines.push(line);
    if (lines.length > 25000) lines = lines.slice(-25000);
    const payload = JSON.stringify({type:'line',line});
    for (const peer of wss.clients) if (peer !== ws && peer.readyState === WebSocket.OPEN) peer.send(payload);
    scheduleSave();
  });
});
server.listen(PORT, '0.0.0.0', () => console.log(`New Year multiplayer running at http://localhost:${PORT}`));
process.on('SIGINT', () => { save(); process.exit(0); });
