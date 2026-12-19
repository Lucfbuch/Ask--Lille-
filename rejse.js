// "Hvem er du på øen?": de fire indgangskort glider hen over et søkort (ægte kystlinje fra OSM),
// mens M/F Askø sejler fra Kragenæs (øverst t.v.) til Askø Havn (nederst t.h.) i takt med scroll.
// Siden scroller helt normalt; kortet ligger bare stille bagved (position: sticky).
// Med "reducer bevægelse" ligger færgen ved Askø Havn, og kortet står stille.
(function () {
  var sek = document.querySelector('.rejse-sek');
  if (!sek) return;
  var svg = sek.querySelector('.rejse-svg');
  var spor = sek.querySelector('.rejse-spor');
  var rute = sek.querySelector('.rejse-rute');
  var faerge = sek.querySelector('.rejse-faerge');
  var skala = sek.querySelector('.rejse-faerge-skala');
  var marsvin = sek.querySelector('.rejse-marsvin');
  var havne = sek.querySelectorAll('.rejse-havne circle');
  var navne = sek.querySelectorAll('.rejse-navn');
  var koelvand = sek.querySelectorAll('.rejse-koelvand');
  var stop = [].slice.call(sek.querySelectorAll('.rejse-stop'));
  if (!svg || !spor || !spor.getTotalLength) return;

  var rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KW = 1600, KH = 1263, L = spor.getTotalLength();
  var midt = { x: 774, y: 669 };           // midt på ruten
  var venter = false;

  function klem(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function blend(a, b, t) { return a + (b - a) * t; }
  function glat(t) { return t * t * (3 - 2 * t); }

  function tegn() {
    venter = false;
    var r = sek.getBoundingClientRect();
    var vh = window.innerHeight, nav = 64;
    var s = klem((nav - r.top) / Math.max(1, r.height - (vh - nav)), 0, 1);
    var p = rolig ? 1 : glat(klem((s - 0.04) / 0.86, 0, 1));

    var l = L * p;
    var pt = spor.getPointAtLength(l);
    var a = spor.getPointAtLength(Math.max(0, l - 4)), b = spor.getPointAtLength(Math.min(L, l + 4));
    var kurs = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;

    // Kamera
    var w = svg.clientWidth || 1, h = svg.clientHeight || 1, A = w / h;
    var VW, VH, cx, cy;
    if (A >= 1) {
      // bred skærm: hele ruten i billedet, kameraet glider en smule med færgen
      VH = Math.max(700, 1300 / A); VW = VH * A;
      if (VW > KW) { VW = KW; VH = VW / A; }
      if (VH > KH) { VH = KH; VW = VH * A; }
      cx = blend(midt.x, pt.x, 0.25); cy = blend(midt.y, pt.y, 0.25);
    } else {
      // smal skærm: følg færgen tæt
      VH = 700; VW = VH * A;
      cx = pt.x; cy = pt.y + VH * 0.32;   // færgen øverst, så kortene ikke dækker den
    }
    var x = klem(cx - VW / 2, 0, KW - VW), y = klem(cy - VH / 2, 0, KH - VH);
    svg.setAttribute('viewBox', x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + VW.toFixed(1) + ' ' + VH.toFixed(1));

    // Tekst, streger og færge i fast skærmstørrelse
    var u = VW / w;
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
    var px = w < 640 ? 84 : 132;   // færgens længde på skærmen
    faerge.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + kurs.toFixed(1) + ')');
    skala.setAttribute('transform', 'scale(' + (px / 128 * u).toFixed(3) + ')');
    var fart = klem((1 - p) / 0.06, 0, 1) * klem(p / 0.03, 0, 1);   // intet kølvand ved kaj
    for (var q = 0; q < koelvand.length; q++) koelvand[q].setAttribute('opacity', fart.toFixed(2));
    marsvin.setAttribute('opacity', rolig ? 0 : klem(1 - Math.abs(p - 0.5) / 0.12, 0, 1).toFixed(2));

    // Kortet "anløbes", når det passerer midten af skærmen
    var linje = vh * 0.7;
    stop.forEach(function (k) {
      var kr = k.getBoundingClientRect();
      k.classList.toggle('anloebet', rolig || kr.top + kr.height / 2 < linje);
    });
  }

  function bed() { if (!venter) { venter = true; requestAnimationFrame(tegn); } }
  addEventListener('scroll', bed, { passive: true });
  addEventListener('resize', bed);
  tegn();
})();
