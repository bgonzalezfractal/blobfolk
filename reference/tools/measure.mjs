// node measure.mjs <page.html>   GPU time per frame of a single-shader page (gota, ronda-light). readPixels forces the GPU to finish.
import { resolve } from 'node:path';
import { chromium } from 'playwright';
const page = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
for (const size of [480, 240, 64]) {
  const tab = await browser.newPage({ viewport: { width: size, height: size } });
  await tab.goto(`file://${resolve(page)}?dpr=2`);
  await tab.waitForFunction(() => document.title === 'listo');
  const ms = await tab.evaluate(() => {
    const px = new Uint8Array(4), n = 40, t = performance.now();
    for (let i = 0; i < n; i++) { u('rz', i * 0.002); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
    return (performance.now() - t) / n;
  });
  console.log(`${size}px at 2x: ${ms.toFixed(1)} ms per frame`);
  await tab.close();
}
setTimeout(() => process.exit(0), 300);
browser.close();
