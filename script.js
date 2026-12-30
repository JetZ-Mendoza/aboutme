/* ==========================================================================
   Mark Jester C. Mendoza — Portfolio Interactive Engine
   Modular, null-safe, reduced-motion aware
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Dynamic Footer Year */
  function initYear() {
    const yearEl = document.getElementById('year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* 2. Terminal Typing Effect */
  function initTyping() {
    const el = document.getElementById('typing');
    if (!el) return;

    const phrases = [
      'Software & Systems Engineering',
      'Cloud & AWS Development',
      'Embedded Systems & Hardware',
      'Network Infrastructure',
      'Technical Project Leadership'
    ];

    if (prefersReducedMotion) {
      el.textContent = phrases[0];
      return;
    }

    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;

    function tick() {
      const current = phrases[phraseIndex];

      if (isDeleting) {
        charIndex--;
      } else {
        charIndex++;
      }

      el.textContent = current.slice(0, charIndex);

      let delay = isDeleting ? 38 : 75;

      if (!isDeleting && charIndex === current.length) {
        isDeleting = true;
        delay = 1700;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 360;
      }

      window.setTimeout(tick, delay);
    }

    window.setTimeout(tick, 1800);
  }

  /* 3. Hero NVIDIA Compute-Grid Canvas */
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    const hero = document.getElementById('hero');
    if (!canvas || !hero || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let nodes = [];
    let animId = null;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999 };

    function resize() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 768 ? 18 : 36;
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.6 + 1.2
      }));
    }

    function draw() {
      if (!isVisible) {
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const maxDist = width < 768 ? 120 : 155;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        // Subtle pointer connection
        const pdx = n.x - pointer.x;
        const pdy = n.y - pointer.y;
        const pDist = Math.hypot(pdx, pdy);
        if (pDist < 170) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = `rgba(159, 239, 0, ${(1 - pDist / 170) * 0.34})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Node-to-node links
        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < maxDist) {
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.strokeStyle = `rgba(118, 185, 0, ${(1 - dist / maxDist) * 0.22})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(143, 212, 0, 0.72)';
        ctx.fill();
      }

      animId = window.requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        isVisible = entries[0].isIntersecting;
        if (isVisible && !animId) {
          animId = window.requestAnimationFrame(draw);
        }
      }, { threshold: 0.05 });
      observer.observe(hero);
    }

    animId = window.requestAnimationFrame(draw);
  }

  /* 4. Scroll Progress, Sticky Header & Back-to-Top */
  function initScrollUI() {
    const progress = document.getElementById('scroll-progress');
    const header = document.getElementById('site-header');
    const backToTop = document.getElementById('back-to-top');

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;

      if (progress && docHeight > 0) {
        progress.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
      }
      if (header) {
        header.classList.toggle('scrolled', scrollTop > 20);
      }
      if (backToTop) {
        backToTop.classList.toggle('visible', scrollTop > 480);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backToTop) {
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
  }

  /* 5. Active Section Scroll-Spy */
  function initScrollSpy() {
    const navLinks = document.querySelectorAll('.nav-links a[data-nav]');
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    const sections = Array.from(navLinks)
      .map((link) => document.getElementById(link.getAttribute('data-nav')))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('data-nav') === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  /* 6. Mobile Navigation Drawer */
  function initMobileNav() {
    const toggle = document.getElementById('nav-toggle');
    const nav = document.getElementById('primary-nav');
    if (!toggle || !nav) return;

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', () => {
      setOpen(!nav.classList.contains('is-open'));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (!nav.classList.contains('is-open')) return;
      if (!nav.contains(e.target) && !toggle.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* 7. Native Scroll Reveal */
  function initReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach((el) => observer.observe(el));
  }

  /* 8. Skills Category Filter */
  function initSkillFilter() {
    const buttons = document.querySelectorAll('.filter-btn[data-filter]');
    const groups = document.querySelectorAll('.skill-group[data-skill-category]');
    if (!buttons.length || !groups.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');

        buttons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-pressed', String(isActive));
        });

        groups.forEach((group) => {
          const match = filter === 'all' || group.getAttribute('data-skill-category') === filter;
          group.classList.toggle('is-hidden', !match);
        });
      });
    });
  }

  /* 9. Card Pointer Spotlight */
  function initCardSpotlight() {
    if (prefersReducedMotion) return;
    const cards = document.querySelectorAll('.nv-card');
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  /* 10. Project Lightbox Modal */
  function initLightbox() {
    const modal = document.getElementById('project-lightbox');
    const img = document.getElementById('lightbox-img');
    const title = document.getElementById('lightbox-title');
    const closeBtn = document.getElementById('lightbox-close');
    const triggers = document.querySelectorAll('.project-preview-trigger');
    if (!modal || !img || !title || !closeBtn || !triggers.length) return;

    let lastFocus = null;

    function openModal(src, label) {
      lastFocus = document.activeElement;
      img.src = src;
      img.alt = label;
      title.textContent = label;
      modal.hidden = false;
      window.requestAnimationFrame(() => modal.classList.add('open'));
      closeBtn.focus();
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
      window.setTimeout(() => {
        modal.hidden = true;
        img.src = '';
      }, 180);
      if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus();
      }
    }

    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        openModal(
          btn.getAttribute('data-lightbox-src') || '',
          btn.getAttribute('data-lightbox-title') || 'Project Preview'
        );
      });
    });

    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  /* 11. Copy Email & Toast Notification */
  function initCopyEmail() {
    const buttons = document.querySelectorAll('[data-copy-email]');
    const toast = document.getElementById('toast');
    if (!buttons.length) return;

    let toastTimer = null;

    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add('show');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const email = btn.getAttribute('data-copy-email');
        if (!email) return;

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const ta = document.createElement('textarea');
            ta.value = email;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          }
          showToast(`Copied to clipboard: ${email}`);
        } catch (_) {
          showToast(`Email: ${email}`);
        }
      });
    });
  }

  /* 12. Resume / CV Document Switcher */
  function initDocumentSwitcher() {
    const buttons = document.querySelectorAll('.filter-btn[data-doc]');
    const docObject = document.getElementById('doc-object');
    const fullscreenBtn = document.getElementById('doc-fullscreen-btn');
    const downloadBtn = document.getElementById('doc-download-btn');
    const downloadLabel = document.getElementById('doc-download-label');
    const fallbackDownload = document.getElementById('doc-fallback-download');
    if (!buttons.length || !docObject) return;

    function selectDoc(targetDoc) {
      const activeBtn = Array.from(buttons).find((b) => b.getAttribute('data-doc') === targetDoc) || buttons[0];
      const src = activeBtn.getAttribute('data-src') || 'Resume%20(2).pdf';
      const filename = activeBtn.getAttribute('data-filename') || 'Mark_Jester_Mendoza_Resume.pdf';
      const label = activeBtn.getAttribute('data-label') || 'Download PDF';
      const aria = activeBtn.getAttribute('data-aria') || 'Resume PDF';

      buttons.forEach((b) => {
        const isActive = b === activeBtn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      const nextData = `${src}#view=FitH`;
      if (docObject.getAttribute('data') !== nextData) {
        docObject.setAttribute('data', nextData);
        docObject.setAttribute('aria-label', aria);
      }

      if (fullscreenBtn) fullscreenBtn.setAttribute('href', src);
      if (downloadBtn) {
        downloadBtn.setAttribute('href', src);
        downloadBtn.setAttribute('download', filename);
      }
      if (downloadLabel) downloadLabel.textContent = label;
      if (fallbackDownload) {
        fallbackDownload.setAttribute('href', src);
        fallbackDownload.setAttribute('download', filename);
        fallbackDownload.textContent = label;
      }
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectDoc(btn.getAttribute('data-doc'));
      });
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get('doc') === 'cv') {
      selectDoc('cv');
    }
  }

  /* Initialize All Modules */
  document.addEventListener('DOMContentLoaded', () => {
    initYear();
    initTyping();
    initHeroCanvas();
    initScrollUI();
    initScrollSpy();
    initMobileNav();
    initReveal();
    initSkillFilter();
    initCardSpotlight();
    initLightbox();
    initCopyEmail();
    initDocumentSwitcher();
  });
})();
