// Billedgalleri for årstiderne: se et billede stort og bladr. Uden JavaScript åbner billederne bare som filer.
(function(){
  const net = document.getElementById('aarNet');
  const boks = document.getElementById('aarBoks');
  if (!net || !boks) return;
  const raekke = [...net.querySelectorAll('a')];
  const img = boks.querySelector('img'), nr = boks.querySelector('.ab-nr');
  let i = 0;

  // Står der kun ét billede i sidste række, så justér rækkehøjden, til rækkerne går op
  const enligt = () => raekke.length > 2 && raekke[raekke.length - 1].offsetTop > raekke[raekke.length - 2].offsetTop + 2;
  let bredde = 0;
  function fordel(){
    if (net.clientWidth === bredde) return;
    bredde = net.clientWidth;
    net.style.removeProperty('--hoej');
    if (bredde < 600 || !enligt()) return;
    const h = parseFloat(getComputedStyle(net).getPropertyValue('--hoej'));
    for (let d = 8; d <= 96; d += 8) for (const t of [h + d, h - d]) {
      net.style.setProperty('--hoej', t + 'px');
      if (!enligt()) return;
    }
    net.style.removeProperty('--hoej');
  }
  fordel(); addEventListener('resize', fordel);

  function vis(n){
    i = (n + raekke.length) % raekke.length;
    const a = raekke[i], lille = a.querySelector('img');
    img.removeAttribute('src');
    img.width = lille.getAttribute('width'); img.height = lille.getAttribute('height');
    img.style.setProperty('--r', a.style.getPropertyValue('--r'));
    img.style.backgroundImage = 'url("' + lille.src + '")'; // den lille står der, til den store er hentet
    img.src = a.href; img.alt = lille.alt;
    nr.textContent = (i + 1) + ' / ' + raekke.length;
    [i + 1, i - 1].forEach(m => { new Image().src = raekke[(m + raekke.length) % raekke.length].href; });
  }
  net.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    vis(raekke.indexOf(a));
    boks.showModal();
    document.documentElement.style.overflow = 'hidden';
  });
  boks.addEventListener('close', () => { document.documentElement.style.overflow = ''; raekke[i].focus(); });
  boks.querySelector('.ab-luk').addEventListener('click', () => boks.close());
  boks.querySelector('.ab-forrige').addEventListener('click', () => vis(i - 1));
  boks.querySelector('.ab-naeste').addEventListener('click', () => vis(i + 1));
  boks.addEventListener('click', e => { if (e.target === boks || e.target.classList.contains('ab-billede')) boks.close(); });
  boks.addEventListener('keydown', e => { if (e.key === 'ArrowRight') vis(i + 1); if (e.key === 'ArrowLeft') vis(i - 1); });
  let x0 = null, y0 = 0;
  boks.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  boks.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) vis(i + (dx < 0 ? 1 : -1));
  });
})();
