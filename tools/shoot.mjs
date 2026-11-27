// Captures the screenshots listed in shots.json from the running game through the
// Chrome DevTools Protocol: a 1280x720 viewport, real WebGL renders, saved as JPEG.
// Usage: node serve.ts --port 8093 &  node tools/shoot.mjs 8093 [outDir]
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const CHROME = process.env.CHROME || '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const port = Number(process.argv[2] || 8093);
const outDir = process.argv[3] || new URL('../screenshots/', import.meta.url).pathname;
const shots = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));
mkdirSync(outDir, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const dbg = 9300 + (port % 100);

const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
  `--remote-debugging-port=${dbg}`, `--user-data-dir=/tmp/shoot-profile-${process.pid}`, '--window-size=1280,720', 'about:blank'], { stdio: 'ignore' });

let ws; let id = 0; const pending = new Map(); const logs = [];
function send(method, params = {}) {
  const n = ++id;
  ws.send(JSON.stringify({ id: n, method, params }));
  return new Promise((res) => pending.set(n, res));
}
try {
  let target;
  for (let i = 0; i < 40 && !target; i++) { try { target = (await (await fetch(`http://127.0.0.1:${dbg}/json/list`)).json()).find((t) => t.type === 'page'); } catch { await wait(300); } }
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { pending.get(d.id)(d.result || d.error); pending.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(d.params.exceptionDetails).slice(0, 400));
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') logs.push('ERR ' + JSON.stringify(d.params.args).slice(0, 300));
    if (d.method === 'Network.requestWillBeSent' && !d.params.request.url.startsWith(`http://localhost:${port}`) && !d.params.request.url.startsWith('data:')) logs.push('NET ' + d.params.request.url);
  };
  await send('Runtime.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true }); await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
  for (const s of shots) {
    await send('Page.navigate', { url: `http://localhost:${port}/${s.query}` });
    let ready = false;
    for (let i = 0; i < (Number(process.env.WAITN)||120) && !ready; i++) { await wait(250); const r = await send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true }); ready = r?.result?.value === true; }
    await wait(400);
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: s.quality || 88 });
    writeFileSync(`${outDir}/${s.name}`, Buffer.from(shot.data, 'base64'));
    console.log(s.name, ready ? "ok" : "NOT READY", logs.splice(0).join(" | "));
  }
  console.log(logs.length ? logs.join('\n') : 'console: clean, network: local only');
} finally { chrome.kill('SIGKILL'); }
