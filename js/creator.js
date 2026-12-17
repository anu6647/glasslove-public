/* Public "Create Your Own" Gift Builder — No server or admin login required */
(async function () {
  const {
    DEFAULT_CONTENT,
    normalizeContent,
    encodeGiftPayload,
    showToast,
    initLiquidGlassEffects,
    initHeartsCanvas,
    escapeHtml,
    makePlaceholderArt,
  } = window.GlassLove;

  initLiquidGlassEffects();
  initHeartsCanvas();

  const CREATOR_DRAFT_KEY = 'glasslove_creator_draft_v1';

  function loadDraft() {
    try {
      const raw = localStorage.getItem(CREATOR_DRAFT_KEY);
      if (raw) return normalizeContent(JSON.parse(raw));
    } catch (_) {}
    const fresh = JSON.parse(JSON.stringify(DEFAULT_CONTENT));
    fresh.showCreateButton = false;
    return normalizeContent(fresh);
  }

  let draft = loadDraft();

  function saveDraft() {
    draft = normalizeContent(draft);
    draft.showCreateButton = false;
    try {
      localStorage.setItem(CREATOR_DRAFT_KEY, JSON.stringify(draft));
    } catch (_) {
      showToast('Draft is large—use image URLs or Download Standalone HTML');
    }
  }

  if (draft.theme && draft.theme !== 'rose-quartz') {
    document.body.setAttribute('data-theme', draft.theme);
  }

  const fieldMap = {
    'cf-recipient': 'recipientName',
    'cf-title': 'title',
    'cf-subtitle': 'subtitle',
    'cf-intro': 'introMessage',
    'cf-wish': 'birthdayWish',
    'cf-date': 'milestoneDate',
    'cf-theme': 'theme',
    'cf-signature': 'signature',
  };

  Object.entries(fieldMap).forEach(([id, key]) => {
    const el = document.getElementById(id);
    el.value = draft[key] || '';
    el.addEventListener('input', () => {
      draft[key] = el.value;
      if (key === 'theme') {
        if (el.value === 'rose-quartz') document.body.removeAttribute('data-theme');
        else document.body.setAttribute('data-theme', el.value);
      }
      saveDraft();
    });
  });

  const entEl = document.getElementById('cf-entrance');
  entEl.checked = draft.entranceEnabled !== false;
  entEl.addEventListener('change', () => {
    draft.entranceEnabled = entEl.checked;
    saveDraft();
  });

  document.getElementById('c-reset-btn').addEventListener('click', () => {
    localStorage.removeItem(CREATOR_DRAFT_KEY);
    location.reload();
  });

  /* Compact Photo Compressor for URL Links */
  function compressForShare(file, maxDim = 480, quality = 0.72) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handlePhotoFiles(files) {
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await compressForShare(file);
      draft.photos.push({
        url: dataUrl,
        caption: file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
        date: new Date().toISOString().slice(0, 10),
      });
    }
    saveDraft();
    renderPhotos();
    showToast('Photos added! 📸');
  }

  const drop = document.getElementById('c-photo-drop');
  document.getElementById('c-photo-file').addEventListener('change', (e) => handlePhotoFiles(Array.from(e.target.files || [])));
  drop.addEventListener('dragover', (e) => {
    e.preventDefault();
    drop.classList.add('dragover');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('dragover'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('dragover');
    handlePhotoFiles(Array.from(e.dataTransfer.files || []));
  });

  document.getElementById('c-add-photo-btn').addEventListener('click', () => {
    const url = document.getElementById('c-photo-url').value.trim();
    const caption = document.getElementById('c-photo-cap').value.trim() || 'Our Memory';
    const date = document.getElementById('c-photo-date').value.trim();
    if (!url) return showToast('Paste an image URL first');
    draft.photos.push({ url, caption, date });
    document.getElementById('c-photo-url').value = '';
    document.getElementById('c-photo-cap').value = '';
    document.getElementById('c-photo-date').value = '';
    saveDraft();
    renderPhotos();
    showToast('Photo added! 📸');
  });

  function renderPhotos() {
    const wrap = document.getElementById('c-photos-list');
    if (draft.photos.length === 0) {
      wrap.innerHTML = `<div class="empty-state">No photos yet. Upload or paste image URLs above.</div>`;
      return;
    }
    wrap.innerHTML = draft.photos
      .map(
        (p, idx) => `
      <div class="admin-item-row">
        <img class="admin-thumb" src="${escapeHtml(p.url || makePlaceholderArt('Photo', idx))}" alt="thumb" />
        <div style="flex:1; min-width:0; display:grid; gap:6px;">
          <input type="text" class="glass-input" data-cp-cap="${idx}" value="${escapeHtml(p.caption || '')}" placeholder="Caption" />
          <input type="text" class="glass-input" data-cp-date="${idx}" value="${escapeHtml(p.date || '')}" placeholder="Date" />
        </div>
        <button type="button" class="liquid-pill liquid-pill--danger liquid-pill--sm" data-cp-del="${idx}">✕</button>
      </div>`
      )
      .join('');
    wrap.querySelectorAll('[data-cp-cap]').forEach((el) =>
      el.addEventListener('input', () => {
        draft.photos[Number(el.dataset.cpCap)].caption = el.value;
        saveDraft();
      })
    );
    wrap.querySelectorAll('[data-cp-date]').forEach((el) =>
      el.addEventListener('input', () => {
        draft.photos[Number(el.dataset.cpDate)].date = el.value;
        saveDraft();
      })
    );
    wrap.querySelectorAll('[data-cp-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        draft.photos.splice(Number(btn.dataset.cpDel), 1);
        saveDraft();
        renderPhotos();
      })
    );
  }

  /* Songs */
  document.getElementById('c-add-song-btn').addEventListener('click', () => {
    const title = document.getElementById('c-song-title').value.trim();
    const artist = document.getElementById('c-song-artist').value.trim() || 'Our Song';
    const note = document.getElementById('c-song-note').value.trim();
    const url = document.getElementById('c-song-url').value.trim();
    if (!title) return showToast('Enter a song title');
    draft.songs.push({ id: Date.now(), title, artist, note, url, cover: '' });
    document.getElementById('c-song-title').value = '';
    document.getElementById('c-song-artist').value = '';
    document.getElementById('c-song-note').value = '';
    document.getElementById('c-song-url').value = '';
    saveDraft();
    renderSongs();
    showToast('Song added! 🎵');
  });

  function renderSongs() {
    const wrap = document.getElementById('c-songs-list');
    wrap.innerHTML = draft.songs
      .map(
        (s, idx) => `
      <div class="admin-item-row">
        <div style="flex:1; min-width:0;">
          <strong>${escapeHtml(s.title)}</strong> — <span style="color:var(--rose-soft);">${escapeHtml(s.artist || '')}</span>
        </div>
        <button type="button" class="liquid-pill liquid-pill--danger liquid-pill--sm" data-cs-del="${idx}">✕</button>
      </div>`
      )
      .join('');
    wrap.querySelectorAll('[data-cs-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        draft.songs.splice(Number(btn.dataset.csDel), 1);
        saveDraft();
        renderSongs();
      })
    );
  }

  /* Notes, Reasons, Coupons */
  document.getElementById('c-add-note-btn').addEventListener('click', () => {
    const title = document.getElementById('c-note-title').value.trim() || 'For You';
    const date = document.getElementById('c-note-date').value.trim();
    const signature = document.getElementById('c-note-sig').value.trim() || draft.signature;
    const text = document.getElementById('c-note-text').value.trim();
    if (!text) return showToast('Write your love note first');
    draft.notes.push({ id: Date.now(), title, date, signature, text });
    document.getElementById('c-note-title').value = '';
    document.getElementById('c-note-date').value = '';
    document.getElementById('c-note-sig').value = '';
    document.getElementById('c-note-text').value = '';
    saveDraft();
    renderNotes();
    showToast('Love note added! 💌');
  });

  function renderNotes() {
    const wrap = document.getElementById('c-notes-list');
    wrap.innerHTML = draft.notes
      .map(
        (n, idx) => `
      <div class="admin-item-row">
        <div style="flex:1; min-width:0;">
          <strong>${escapeHtml(n.title)}</strong>
          <div style="font-size:0.84rem; color:var(--text-secondary);">${escapeHtml(n.text)}</div>
        </div>
        <button type="button" class="liquid-pill liquid-pill--danger liquid-pill--sm" data-cn-del="${idx}">✕</button>
      </div>`
      )
      .join('');
    wrap.querySelectorAll('[data-cn-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        draft.notes.splice(Number(btn.dataset.cnDel), 1);
        saveDraft();
        renderNotes();
      })
    );
  }

  document.getElementById('c-add-reason-btn').addEventListener('click', () => {
    const val = document.getElementById('c-reason-input').value.trim();
    if (!val) return showToast('Write a reason first');
    draft.reasons.push(val);
    document.getElementById('c-reason-input').value = '';
    saveDraft();
    renderReasons();
  });

  function renderReasons() {
    const wrap = document.getElementById('c-reasons-list');
    wrap.innerHTML = draft.reasons
      .map(
        (r, idx) => `
      <div class="admin-item-row">
        <div style="flex:1;">${escapeHtml(r)}</div>
        <button type="button" class="liquid-pill liquid-pill--danger liquid-pill--sm" data-cr-del="${idx}">✕</button>
      </div>`
      )
      .join('');
    wrap.querySelectorAll('[data-cr-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        draft.reasons.splice(Number(btn.dataset.crDel), 1);
        saveDraft();
        renderReasons();
      })
    );
  }

  document.getElementById('c-add-coupon-btn').addEventListener('click', () => {
    const title = document.getElementById('c-coupon-title').value.trim();
    const detail = document.getElementById('c-coupon-detail').value.trim();
    if (!title) return showToast('Enter a coupon title');
    draft.coupons.push({ id: Date.now(), title, detail });
    document.getElementById('c-coupon-title').value = '';
    document.getElementById('c-coupon-detail').value = '';
    saveDraft();
    renderCoupons();
  });

  function renderCoupons() {
    const wrap = document.getElementById('c-coupons-list');
    wrap.innerHTML = draft.coupons
      .map(
        (c, idx) => `
      <div class="admin-item-row">
        <div style="flex:1;">
          <strong>${escapeHtml(c.title)}</strong>
          <div style="font-size:0.82rem; color:var(--text-secondary);">${escapeHtml(c.detail || '')}</div>
        </div>
        <button type="button" class="liquid-pill liquid-pill--danger liquid-pill--sm" data-cc-del="${idx}">✕</button>
      </div>`
      )
      .join('');
    wrap.querySelectorAll('[data-cc-del]').forEach((btn) =>
      btn.addEventListener('click', () => {
        draft.coupons.splice(Number(btn.dataset.ccDel), 1);
        saveDraft();
        renderCoupons();
      })
    );
  }

  /* Generate & Copy Shareable Link */
  async function generateAndCopy() {
    saveDraft();
    const token = await encodeGiftPayload(draft);
    const baseUrl = new URL('./index.html', window.location.href).href;
    const shareUrl = `${baseUrl}#gift=${encodeURIComponent(token)}`;
    document.getElementById('c-share-url').value = shareUrl;
    const kb = (shareUrl.length / 1024).toFixed(1);
    document.getElementById('c-link-stats').textContent =
      `Link size: ${kb} KB • Read-only for her` +
      (shareUrl.length > 28000 ? ' (Tip: very long URL—use Download Standalone index.html or image URLs for best results)' : '');
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Shareable read-only link copied! 🔗💖');
    } catch (_) {
      showToast('Link generated below—copy it and send to her!');
    }
  }

  document.getElementById('c-copy-link-btn').addEventListener('click', generateAndCopy);
  document.getElementById('c-gen-top-btn').addEventListener('click', generateAndCopy);

  /* Standalone HTML Export */
  document.getElementById('c-export-html-btn').addEventListener('click', async () => {
    showToast('Building standalone read-only index.html...');
    saveDraft();
    const exportData = JSON.parse(JSON.stringify(draft));
    exportData.showCreateButton = false;

    const [htmlSrc, cssSrc, sharedSrc, viewerSrc, enhSrc, heartSrc, fxSrc] = await Promise.all([
      fetch('./index.html').then((r) => r.text()),
      fetch('./css/liquid-glass.css').then((r) => r.text()),
      fetch('./js/shared.js').then((r) => r.text()),
      fetch('./js/viewer.js').then((r) => r.text()),
      fetch('./css/enhance.css').then((r) => r.text()),
      fetch('./js/heart3d.js').then((r) => r.text()),
      fetch('./js/fx.js').then((r) => r.text()),
    ]);

    const safeJson = JSON.stringify(exportData).replace(/<\/script/gi, '<\\/script');
    const bundled = htmlSrc
      .replace('<link rel="stylesheet" href="./css/liquid-glass.css" />', () => `<style>\n${cssSrc}\n</style>`)
      .replace(
        '<script src="./js/shared.js"></script>',
        () => `<script>\nwindow.__EMBEDDED_CONTENT__ = ${safeJson};\n</script>\n<script>\n${sharedSrc}\n</script>`
      )
      .replace('<link rel="stylesheet" href="./css/enhance.css" />', () => `<style>\n${enhSrc}\n</style>`)
      .replace('<script src="./js/viewer.js"></script>', () => `<script>\n${viewerSrc}\n</script>`)
      .replace('<script src="./js/heart3d.js"></script>', () => `<script>\n${heartSrc}\n</script>`)
      .replace('<script src="./js/fx.js"></script>', () => `<script>\n${fxSrc}\n</script>`);

    const blob = new Blob([bundled], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'index.html';
    a.click();
    showToast('Downloaded standalone read-only index.html! 📦');
  });

  renderPhotos();
  renderSongs();
  renderNotes();
  renderReasons();
  renderCoupons();
})();
