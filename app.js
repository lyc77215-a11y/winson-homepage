(function () {
  'use strict';

  const cfg = window.SITE_CONFIG || {};
  const toastEl = document.getElementById('toast-pill');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-shown'), 2300);
  }

  function renderAppIconSvg(type) {
    if (type === 'payroll') {
      return `
        <div class="app-squircle-icon" style="background:linear-gradient(145deg, #0ea5e9, #1d4ed8);">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="4" width="18" height="16" rx="3"/>
            <path d="M8 10h8M8 14h5"/>
          </svg>
        </div>`;
    }
    if (type === 'commission') {
      return `
        <div class="app-squircle-icon" style="background:linear-gradient(145deg, #10b981, #059669);">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
        </div>`;
    }
    if (type === 'clinic-bi') {
      return `
        <div class="app-squircle-icon" style="background:linear-gradient(145deg, #a855f7, #7c3aed);">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 3v18h18"/>
            <path d="M18 17V9"/>
            <path d="M13 17V5"/>
            <path d="M8 17v-3"/>
          </svg>
        </div>`;
    }
    return `
      <div class="app-squircle-icon" style="background:linear-gradient(145deg, #f59e0b, #d97706);">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 7v5l3.5 2"/>
        </svg>
      </div>`;
  }

  // Hydrate Header, Nav & Hero
  if (cfg.pageTitle) document.title = cfg.pageTitle;
  if (cfg.brandName) {
    const nb = document.getElementById('nav-brand-name');
    if (nb) nb.textContent = cfg.brandName;
  }
  if (cfg.domainLabel) {
    const nd = document.getElementById('nav-domain-sub');
    if (nd) nd.textContent = cfg.domainLabel;
  }
  if (Array.isArray(cfg.navLinks)) {
    const nl = document.getElementById('nav-links');
    if (nl) {
      nl.innerHTML = cfg.navLinks
        .map((item) => `<a href="${item.href}" class="nav-link">${item.label}</a>`)
        .join('');
    }
  }
  if (cfg.navCta && cfg.navCta.label) {
    const nc = document.getElementById('nav-cta');
    if (nc) nc.textContent = cfg.navCta.label;
  }

  if (cfg.hero) {
    const mono = document.getElementById('hero-monogram');
    const head = document.getElementById('hero-headline');
    const sub = document.getElementById('hero-subtitle');
    const pBtn = document.getElementById('hero-primary-btn');
    const sBtn = document.getElementById('hero-secondary-btn');
    if (mono && cfg.hero.monogram) mono.textContent = cfg.hero.monogram;
    if (head && cfg.hero.headline) head.innerHTML = cfg.hero.headline;
    if (sub && cfg.hero.subtitle) sub.textContent = cfg.hero.subtitle;
    if (pBtn && cfg.hero.primaryBtn) {
      pBtn.textContent = cfg.hero.primaryBtn.label;
      pBtn.setAttribute('href', cfg.hero.primaryBtn.href);
    }
    if (sBtn && cfg.hero.secondaryBtn) {
      sBtn.textContent = cfg.hero.secondaryBtn.label;
      sBtn.setAttribute('href', cfg.hero.secondaryBtn.href);
    }
  }

  // Hydrate Story Manifesto & Pillars
  const storyWrap = document.getElementById('story-manifesto');
  const pillarsWrap = document.getElementById('pillars-grid');
  if (cfg.story) {
    const sk = document.getElementById('story-kicker');
    if (sk && cfg.story.kicker) sk.textContent = cfg.story.kicker;

    if (storyWrap && Array.isArray(cfg.story.paragraphs)) {
      storyWrap.innerHTML = cfg.story.paragraphs
        .map((p, i) => `<p class="story-line ${i === 0 ? 'is-lit' : ''}">${p}</p>`)
        .join('');
    }
    if (pillarsWrap && Array.isArray(cfg.story.pillars)) {
      pillarsWrap.innerHTML = cfg.story.pillars
        .map(
          (item) => `
          <article class="pillar-card reveal-up">
            <div class="pillar-num">${item.num}</div>
            <h3 class="pillar-title">${item.title}</h3>
            <p class="pillar-desc">${item.desc}</p>
          </article>`
        )
        .join('');
    }
  }

  // Hydrate Case Study Cards
  const appsStack = document.getElementById('apps-portal-stack');
  if (cfg.appsSection) {
    const ak = document.getElementById('apps-kicker');
    const at = document.getElementById('apps-title');
    const asub = document.getElementById('apps-subtitle');
    if (ak) ak.textContent = cfg.appsSection.kicker;
    if (at) at.textContent = cfg.appsSection.title;
    if (asub) asub.textContent = cfg.appsSection.subtitle;

    if (appsStack && Array.isArray(cfg.appsSection.apps)) {
      appsStack.innerHTML = cfg.appsSection.apps
        .map((app, idx) => {
          const dockLink = document.getElementById(`dock-app-${idx}`);
          if (dockLink && app.appUrl) {
            dockLink.setAttribute('href', app.appUrl);
          }

          const metricsHtml = (app.metrics || [])
            .map(
              (m) => `
              <div>
                <div class="app-metric-val">${m.val}</div>
                <div class="app-metric-lbl">${m.lbl}</div>
              </div>`
            )
            .join('');

          const rowsHtml = (app.previewRows || [])
            .map(
              (r) => `
              <div class="win-row">
                <span class="win-row-title">${r.left}</span>
                <span class="win-row-mid">${r.mid}</span>
                <span class="${r.ok ? 'win-status-ok' : 'win-status-flag'}">${r.status}</span>
              </div>`
            )
            .join('');

          return `
            <a
              href="${app.appUrl}"
              ${app.targetBlank ? 'target="_blank" rel="noopener noreferrer"' : ''}
              class="app-portal-card reveal-up"
              style="--app-accent:${app.accent};--app-glow:${app.accent}30;"
            >
              <div class="app-info-col">
                <div class="app-identity-row">
                  ${renderAppIconSvg(app.iconType)}
                  <div>
                    <div class="app-badge-kicker">${app.badge}</div>
                    <div class="app-short-name">${app.name}</div>
                  </div>
                </div>
                <h3 class="app-full-title">${app.fullName}</h3>
                <p class="app-tagline">${app.tagline}</p>
                <div class="app-metrics-strip">${metricsHtml}</div>
                <span class="app-launch-pill">${app.ctaText || '查看案例演示 ↗'}</span>
              </div>

              <div class="app-window-preview">
                <div class="win-chrome-bar">
                  <div class="win-dots"><i></i><i></i><i></i></div>
                  <span class="win-url-pill">${app.name} · 脱敏案例界面预览</span>
                </div>
                <div class="win-preview-rows">${rowsHtml}</div>
              </div>
            </a>`;
        })
        .join('');
    }
  }

  // Hydrate Engineering Foundation
  const craftGrid = document.getElementById('craft-grid');
  if (cfg.craftSection && craftGrid && Array.isArray(cfg.craftSection.items)) {
    const ck = document.getElementById('craft-kicker');
    const ct = document.getElementById('craft-title');
    if (ck) ck.textContent = cfg.craftSection.kicker;
    if (ct) ct.textContent = cfg.craftSection.title;
    craftGrid.innerHTML = cfg.craftSection.items
      .map(
        (c) => `
        <div class="craft-tile reveal-up">
          <div class="craft-tile-title">${c.title}</div>
          <div class="craft-tile-sub">${c.sub}</div>
        </div>`
      )
      .join('');
  }

  // Hydrate Contact & Footer
  const activeEmail = (cfg.contact && cfg.contact.email) || 'hello@winson.qd.je';
  if (cfg.contact) {
    const fh = document.getElementById('footer-headline');
    const fs = document.getElementById('footer-sub');
    const fc = document.getElementById('footer-copy');
    const mt = document.getElementById('mail-dialog-title');
    const ms = document.getElementById('mail-dialog-sub');
    const ma = document.getElementById('mail-addr-text');
    const ml = document.getElementById('mailto-launch-btn');
    const dg = document.getElementById('dock-github');
    const qrImg = document.getElementById('wechat-qr-img');
    const qrTip = document.getElementById('wechat-qr-tip');
    const qrSub = document.getElementById('wechat-qr-subtip');

    if (fh && cfg.contact.headline) fh.textContent = cfg.contact.headline;
    if (fs && cfg.contact.subline) fs.textContent = cfg.contact.subline;
    if (fc && cfg.contact.copyright) fc.textContent = cfg.contact.copyright;
    if (mt && cfg.contact.headline) mt.textContent = cfg.contact.headline;
    if (ms && cfg.contact.subline) ms.textContent = cfg.contact.subline;
    if (ma) ma.textContent = activeEmail;
    if (ml) ml.setAttribute('href', `mailto:${activeEmail}`);
    if (dg && cfg.contact.github) dg.setAttribute('href', cfg.contact.github);
    if (qrImg && cfg.contact.wechatQrImage) qrImg.setAttribute('src', cfg.contact.wechatQrImage);
    if (qrTip && cfg.contact.wechatTip) qrTip.textContent = cfg.contact.wechatTip;
    if (qrSub && cfg.contact.wechatSubTip) qrSub.textContent = cfg.contact.wechatSubTip;
  }

  // =========================================================================
  // LENIS INERTIAL SMOOTH SCROLL
  // =========================================================================
  let lenis = null;
  if (typeof window.Lenis === 'function' && !prefersReducedMotion) {
    lenis = new window.Lenis({
      autoRaf: true,
      anchors: true,
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
    });
  }

  // =========================================================================
  // APPLE SCROLL-SCRUBBED STORY ILLUMINATION
  // =========================================================================
  const storyLines = Array.from(document.querySelectorAll('.story-line'));
  const topNav = document.getElementById('top-nav');

  function updateScrollEffects() {
    if (topNav) topNav.classList.toggle('is-scrolled', window.scrollY > 28);
    if (!storyLines.length) return;

    const vh = window.innerHeight;
    const focusBandTop = vh * 0.16;
    const focusBandBottom = vh * 0.78;

    storyLines.forEach((line) => {
      const r = line.getBoundingClientRect();
      const mid = r.top + r.height * 0.5;
      line.classList.toggle('is-lit', mid >= focusBandTop && mid <= focusBandBottom);
    });
  }

  if (lenis) lenis.on('scroll', updateScrollEffects);
  window.addEventListener('scroll', updateScrollEffects, { passive: true });
  updateScrollEffects();

  // =========================================================================
  // 3D PERSPECTIVE TILT ON CASE STUDY CARDS (Desktop fine-pointer only)
  // =========================================================================
  if (isDesktopPointer && !prefersReducedMotion) {
    document.querySelectorAll('.app-portal-card').forEach((card) => {
      card.addEventListener(
        'pointermove',
        (e) => {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.classList.add('is-tilting');
          card.style.setProperty('--mx', `${x.toFixed(1)}px`);
          card.style.setProperty('--my', `${y.toFixed(1)}px`);

          const rx = ((y / Math.max(1, rect.height)) - 0.5) * -3.8;
          const ry = ((x / Math.max(1, rect.width)) - 0.5) * 3.8;
          card.style.transform = `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
        },
        { passive: true }
      );
      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0)';
      });
    });
  }

  // =========================================================================
  // MACOS FLOATING DOCK GAUSSIAN MAGNIFICATION (GPU transform, zero reflow)
  // =========================================================================
  const dock = document.getElementById('macos-dock');
  const dockItems = dock ? Array.from(dock.querySelectorAll('.dock-item')) : [];

  if (dock && dockItems.length && isDesktopPointer && !prefersReducedMotion) {
    dock.addEventListener(
      'pointermove',
      (e) => {
        dockItems.forEach((item) => {
          const r = item.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const dist = Math.abs(e.clientX - cx);
          const scale = 1 + 0.36 * Math.exp(-(dist * dist) / (2 * 54 * 54));
          item.style.setProperty('--scale', scale.toFixed(3));
        });
      },
      { passive: true }
    );
    dock.addEventListener('pointerleave', () => {
      dockItems.forEach((item) => item.style.setProperty('--scale', '1'));
    });
  }

  // =========================================================================
  // DUAL-MODE CONTACT MODAL (WECHAT QR + EMAIL)
  // =========================================================================
  const mailBackdrop = document.getElementById('mail-backdrop');

  function openMailModal() {
    if (!mailBackdrop) return;
    mailBackdrop.classList.add('is-open');
    mailBackdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (lenis) lenis.stop();
  }

  function closeMailModal() {
    if (!mailBackdrop) return;
    mailBackdrop.classList.remove('is-open');
    mailBackdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lenis) lenis.start();
  }

  function switchContactTab(tabKey) {
    document.querySelectorAll('.contact-tab').forEach((btn) => {
      const active = btn.getAttribute('data-contact-tab') === tabKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    const wechatPanel = document.getElementById('contact-panel-wechat');
    const emailPanel = document.getElementById('contact-panel-email');
    if (wechatPanel) wechatPanel.classList.toggle('is-active', tabKey === 'wechat');
    if (emailPanel) emailPanel.classList.toggle('is-active', tabKey === 'email');
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(`已复制邮箱：${text}`),
        () => showToast(`邮箱：${text}`)
      );
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(`已复制邮箱：${text}`);
    } catch (_) {
      showToast(`邮箱：${text}`);
    }
    document.body.removeChild(ta);
  }

  document.addEventListener('click', (e) => {
    const el = e.target && e.target.nodeType === 1 ? e.target : e.target ? e.target.parentElement : null;
    if (!el) return;

    const tabBtn = el.closest('[data-contact-tab]');
    if (tabBtn) {
      switchContactTab(tabBtn.getAttribute('data-contact-tab'));
      return;
    }
    if (el.closest('[data-open-mail="true"]')) {
      e.preventDefault();
      openMailModal();
      return;
    }
    if (el.closest('#mail-close-btn') || e.target === mailBackdrop) {
      closeMailModal();
      return;
    }
    if (el.closest('#copy-mail-btn')) {
      copyText(activeEmail);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMailModal();
  });

  // Scroll Reveal
  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal-up').forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal-up').forEach((el) => observer.observe(el));
  }
})();
