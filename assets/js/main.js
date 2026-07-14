/* ============================================================
   PetCare Veterinary Clinic — Main JavaScript (Refactored)
   ============================================================ */

'use strict';

(() => {

  /* ---- Utility Helpers ---- */
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
  const on  = (el, evt, fn, opts) => el && el.addEventListener(evt, fn, opts);

  let gsapReady = false;

  /* ===========================================================
     LOADER
     =========================================================== */
  function initLoader() {
    const loader = qs('#loader');
    if (!loader) return;

    const hide = () => {
      if (gsapReady) return;
      gsapReady = true;
      loader.classList.add('hidden');
      document.body.style.overflow = '';
      try { initGSAP(); } catch (e) { console.error('GSAP init error:', e); }
    };

    window.addEventListener('load', () => setTimeout(hide, 800));
    setTimeout(hide, 3000); // fallback
  }

  /* ===========================================================
     SCROLL PROGRESS
     =========================================================== */
  function initScrollProgress() {
    const bar = qs('#scroll-progress');
    if (!bar) return;

    return () => {
      const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
      bar.style.width = (pct || 0) + '%';
    };
  }

  /* ===========================================================
     NAVBAR
     =========================================================== */
  function initNavbar() {
    const navbar  = qs('#navbar');
    const links   = qsa('.navbar__link');
    const sections = qsa('section[id]');
    if (!navbar) return null;

    return () => {
      const y = window.scrollY;
      navbar.classList.toggle('scrolled', y > 50);

      let current = '';
      sections.forEach(s => { if (y >= s.offsetTop - 120) current = s.id; });
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
    };
  }

  /* ===========================================================
     MOBILE MENU
     =========================================================== */
  function initMobileMenu() {
    const toggle = qs('#nav-toggle');
    const menu   = qs('#nav-menu');
    if (!toggle || !menu) return;

    const close = () => {
      menu.classList.remove('active');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    on(toggle, 'click', () => {
      const open = menu.classList.toggle('active');
      toggle.classList.toggle('active');
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    qsa('.navbar__link', menu).forEach(l => on(l, 'click', close));
  }

  /* ===========================================================
     SMOOTH SCROLL
     =========================================================== */
  function initSmoothScroll() {
    qsa('a[href^="#"]').forEach(a => {
      on(a, 'click', e => {
        const id = a.getAttribute('href');
        if (id === '#') return;
        const target = qs(id);
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
      });
    });
  }

  /* ===========================================================
     BACK TO TOP
     =========================================================== */
  function initBackToTop() {
    const btn = qs('#back-to-top');
    if (!btn) return null;

    on(btn, 'click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    return () => btn.classList.toggle('visible', window.scrollY > 400);
  }

  /* ===========================================================
     SCROLL EVENT (throttled with rAF)
     =========================================================== */
  function initScroll(updateFns) {
    let ticking = false;
    const tick = () => {
      updateFns.forEach(fn => fn && fn());
      ticking = false;
    };
    on(window, 'scroll', () => {
      if (!ticking) { requestAnimationFrame(tick); ticking = true; }
    }, { passive: true });
    tick(); // initial call
  }

  /* ===========================================================
     AOS
     =========================================================== */
  function initAOS() {
    if (typeof AOS === 'undefined') return;
    AOS.init({ duration: 700, easing: 'ease-out-cubic', once: true, offset: 80 });
  }

  /* ===========================================================
     SWIPER
     =========================================================== */
  function initSwiper() {
    if (typeof Swiper === 'undefined') return;
    new Swiper('.testimonials__swiper', {
      slidesPerView: 1,
      spaceBetween: 24,
      loop: true,
      autoplay: { delay: 5000, disableOnInteraction: false },
      pagination: { el: '.swiper-pagination', clickable: true },
      navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
      breakpoints: {
        640:  { slidesPerView: 1.5 },
        768:  { slidesPerView: 2 },
        1024: { slidesPerView: 2.5 },
      },
    });
  }

  /* ===========================================================
     ANIMATED COUNTERS
     =========================================================== */
  function initCounters() {
    const counters = qsa('.stats__number[data-count]');
    if (!counters.length) return null;

    let done = false;

    return () => {
      if (done) return;
      const stats = qs('.stats');
      if (!stats) return;
      if (stats.getBoundingClientRect().top >= window.innerHeight * 0.85) return;

      done = true;
      counters.forEach(el => {
        const target = parseInt(el.getAttribute('data-count'), 10);
        const duration = 2000;
        const start = performance.now();

        const step = (now) => {
          const p = Math.min((now - start) / duration, 1);
          const eased = 1 - (1 - p) * (1 - p); // ease-out quad
          el.textContent = Math.floor(eased * target).toLocaleString();
          if (p < 1) requestAnimationFrame(step);
          else el.textContent = target.toLocaleString();
        };
        requestAnimationFrame(step);
      });
    };
  }

  /* ===========================================================
     FAQ ACCORDION
     =========================================================== */
  function initFAQ() {
    qsa('.faq-item__trigger').forEach(trigger => {
      on(trigger, 'click', () => {
        const item    = trigger.closest('.faq-item');
        const content = qs('.faq-item__content', item);
        const wasOpen = item.classList.contains('active');

        // close all
        qsa('.faq-item.active').forEach(open => {
          open.classList.remove('active');
          qs('.faq-item__trigger', open).setAttribute('aria-expanded', 'false');
          qs('.faq-item__content', open).style.maxHeight = '0';
        });

        // open clicked
        if (!wasOpen) {
          item.classList.add('active');
          trigger.setAttribute('aria-expanded', 'true');
          content.style.maxHeight = content.scrollHeight + 'px';
        }
      });
    });
  }

  /* ===========================================================
     FORM VALIDATION
     =========================================================== */
  function initForm() {
    const form      = qs('#appointment-form');
    const success   = qs('#form-success');
    if (!form) return;

    const validate = (field) => {
      const errEl = qs('.form-error', field.closest('.form-group'));
      let msg = '';

      if (field.required && !field.value.trim()) {
        msg = 'This field is required';
      } else if (field.type === 'email' && field.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
        msg = 'Enter a valid email address';
      } else if (field.type === 'tel' && field.value && !/^[\+]?[\d\s\-\(\)]{7,}$/.test(field.value)) {
        msg = 'Enter a valid phone number';
      }

      field.classList.toggle('error', !!msg);
      if (errEl) errEl.textContent = msg;
      return !msg;
    };

    qsa('input, select', form).forEach(f => {
      on(f, 'blur', () => validate(f));
      on(f, 'input', () => { if (f.classList.contains('error')) validate(f); });
    });

    on(form, 'submit', (e) => {
      e.preventDefault();
      let ok = true;
      qsa('[required]', form).forEach(f => { if (!validate(f)) ok = false; });
      if (ok) {
        form.style.display = 'none';
        success.hidden = false;
        showToast('Appointment booked successfully!', 'success');
      }
    });
  }

  /* ===========================================================
     LIGHTBOX
     =========================================================== */
  function initLightbox() {
    const lightbox = qs('#lightbox');
    if (!lightbox) return;

    const img       = qs('.lightbox__image', lightbox);
    const items     = qsa('.gallery__item');
    const images    = items.map(i => { const el = qs('img', i); return { src: el.src, alt: el.alt }; });
    let idx = 0;

    const open = () => {
      if (img) { img.src = images[idx].src; img.alt = images[idx].alt; }
      lightbox.classList.add('active');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const close = () => {
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    items.forEach((item, i) => on(item, 'click', () => { idx = i; open(); }));
    on(qs('.lightbox__close', lightbox), 'click', close);
    on(lightbox, 'click', (e) => { if (e.target === lightbox) close(); });
    on(qs('.lightbox__prev', lightbox), 'click', (e) => { e.stopPropagation(); idx = (idx - 1 + images.length) % images.length; open(); });
    on(qs('.lightbox__next', lightbox), 'click', (e) => { e.stopPropagation(); idx = (idx + 1) % images.length; open(); });

    on(document, 'keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;
      if (e.key === 'Escape')     close();
      if (e.key === 'ArrowLeft')  { idx = (idx - 1 + images.length) % images.length; open(); }
      if (e.key === 'ArrowRight') { idx = (idx + 1) % images.length; open(); }
    });
  }

  /* ===========================================================
     RIPPLE BUTTON EFFECT
     =========================================================== */
  function initRipple() {
    qsa('.ripple-btn').forEach(btn => {
      on(btn, 'click', function (e) {
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top  = (e.clientY - rect.top  - size / 2) + 'px';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
      });
    });
  }

  /* ===========================================================
     DARK / LIGHT THEME
     =========================================================== */
  function initTheme() {
    const KEY = 'petcare-theme';
    const html = document.documentElement;
    const toggle = qs('.theme-toggle');
    if (!toggle) return;

    const set = (theme) => {
      html.setAttribute('data-theme', theme);
      localStorage.setItem(KEY, theme);
      const icon = qs('i', toggle);
      if (icon) icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    };

    // Restore saved or system preference
    const saved = localStorage.getItem(KEY);
    if (saved) set(saved);
    else if (window.matchMedia('(prefers-color-scheme: dark)').matches) set('dark');

    on(toggle, 'click', () => {
      set(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ===========================================================
     MOUSE PARALLAX
     =========================================================== */
  function initParallax() {
    const els = qsa('[data-parallax]');
    if (!els.length) return;
    if (!window.matchMedia('(min-width: 769px)').matches) return;

    on(document, 'mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth  - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      els.forEach(el => {
        const s = parseFloat(el.getAttribute('data-parallax'));
        el.style.transform = `translate(${nx * s * 60}px, ${ny * s * 60}px)`;
      });
    });
  }

  /* ===========================================================
     TOAST NOTIFICATIONS
     =========================================================== */
  function showToast(message, type = 'success') {
    const container = qs('#toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-info-circle';
    toast.innerHTML = `<i class="fa-solid ${icon} toast__icon"></i><span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  /* ===========================================================
     NEWSLETTER
     =========================================================== */
  function initNewsletter() {
    const form = qs('#newsletter-form');
    if (!form) return;

    on(form, 'submit', (e) => {
      e.preventDefault();
      const input = qs('input', form);
      if (input && input.value.trim()) {
        showToast('Thanks for subscribing!', 'success');
        input.value = '';
      }
    });
  }

  /* ===========================================================
     GSAP ANIMATIONS
     =========================================================== */
  function initGSAP() {
    if (typeof gsap === 'undefined') return;

    const heroTl = gsap.timeline({ delay: 0.2 });
    heroTl
      .from('.hero__eyebrow',        { opacity: 0, y: 20, duration: 0.6, clearProps: 'all' })
      .from('.hero__title',           { opacity: 0, y: 30, duration: 0.7, clearProps: 'all' }, '-=0.3')
      .from('.hero__description',     { opacity: 0, y: 20, duration: 0.6, clearProps: 'all' }, '-=0.3')
      .from('.hero__buttons .btn',    { opacity: 0, y: 20, stagger: 0.1, duration: 0.5, clearProps: 'all' }, '-=0.2')
      .from('.hero__badge',           { opacity: 0, y: 15, stagger: 0.08, duration: 0.4, clearProps: 'all' }, '-=0.2')
      .from('.hero__image-wrapper',   { opacity: 0, scale: 0.92, duration: 0.8, ease: 'power2.out', clearProps: 'all' }, '-=0.6')
      .from('.hero__float-card',      { opacity: 0, scale: 0.8, stagger: 0.12, duration: 0.5, clearProps: 'all' }, '-=0.4');

    if (typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.service-card, .why-card, .doctor-card, .contact-card').forEach(card => {
      gsap.from(card, {
        scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none none' },
        opacity: 0, y: 30, duration: 0.6, ease: 'power2.out',
      });
    });

    gsap.from('.stats__container', {
      scrollTrigger: { trigger: '.stats', start: 'top 90%' },
      opacity: 0, y: 40, duration: 0.8, ease: 'power2.out',
    });
  }

  /* ===========================================================
     BOOT
     =========================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initLoader();
    initTheme();
    initMobileMenu();
    initSmoothScroll();
    initRipple();
    initAOS();
    initSwiper();
    initFAQ();
    initForm();
    initLightbox();
    initParallax();
    initNewsletter();

    const scrollProgress = initScrollProgress();
    const navbar         = initNavbar();
    const backToTop      = initBackToTop();
    const counters       = initCounters();

    initScroll([scrollProgress, navbar, backToTop, counters]);
  });

})();
