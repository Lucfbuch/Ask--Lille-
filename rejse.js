// "Hvem er du på øen?": en lille færge sejler fra Kragenæs til Askø Havn langs en rute,
// der snor sig mellem de fire indgange, mens man scroller. Siden scroller helt normalt;
// færgen følger bare med. Med "reducer bevægelse" ligger færgen stille ved Askø Havn.
(function () {
  var rejse = document.querySelector('.rejse');
  if (!rejse) return;
  var svg = rejse.querySelector('.rejse-svg');
  var spor = rejse.querySelector('.rejse-spor');
  var rute = rejse.querySelector('.rejse-rute');
  var faerge = rejse.querySelector('.rejse-faerge');
  var skala = rejse.querySelector('.rejse-faerge-skala');
  var start = rejse.querySelector('.rejse-pin--start');
  var slut = rejse.querySelector('.rejse-pin--slut');
  var stop = [].slice.call(rejse.querySelectorAll('.rejse-stop'));
  var rolig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = 0, stopL = [], venter = false;

  // Glat kurve gennem punkter (Catmull-Rom omsat til Bézier)
  function kurve(p) {
    var d = 'M' + p[0][0] + ',' + p[0][1];
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ',' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) +
           ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ',' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) +
           ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d;
  }

  function byg() {
    var W = rejse.clientWidth, H = rejse.clientHeight;
    var smal = W < 600;
    var midt = smal ? 16 : W / 2;
    var pts = [[midt, 22]], ys = [];
    stop.forEach(function (k, i) {
      var y = k.offsetTop + k.offsetHeight / 2 + 48;   // 48 = .rejse padding-top
      ys.push(y);
      var mod = smal ? 8 : (i % 2 === 0 ? -36 : 36);  // bøj ind mod kortet
      pts.push([midt + mod, y]);
    });
    pts.push([midt, H - 24]);
    var d = kurve(pts);
    spor.setAttribute('d', d);
    rute.setAttribute('d', d);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    start.setAttribute('transform', 'translate(' + midt + ' 22)');
    slut.setAttribute('transform', 'translate(' + midt + ' ' + (H - 24) + ')');
    L = spor.getTotalLength();
    // find længden langs ruten, hvor færgen er ud for hvert kort
    stopL = ys.map(function (y) {
      var lo = 0, hi = L;
      for (var n = 0; n < 24; n++) { var m = (lo + hi) / 2; if (spor.getPointAtLength(m).y < y) lo = m; else hi = m; }
      return lo;
    });
    skala.setAttribute('transform', 'scale(' + (smal ? 0.8 : 1.05) + ')');
    tegn();
  }

  function tegn() {
    venter = false;
    if (!L) return;
    var r = rejse.getBoundingClientRect();
    var vh = window.innerHeight;
    // færgen ligger ca. 60 % nede på skærmen og følger rutens højde
    var p = rolig ? 1 : Math.max(0, Math.min(1, (vh * 0.6 - r.top - 22) / (r.height - 46)));
    var yMaal = 22 + p * (r.height - 46);
    var lo = 0, hi = L;
    for (var n = 0; n < 22; n++) { var m = (lo + hi) / 2; if (spor.getPointAtLength(m).y < yMaal) lo = m; else hi = m; }
    var l = lo;
    var pt = spor.getPointAtLength(l);
    var a = spor.getPointAtLength(Math.max(0, l - 3)), b = spor.getPointAtLength(Math.min(L, l + 3));
    var kurs = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
    faerge.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + kurs.toFixed(1) + ')');
    rute.setAttribute('stroke-dashoffset', (1 - l / L).toFixed(4));
    stop.forEach(function (k, i) { k.classList.toggle('anloebet', l >= stopL[i] - 4); });
  }

  function bed() { if (!venter) { venter = true; requestAnimationFrame(tegn); } }
  addEventListener('scroll', bed, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(byg).observe(rejse); else addEventListener('resize', byg);
  addEventListener('load', byg);
  byg();
})();
