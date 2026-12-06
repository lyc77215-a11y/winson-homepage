(function () {
  'use strict';

  const engine = window.MercuryEngine;
  const perf = window.MercuryPerf;
  const cfg = window.SITE_CONFIG || {};
  if (!engine) return;

  const isCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

  const SPECTRUM_DOT_MAP = {
    chrome: '#4f8ff7',
    gold: '#f59e0b',
    titanium: '#a855f7',
    emerald: '#10b981'
  };

  // Initialize default liquid metal spectrum from config
  if (perf && cfg.defaultSpectrum) {
    perf.setSpectrum(cfg.defaultSpectrum, false);
  }

  // =========================================================================
  // TOAST FEEDBACK & SOFT UI CHIME SYNTH
  // =========================================================================
  let audioCtx = null;
  let soundEnabled = true;
  let toastTimer = null;
  const toastEl = document.getElementById('toast-notice');

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-shown');
    }, 2300);
  }

  function ensureAudioCtx() {
    if (!soundEnabled) return null;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playUiChime(freqStart, freqEnd) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqStart || 520, now);
      osc.frequency.exponentialRampToValueAtTime(freqEnd || 780, now + 0.12);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.24);
    } catch (_) {}
  }

  function playFluidBurstSound() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 0.32);
      filter.frequency.exponentialRampToValueAtTime(160, now + 1.75);

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(215, now + 0.42);
      osc.frequency.exponentialRampToValueAtTime(82, now + 1.75);

      sub.type = 'sine';
      sub.frequency.setValueAtTime(55, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 1.6);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.1, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 1.85);
      sub.stop(now + 1.85);
    } catch (_) {}
  }

  function copyTextToClipboard(text, successMsg) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => {
          playUiChime(580, 880);
          showToast(successMsg);
        })
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      playUiChime(580, 880);
      showToast(successMsg);
    } catch (_) {
      showToast(`请手动复制：${text}`);
    }
    document.body.removeChild(ta);
  }

  // =========================================================================
  // APPLY CENTRALIZED SITE_CONFIG TO DOM
  // =========================================================================
  if (cfg.pageTitle) {
    document.title = cfg.pageTitle;
  }
  if (cfg.brandName) {
    document.querySelectorAll('.js-brand-domain').forEach((el) => {
      el.textContent = cfg.brandName;
    });
  }

  const navLinksWrap = document.getElementById('nav-links');
  if (navLinksWrap && Array.isArray(cfg.navLinks)) {
    navLinksWrap.innerHTML = cfg.navLinks
      .map(
        (item) =>
          `<a href="${item.href}" class="nav-link"${item.openContact ? ' data-open-contact="true"' : ''}>${item.label}</a>`
      )
      .join('');
  }

  const navCta = document.getElementById('nav-cta');
  if (navCta && cfg.navCta) {
    navCta.textContent = cfg.navCta.label;
    navCta.setAttribute('href', cfg.navCta.href);
    if (cfg.navCta.openContact) {
      navCta.setAttribute('data-open-contact', 'true');
    } else {
      navCta.removeAttribute('data-open-contact');
    }
  }

  // Live Status Pill + Local Clock
  const statusPill = document.getElementById('live-status-pill');
  const statusText = document.getElementById('status-pill-text');
  const statusTime = document.getElementById('status-local-time');
  if (statusPill && cfg.statusBadge) {
    if (cfg.statusBadge.enabled === false) {
      statusPill.style.display = 'none';
    } else {
      if (statusText && cfg.statusBadge.text) statusText.textContent = cfg.statusBadge.text;
      if (statusTime && cfg.statusBadge.showLocalTime) {
        const updateClock = () => {
          const now = new Date();
          const hh = String(now.getHours()).padStart(2, '0');
          const mm = String(now.getMinutes()).padStart(2, '0');
          statusTime.textContent = `${hh}:${mm}`;
        };
        updateClock();
        setInterval(updateClock, 30000);
      } else if (statusTime) {
        statusTime.style.display = 'none';
      }
    }
  }

  if (cfg.hero) {
    const eyebrow = document.getElementById('hero-eyebrow-text');
    const headline = document.getElementById('hero-headline');
    const sub = document.getElementById('hero-cn-sub');
    const desc = document.getElementById('hero-desc');
    const btnLbl = document.getElementById('climax-btn-label');
    const secBtn = document.getElementById('hero-secondary-btn');
    const hint = document.getElementById('hud-hint-text');

    if (eyebrow && cfg.hero.eyebrow) eyebrow.textContent = cfg.hero.eyebrow;
    if (headline && cfg.hero.headline) headline.innerHTML = cfg.hero.headline;
    if (sub && cfg.hero.subheadline) sub.textContent = cfg.hero.subheadline;
    if (desc && cfg.hero.description) desc.textContent = cfg.hero.description;
    if (btnLbl && cfg.hero.primaryBtn) btnLbl.textContent = cfg.hero.primaryBtn;
    if (secBtn && cfg.hero.secondaryBtn) {
      secBtn.textContent = cfg.hero.secondaryBtn.label;
      secBtn.setAttribute('href', cfg.hero.secondaryBtn.href);
    }
    if (hint && cfg.hero.canvasHint) hint.textContent = cfg.hero.canvasHint;
  }

  // Spectrum Switcher Chips
  const spectrumChipsWrap = document.getElementById('spectrum-chips');
  const spectrumBar = document.getElementById('spectrum-bar');
  const specOptions = Array.isArray(cfg.spectrumOptions) ? cfg.spectrumOptions : [];

  function syncSpectrumChipsUI(activeKey) {
    if (!spectrumChipsWrap) return;
    spectrumChipsWrap.querySelectorAll('.spectrum-chip').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-spec') === activeKey);
    });
  }

  if (spectrumChipsWrap && specOptions.length) {
    spectrumChipsWrap.innerHTML = specOptions
      .map(
        (opt) => `
        <button type="button" class="spectrum-chip" data-spec="${opt.key}">
          <span class="spectrum-swatch" style="background:${opt.dot};box-shadow:0 0 8px ${opt.dot};"></span>
          <span>${opt.label}</span>
        </button>`
      )
      .join('');

    syncSpectrumChipsUI(perf ? perf.getSpectrum() : 'chrome');

    spectrumChipsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('.spectrum-chip');
      if (!btn || !perf) return;
      const key = btn.getAttribute('data-spec');
      perf.setSpectrum(key, false);
      syncSpectrumChipsUI(key);
      playUiChime(440, 660);
    });
  } else if (spectrumBar) {
    spectrumBar.style.display = 'none';
  }

  // Kinetic Marquee
  const marqueeTrack = document.getElementById('marquee-track');
  const kineticBand = document.querySelector('.kinetic-band');
  if (marqueeTrack && Array.isArray(cfg.marqueeWords) && cfg.marqueeWords.length) {
    const doubled = cfg.marqueeWords.concat(cfg.marqueeWords);
    marqueeTrack.innerHTML = doubled
      .map((w) => `<span class="marquee-item">${w} <span class="marquee-sep">✦</span></span>`)
      .join('');
  }

  // About & Capabilities Bento Grid (Supports both metrics & tech arsenal tags!)
  if (cfg.visionSection) {
    const vk = document.getElementById('vision-kicker');
    const vt = document.getElementById('vision-title');
    const vs = document.getElementById('vision-sub');
    const grid = document.getElementById('bento-grid');
    if (vk) vk.textContent = cfg.visionSection.kicker;
    if (vt) vt.textContent = cfg.visionSection.title;
    if (vs) vs.textContent = cfg.visionSection.subtitle;
    if (grid && Array.isArray(cfg.visionSection.cards)) {
      grid.innerHTML = cfg.visionSection.cards
        .map((c) => {
          const metricsHtml = Array.isArray(c.metrics)
            ? `<div class="metric-row">${c.metrics
                .map(
                  (m) =>
                    `<div><div class="metric-val">${m.value}</div><div class="metric-lbl">${m.label}</div></div>`
                )
                .join('')}</div>`
            : '';
          const tagsHtml = Array.isArray(c.tags)
            ? `<div class="tag-cloud">${c.tags
                .map((t) => `<span class="tech-tag">${t}</span>`)
                .join('')}</div>`
            : '';
          return `
            <article class="spotlight-card span-${c.span || 6} reveal-up">
              <span class="card-badge">${c.badge}</span>
              <h3 class="card-title">${c.title}</h3>
              <p class="card-body">${c.body}</p>
              ${metricsHtml}
              ${tagsHtml}
            </article>`;
        })
        .join('');
    }
  }

  // Selected Works & Case Study Drawer
  const craftItems = (cfg.craftSection && Array.isArray(cfg.craftSection.items)) ? cfg.craftSection.items : [];
  if (cfg.craftSection) {
    const ck = document.getElementById('craft-kicker');
    const ct = document.getElementById('craft-title');
    const cs = document.getElementById('craft-sub');
    const clist = document.getElementById('craft-list');
    if (ck) ck.textContent = cfg.craftSection.kicker;
    if (ct) ct.textContent = cfg.craftSection.title;
    if (cs && cfg.craftSection.subtitle) cs.textContent = cfg.craftSection.subtitle;
    if (clist && craftItems.length) {
      clist.innerHTML = craftItems
        .map((item, idx) => {
          const dotColor = SPECTRUM_DOT_MAP[item.spectrum] || SPECTRUM_DOT_MAP.chrome;
          const miniStack = Array.isArray(item.stack)
            ? `<div class="craft-mini-stack">${item.stack
                .slice(0, 4)
                .map((s) => `<span class="craft-mini-pill">${s}</span>`)
                .join('')}</div>`
            : '';
          return `
          <button type="button" class="craft-row reveal-up" data-case-idx="${idx}" data-spec="${item.spectrum || 'chrome'}">
            <span class="craft-idx">
              <span class="craft-spec-dot" style="background:${dotColor};box-shadow:0 0 8px ${dotColor};"></span>
              ${item.index}
            </span>
            <div class="craft-title-wrap">
              <span class="craft-tag">${item.tag}${item.year ? ' · ' + item.year : ''}</span>
              <span class="craft-name">${item.title}</span>
            </div>
            <div class="craft-desc-col">
              <p class="craft-desc">${item.desc}</p>
              ${miniStack}
            </div>
            <span class="craft-arrow">${item.linkText || '查看详情 ↗'}</span>
          </button>`;
        })
        .join('');
    }
  }

  // Footer & Social Strip
  if (cfg.footer) {
    const fk = document.getElementById('footer-kicker');
    const fs = document.getElementById('footer-sub');
    const fctaLbl = document.getElementById('footer-cta-label');
    const fcopy = document.getElementById('footer-copy');
    if (fk) fk.textContent = cfg.footer.kicker;
    if (fs) fs.textContent = cfg.footer.subtitle;
    if (fctaLbl && cfg.footer.ctaLabel) fctaLbl.textContent = cfg.footer.ctaLabel;
    if (fcopy && cfg.footer.copyright) fcopy.textContent = cfg.footer.copyright;
  }

  const contactCfg = cfg.contactModal || {};
  const footerSocials = document.getElementById('footer-socials');
  if (footerSocials && Array.isArray(contactCfg.socials)) {
    footerSocials.innerHTML = contactCfg.socials
      .map(
        (s) =>
          `<a href="${s.href}" target="${s.href.startsWith('http') ? '_blank' : '_self'}" rel="noopener noreferrer" class="social-pill-link">${s.label} ↗</a>`
      )
      .join('');
  }

  // =========================================================================
  // INTERACTIVE CASE STUDY DRAWER CONTROLLER
  // =========================================================================
  const caseBackdrop = document.getElementById('case-drawer-backdrop');
  const drawerMeta = document.getElementById('drawer-meta');
  const drawerVisual = document.getElementById('drawer-visual');
  const drawerVisualIdx = document.getElementById('drawer-visual-index');
  const drawerVisualTag = document.getElementById('drawer-visual-tag');
  const drawerRole = document.getElementById('drawer-role');
  const drawerTitle = document.getElementById('drawer-title');
  const drawerSummary = document.getElementById('drawer-summary');
  const drawerMetrics = document.getElementById('drawer-metrics');
  const drawerStack = document.getElementById('drawer-stack');
  const drawerLiveBtn = document.getElementById('drawer-live-btn');
  const drawerLiveLabel = document.getElementById('drawer-live-label');
  const drawerRepoBtn = document.getElementById('drawer-repo-btn');
  const drawerCloseBtn = document.getElementById('drawer-close-btn');
  const drawerPrevBtn = document.getElementById('drawer-prev-btn');
  const drawerNextBtn = document.getElementById('drawer-next-btn');

  let currentCaseIdx = 0;

  function renderCaseIntoDrawer(idx) {
    if (!craftItems.length) return;
    currentCaseIdx = (idx + craftItems.length) % craftItems.length;
    const item = craftItems[currentCaseIdx];

    if (perf && item.spectrum) {
      perf.setSpectrum(item.spectrum, true);
    }

    if (drawerMeta) drawerMeta.textContent = `${item.index} · ${item.year || 'PROJECT'}`;
    if (drawerVisualIdx) drawerVisualIdx.textContent = item.index;
    if (drawerVisualTag) drawerVisualTag.textContent = item.tag;

    if (drawerVisual) {
      const accentCol = SPECTRUM_DOT_MAP[item.spectrum] || '#4f8ff7';
      if (item.image) {
        drawerVisual.style.backgroundImage = `linear-gradient(180deg, rgba(6,9,16,0.25), rgba(6,9,16,0.85)), url("${item.image}")`;
      } else {
        drawerVisual.style.backgroundImage = `radial-gradient(circle at 78% 24%, ${accentCol}55, transparent 58%), linear-gradient(135deg, rgba(20, 29, 48, 0.96), rgba(6, 9, 16, 0.98))`;
      }
    }

    if (drawerRole) drawerRole.textContent = item.role || '';
    if (drawerTitle) drawerTitle.textContent = item.title;
    if (drawerSummary) drawerSummary.textContent = item.summary || item.desc;

    if (drawerMetrics) {
      const hl = Array.isArray(item.highlights) ? item.highlights : [];
      drawerMetrics.innerHTML = hl
        .map(
          (m) => `
          <div class="drawer-metric-box">
            <div class="drawer-metric-val">${m.value}</div>
            <div class="drawer-metric-lbl">${m.label}</div>
          </div>`
        )
        .join('');
      drawerMetrics.style.display = hl.length ? 'grid' : 'none';
    }

    if (drawerStack) {
      const st = Array.isArray(item.stack) ? item.stack : [];
      drawerStack.innerHTML = st.map((s) => `<span class="tech-tag">${s}</span>`).join('');
    }

    if (drawerLiveBtn && drawerLiveLabel) {
      const url = item.liveUrl || '#contact';
      drawerLiveBtn.setAttribute('href', url);
      drawerLiveLabel.textContent = item.liveLabel || '访问项目演示 ↗';
      if (url === '#contact') {
        drawerLiveBtn.setAttribute('data-open-contact', 'true');
        drawerLiveBtn.removeAttribute('target');
      } else {
        drawerLiveBtn.removeAttribute('data-open-contact');
        if (url.startsWith('http')) {
          drawerLiveBtn.setAttribute('target', '_blank');
          drawerLiveBtn.setAttribute('rel', 'noopener noreferrer');
        } else {
          drawerLiveBtn.removeAttribute('target');
        }
      }
    }

    if (drawerRepoBtn) {
      if (item.repoUrl) {
        drawerRepoBtn.style.display = 'inline-flex';
        drawerRepoBtn.setAttribute('href', item.repoUrl);
      } else {
        drawerRepoBtn.style.display = 'none';
      }
    }
  }

  function openCaseDrawer(idx) {
    renderCaseIntoDrawer(idx);
    if (caseBackdrop) {
      caseBackdrop.classList.add('is-open');
      caseBackdrop.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      playUiChime(420, 620);
    }
  }

  function closeCaseDrawer() {
    if (!caseBackdrop || !caseBackdrop.classList.contains('is-open')) return;
    caseBackdrop.classList.remove('is-open');
    caseBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (perf) perf.clearSpectrumPreview();
  }

  document.querySelectorAll('.craft-row').forEach((row) => {
    const idx = Number(row.getAttribute('data-case-idx') || 0);
    const spec = row.getAttribute('data-spec');
    row.addEventListener('pointerenter', () => {
      if (perf && spec && (!caseBackdrop || !caseBackdrop.classList.contains('is-open'))) {
        perf.setSpectrum(spec, true);
      }
    });
    row.addEventListener('pointerleave', () => {
      if (perf && (!caseBackdrop || !caseBackdrop.classList.contains('is-open'))) {
        perf.clearSpectrumPreview();
      }
    });
    row.addEventListener('click', () => openCaseDrawer(idx));
  });

  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeCaseDrawer);
  if (caseBackdrop) {
    caseBackdrop.addEventListener('click', (e) => {
      if (e.target === caseBackdrop) closeCaseDrawer();
    });
  }
  if (drawerPrevBtn) {
    drawerPrevBtn.addEventListener('click', () => {
      renderCaseIntoDrawer(currentCaseIdx - 1);
      playUiChime(480, 560);
    });
  }
  if (drawerNextBtn) {
    drawerNextBtn.addEventListener('click', () => {
      renderCaseIntoDrawer(currentCaseIdx + 1);
      playUiChime(520, 680);
    });
  }
  if (drawerLiveBtn) {
    drawerLiveBtn.addEventListener('click', (e) => {
      if (drawerLiveBtn.getAttribute('data-open-contact') === 'true') {
        e.preventDefault();
        closeCaseDrawer();
        openContactModal();
      } else if ((drawerLiveBtn.getAttribute('href') || '').startsWith('#')) {
        closeCaseDrawer();
      }
    });
  }

  // =========================================================================
  // HOLOGRAPHIC PERSONAL CARD & CONTACT MODAL CONTROLLER
  // =========================================================================
  const contactBackdrop = document.getElementById('contact-modal-backdrop');
  const contactCloseBtn = document.getElementById('contact-close-btn');
  const contactBadge = document.getElementById('contact-modal-badge');
  const contactTitle = document.getElementById('contact-modal-title');
  const contactSub = document.getElementById('contact-modal-sub');
  const wechatVal = document.getElementById('contact-wechat-val');
  const emailVal = document.getElementById('contact-email-val');
  const copyWechatBtn = document.getElementById('copy-wechat-btn');
  const copyEmailBtn = document.getElementById('copy-email-btn');
  const qrWrap = document.getElementById('contact-qr-wrap');
  const qrImg = document.getElementById('contact-qr-img');
  const modalSocials = document.getElementById('contact-modal-socials');
  const locText = document.getElementById('contact-loc-text');
  const quickForm = document.getElementById('quick-msg-form');

  if (contactBadge && contactCfg.badge) contactBadge.textContent = contactCfg.badge;
  if (contactTitle && contactCfg.headline) contactTitle.textContent = contactCfg.headline;
  if (contactSub && contactCfg.subline) contactSub.textContent = contactCfg.subline;
  if (wechatVal && contactCfg.wechat) wechatVal.textContent = contactCfg.wechat;
  if (emailVal && contactCfg.email) emailVal.textContent = contactCfg.email;
  if (locText && contactCfg.location) locText.textContent = contactCfg.location;

  if (qrWrap && qrImg && contactCfg.wechatQrImage) {
    qrImg.src = contactCfg.wechatQrImage;
    qrWrap.style.display = 'flex';
  }

  if (modalSocials && Array.isArray(contactCfg.socials)) {
    modalSocials.innerHTML = contactCfg.socials
      .map(
        (s) =>
          `<a href="${s.href}" target="${s.href.startsWith('http') ? '_blank' : '_self'}" rel="noopener noreferrer" class="social-pill-link">${s.label} ↗</a>`
      )
      .join('');
  }

  function openContactModal() {
    if (!contactBackdrop) return;
    contactBackdrop.classList.add('is-open');
    contactBackdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    playUiChime(460, 720);
  }

  function closeContactModal() {
    if (!contactBackdrop || !contactBackdrop.classList.contains('is-open')) return;
    contactBackdrop.classList.remove('is-open');
    contactBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-contact="true"]');
    if (trigger && trigger !== drawerLiveBtn) {
      e.preventDefault();
      openContactModal();
    }
  });

  if (contactCloseBtn) contactCloseBtn.addEventListener('click', closeContactModal);
  if (contactBackdrop) {
    contactBackdrop.addEventListener('click', (e) => {
      if (e.target === contactBackdrop) closeContactModal();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCaseDrawer();
      closeContactModal();
    }
  });

  if (copyWechatBtn) {
    copyWechatBtn.addEventListener('click', () => {
      copyTextToClipboard(contactCfg.wechat || 'YourWeChat_ID', '微信号已复制到剪贴板 ✓');
    });
  }
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      copyTextToClipboard(contactCfg.email || 'hello@winson.qd.je', '邮箱地址已复制到剪贴板 ✓');
    });
  }

  if (quickForm) {
    quickForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('msg-name').value || '').trim();
      const contact = (document.getElementById('msg-contact').value || '').trim();
      const body = (document.getElementById('msg-body').value || '').trim();
      if (!name || !contact || !body) return;

      const submitLabel = document.getElementById('msg-submit-label');
      const formatted = `【来自个人主页的联络】\n称呼：${name}\n联系方式：${contact}\n留言内容：${body}`;

      if (contactCfg.formEndpoint) {
        if (submitLabel) submitLabel.textContent = '正在发送...';
        fetch(contactCfg.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name, contact, message: body })
        })
          .then((res) => {
            if (res.ok) {
              playUiChime(600, 960);
              showToast('留言已送达，我会尽快回复你 ✓');
              quickForm.reset();
            } else {
              copyTextToClipboard(formatted, '已为你复制联络单，可直接粘贴发送 ✓');
            }
          })
          .catch(() => {
            copyTextToClipboard(formatted, '已为你复制联络单，可直接粘贴发送 ✓');
          })
          .finally(() => {
            if (submitLabel) submitLabel.textContent = '发送留言 ✦';
          });
      } else {
        copyTextToClipboard(formatted, '留言内容已自动复制，可直接发我微信或邮件 ✓');
        quickForm.reset();
      }
    });
  }

  // =========================================================================
  // ADAPTIVE PERFORMANCE MODE PILL SWITCHER
  // =========================================================================
  const perfBtn = document.getElementById('perf-btn');
  const perfBtnLabel = document.getElementById('perf-btn-label');

  const PERF_META = {
    auto: {
      label: '智能画质',
      title: '渲染模式：智能自适应（实时闭环稳帧，兼顾炫酷画质与丝滑不卡顿）'
    },
    ultra: {
      label: '极致画质',
      title: '渲染模式：极致画质（超采样镜面色散全开，适合高性能电脑）'
    },
    eco: {
      label: '省电流畅',
      title: '渲染模式：省电流畅（低功耗满帧运行，适合手机长续航或轻薄本）'
    }
  };

  function syncPerfButtonUI(mode) {
    if (!perfBtn) return;
    const meta = PERF_META[mode] || PERF_META.auto;
    perfBtn.setAttribute('data-mode', mode);
    perfBtn.title = meta.title;
    if (perfBtnLabel) perfBtnLabel.textContent = meta.label;
  }

  if (perfBtn) {
    if (cfg.showPerfToggle === false) {
      perfBtn.style.display = 'none';
    } else if (perf) {
      syncPerfButtonUI(perf.getMode());
      perfBtn.addEventListener('click', () => {
        const nextMode = perf.cycleMode();
        syncPerfButtonUI(nextMode);
        playUiChime(480, 700);
      });
    }
  }

  // =========================================================================
  // CLIMAX DISPERSION TRIGGER (HOLD, CLICK, OR CANVAS DRAG)
  // =========================================================================
  const body = document.body;
  const climaxBtn = document.getElementById('climax-btn');
  const chargeFill = document.getElementById('climax-charge-fill');
  const interactiveZone = document.getElementById('hero-interactive-zone');
  let climaxTimer = null;
  let lastChargeDisplayed = 0;

  function triggerMercuryDispersion() {
    if (perf) perf.markInteraction();
    engine.targetBurst = 1.0;
    engine.shockwaveTime = engine.time;
    if (window.triggerMercuryExplosion) window.triggerMercuryExplosion();
    playFluidBurstSound();

    body.classList.add('is-climax');
    clearTimeout(climaxTimer);
    climaxTimer = setTimeout(() => {
      if (!engine.isDragging && !engine.isCharging) {
        body.classList.remove('is-climax');
      }
    }, 2100);
  }

  if (climaxBtn) {
    climaxBtn.addEventListener('pointerdown', () => {
      if (perf) perf.markInteraction();
      engine.isCharging = true;
    });
  }

  window.addEventListener(
    'pointerup',
    () => {
      if (engine.isCharging) {
        engine.isCharging = false;
        triggerMercuryDispersion();
      }
      if (engine.isDragging) {
        engine.isDragging = false;
        clearTimeout(climaxTimer);
        climaxTimer = setTimeout(() => body.classList.remove('is-climax'), 950);
      }
    },
    { passive: true }
  );

  if (interactiveZone) {
    interactiveZone.addEventListener('pointerdown', (e) => {
      if (perf) perf.markInteraction();
      engine.isDragging = true;
      engine.mouseX = e.clientX / Math.max(1, window.innerWidth);
      engine.mouseY = e.clientY / Math.max(1, window.innerHeight);
      triggerMercuryDispersion();
    });
  }

  // =========================================================================
  // MAGNETIC CURSOR, 3D SPOTLIGHT CARDS & CACHED SCROLL / MARQUEE TELEMETRY
  // =========================================================================
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  let ringX = window.innerWidth * 0.68;
  let ringY = window.innerHeight * 0.5;
  let targetRingX = ringX;
  let targetRingY = ringY;
  let cursorDirty = false;
  let dotDirty = false;

  window.addEventListener(
    'pointermove',
    (e) => {
      if (perf) perf.markInteraction();
      engine.mouseX = e.clientX / Math.max(1, window.innerWidth);
      engine.mouseY = e.clientY / Math.max(1, window.innerHeight);

      if (!isCoarsePointer) {
        targetRingX = e.clientX;
        targetRingY = e.clientY;
        cursorDirty = true;
        dotDirty = true;
      }
    },
    { passive: true }
  );

  if (!isCoarsePointer) {
    if (interactiveZone && cursorRing) {
      interactiveZone.addEventListener('pointerenter', () => {
        cursorRing.classList.add('is-canvas-hover');
        cursorRing.textContent = 'DRAG';
      });
      interactiveZone.addEventListener('pointerleave', () => {
        cursorRing.classList.remove('is-canvas-hover');
        cursorRing.textContent = '';
      });
    }

    document.querySelectorAll('button, a').forEach((el) => {
      el.addEventListener('pointerenter', () => cursorRing && cursorRing.classList.add('is-btn-hover'));
      el.addEventListener('pointerleave', () => cursorRing && cursorRing.classList.remove('is-btn-hover'));
    });

    let activeCard = null;
    let activeCardRect = null;
    let cardPointerX = 0;
    let cardPointerY = 0;
    let cardDirty = false;

    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointerenter', (e) => {
        activeCard = card;
        activeCardRect = card.getBoundingClientRect();
        cardPointerX = e.clientX;
        cardPointerY = e.clientY;
        cardDirty = true;
      });
      card.addEventListener(
        'pointermove',
        (e) => {
          if (activeCard !== card) {
            activeCard = card;
            activeCardRect = card.getBoundingClientRect();
          }
          cardPointerX = e.clientX;
          cardPointerY = e.clientY;
          cardDirty = true;
        },
        { passive: true }
      );
      card.addEventListener('pointerleave', () => {
        if (activeCard === card) {
          activeCard = null;
          activeCardRect = null;
          cardDirty = false;
        }
        card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
      });
    });

    if (perf) {
      perf.onFrame(() => {
        if (!cardDirty || !activeCard || !activeCardRect) return;
        cardDirty = false;
        const x = cardPointerX - activeCardRect.left;
        const y = cardPointerY - activeCardRect.top;
        activeCard.style.setProperty('--mx', `${x.toFixed(1)}px`);
        activeCard.style.setProperty('--my', `${y.toFixed(1)}px`);

        const rx = (y / Math.max(1, activeCardRect.height) - 0.5) * -6.5;
        const ry = (x / Math.max(1, activeCardRect.width) - 0.5) * 6.5;
        activeCard.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -3px, 0)`;
      });
    }
  }

  const topNav = document.getElementById('top-nav');
  let maxScrollCached = 1;
  let marqueeHalfWidth = 0;
  let marqueeOffset = 0;
  let isMarqueeVisible = true;
  let lastScrollY = window.scrollY;
  let navScrolledState = false;

  function updateCachedMetrics() {
    maxScrollCached = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (marqueeTrack) {
      marqueeHalfWidth = marqueeTrack.scrollWidth * 0.5;
    }
  }
  updateCachedMetrics();
  window.addEventListener('resize', updateCachedMetrics, { passive: true });
  if (typeof ResizeObserver === 'function' && marqueeTrack) {
    const ro = new ResizeObserver(updateCachedMetrics);
    ro.observe(document.body);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (perf) perf.markInteraction();
      const sy = window.scrollY;
      engine.scroll = Math.min(1, Math.max(0, sy / maxScrollCached));
      engine.scrollVel = Math.max(-25, Math.min(25, sy - lastScrollY));
      lastScrollY = sy;

      const shouldBeScrolled = sy > 48;
      if (shouldBeScrolled !== navScrolledState) {
        navScrolledState = shouldBeScrolled;
        if (topNav) topNav.classList.toggle('is-scrolled', shouldBeScrolled);
      }
    },
    { passive: true }
  );

  if (perf) {
    perf.onFrame((dt) => {
      if (chargeFill && (engine.isCharging || engine.charge > 0.002 || lastChargeDisplayed > 0)) {
        if (engine.isCharging && engine.charge >= 0.98) {
          engine.isCharging = false;
          triggerMercuryDispersion();
        }
        const c = engine.charge > 0.002 ? engine.charge : 0;
        if (Math.abs(c - lastChargeDisplayed) > 0.001 || c === 0) {
          lastChargeDisplayed = c;
          chargeFill.style.transform = c === 0 ? 'scaleX(0)' : `scaleX(${c.toFixed(3)})`;
        }
      }

      if (!isCoarsePointer) {
        if (dotDirty && cursorDot) {
          dotDirty = false;
          cursorDot.style.transform = `translate3d(${targetRingX}px, ${targetRingY}px, 0) translate(-50%, -50%)`;
        }
        if (cursorDirty && cursorRing) {
          const lerp = 1 - Math.pow(1 - 0.16, dt * 60);
          const dx = targetRingX - ringX;
          const dy = targetRingY - ringY;
          if (Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08) {
            ringX = targetRingX;
            ringY = targetRingY;
            cursorDirty = false;
          } else {
            ringX += dx * lerp;
            ringY += dy * lerp;
          }
          cursorRing.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }

      if (marqueeTrack && isMarqueeVisible && marqueeHalfWidth > 0) {
        const speed = (0.75 + Math.abs(engine.scrollVel) * 0.24) * (dt * 60);
        marqueeOffset -= speed;
        if (Math.abs(marqueeOffset) >= marqueeHalfWidth) {
          marqueeOffset %= marqueeHalfWidth;
        }
        const skew = Math.max(-8, Math.min(8, engine.scrollVel * -0.25));
        marqueeTrack.style.transform = `translate3d(${marqueeOffset.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }
    });
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll('.reveal-up').forEach((el) => revealObserver.observe(el));

  if (kineticBand) {
    const marqueeObserver = new IntersectionObserver(
      (entries) => {
        isMarqueeVisible = entries[0].isIntersecting;
      },
      { rootMargin: '120px 0px' }
    );
    marqueeObserver.observe(kineticBand);
  }

  const soundBtn = document.getElementById('sound-btn');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
      soundBtn.title = soundEnabled ? '交互音效：已开启' : '交互音效：已静音';
    });
  }
})();
