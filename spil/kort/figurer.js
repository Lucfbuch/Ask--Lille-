// Tegner Askør og Lilleørs stillinger til kortet (ved hulen) med de levende led fra spil-faelles.js og samler dem på ét ark:
// images/spil/kort/figurer.webp, 6 x 4 felter på 256 x 320 punkter. De to øverste rækker er Askør, de to nederste Lilleør. Rækkefølgen står i STILLINGER.
// Kør: node spil/kort/figurer.js   (kræver en server på port 8765 i repoets mappe, Playwright og Python med Pillow)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const UD = path.join(__dirname, '../../images/spil/kort/figurer.webp');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('FEJL', e.message)); await p.goto('http://127.0.0.1:8765/led-proeve.html?vis=hvile'); await p.waitForSelector('body.klar');
  const url = await p.evaluate(() => {
    const { figur } = SpilFaelles, FW = 256, FH = 320, Z = .178, X = 128, Y = 206, cv = document.createElement('canvas'); cv.width = FW * 6; cv.height = FH * 4; const c = cv.getContext('2d');
    // [hvad figuren gør, hvor mange sekunder der går, før billedet tages]
    const STILLINGER = [[g => {}, .6], [g => { g.lukker = 9; }, .5], [g => { g.vink = 9; g.snak = 9; }, .5], [g => { g.vink = 9; }, .72], [g => { g.snak = 9; g.haeld = .05; }, .42], [g => { g.hold = true; g.haeld = -.08; g.glad = 9; }, 1],
      [(g, k, x, y) => { g.peg = [x + (k === 'a' ? 260 : -260), y - 90]; g.kig = [k === 'a' ? .9 : -.9, -.1]; g.snak = 9; }, .9], [g => { g.jubel(true, 2.2); }, .1], [g => { g.jubel(true, 2.2); }, .36], [g => { g.gys(2); }, .3], [g => { g.glad = 9; g.haeld = -.06; g.kig = [0, -.6]; }, .7], [(g, k) => { g.kig = [k === 'a' ? 1 : -1, .3]; g.haeld = k === 'a' ? .09 : -.09; }, .9]];
    ['a', 'l'].forEach((k, r) => STILLINGER.forEach(([f, sek], i) => { const g = figur(k), x = (i % 6) * FW + X, y = (r * 2 + Math.floor(i / 6)) * FH + Y; g.led = g.ben = true; g.tid = 2; for (let n = 0; n < 30; n++) { g.trin(1 / 60); } g.lukker = 0; g.blink = 99; g.tegn(c, x, y, Z); f(g, k, x, y); for (let n = 0; n < sek * 60; n++) { g.tegn(document.createElement('canvas').getContext('2d'), x, y, Z); g.trin(1 / 60); }
      c.clearRect((i % 6) * FW, (r * 2 + Math.floor(i / 6)) * FH, FW, FH); c.save(); c.beginPath(); c.rect((i % 6) * FW, (r * 2 + Math.floor(i / 6)) * FH, FW, FH); c.clip(); g.tegn(c, x, y, Z); c.restore(); }));
    return cv.toDataURL('image/png');
  });
  fs.writeFileSync('/tmp/figurer.png', Buffer.from(url.split(',')[1], 'base64')); await b.close();
  execFileSync('python3', ['-c', `from PIL import Image; Image.open('/tmp/figurer.png').save(${JSON.stringify(UD)}, quality=84, method=6)`]); console.log(Math.round(fs.statSync(UD).size / 1024), 'KB');
})();
