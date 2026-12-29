// Opens a page in the Chrome (or Edge, or Chromium) that is already installed and takes pictures of it. No packages needed.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

function find() {
  const { env, platform } = process;
  if (env.CHROME_PATH) return env.CHROME_PATH;
  const mac = ['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser'].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`);
  const windows = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean).flatMap((d) => [join(d, 'Google/Chrome/Application/chrome.exe'), join(d, 'Microsoft/Edge/Application/msedge.exe')]);
  const linux = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].flatMap((n) => (env.PATH ?? '').split(delimiter).map((d) => join(d, n)));
  const found = (platform === 'darwin' ? mac : platform === 'win32' ? windows : linux).find((f) => existsSync(f));
  if (!found) throw new Error('This needs Chrome, Edge or Chromium. If it is in an unusual place, set CHROME_PATH');
  return found;
}

export async function browser() {
  const dir = mkdtempSync(join(tmpdir(), 'blobfolk-chrome-'));
  const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--no-default-browser-check', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--window-size=1320,900', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : []), 'about:blank'];
  const child = spawn(find(), args, { stdio: ['ignore', 'ignore', 'pipe'] });
  const close = async () => { if (child.exitCode === null) { const gone = new Promise((r) => child.once('exit', r)); child.kill(); await Promise.race([gone, new Promise((r) => setTimeout(r, 3000))]); } rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); };
  try {
    const url = await new Promise((ok, no) => { let text = ''; const late = setTimeout(() => no(new Error('The browser did not start in 20 seconds')), 20000); child.on('error', no); child.on('exit', () => no(new Error(`The browser closed: ${text.slice(-300)}`))); child.stderr.on('data', (d) => { text += d; const m = /DevTools listening on (ws:\S+)/.exec(text); if (m) { clearTimeout(late); ok(m[1]); } }); });
    const ws = new WebSocket(url), waiting = new Map(), errors = []; let id = 0;
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = () => no(new Error('Could not talk to the browser')); });
    const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++id, { ok, no }); ws.send(JSON.stringify({ id, method, params, sessionId })); });
    let loaded = () => {};
    ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.no(new Error(m.error.message)); else w.ok(m.result); } else if (m.method === 'Page.loadEventFired') loaded(); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' ')); };
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }), { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const page = (m, p) => send(m, p, sessionId);
    await page('Page.enable'); await page('Runtime.enable');
    return {
      errors, close,
      async open(address) { const done = new Promise((r) => { loaded = r; }); await page('Page.navigate', { url: address }); await done; },
      async run(expression) { const r = await page('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception?.description ?? r.exceptionDetails.text).split('\n')[0].replace(/^Error: /, '')); return r.result.value; },
      async picture() { const { result } = await page('Runtime.evaluate', { expression: "(document.getElementById('r') ?? document.documentElement).getBoundingClientRect().height", returnByValue: true }); const { data } = await page('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: 1320, height: Math.ceil(result.value), scale: 1 } }); return Buffer.from(data, 'base64'); },
    };
  } catch (e) { await close(); throw e; }
}
