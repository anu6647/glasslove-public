/* Extra FX: scroll bar, reveal, 3D tilt, petals, sparkle trail */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const bar = document.createElement('div'); bar.className = 'scroll-bar'; document.body.appendChild(bar);
  addEventListener('scroll', () => {
    const m = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`;
  }, { passive: true });

  // petals
  const LITE = document.documentElement.classList.contains('lite');
  const small = innerWidth < 700;
  if (!reduce && !LITE) for (let i = 0; i < 14; i++) {
    const p = document.createElement('i'); p.className = 'petal';
    const s = 8 + Math.random() * 12;
    p.style.cssText = `left:${Math.random() * 100}vw;width:${s}px;height:${s}px;--t:${11 + Math.random() * 10}s;--dl:${-Math.random() * 16}s;--sw:${30 + Math.random() * 90}px`;
    document.body.appendChild(p);
  }

  // sparkle trail
  if (!reduce && fine) {
    let last = 0;
    addEventListener('pointermove', (e) => {
      const n = performance.now(); if (n - last < 45) return; last = n;
      const t = document.createElement('span'); t.className = 'trail';
      t.textContent = ['♥', '✦', '✧', '♡'][Math.floor(Math.random() * 4)];
      t.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;font-size:${10 + Math.random() * 12}px;--tx:${(Math.random() - 0.5) * 50}px;--ty:${20 + Math.random() * 40}px`;
      document.body.appendChild(t); setTimeout(() => t.remove(), 900);
    }, { passive: true });
  }

  // tap sparkles on touch screens
  if (!reduce && !fine) addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    for (let i = 0; i < 3; i++) {
      const t = document.createElement('span'); t.className = 'tap-spark'; t.textContent = ['♥', '✦', '♡'][i % 3];
      t.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;font-size:${12 + Math.random() * 12}px;--tx:${(Math.random() - 0.5) * 90}px;--ty:${-20 - Math.random() * 60}px`;
      document.body.appendChild(t); setTimeout(() => t.remove(), 850);
    }
  }, { passive: true });

  // scroll reveal + tilt (observe now and as viewer.js renders items)
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
  const SEL = '.section-header,.hero-card,.heart-card,.reason-card,.player-shell,.timeline-list,.admin-card,.photo-grid>*,.notes-grid>*,.coupons-grid>*';
  function scan() {
    document.querySelectorAll(SEL).forEach((el, i) => {
      if (el.dataset.fx) return; el.dataset.fx = 1;
      if (!reduce) { el.classList.add('reveal'); el.style.setProperty('--d', ((i % 5) * 0.08) + 's'); io.observe(el); }
      if (fine && !reduce && /(photo-grid|notes-grid|coupons-grid)/.test(el.parentElement.className + el.className) || el.classList.contains('reason-card')) {
        el.classList.add('tilt');
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          el.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
        });
        el.addEventListener('pointerleave', () => { el.style.transform = ''; });
      }
    });
  }
  scan(); let st; new MutationObserver(() => { clearTimeout(st); st = setTimeout(scan, 150); }).observe(document.body, { childList: true, subtree: true });
})();
