/* 3D Photo Heart — up to 15 photos arranged on a rotating 3D heart. Pure JS, no libraries. */
(async function () {
  const { loadPublicContent, makePlaceholderArt, escapeHtml } = window.GlassLove;
  const stage = document.getElementById('heart-stage');
  const world = document.getElementById('heart-world');
  if (!stage || !world) return;
  const content = await loadPublicContent();
  const MAX = 15;
  const real = (content.photos || []).filter((p) => p && p.url).slice(0, MAX);
  const items = [];
  for (let i = 0; i < MAX; i++) {
    items.push(real[i] || { url: makePlaceholderArt(real.length ? 'Our Love' : 'Your Photo', i), caption: '', date: '' });
  }
  const hint = document.getElementById('heart-hint');
  if (hint && real.length < MAX)
    hint.textContent = `${real.length}/${MAX} photos added · drag to spin the heart 💞`;

  // Heart outline points (classic parametric heart) with alternating depth for real 3D volume
  const pts = items.map((_, i) => {
    const t = (i / MAX) * Math.PI * 2 + 0.2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const z = (i % 2 ? 1 : -1) * (5 + 3 * Math.cos(t * 2));
    return { x, y, z };
  });
  const els = items.map((p, i) => {
    const d = document.createElement('div');
    d.className = 'heart-photo';
    d.innerHTML = `<img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.caption || 'Memory')}" loading="lazy" draggable="false" />`;
    d.addEventListener('click', (e) => {
      e.stopPropagation();
      if (moved > 8) return;
      const on = !d.classList.contains('focus');
      els.forEach((x) => x.classList.remove('focus'));
      d.classList.toggle('focus', on);
      document.getElementById('heart-caption').textContent = on ? [p.caption, p.date].filter(Boolean).join(' · ') : '';
      focusIdx = on ? i : -1;
    });
    world.appendChild(d);
    return d;
  });

  const fx = document.createElement('canvas'); fx.id = 'heart-fx'; stage.prepend(fx);
  const g = fx.getContext('2d');
  let angle = 0, vel = 0.25, dragging = false, lastX = 0, focusIdx = -1, moved = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  stage.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; moved = 0; });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointercancel', () => { dragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    angle += dx * 0.5; vel = dx * 0.25;
  });

  let visible = true;
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(stage);
  const LITE = document.documentElement.classList.contains('lite');
  let lastF = 0;
  function frame(now) {
    if (!visible || document.hidden || (LITE && now - lastF < 33)) return requestAnimationFrame(frame);
    lastF = now;
    const w = stage.clientWidth, h = stage.clientHeight;
    const k = Math.min(w / 40, h / 36);            // scale heart to stage
    stage.style.setProperty('--hs', Math.max(46, Math.min(100, k * (w < 480 ? 3.0 : 3.4))) + 'px');
    if (!dragging) { if (!reduce && focusIdx < 0) angle += 0.25; angle += vel; vel *= 0.94; }
    const a = (angle * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    const beat = 1 + 0.025 * Math.sin(performance.now() / 260);
    if (LITE) { /* skip canvas ribbon */ }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    if (fx.width !== w * dpr) { fx.width = w * dpr; fx.height = h * dpr; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const sc = [];
    pts.forEach((p, i) => {
      const X = p.x * k * beat, Y = p.y * k * beat, Z = p.z * k * 2.2;
      const rx = X * c + Z * s, rz = -X * s + Z * c;      // rotate around Y axis
      const depth = 0.72 + 0.28 * ((rz / (k * 20)) + 1) / 2;
      const f = i === focusIdx ? 1.9 : depth;
      els[i].style.setProperty('--i', i); sc.push([w / 2 + rx, h / 2 + Y + 10, rz]);
      els[i].style.transform = `translate3d(${rx}px,${Y + 10}px,${rz}px) scale(${f})`;
      els[i].style.zIndex = Math.round(rz + 1000);
      els[i].style.opacity = i === focusIdx ? 1 : 0.62 + 0.38 * depth;
    });
    // neon ribbon through the photos + travelling sparkle
    g.lineWidth = 2.5; g.lineJoin = 'round'; g.shadowColor = '#ff5e99'; g.shadowBlur = 18;
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ff5e99'); gr.addColorStop(.5, '#ffd6a5'); gr.addColorStop(1, '#c77dff');
    g.strokeStyle = gr; g.beginPath();
    sc.forEach((q, i) => { const n = sc[(i + 1) % sc.length], mx = (q[0] + n[0]) / 2, my = (q[1] + n[1]) / 2; i ? g.quadraticCurveTo(q[0], q[1], mx, my) : g.moveTo(mx, my); });
    g.closePath(); g.globalAlpha = .55; g.stroke(); g.globalAlpha = 1;
    const tt = (performance.now() / 2500) % 1 * sc.length, a0 = sc[Math.floor(tt) % sc.length], b0 = sc[(Math.floor(tt) + 1) % sc.length], f2 = tt % 1;
    g.fillStyle = '#fff'; g.shadowBlur = 26; g.beginPath(); g.arc(a0[0] + (b0[0] - a0[0]) * f2, a0[1] + (b0[1] - a0[1]) * f2, 4, 0, 7); g.fill();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
