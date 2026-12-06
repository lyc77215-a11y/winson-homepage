(function () {
  'use strict';

  const engine = window.MercuryEngine;
  const cfg = window.SITE_CONFIG || {};
  if (!engine) return;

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
      .map((item) => `<a href="${item.href}" class="nav-link">${item.label}</a>`)
      .join('');
  }

  const navCta = document.getElementById('nav-cta');
  if (navCta && cfg.navCta) {
    navCta.textContent = cfg.navCta.label;
    navCta.setAttribute('href', cfg.navCta.href);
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

  const marqueeTrack = document.getElementById('marquee-track');
  if (marqueeTrack && Array.isArray(cfg.marqueeWords) && cfg.marqueeWords.length) {
    const doubled = cfg.marqueeWords.concat(cfg.marqueeWords);
    marqueeTrack.innerHTML = doubled
      .map((w) => `<span class="marquee-item">${w} <span class="marquee-sep">✦</span></span>`)
      .join('');
  }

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
          return `
            <article class="spotlight-card span-${c.span || 6} reveal-up">
              <span class="card-badge">${c.badge}</span>
              <h3 class="card-title">${c.title}</h3>
              <p class="card-body">${c.body}</p>
              ${metricsHtml}
            </article>`;
        })
        .join('');
    }
  }

  if (cfg.craftSection) {
    const ck = document.getElementById('craft-kicker');
    const ct = document.getElementById('craft-title');
    const clist = document.getElementById('craft-list');
    if (ck) ck.textContent = cfg.craftSection.kicker;
    if (ct) ct.textContent = cfg.craftSection.title;
    if (clist && Array.isArray(cfg.craftSection.items)) {
      clist.innerHTML = cfg.craftSection.items
        .map(
          (item) => `
          <a href="${item.href}" class="craft-row reveal-up">
            <span class="craft-idx">${item.index}</span>
            <div class="craft-title-wrap">
              <span class="craft-tag">${item.tag}</span>
              <span class="craft-name">${item.title}</span>
            </div>
            <p class="craft-desc">${item.desc}</p>
            <span class="craft-arrow">${item.linkText}</span>
          </a>`
        )
        .join('');
    }
  }

  if (cfg.footer) {
    const fk = document.getElementById('footer-kicker');
    const fs = document.getElementById('footer-sub');
    const fcta = document.getElementById('footer-cta');
    const fctaLbl = document.getElementById('footer-cta-label');
    const fcopy = document.getElementById('footer-copy');
    if (fk) fk.textContent = cfg.footer.kicker;
    if (fs) fs.textContent = cfg.footer.subtitle;
    if (fcta && cfg.footer.ctaHref) fcta.setAttribute('href', cfg.footer.ctaHref);
    if (fctaLbl && cfg.footer.ctaLabel) fctaLbl.textContent = cfg.footer.ctaLabel;
    if (fcopy && cfg.footer.copyright) fcopy.textContent = cfg.footer.copyright;
  }

  // =========================================================================
  // PROCEDURAL SUB-BASS FLUID SOUND SYNTH
  // =========================================================================
  let audioCtx = null;
  let soundEnabled = true;

  function playFluidBurstSound() {
    if (!soundEnabled) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const sub = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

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
      gain.connect(audioCtx.destination);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 1.85);
      sub.stop(now + 1.85);
    } catch (_) {}
  }

  // =========================================================================
  // CLIMAX DISPERSION TRIGGER (HOLD, CLICK, OR CANVAS DRAG)
  // =========================================================================
  const body = document.body;
  const climaxBtn = document.getElementById('climax-btn');
  const chargeFill = document.getElementById('climax-charge-fill');
  const interactiveZone = document.getElementById('hero-interactive-zone');
  let climaxTimer = null;
  let holdRaf = null;

  function triggerMercuryDispersion() {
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

  function updateChargeBar() {
    if (chargeFill) {
      chargeFill.style.transform = `scaleX(${engine.charge.toFixed(3)})`;
    }
    if (engine.isCharging) {
      if (engine.charge >= 0.98) {
        engine.isCharging = false;
        triggerMercuryDispersion();
      } else {
        holdRaf = requestAnimationFrame(updateChargeBar);
      }
    } else if (engine.charge > 0.01) {
      holdRaf = requestAnimationFrame(updateChargeBar);
    } else if (chargeFill) {
      chargeFill.style.transform = 'scaleX(0)';
    }
  }

  if (climaxBtn) {
    climaxBtn.addEventListener('pointerdown', () => {
      engine.isCharging = true;
      cancelAnimationFrame(holdRaf);
      holdRaf = requestAnimationFrame(updateChargeBar);
    });
  }

  window.addEventListener('pointerup', () => {
    if (engine.isCharging) {
      engine.isCharging = false;
      triggerMercuryDispersion();
    }
    if (engine.isDragging) {
      engine.isDragging = false;
      clearTimeout(climaxTimer);
      climaxTimer = setTimeout(() => body.classList.remove('is-climax'), 950);
    }
  });

  if (interactiveZone) {
    interactiveZone.addEventListener('pointerdown', (e) => {
      engine.isDragging = true;
      engine.mouseX = e.clientX / window.innerWidth;
      engine.mouseY = e.clientY / window.innerHeight;
      triggerMercuryDispersion();
    });
  }

  // =========================================================================
  // MAGNETIC CURSOR, 3D SPOTLIGHT CARDS & SMOOTH SCROLL TELEMETRY
  // =========================================================================
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  let ringX = window.innerWidth * 0.68;
  let ringY = window.innerHeight * 0.5;
  let targetRingX = ringX;
  let targetRingY = ringY;

  window.addEventListener('pointermove', (e) => {
    engine.mouseX = e.clientX / window.innerWidth;
    engine.mouseY = e.clientY / window.innerHeight;
    targetRingX = e.clientX;
    targetRingY = e.clientY;
    if (cursorDot) {
      cursorDot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    }
  });

  function animateCursor() {
    ringX += (targetRingX - ringX) * 0.16;
    ringY += (targetRingY - ringY) * 0.16;
    if (cursorRing) {
      cursorRing.style.transform = `translate(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px) translate(-50%, -50%)`;
    }
    requestAnimationFrame(animateCursor);
  }
  requestAnimationFrame(animateCursor);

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

  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);

      const rx = ((y / rect.height) - 0.5) * -6.5;
      const ry = ((x / rect.width) - 0.5) * 6.5;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });

  const topNav = document.getElementById('top-nav');
  let marqueeOffset = 0;
  let lastScrollY = window.scrollY;

  window.addEventListener(
    'scroll',
    () => {
      const sy = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      engine.scroll = Math.min(1, Math.max(0, sy / maxScroll));
      engine.scrollVel = Math.max(-25, Math.min(25, sy - lastScrollY));
      lastScrollY = sy;

      if (topNav) topNav.classList.toggle('is-scrolled', sy > 48);
    },
    { passive: true }
  );

  function animateMarquee() {
    marqueeOffset -= 0.75 + Math.abs(engine.scrollVel) * 0.24;
    if (marqueeTrack) {
      const halfWidth = marqueeTrack.scrollWidth * 0.5;
      if (halfWidth > 0 && Math.abs(marqueeOffset) >= halfWidth) {
        marqueeOffset = 0;
      }
      const skew = Math.max(-8, Math.min(8, engine.scrollVel * -0.25));
      marqueeTrack.style.transform = `translate3d(${marqueeOffset.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
    }
    requestAnimationFrame(animateMarquee);
  }
  requestAnimationFrame(animateMarquee);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    },
    { threshold: 0.14 }
  );
  document.querySelectorAll('.reveal-up').forEach((el) => observer.observe(el));

  const soundBtn = document.getElementById('sound-btn');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      soundBtn.textContent = soundEnabled ? '🔊' : '🔇';
      soundBtn.title = soundEnabled ? '交互音效：已开启' : '交互音效：已静音';
    });
  }
})();
