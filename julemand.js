// Julemanden flyver hen over siden juleaften og de to juledage (hentes kun de dage, af script.js).
// Først kommer han fra venstre med gaver i faldskærm, senere tilbage den anden vej, længere væk.
// Ligger gaven fra gave.js over siden, venter han, til den er pakket op.
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return;

  const stil = document.createElement('style');
  stil.textContent = `
.julemand{position:fixed;inset:0;z-index:60;overflow:hidden;pointer-events:none;contain:strict}
.julemand>*{position:absolute;left:0;top:0;will-change:transform}
.julemand svg{display:block;overflow:visible}
.jm-hop{animation:jm-hop .62s ease-in-out infinite alternate}
.jm-ben{animation:jm-ben .31s ease-in-out infinite alternate}
.jm-ben.b{animation-name:jm-ben-b}
.jm-vink{animation:jm-vink .42s ease-in-out infinite alternate}
.jm-kane{animation:jm-kane 1.24s ease-in-out infinite alternate}
.jm-pakke svg{animation:jm-gynge 1.5s ease-in-out infinite alternate;transform-origin:50% 0}
@keyframes jm-hop{from{transform:translateY(2.5px) rotate(1.5deg)}to{transform:translateY(-3.5px) rotate(-2.5deg)}}
@keyframes jm-ben{from{transform:rotate(-34deg)}to{transform:rotate(8deg)}}
@keyframes jm-ben-b{from{transform:rotate(38deg)}to{transform:rotate(-4deg)}}
@keyframes jm-vink{from{transform:rotate(-14deg)}to{transform:rotate(20deg)}}
@keyframes jm-kane{from{transform:translateY(2px) rotate(.8deg)}to{transform:translateY(-3px) rotate(-1.2deg)}}
@keyframes jm-gynge{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@media print{.julemand{display:none}}`;

  const ben = (x, y, b, s, fjern) => `<g transform="translate(${x} ${y})"><g class="jm-ben${b ? ' b' : ''}" style="animation-delay:-${s}s"><path d="${b ? 'M0-2C-1 6-6 10-9 16L-14 28' : 'M0-2C2 6 7 9 10 15L16 26'}" fill="none" stroke="${fjern ? '#5E3B24' : '#7A4E30'}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${b ? 'M-13.4 26.5-15 30.5' : 'M15.2 24.6 17.6 28.6'}" stroke="#2E1D12" stroke-width="5" stroke-linecap="round"/></g></g>`;
  // Et rensdyr, 110 bredt, snuden mod højre
  const rensdyr = (x, y, s, roed) => `<g transform="translate(${x} ${y})"><g class="jm-hop" style="animation-delay:-${s}s;transform-origin:50px 50px">
    ${ben(33, 56, true, s + .16, true)}${ben(68, 55, false, s + .16, true)}
    <path d="M25 45C18 43 14 38 15 33 21 33 27 38 29 44Z" fill="#F3E7D2" stroke="#7A4E30" stroke-width="1"/>
    <path d="M22 48C23 39 35 36.5 47 38 58 39.4 66 36 71 27L74 19 87 27C85 40 81 53 71 58.500 60 63 45 58 35 60.500 27 62 21 57 22 48Z" fill="#8F5F3C"/>
    <path d="M73 57C80 51 84 40 86 29L80 27C80 38 76 48 67 53Z" fill="#F3E7D2" opacity=".85"/>
    <path d="M79 13C77 4 71 0 66-8M77 5C72 3 67 3 63 0M72-1C73-5 73-8 72-12" fill="none" stroke="#5B3A22" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M85 12C86 4 83-2 82-10M85 3C89 0 91-3 91-8" fill="none" stroke="#7A5232" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M77 16C70 15 66 12 64 8 71 7 77 9 80 13Z" fill="#7A4E30"/>
    <path d="M74 20C74 12 81 9 88 11.500L101 18C106 20.500 105 27 99 27.500L87 29C79 30 74 27 74 20Z" fill="#8F5F3C"/>
    <path d="M95 15.500 101 18C106 20.500 105 27 99 27.500L94 28C92 24 92 19 95 15.500Z" fill="#C9A17A"/>
    <circle cx="86.500" cy="17" r="1.700" fill="#24160D"/><circle cx="103" cy="20.500" r="${roed ? 3.6 : 2.6}" fill="${roed ? '#D8321F' : '#2E1D12'}"/>${roed ? '<circle cx="102" cy="19.300" r="1" fill="#FFB9A8"/>' : ''}
    <path d="M73 31 85 36" stroke="#C13B2A" stroke-width="4.500" stroke-linecap="round"/><circle cx="84" cy="39.500" r="2.600" fill="#E0B24C"/>
    <path d="M50 37.500C53 45 53 53 50 60" fill="none" stroke="#C13B2A" stroke-width="3.500"/>
    ${ben(30, 56, true, s, false)}${ben(72, 54, false, s, false)}
  </g></g>`;

  const kane = `<g class="jm-kane" style="transform-origin:60px 60px">
    <path d="M4 92C40 97 88 97 118 92 130 90 134 80 128 74" fill="none" stroke="#C9A04A" stroke-width="4" stroke-linecap="round"/>
    <path d="M30 78V93M58 80V95M90 78V94" stroke="#C9A04A" stroke-width="3.400"/>
    <!-- sækken med gaver -->
    <path d="M8 48C-2 26 8 4 26 6 44 6 52 26 46 50Z" fill="#A98253"/><path d="M14 14C22 19 32 19 38 13" fill="none" stroke="#7C5C36" stroke-width="2.400" stroke-linecap="round"/>
    <path d="M15 25C12 32 12 40 14 46M36 22C40 30 40 38 38 46" fill="none" stroke="#8E6B40" stroke-width="1.600" stroke-linecap="round"/>
    <g transform="rotate(-14 18 4)"><rect x="9" y="-9" width="17" height="18" rx="1.500" fill="#2F5A3A"/><path d="M17.500-9V9M9 0H26" stroke="#F3E7D2" stroke-width="2.600"/></g>
    <g transform="rotate(12 34 4)"><rect x="27" y="-5" width="14" height="14" rx="1.500" fill="#F3E7D2"/><path d="M34-5V9M27 2H41" stroke="#C13B2A" stroke-width="2.400"/></g>
    <!-- julemanden -->
    <path d="M50 66C46 42 54 28 70 28 87 28 95 44 92 66Z" fill="#C13B2A"/>
    <path d="M49 55C62 59 80 59 93 55L93 62C80 65 62 65 49 62Z" fill="#241A14"/><rect x="67" y="55.500" width="9" height="8.500" rx="1.500" fill="none" stroke="#E0B24C" stroke-width="2.200"/>
    <path d="M71 29V56" stroke="#FBF6EC" stroke-width="5"/>
    <path d="M80 36C92 39 100 44 108 50" fill="none" stroke="#A5301F" stroke-width="10" stroke-linecap="round"/><path d="M105 44 101 52" stroke="#FBF6EC" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="51.500" r="5" fill="#2F5A3A"/>
    <g transform="translate(57 38)"><g class="jm-vink"><path d="M0 0C-9-4-13-13-12-23" fill="none" stroke="#C13B2A" stroke-width="10" stroke-linecap="round"/><path d="M-17-25-7-24.500" stroke="#FBF6EC" stroke-width="5.500" stroke-linecap="round"/><circle cx="-12" cy="-32" r="5.300" fill="#2F5A3A"/><path d="M-8-32-5-35" stroke="#2F5A3A" stroke-width="3.600" stroke-linecap="round"/></g></g>
    <circle cx="74" cy="17" r="12" fill="#F2C6A5"/>
    <path d="M62 17C60 31 66 42 77 41 88 40 91 29 87 21 83 25 79 23 76 23 71 24 67 21 65 15Z" fill="#FBF6EC"/>
    <path d="M74 23C78 20 83 21 87 23 84 27 77 27 74 23Z" fill="#fff" stroke="#E4DACA" stroke-width=".700"/>
    <circle cx="80" cy="14.500" r="1.600" fill="#24160D"/><circle cx="86.500" cy="18" r="2.900" fill="#E59A80"/>
    <path d="M61 11C59-6 72-14 85-9 78-7 84 2 87 9Z" fill="#C13B2A" transform="matrix(-1 0 0 1 148 0)"/>
    <path d="M60 11C68 6 80 5 88 9" fill="none" stroke="#FBF6EC" stroke-width="6.500" stroke-linecap="round"/><circle cx="62" cy="-8" r="5" fill="#FBF6EC"/>
    <!-- kanens krop -->
    <path d="M-2 42C-12 34-6 22 4 27 9 44 24 53 48 54 74 55 96 56 102 46 105 39 112 36 119 40 127 45 121 53 115 54 116 70 106 81 88 82L32 82C10 82 0 64-2 42Z" fill="#B22F20"/>
    <path d="M3 50C10 68 20 74 36 75L86 75C99 74 107 66 109 57" fill="none" stroke="#E0B24C" stroke-width="2.400" stroke-linecap="round"/>
    <path d="M-2 42C-12 34-6 22 4 27 9 44 24 53 48 54 74 55 96 56 102 46 105 39 112 36 119 40" fill="none" stroke="#E0B24C" stroke-width="3.400" stroke-linecap="round"/>
    <path d="M56 71 49 64A4.200 4.200 0 0 1 55 58.500L56 59.500 57 58.500A4.200 4.200 0 0 1 63 64Z" fill="#F3E7D2"/>
  </g>`;

  // Hele spandet: 460 x 150
  const spand = antal => {
    let dyr = '', x = 150;
    for (let i = 0; i < antal; i++, x += 96) dyr += rensdyr(x, 34 - i * 5, .2 * i, i === antal - 1);
    const b = 150 + antal * 96 + 14;
    return [b, `<svg viewBox="0 -14 ${b} 150" width="100%"><path d="M112 85C130 80 ${150 + 30} 74 ${b - 50} ${72 - antal * 5}M124 112C140 108 158 96 178 84" fill="none" stroke="#6B3A22" stroke-width="1.700"/>${kane.replace('<g class', '<g transform="translate(4 30)"><g class')}</g>${dyr}</svg>`];
  };

  const pakker = [['#2F5A3A', '#F3E7D2', '#C13B2A'], ['#C13B2A', '#F3E7D2', '#2F5A3A'], ['#F3E7D2', '#C13B2A', '#C13B2A']];
  const pakke = ([papir, baand, skaerm]) => `<svg viewBox="0 0 60 86" width="100%"><path d="M4 28 24 60M56 28 36 60M22 28 28 60M38 28 32 60" stroke="#8C6A3A" stroke-width="1"/>
    <path d="M3 29C3 11 15 2 30 2S57 11 57 29C52 24 44 24 39 29 34 24 26 24 21 29 16 24 8 24 3 29Z" fill="${skaerm}"/><path d="M21 29C20 15 25 5 30 2 35 5 40 15 39 29 34 24 26 24 21 29Z" fill="${skaerm === '#2F5A3A' ? '#F3E7D2' : '#FBF6EC'}"/>
    <rect x="18" y="60" width="24" height="22" rx="2" fill="${papir}" stroke="rgba(60,40,20,.28)" stroke-width=".800"/><path d="M30 60V82M18 70H42" stroke="${baand}" stroke-width="3.600"/><path d="M30 60C24 52 20 57 30 60 40 57 36 52 30 60Z" fill="none" stroke="${baand}" stroke-width="2.600"/></svg>`;

  let lag;
  function flyv(tur){
    const B = innerWidth, H = innerHeight, lille = B < 700, retur = tur % 2 === 1;
    const [vb, svg] = spand(lille ? 2 : 3);
    const b = (lille ? 250 : Math.min(470, B * .33)) * (retur ? .58 : 1), h = b * 150 / vb;
    const el = document.createElement('div');
    el.style.width = b + 'px'; el.innerHTML = svg; lag.appendChild(el);
    const tid = (lille ? 7200 : 9500) * (retur ? 1.25 : 1);
    // En blød bue: ind lavt, op over midten og ud igen
    const y0 = H * (retur ? .2 : lille ? .5 : .46), top = H * (retur ? .11 : lille ? .2 : .16), n = 24, ruder = [];
    for (let i = 0; i <= n; i++) {
      const p = i / n, x = -b - 20 + (B + b + 40) * p, y = y0 - (y0 - top) * Math.sin(Math.PI * Math.min(1, p * .82)), hv = -(y0 - top) * Math.PI * .82 * Math.cos(Math.PI * p * .82) / (B + b) * 38;
      ruder.push({ transform: retur ? `translate(${B - x - b}px,${y}px) scaleX(-1) rotate(${hv}deg)` : `translate(${x}px,${y}px) rotate(${hv}deg)` });
    }
    el.animate(ruder, { duration: tid, fill: 'both' }).onfinish = () => {
      el.remove();
      if (tur < 2) setTimeout(() => flyv(tur + 1), 25000);
    };
    if (!retur) (lille ? [.36, .66] : [.3, .5, .7]).forEach((p, i) => setTimeout(() => {
      const g = document.createElement('div'), s = lille ? 40 : 54, x = -b + (B + b) * p + b * .06, y = top + h * .7;
      g.className = 'jm-pakke'; g.style.width = s + 'px'; g.innerHTML = pakke(pakker[i]); lag.appendChild(g);
      const drift = (i % 2 ? -1 : 1) * B * .04;
      g.animate([
        { transform: `translate(${x}px,${y}px) scale(.25)`, opacity: 0 },
        { transform: `translate(${x + drift * .3}px,${y + 50}px) scale(1)`, opacity: 1, offset: .1 },
        { transform: `translate(${x + drift}px,${H + 20}px) scale(1)`, opacity: 1 }
      ], { duration: 8500 + i * 900, fill: 'both' }).onfinish = () => g.remove();
    }, tid * p));
  }

  function start(){
    document.head.appendChild(stil);
    lag = document.createElement('div');
    lag.className = 'julemand'; lag.setAttribute('aria-hidden', 'true');
    document.body.appendChild(lag);
    flyv(0);
  }
  if (document.querySelector('.gave')) document.addEventListener('gave-aabnet', () => setTimeout(start, 500), { once: true });
  else setTimeout(start, 1800);
})();
