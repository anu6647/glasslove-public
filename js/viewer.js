/* Public Girlfriend Experience — Read-Only Interactive Renderer */
(async function () {
  const {
    loadPublicContent,
    makePlaceholderArt,
    parseMediaSource,
    showToast,
    initLiquidGlassEffects,
    initHeartsCanvas,
    escapeHtml,
  } = window.GlassLove;

  initLiquidGlassEffects();
  const heartsFX = initHeartsCanvas();

  const content = await loadPublicContent();
  if (content.theme && content.theme !== 'rose-quartz') {
    document.body.setAttribute('data-theme', content.theme);
  }
  document.title = `${content.title} ${content.recipientName} — Liquid Glass Love`;

  /* 0. Grand Liquid Glass Gift Entrance */
  const veil = document.getElementById('gift-veil');
  document.getElementById('veil-recipient').textContent = content.recipientName;
  if (!content.entranceEnabled) {
    veil.remove();
  } else {
    document.getElementById('open-gift-btn').addEventListener('click', () => {
      veil.classList.add('dismissed');
      heartsFX.burst(window.innerWidth / 2, window.innerHeight / 2, 46);
      setTimeout(() => veil.remove(), 700);
    });
  }

  /* 1. Hero & Milestone Counter */
  document.getElementById('hero-title-text').textContent = content.title;
  document.getElementById('hero-recipient').textContent = content.recipientName;
  document.getElementById('hero-subtitle').textContent = content.subtitle;
  document.getElementById('hero-intro').textContent = content.introMessage;

  const brandEl = document.getElementById('top-bar-brand');
  if (brandEl) brandEl.textContent = `${content.title}, ${content.recipientName}`;

  if (content.showCreateButton && !content._isPersonalGift) {
    const topCreate = document.getElementById('top-create-btn');
    const footerCta = document.getElementById('showcase-footer');
    if (topCreate) topCreate.hidden = false;
    if (footerCta) footerCta.hidden = false;
  }

  if (content.milestoneDate) {
    const startMs = new Date(content.milestoneDate + 'T00:00:00').getTime();
    if (!Number.isNaN(startMs)) {
      const counterWrap = document.getElementById('milestone-counter');
      counterWrap.hidden = false;
      const updateCounter = () => {
        const diff = Math.max(0, Date.now() - startMs);
        const secs = Math.floor(diff / 1000);
        const days = Math.floor(secs / 86400);
        const hours = Math.floor((secs % 86400) / 3600);
        const mins = Math.floor((secs % 3600) / 60);
        const remSecs = secs % 60;
        document.getElementById('cnt-days').textContent = days.toLocaleString();
        document.getElementById('cnt-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('cnt-mins').textContent = String(mins).padStart(2, '0');
        document.getElementById('cnt-secs').textContent = String(remSecs).padStart(2, '0');
      };
      updateCounter();
      setInterval(updateCounter, 1000);
    }
  }

  /* 2. Interactive Birthday Cake Candle Ritual */
  let candlesBlown = false;
  const wishReveal = document.getElementById('wish-reveal');
  const wishBtn = document.getElementById('wish-btn');
  const cakeTrigger = document.getElementById('cake-trigger');

  function toggleCandles(e) {
    candlesBlown = !candlesBlown;
    document.querySelectorAll('.flame').forEach((f) => {
      f.classList.toggle('blown', candlesBlown);
    });
    if (candlesBlown) {
      wishReveal.textContent = content.birthdayWish;
      wishReveal.classList.add('visible');
      wishBtn.textContent = '🕯️ Relight Candles';
      const rect = cakeTrigger.getBoundingClientRect();
      heartsFX.burst(rect.left + rect.width / 2, rect.top + 30, 42);
      showToast('Happy Birthday! Make a wish ✨');
    } else {
      wishReveal.classList.remove('visible');
      wishBtn.textContent = '🎂 Tap Cake to Blow Candles & Reveal Wish';
    }
    if (e && e.stopPropagation) e.stopPropagation();
  }

  cakeTrigger.addEventListener('click', toggleCandles);
  cakeTrigger.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleCandles(e);
    }
  });
  wishBtn.addEventListener('click', toggleCandles);

  document.getElementById('sparkle-btn').addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    heartsFX.burst(r.left + r.width / 2, r.top, 30);
  });

  /* 2b. Reasons I Love You Shuffle Deck */
  const reasons = content.reasons || [];
  if (reasons.length > 0) {
    const reasonsSec = document.getElementById('reasons');
    reasonsSec.hidden = false;
    const reasonQuote = document.getElementById('reason-quote');
    const reasonCounter = document.getElementById('reason-counter');
    let reasonIdx = 0;

    const showReason = () => {
      reasonCounter.textContent = `Reason #${reasonIdx + 1} of ${reasons.length}`;
      reasonQuote.textContent = `“${reasons[reasonIdx]}”`;
    };
    showReason();

    document.getElementById('next-reason-btn').addEventListener('click', (e) => {
      reasonQuote.classList.add('swapping');
      const r = e.currentTarget.getBoundingClientRect();
      heartsFX.burst(r.left + r.width / 2, r.top, 14);
      setTimeout(() => {
        reasonIdx = (reasonIdx + 1) % reasons.length;
        showReason();
        reasonQuote.classList.remove('swapping');
      }, 220);
    });
  }

  /* 3. Photo Gallery & Touch-Swipe Lightbox */
  const photoGrid = document.getElementById('photo-grid');
  const photos =
    content.photos.length > 0
      ? content.photos
      : [
          {
            url: makePlaceholderArt('Our First Date', 0),
            caption: 'Every snapshot of our favorite moments belongs right here ✨',
            date: 'Memory #1',
          },
          {
            url: makePlaceholderArt('Best Day Together', 1),
            caption: 'Every photo of us lives inside this liquid-glass album.',
            date: 'Memory #2',
          },
        ];

  photoGrid.innerHTML = photos
    .map(
      (p, idx) => `
      <article class="liquid-glass liquid-glass--interactive photo-card" data-photo-idx="${idx}" tabindex="0">
        <div class="photo-frame">
          <img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.caption || 'Memory')}" loading="lazy" />
        </div>
        <div class="photo-meta">
          <p class="photo-caption">${escapeHtml(p.caption || 'A favorite moment')}</p>
          ${p.date ? `<span class="photo-date">${escapeHtml(p.date)}</span>` : ''}
        </div>
      </article>`
    )
    .join('');

  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-caption');
  const lbDate = document.getElementById('lightbox-date');
  let activePhotoIdx = 0;

  function openLightbox(idx) {
    activePhotoIdx = (idx + photos.length) % photos.length;
    const item = photos[activePhotoIdx];
    lbImg.src = item.url;
    lbCap.textContent = item.caption || '';
    lbDate.textContent = item.date || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  photoGrid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-photo-idx]');
    if (card) openLightbox(Number(card.dataset.photoIdx));
  });
  document.getElementById('lb-prev').addEventListener('click', () => openLightbox(activePhotoIdx - 1));
  document.getElementById('lb-next').addEventListener('click', () => openLightbox(activePhotoIdx + 1));
  document.getElementById('lb-close').addEventListener('click', closeLightbox);
  document.getElementById('lb-heart').addEventListener('click', (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    heartsFX.burst(r.left + r.width / 2, r.top, 26);
    showToast('💖 Loved this memory!');
  });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  let touchStartX = 0;
  lightbox.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );
  lightbox.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 45) {
      openLightbox(dx < 0 ? activePhotoIdx + 1 : activePhotoIdx - 1);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(activePhotoIdx - 1);
    if (e.key === 'ArrowRight') openLightbox(activePhotoIdx + 1);
  });

  /* 4. Liquid Glass Music Player + Floating Mini Pill */
  const songs = content.songs;
  const audioEl = document.getElementById('audio-el');
  const vinylDisc = document.getElementById('vinyl-disc');
  const vinylArt = document.getElementById('vinyl-art');
  const trackTitle = document.getElementById('track-title');
  const trackArtist = document.getElementById('track-artist');
  const trackNote = document.getElementById('track-note');
  const seekBar = document.getElementById('seek-bar');
  const timeCurrent = document.getElementById('time-current');
  const timeDuration = document.getElementById('time-duration');
  const playPauseBtn = document.getElementById('play-pause');
  const audioWrap = document.getElementById('audio-controls-wrap');
  const embedBox = document.getElementById('embed-box');
  const playlistEl = document.getElementById('playlist');
  const miniPlayer = document.getElementById('mini-player');
  const miniTrackName = document.getElementById('mini-track-name');
  const miniToggleBtn = document.getElementById('mini-toggle-btn');

  let currentTrackIdx = 0;

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function syncPlayState(isPlaying) {
    vinylDisc.classList.toggle('playing', isPlaying);
    playPauseBtn.textContent = isPlaying ? '⏸ Pause' : '▶ Play';
    miniToggleBtn.textContent = isPlaying ? '⏸' : '▶';
    miniPlayer.classList.toggle('visible', isPlaying);
  }

  function renderPlaylist() {
    if (songs.length === 0) {
      playlistEl.innerHTML = `<div class="empty-state">No songs added yet.</div>`;
      return;
    }
    playlistEl.innerHTML = songs
      .map(
        (s, idx) => `
      <button type="button" class="playlist-item ${idx === currentTrackIdx ? 'active' : ''}" data-song-idx="${idx}">
        <span>
          <strong>${escapeHtml(s.title || 'Untitled Song')}</strong>
          <span style="opacity:0.7; font-size:0.86rem;"> — ${escapeHtml(s.artist || 'Our Playlist')}</span>
        </span>
        <span style="font-size:0.85rem;">${idx === currentTrackIdx ? '♪ Active' : '▶'}</span>
      </button>`
      )
      .join('');
  }

  function selectTrack(idx, autoPlay = false) {
    if (songs.length === 0) return;
    currentTrackIdx = (idx + songs.length) % songs.length;
    const song = songs[currentTrackIdx];
    const media = parseMediaSource(song.url);

    trackTitle.textContent = song.title || 'Untitled Song';
    trackArtist.textContent = song.artist || 'Dedicated to You';
    trackNote.textContent = song.note || '';
    miniTrackName.textContent = song.title || 'Our Song';
    vinylArt.src = song.cover || makePlaceholderArt(song.title || 'Song', currentTrackIdx);

    audioEl.pause();
    syncPlayState(false);
    embedBox.innerHTML = '';
    embedBox.hidden = true;
    audioWrap.hidden = false;

    if (media.type === 'youtube' || media.type === 'spotify') {
      audioWrap.hidden = true;
      embedBox.hidden = false;
      const height = media.type === 'spotify' ? '152' : '220';
      embedBox.innerHTML = `<iframe src="${escapeHtml(media.embedUrl)}" height="${height}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
      if (autoPlay) vinylDisc.classList.add('playing');
    } else if (media.type === 'audio' && media.src) {
      audioEl.src = media.src;
      if (autoPlay) {
        audioEl
          .play()
          .then(() => syncPlayState(true))
          .catch(() => showToast('Tap Play to start audio'));
      }
    } else {
      audioEl.removeAttribute('src');
      audioEl.load();
    }
    renderPlaylist();
  }

  function toggleAudio() {
    const song = songs[currentTrackIdx];
    if (!song || !song.url) {
      showToast('No audio attached to this sample song yet');
      return;
    }
    if (audioEl.paused) {
      audioEl
        .play()
        .then(() => syncPlayState(true))
        .catch(() => showToast('Unable to play this audio source'));
    } else {
      audioEl.pause();
      syncPlayState(false);
    }
  }

  playPauseBtn.addEventListener('click', toggleAudio);
  miniToggleBtn.addEventListener('click', toggleAudio);

  document.getElementById('prev-track').addEventListener('click', () => selectTrack(currentTrackIdx - 1, true));
  document.getElementById('next-track').addEventListener('click', () => selectTrack(currentTrackIdx + 1, true));

  audioEl.addEventListener('timeupdate', () => {
    if (!audioEl.duration) return;
    seekBar.value = String((audioEl.currentTime / audioEl.duration) * 100);
    timeCurrent.textContent = formatTime(audioEl.currentTime);
    timeDuration.textContent = formatTime(audioEl.duration);
  });
  audioEl.addEventListener('ended', () => selectTrack(currentTrackIdx + 1, true));
  seekBar.addEventListener('input', () => {
    if (audioEl.duration) {
      audioEl.currentTime = (Number(seekBar.value) / 100) * audioEl.duration;
    }
  });

  playlistEl.addEventListener('click', (e) => {
    const item = e.target.closest('[data-song-idx]');
    if (item) selectTrack(Number(item.dataset.songIdx), true);
  });

  if (songs.length > 0) selectTrack(0, false);
  else renderPlaylist();

  /* 5. Our Story Timeline */
  const timeline = content.timeline || [];
  if (timeline.length > 0) {
    const tlSec = document.getElementById('timeline');
    tlSec.hidden = false;
    document.getElementById('timeline-list').innerHTML = timeline
      .map(
        (m) => `
      <div class="timeline-item">
        <span class="photo-date" style="margin:0 0 4px;">${escapeHtml(m.date || '')}</span>
        <h3 style="margin:0; font-family:var(--font-display); font-size:1.18rem;">${escapeHtml(m.title)}</h3>
        <p style="margin:6px 0 0; font-size:0.9rem; color:var(--text-secondary);">${escapeHtml(m.description || '')}</p>
      </div>`
      )
      .join('');
  }

  /* 6. Sealed Love Notes */
  const notesGrid = document.getElementById('notes-grid');
  if (content.notes.length === 0) {
    notesGrid.innerHTML = `<div class="liquid-glass empty-state">No love notes added yet.</div>`;
  } else {
    notesGrid.innerHTML = content.notes
      .map(
        (n, idx) => `
      <article class="liquid-glass liquid-glass--interactive note-envelope" data-note-idx="${idx}" tabindex="0">
        <div>
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
            <span class="note-seal">💌</span>
            <span class="photo-date" style="margin:0;">${escapeHtml(n.date || '')}</span>
          </div>
          <h3 style="margin:14px 0 4px; font-family:var(--font-display); font-size:1.25rem;">
            ${escapeHtml(n.title || `Love Note #${idx + 1}`)}
          </h3>
        </div>
        <div class="note-sealed-view">
          <p class="note-sealed-hint">Tap wax seal to open this letter ✨</p>
        </div>
        <div class="note-body">
          <p style="margin:0;">${escapeHtml(n.text)}</p>
          <div class="note-signature">${escapeHtml(n.signature || content.signature)}</div>
        </div>
      </article>`
      )
      .join('');
  }

  notesGrid.addEventListener('click', (e) => {
    const card = e.target.closest('.note-envelope');
    if (!card) return;
    const wasOpen = card.classList.contains('opened');
    card.classList.toggle('opened');
    if (!wasOpen) {
      const r = card.getBoundingClientRect();
      heartsFX.burst(r.left + r.width / 2, r.top + 40, 18);
    }
  });

  document.getElementById('open-all-notes').addEventListener('click', () => {
    document.querySelectorAll('.note-envelope').forEach((c) => c.classList.add('opened'));
    heartsFX.burst(window.innerWidth / 2, window.innerHeight / 2, 32);
  });

  /* 7. Interactive Birthday Love Coupons */
  const coupons = content.coupons || [];
  if (coupons.length > 0) {
    const couponsSec = document.getElementById('coupons');
    couponsSec.hidden = false;
    const REDEEM_KEY = 'glasslove_redeemed_coupons_v1';
    let redeemedIds = [];
    try {
      redeemedIds = JSON.parse(localStorage.getItem(REDEEM_KEY) || '[]');
    } catch (_) {}

    const grid = document.getElementById('coupons-grid');
    const renderCoupons = () => {
      grid.innerHTML = coupons
        .map((c, idx) => {
          const cid = String(c.id ?? idx);
          const isRedeemed = redeemedIds.includes(cid);
          return `
          <article class="liquid-glass liquid-glass--interactive coupon-card ${isRedeemed ? 'redeemed' : ''}">
            <div>
              <span class="section-kicker">Gift Voucher</span>
              <h3 style="margin:4px 0 6px; font-family:var(--font-display); font-size:1.2rem;">${escapeHtml(c.title)}</h3>
              <p style="margin:0; font-size:0.88rem; color:var(--text-secondary);">${escapeHtml(c.detail || '')}</p>
            </div>
            <button type="button" class="liquid-pill ${isRedeemed ? '' : 'liquid-pill--primary'} liquid-pill--sm" data-coupon-id="${escapeHtml(cid)}">
              ${isRedeemed ? '💖 Redeemed With Love' : '🎟 Redeem Gift'}
            </button>
          </article>`;
        })
        .join('');
    };
    renderCoupons();

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-coupon-id]');
      if (!btn) return;
      const cid = btn.dataset.couponId;
      if (!redeemedIds.includes(cid)) {
        redeemedIds.push(cid);
        try {
          localStorage.setItem(REDEEM_KEY, JSON.stringify(redeemedIds));
        } catch (_) {}
        const r = btn.getBoundingClientRect();
        heartsFX.burst(r.left + r.width / 2, r.top, 26);
        showToast('Coupon redeemed! Screenshot or tell him anytime 💖');
        renderCoupons();
      }
    });
  }

  /* 8. Active Dock Highlight on Scroll */
  const dockLinks = document.querySelectorAll('.dock-link');
  const sections = ['home', 'memories', 'music', 'timeline', 'notes', 'coupons']
    .map((id) => document.getElementById(id))
    .filter((el) => el && !el.hidden);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          dockLinks.forEach((l) =>
            l.classList.toggle('active', l.dataset.section === entry.target.id)
          );
        }
      });
    },
    { threshold: 0.25 }
  );
  sections.forEach((s) => observer.observe(s));
})();
