// Laver billederne til reserven uden 3D (images/spil/kort/flad-<årstid>.webp og flad-hoej-<årstid>.webp) og skriver, hvor stederne står på dem (flad-data.json).
// Kør med en lokal server i repoets rod (python3 -m http.server 8765) og Playwright: node spil/kort/flad-billeder.js. Byg bagefter med sh byg.sh.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), ud = {};
  for (const tid of ['sommer', 'vinter', 'foraar', 'efteraar']) for (const [navn, w, h] of [['flad', 1600, 900], ['flad-hoej', 740, 1600]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.goto('http://127.0.0.1:8765/univers.html?proeve&dag&aarstid=' + tid);
    await p.waitForFunction(() => document.body.classList.contains('klar'), null, { timeout: 120000 });
    const r = await p.evaluate(() => { window.proeveUnivers.landet(); window.proeve.tegn(20); window.proeveUnivers.flyt(); return { png: document.getElementById('kort').toDataURL('image/png'), steder: Object.fromEntries(window.proeveUnivers.STEDER.map(s => [s.sted, [+(s.x / innerWidth).toFixed(4), +(s.y / innerHeight).toFixed(4)]])) }; });
    const png = path.join(__dirname, navn + '.png'); fs.writeFileSync(png, Buffer.from(r.png.split(',')[1], 'base64'));
    execFileSync('python3', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], quality=82, method=6)', png, path.join(__dirname, '../../images/spil/kort', navn + '-' + tid + '.webp')]); fs.unlinkSync(png);
    ud[navn] = { b: w, h, steder: r.steder }; await p.close();
  }
  fs.writeFileSync(path.join(__dirname, 'flad-data.json'), JSON.stringify(ud));
  await b.close(); console.log('skrev otte billeder (flad og flad-hoej for hver årstid) og flad-data.json');
})();
