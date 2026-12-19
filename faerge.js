// Overfarten: færgen sejler fra Kragenæs til Askø, styret af scroll.
// Uden JS eller med "reducer bevægelse" vises et stillestående kort med hele ruten.
(function () {
  var sek = document.getElementById('overfarten');
  if (!sek) return;
  var rolig = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (rolig.matches) return;

  var svg = sek.querySelector('.of-svg');
  var rute = sek.querySelector('.of-rute');
  var spor = sek.querySelector('.of-spor');
  var faerge = sek.querySelector('.of-faerge');
  var skala = sek.querySelector('.of-faerge-skala');
  var marsvin = sek.querySelector('.of-marsvin');
  var havne = sek.querySelectorAll('.of-havne circle');
  var navne = sek.querySelectorAll('.of-navn');
  var trin = sek.querySelectorAll('.of-trin-punkt');
  var bar = sek.querySelector('.of-bar i');
  if (!svg || !spor || !rute.getTotalLength) return;

  var KW = 1600, KH = 1263;          // kortets størrelse i SVG-enheder
  var L = spor.getTotalLength();
  var midt = spor.getPointAtLength(L * 0.5);

  sek.classList.add('of-live');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');

  function klem(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function blend(a, b, t) { return a + (b - a) * t; }
  function glat(t) { return t * t * (3 - 2 * t); }

  var aktivt = -1, venter = false;

  function tegn() {
    venter = false;
    var r = sek.getBoundingClientRect();
    var vh = window.innerHeight;
    var s = klem(-r.top / Math.max(1, r.height - vh), 0, 1);
    var p = glat(klem((s - 0.06) / 0.86, 0, 1));   // lidt ro i start og slut

    // Færgens position og kurs
    var l = L * p;
    var pt = spor.getPointAtLength(l);
    var a = spor.getPointAtLength(Math.max(0, l - 4));
    var b = spor.getPointAtLength(Math.min(L, l + 4));
    var kurs = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;

    // Kamera: tæt på Kragenæs, trækker ud over vandet, zoomer ind på Askø Havn
    var w = svg.clientWidth || 1, h = svg.clientHeight || 1, A = w / h;
    var baseH = Math.min(KH, KW / A);
    var z = p < 0.5 ? blend(0.62, 0.97, glat(p / 0.5)) : blend(0.97, 0.6, glat((p - 0.5) / 0.5));
    var VH = baseH * z, VW = VH * A;
    var bue = Math.sin(Math.PI * p) * 0.55;
    var cx = blend(pt.x, midt.x, bue), cy = blend(pt.y, midt.y, bue);
    if (A < 0.9) { cx = pt.x + VW * 0.08; cy = pt.y + VH * 0.12; } // mobil: hold færgen over panelet
    var x = klem(cx - VW / 2, 0, KW - VW), y = klem(cy - VH / 2, 0, KH - VH);
    svg.setAttribute('viewBox', x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + VW.toFixed(1) + ' ' + VH.toFixed(1));

    // Hold tekst, streger og færge i ens skærmstørrelse uanset zoom
    var u = VW / w;  // SVG-enheder pr. skærmpixel
    for (var i = 0; i < navne.length; i++) {
      navne[i].setAttribute('font-size', (parseFloat(navne[i].getAttribute('data-fs')) * u).toFixed(2));
    }
    rute.setAttribute('stroke-width', (2.5 * u).toFixed(2));
    spor.setAttribute('stroke-width', (1.6 * u).toFixed(2));
    spor.setAttribute('stroke-dasharray', (1.5 * u).toFixed(2) + ' ' + (6 * u).toFixed(2));
    rute.setAttribute('stroke-dashoffset', (1 - p).toFixed(4));
    for (var j = 0; j < havne.length; j++) {
      havne[j].setAttribute('r', (5 * u).toFixed(2));
      havne[j].setAttribute('stroke-width', (2 * u).toFixed(2));
    }
    var fs = (w < 640 ? 30 : 44) / 34 * u;    // færgen ca. 30/44 px lang
    faerge.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + kurs.toFixed(1) + ')');
    skala.setAttribute('transform', 'scale(' + fs.toFixed(3) + ')');

    // Marsvin dukker op midt på turen
    marsvin.setAttribute('opacity', klem(1 - Math.abs(p - 0.52) / 0.14, 0, 1).toFixed(2));

    // Tekstpanel og fremdrift
    var n = p < 0.28 ? 0 : (p < 0.8 ? 1 : 2);
    if (n !== aktivt) {
      for (var k = 0; k < trin.length; k++) trin[k].classList.toggle('aktiv', k === n);
      aktivt = n;
    }
    bar.style.transform = 'scaleX(' + p.toFixed(3) + ')';
  }

  function bed() { if (!venter) { venter = true; requestAnimationFrame(tegn); } }
  addEventListener('scroll', bed, { passive: true });
  addEventListener('resize', bed);
  // Skifter brugeren til "reducer bevægelse" undervejs, går vi tilbage til det rolige kort
  if (rolig.addEventListener) rolig.addEventListener('change', function () { location.reload(); });
  tegn();
})();
