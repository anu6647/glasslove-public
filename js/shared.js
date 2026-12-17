/* Shared schema, defaults, crypto helpers, and Liquid Glass FX */

const LOCAL_DRAFT_KEY = 'glasslove_content_v1';

const DEFAULT_CONTENT = {
  recipientName: 'My Love',
  title: 'Happy Birthday',
  subtitle: 'A little universe of our favorite moments, songs, and love letters',
  introMessage:
    'To the most beautiful person in my life, Happy Birthday! I made this liquid-glass keepsake just for you—every photo, every song, and every note is a piece of my heart.',
  birthdayWish:
    'May every dream you whisper tonight come true, and may I get to celebrate every birthday beside you forever.',
  milestoneDate: '2024-02-14',
  theme: 'rose-quartz',
  signature: 'Forever Yours',
  entranceEnabled: true,
  showCreateButton: true,
  reasons: [
    'The way your eyes light up whenever you talk about things you love.',
    'How safe, calm, and at home I feel every time you hold my hand.',
    'Your laugh—it is still my favorite sound in the entire world.',
    'All the tiny thoughtful things you do that make ordinary days magical.',
  ],
  timeline: [
    {
      id: 1,
      date: 'Day One',
      title: 'The Moment We Met',
      description: 'The day my favorite chapter started.',
    },
  ],
  coupons: [
    {
      id: 1,
      title: 'Candlelight Dinner Date',
      detail: 'Your favorite spot, completely on me.',
    },
  ],
  notes: [
    {
      id: 1,
      title: 'The Light You Bring',
      text: 'Every moment with you is my favorite. You bring so much warmth and light into my life, and I am endlessly grateful to be your person.',
      date: '2026-12-18',
      signature: 'Yours always',
    },
    {
      id: 2,
      title: 'Your Smile',
      text: 'I still catch myself smiling whenever you walk into a room. Even the most ordinary days turn magical the moment you laugh.',
      date: '2026-12-18',
      signature: 'All my love',
    },
    {
      id: 3,
      title: 'My Birthday Promise',
      text: 'Happy Birthday my love! I promise to keep cheering for you, holding your hand through every season, and making today as unforgettable as you are.',
      date: '2026-12-18',
      signature: 'Forever & always',
    },
  ],
  photos: [],
  songs: [
    {
      id: 1,
      title: 'Perfect',
      artist: 'Ed Sheeran',
      note: 'A timeless song dedicated to every moment we share.',
      url: '',
      cover: '',
    },
  ],
};

function makePlaceholderArt(label, index = 0) {
  const palettes = [
    ['#ff6b9d', '#c77dff'],
    ['#ff8fa3', '#ffb3c6'],
    ['#e066ff', '#ff758f'],
    ['#ff8a75', '#ff5e99'],
  ];
  const [c1, c2] = palettes[index % palettes.length];
  const safeText = String(label || 'Our Memory')
    .replace(/[<>&"']/g, '')
    .slice(0, 26);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="100%" stop-color="${c2}"/>
      </linearGradient>
    </defs>
    <rect width="600" height="750" fill="url(#g)"/>
    <circle cx="160" cy="180" r="140" fill="rgba(255,255,255,0.18)"/>
    <circle cx="460" cy="540" r="180" fill="rgba(255,255,255,0.12)"/>
    <text x="300" y="365" text-anchor="middle" fill="#ffffff" font-size="68" font-family="Georgia,serif">♥</text>
    <text x="300" y="430" text-anchor="middle" fill="rgba(255,255,255,0.92)" font-size="26" font-family="sans-serif">${safeText}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function normalizeContent(raw) {
  const data = raw && typeof raw === 'object' ? raw : {};
  return {
    recipientName: data.recipientName || DEFAULT_CONTENT.recipientName,
    title: data.title || DEFAULT_CONTENT.title,
    subtitle: data.subtitle || DEFAULT_CONTENT.subtitle,
    introMessage: data.introMessage || DEFAULT_CONTENT.introMessage,
    birthdayWish: data.birthdayWish || DEFAULT_CONTENT.birthdayWish,
    milestoneDate: data.milestoneDate || '',
    theme: data.theme || 'rose-quartz',
    signature: data.signature || 'Forever Yours',
    entranceEnabled: data.entranceEnabled !== false,
    showCreateButton: data.showCreateButton !== false,
    reasons: Array.isArray(data.reasons) ? data.reasons : DEFAULT_CONTENT.reasons,
    timeline: Array.isArray(data.timeline) ? data.timeline : DEFAULT_CONTENT.timeline,
    coupons: Array.isArray(data.coupons) ? data.coupons : DEFAULT_CONTENT.coupons,
    notes: Array.isArray(data.notes) ? data.notes : [],
    photos: Array.isArray(data.photos) ? data.photos : [],
    songs: Array.isArray(data.songs) ? data.songs : [],
  };
}

function toBase64Url(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function encodeGiftPayload(contentObj) {
  const clean = JSON.parse(JSON.stringify(normalizeContent(contentObj)));
  clean.showCreateButton = false;
  const bytes = new TextEncoder().encode(JSON.stringify(clean));

  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      return 'z.' + toBase64Url(compressed);
    } catch (_) {}
  }
  return 'u.' + toBase64Url(bytes);
}

async function decodeGiftPayload(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    let bytes;
    if (token.startsWith('z.') && typeof DecompressionStream !== 'undefined') {
      const raw = fromBase64Url(token.slice(2));
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(raw);
      writer.close();
      bytes = new Uint8Array(await new Response(ds.readable).arrayBuffer());
    } else if (token.startsWith('u.')) {
      bytes = fromBase64Url(token.slice(2));
    } else {
      bytes = fromBase64Url(token);
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch (_) {
    return null;
  }
}

function getGiftTokenFromUrl() {
  const hash = window.location.hash || '';
  if (hash.startsWith('#gift=')) {
    return decodeURIComponent(hash.slice('#gift='.length));
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('gift') || '';
}

async function loadPublicContent() {
  // 1. Standalone exported build embeds content directly
  if (typeof window !== 'undefined' && window.__EMBEDDED_CONTENT__) {
    const c = normalizeContent(window.__EMBEDDED_CONTENT__);
    c._isPersonalGift = true;
    return c;
  }

  // 2. Shared Read-Only Gift Link (#gift=... or ?gift=...)
  const giftToken = getGiftTokenFromUrl();
  if (giftToken) {
    const decoded = await decodeGiftPayload(giftToken);
    if (decoded) {
      const c = normalizeContent(decoded);
      c._isPersonalGift = true;
      c.showCreateButton = false;
      return c;
    }
  }

  // 3. Local preview query param from Admin Studio or Create Studio
  const params = new URLSearchParams(window.location.search);
  const previewKey = params.get('preview');
  if (previewKey === 'local' || previewKey === 'creator') {
    try {
      const key = previewKey === 'creator' ? 'glasslove_creator_draft_v1' : LOCAL_DRAFT_KEY;
      const cached = localStorage.getItem(key);
      if (cached) {
        const c = normalizeContent(JSON.parse(cached));
        c._isPersonalGift = true;
        return c;
      }
    } catch (_) {}
  }

  // 4. Static hosted content.json (Netlify / GitHub Pages / Vercel)
  try {
    const res = await fetch('./data/content.json', { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      return normalizeContent(json);
    }
  } catch (_) {}

  // 5. Fallback to localStorage or built-in defaults
  try {
    const cached = localStorage.getItem(LOCAL_DRAFT_KEY);
    if (cached) return normalizeContent(JSON.parse(cached));
  } catch (_) {}

  return normalizeContent(DEFAULT_CONTENT);
}

function parseMediaSource(url) {
  if (!url) return { type: 'none', src: '' };
  const trimmed = String(url).trim();

  // YouTube watch / short / share URLs
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      type: 'youtube',
      id: ytMatch[1],
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
    };
  }

  // Spotify track / album / playlist URLs
  const spMatch = trimmed.match(
    /open\.spotify\.com\/(track|album|playlist)\/([A-Za-z0-9]+)/
  );
  if (spMatch) {
    return {
      type: 'spotify',
      embedUrl: `https://open.spotify.com/embed/${spMatch[1]}/${spMatch[2]}?utm_source=generator&theme=0`,
    };
  }

  return { type: 'audio', src: trimmed };
}

function showToast(message) {
  let el = document.getElementById('glass-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'glass-toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el._timer);
  el._timer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* Pointer-following Liquid Specular Highlight */
function initLiquidGlassEffects() {
  if (document.documentElement.classList.contains('lite')) return;
  const updatePos = (clientX, clientY) => {
    document.querySelectorAll('.liquid-glass').forEach((card) => {
      const rect = card.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
    });
  };
  window.addEventListener('pointermove', (e) => updatePos(e.clientX, e.clientY), {
    passive: true,
  });
}

/* Floating Bokeh Hearts & Celebration Confetti Canvas */
function initHeartsCanvas() {
  const canvas = document.getElementById('hearts-canvas');
  if (!canvas) return { burst: () => {} };
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;

  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const floaters = Array.from({ length: document.documentElement.classList.contains('lite') ? 7 : 18 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: 6 + Math.random() * 14,
    vy: 0.25 + Math.random() * 0.45,
    vx: (Math.random() - 0.5) * 0.35,
    alpha: 0.12 + Math.random() * 0.22,
  }));

  const bursts = [];

  function drawHeart(x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 20, size / 20);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-12, -6, -20, 8, 0, 22);
    ctx.bezierCurveTo(20, 8, 12, -6, 0, 6);
    ctx.fill();
    ctx.restore();
  }

  const LITE = document.documentElement.classList.contains('lite');
  let lastT = 0;
  function tick(now) {
    if (document.hidden || (LITE && now - lastT < 33)) return requestAnimationFrame(tick);
    lastT = now;
    ctx.clearRect(0, 0, w, h);

    for (const f of floaters) {
      f.y -= f.vy;
      f.x += f.vx;
      if (f.y < -40) {
        f.y = h + 30;
        f.x = Math.random() * w;
      }
      drawHeart(f.x, f.y, f.r, '#ffb3c6', f.alpha);
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.11;
      p.life -= 0.016;
      if (p.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      drawHeart(p.x, p.y, p.size, p.color, Math.max(0, p.life));
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  return {
    burst(cx = w / 2, cy = h / 2, count = 28) {
      const colors = ['#ff6b9d', '#ffb3c6', '#c77dff', '#ffd6a5', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 2.5 + Math.random() * 6;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.2,
          size: 10 + Math.random() * 14,
          color: colors[i % colors.length],
          life: 1,
        });
      }
    },
  };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

window.GlassLove = {
  DEFAULT_CONTENT,
  LOCAL_DRAFT_KEY,
  makePlaceholderArt,
  normalizeContent,
  encodeGiftPayload,
  decodeGiftPayload,
  loadPublicContent,
  parseMediaSource,
  showToast,
  initLiquidGlassEffects,
  initHeartsCanvas,
  escapeHtml,
};
