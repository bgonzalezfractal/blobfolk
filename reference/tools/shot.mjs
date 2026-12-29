// node shot.mjs <out.png> <page.html> "<query>" [size]   e.g. node shot.mjs gota.png ../gota/index.html "m=1&br=1&w=1" 800
import { resolve } from 'node:path';
import { chromium } from 'playwright';
const [, , out, page, query = '', size = '700'] = process.argv;
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
const tab = await browser.newPage({ viewport: { width: +size, height: +size } });
tab.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 400)));
await tab.goto(`file://${resolve(page)}?dpr=1.5&${query}`);
await tab.waitForFunction(() => document.title === 'listo', { timeout: 30000 });
await tab.screenshot({ path: out, omitBackground: true });
setTimeout(() => process.exit(0), 300);
browser.close();
