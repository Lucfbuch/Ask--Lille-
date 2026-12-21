/* Fælles kortmotor til vejviser-forslagene.
   Kortet er ét SVG (billede + ruter + nåle). Ved valg af mål zoomer kortet ind på ruten,
   så det altid passer i sin ramme, og nålene holder samme størrelse på skærmen. */
window.VV_MAAL = [
  {id:'koebmand',   nr:1, navn:'Købmanden',              kort:'Dagligvarer, morgenbrød, lokale produkter og æblemost.', km:'2,1', gaa:25, cykel:8,  img:'images/koebmand.jpg',   link:'http://www.askoe-koebmand.dk/%c3%a5bningstider', linktekst:'Se åbningstider', x:566.9, y:778.2},
  {id:'kirke',      nr:2, navn:'Askø Kirke',             kort:'Den lille kirke med den gotiske altertavle.',   km:'2,2', gaa:27, cykel:9,  img:'images/kirke.jpg',      link:'turist.html#se-kirke', x:539.2, y:864.1},
  {id:'krukken',    nr:3, navn:'Askø-Krukken',           kort:'Øens café: frokost, kaffe og hjemmebagt kage.',            km:'2,3', gaa:27, cykel:9,  img:'images/krukken.jpg',    link:'turist.html#se-krukken', x:590.2, y:737.7},
  {id:'shelter',    nr:4, navn:'Shelterpladsen',         kort:'Overnat i det fri ved den gamle skole.',        km:'2,3', gaa:27, cykel:9,  img:'',                      link:'turist.html#se-shelter', x:517.2, y:760.1},
  {id:'gaardbutik', nr:5, navn:'Gårdbutikken på Lilleø', kort:'Æbler, most og vin fra plantagerne.',           km:'3,6', gaa:44, cykel:15, img:'images/gaardbutik.jpg', link:'turist.html#se-gaardbutik', x:352.4, y:260.7}
];
/* Etaper til tidslinjen (km målt langs ruterne på kortet) */
window.VV_ETAPER = {
  faelles: [
    {sted:'Askø Havn', note:'Start ved færgelejet'},
    {sted:'Sundsøre', note:'Nordpå ad Konemadevej', km:1.3},
    {sted:'Askø By', note:'Østpå mellem markerne', km:0.8}
  ],
  koebmand:   [{sted:'Købmanden', note:'Midt i byen', km:0.1}],
  kirke:      [{sted:'Askø Kirke', note:'Lidt syd for byen', km:0.2}],
  krukken:    [{sted:'Askø-Krukken', note:'Nord for købmanden', km:0.2}],
  shelter:    [{sted:'Shelterpladsen', note:'Ved den gamle skole', km:0.2}],
  gaardbutik: [
    {sted:'Kvæghjørne', note:'Nordpå ud af byen', km:0.6},
    {sted:'Vejlebanke', note:'Over dæmningen til Lilleø', km:0.6},
    {sted:'Gårdbutikken', note:'Mellem plantagerne', km:0.4}
  ]
};

window.Vejviser = function(root, o){
  o = o || {};
  var svg = root.querySelector('svg.vf-svg');
  var NS = 'http://www.w3.org/2000/svg';
  var HAVN = {x:312.4, y:1313.5};
  var stier = svg.querySelector('.vv-stier');
  var ruter = {}; svg.querySelectorAll('.vv-rute').forEach(function(r){ ruter[r.id.replace('vv-r-','')] = r; });
  var pinsG = svg.querySelector('.vf-pins');
  var pins = {};
  var reduceret = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function nyPin(x, y, tekst, klasse, id){
    var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'vf-pin ' + (klasse||''));
    var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', o.pinR || 11); g.appendChild(c);
    if(tekst){ var t = document.createElementNS(NS, 'text'); t.textContent = tekst; t.setAttribute('text-anchor','middle'); t.setAttribute('dy','.36em'); g.appendChild(t); }
    g.dataset.x = x; g.dataset.y = y;
    if(id){ g.dataset.id = id; g.style.cursor = 'pointer'; g.addEventListener('click', function(){ api.vaelg(id); }); }
    pinsG.appendChild(g); return g;
  }
  nyPin(HAVN.x, HAVN.y, o.havnTekst || 'H', 'vf-pin--havn');
  VV_MAAL.forEach(function(m){ pins[m.id] = nyPin(m.x, m.y, o.ingenNumre ? '' : String(m.nr), '', m.id); });

  var vb = [0,0,1258,1463];
  var STANDARD = {x:250, y:230, w:400, h:1120};
  var STIER = {x:230, y:700, w:980, h:620};
  var maal = STANDARD;

  function tilpas(b){
    var pad = o.pad || 70;
    var cw = svg.clientWidth || 1, ch = svg.clientHeight || 1;
    var ind = (o.inset ? o.inset() : 0) || 0; // plads (px) til et panel ovenpå kortets venstre side
    var aw = Math.max(cw - ind, cw * .35), a = aw/ch;
    var w = b.w + pad*2, h = b.h + pad*2;
    if(w/h > a) h = w/a; else w = h*a;
    var s = w / aw;
    return [b.x + b.w/2 - w/2 - ind*s, b.y + b.h/2 - h/2, w + ind*s, h];
  }
  function tegn(){
    svg.setAttribute('viewBox', vb.join(' '));
    var s = vb[2] / (svg.clientWidth || 1);
    pinsG.querySelectorAll('.vf-pin').forEach(function(g){
      g.setAttribute('transform', 'translate(' + g.dataset.x + ' ' + g.dataset.y + ') scale(' + s + ')');
    });
    svg.style.setProperty('--s', s);
    Object.keys(ruter).forEach(function(k){ ruter[k].style.strokeWidth = (o.ruteBredde || 4.5) * s; });
    stier.querySelectorAll('path').forEach(function(p){ p.style.strokeWidth = 2.6*s; p.style.strokeDasharray = (6*s) + ' ' + (5*s); });
  }
  var anim;
  function flyv(b, dur, faerdig){
    var til = tilpas(b), fra = vb.slice(), t0 = null;
    cancelAnimationFrame(anim);
    if(reduceret || !dur){ vb = til; tegn(); if(faerdig) faerdig(); return; }
    function trin(t){
      if(!t0) t0 = t; var p = Math.min(1, (t - t0)/dur);
      var e = p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p + 2, 3)/2;
      vb = fra.map(function(v,i){ return v + (til[i]-v)*e; }); tegn();
      if(p < 1) anim = requestAnimationFrame(trin); else if(faerdig) faerdig();
    }
    anim = requestAnimationFrame(trin);
  }
  function skjulRuter(){
    Object.keys(ruter).forEach(function(k){ var r = ruter[k]; r.style.transition = 'none'; r.style.opacity = 0; });
    Object.keys(pins).forEach(function(k){ pins[k].classList.remove('aktiv'); });
  }
  var api = {
    aktiv: null, stierVist: false,
    vaelg: function(id){
      if(api.aktiv === id){ return; }
      skjulRuter(); api.visStier(false, true);
      api.aktiv = id;
      var r = ruter[id], L = r.getTotalLength(), bb = r.getBBox();
      r.style.strokeDasharray = L; r.style.strokeDashoffset = L; r.getBoundingClientRect();
      pins[id].classList.add('aktiv');
      pinsG.appendChild(pins[id]);
      // ruten + havnen + nabomålene i Askø By, så ingen nål klippes af kanten
      var xs = [bb.x, bb.x+bb.width, HAVN.x], ys = [bb.y, bb.y+bb.height, HAVN.y];
      VV_MAAL.forEach(function(m){ if(m.id !== 'gaardbutik'){ xs.push(m.x); ys.push(m.y); } });
      var x0 = Math.min.apply(null, xs), y0 = Math.min.apply(null, ys);
      maal = {x:x0, y:y0, w:Math.max.apply(null, xs) - x0, h:Math.max.apply(null, ys) - y0};
      flyv(maal, 700);
      r.style.opacity = 1;
      r.style.transition = reduceret ? 'none' : 'stroke-dashoffset 1.3s cubic-bezier(.45,.05,.3,1) .25s';
      r.style.strokeDashoffset = 0;
      if(o.onValg) o.onValg(id);
    },
    visStier: function(vis, stille){
      if(vis){ skjulRuter(); api.aktiv = null; maal = STIER; flyv(STIER, 700); if(o.onValg) o.onValg(null); }
      else if(api.stierVist && !stille){ maal = STANDARD; flyv(STANDARD, 700); }
      api.stierVist = vis;
      stier.classList.toggle('vis', vis);
      if(o.onStier) o.onStier(vis);
    },
    nulstil: function(){ skjulRuter(); api.aktiv = null; api.visStier(false, true); maal = STANDARD; flyv(STANDARD, 700); if(o.onValg) o.onValg(null); }
  };
  flyv(STANDARD, 0);
  window.addEventListener('resize', function(){ flyv(maal, 0); });
  if(window.ResizeObserver) new ResizeObserver(function(){ flyv(maal, 0); }).observe(svg);
  return api;
};
