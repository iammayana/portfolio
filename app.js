/**
 * iammayana // Core Engineer — app.js
 * ════════════════════════════════════════════════════════════
 * Modules:
 *  1. ThemeManager      — toggle Executive ↔ Terminal, persist to localStorage
 *  2. TypewriterEngine  — queue-based typewriter for terminal hero
 *  3. TimelineObserver  — IntersectionObserver scroll-in for timeline nodes
 *  4. ProjectFilter     — filter project cards by data-tags attribute
 *  5. CardTilt          — 3D perspective tilt on project cards via mousemove
 *  6. NavScroll         — glassmorphism header + active link on scroll
 *  7. SkillBarObserver  — animate skill bar widths on scroll entry
 *  8. MobileMenu        — hamburger toggle for mobile nav drawer
 * ════════════════════════════════════════════════════════════
 */
(function () {
  'use strict';

  /* ── Selectors ──────────────────────────────────────────── */
  const root   = document.documentElement;
  const body   = document.body;

  /* ═══════════════════════════════════════════════════════════
     1. THEME MANAGER
  ═══════════════════════════════════════════════════════════ */
  const ThemeManager = {
    KEY:  'iammayana-theme',
    EXEC: 'executive',
    TERM: 'terminal',

    init() {
      const saved  = localStorage.getItem(this.KEY);
      const theme  = (saved === this.TERM) ? this.TERM : this.EXEC;
      this._apply(theme, false);

      const btn = document.getElementById('theme-toggle');
      if (btn) btn.addEventListener('click', () => this._toggle());
    },

    _toggle() {
      const current = root.getAttribute('data-theme');
      const next    = (current === this.EXEC) ? this.TERM : this.EXEC;
      this._apply(next, true);
    },

    _apply(theme, animate) {
      /* Announce transition for smooth CSS changes */
      if (animate) {
        body.style.pointerEvents = 'none';
        setTimeout(() => { body.style.pointerEvents = ''; }, 520);
      }

      root.setAttribute('data-theme', theme);
      localStorage.setItem(this.KEY, theme);

      const isTerminal = theme === this.TERM;
      const btn        = document.getElementById('theme-toggle');

      if (btn) {
        btn.setAttribute('aria-checked', isTerminal ? 'true' : 'false');
        btn.setAttribute('aria-label',
          isTerminal ? 'Switch to Executive mode' : 'Switch to Terminal mode');
        btn.classList.toggle('active', isTerminal);
      }

      /* Toggle hero panels */
      const execHero = document.getElementById('hero-exec');
      const termHero = document.getElementById('hero-term');
      if (execHero) execHero.setAttribute('aria-hidden', isTerminal ? 'true'  : 'false');
      if (termHero) termHero.setAttribute('aria-hidden', isTerminal ? 'false' : 'true');

      /* Restart typewriter if switching to terminal */
      if (isTerminal) {
        setTimeout(() => TypewriterEngine.restart(), 420);
      }
    },
  };

  /* ═══════════════════════════════════════════════════════════
     2. TYPEWRITER ENGINE
  ═══════════════════════════════════════════════════════════ */
  const TypewriterEngine = {
    _tid:    null,
    _cursor: null,

    /** Terminal command sequence */
    SEQUENCE: [
      { type: 'cmd', text: 'whoami',              delay: 600 },
      { type: 'out', text: 'iammayana',           delay: 80  },
      { type: 'out', text: 'Full-Stack Engineer | Web Architect | Blockchain Specialist', delay: 80 },
      { type: 'out', text: '15+ years engineering complex systems — from protocol to production.', delay: 80 },
      { type: 'blank',                             delay: 300 },
      { type: 'cmd', text: 'cat ./identity.txt',  delay: 600 },
      { type: 'out', text: '[LOADING IDENTITY MATRIX...]', delay: 140 },
      { type: 'info',text: 'NAME:     Mayana',    delay: 60  },
      { type: 'info',text: 'ROLE:     Core Engineer', delay: 60  },
      { type: 'info',text: 'DOMAINS:  Fintech | Web3 | EdTech', delay: 60  },
      { type: 'info',text: 'STATUS:   OPERATIONAL ▶', delay: 60  },
      { type: 'blank',                             delay: 300 },
      { type: 'cmd', text: 'ls -la ./projects/',  delay: 600 },
      { type: 'out', text: 'total 3', delay: 50  },
      { type: 'info',text: 'drwxr-xr-x  Enterprise Escrow Application     [FINTECH]', delay: 60  },
      { type: 'info',text: 'drwxr-xr-x  University SIS & LMS Portal        [EDTECH]',  delay: 60  },
      { type: 'info',text: 'drwxr-xr-x  Crypto Execution Protocols          [WEB3]',   delay: 60  },
      { type: 'blank',                             delay: 200 },
    ],

    init() {
      this._cursor = document.getElementById('term-cursor');
    },

    restart() {
      clearTimeout(this._tid);
      const body = document.getElementById('term-body');
      if (!body) return;
      body.innerHTML = '';
      this._run(0);
    },

    _run(index) {
      const body = document.getElementById('term-body');
      if (!body) return;

      /* Hide default cursor while printing */
      if (this._cursor) this._cursor.style.visibility = 'hidden';

      if (index >= this.SEQUENCE.length) {
        if (this._cursor) this._cursor.style.visibility = 'visible';
        return;
      }

      const step = this.SEQUENCE[index];

      if (step.type === 'blank') {
        const spacer = document.createElement('span');
        spacer.className = 'term-line blank';
        body.appendChild(spacer);
        this._tid = setTimeout(() => this._run(index + 1), step.delay);
        return;
      }

      if (step.type === 'cmd') {
        /* Print prompt + type the command character by character */
        const line = document.createElement('span');
        line.className = 'term-line cmd';
        line.textContent = 'root@iammayana:~# ';
        body.appendChild(line);
        body.scrollTop = body.scrollHeight;

        this._typeChars(line, step.text, 0, () => {
          this._tid = setTimeout(() => this._run(index + 1), step.delay);
        });
      } else {
        /* Print output lines instantly */
        const line = document.createElement('span');
        line.className = `term-line ${step.type}`;
        line.textContent = step.type === 'out' ? `> ${step.text}` : `  ${step.text}`;
        body.appendChild(line);
        body.scrollTop = body.scrollHeight;
        this._tid = setTimeout(() => this._run(index + 1), step.delay);
      }
    },

    _typeChars(element, text, charIndex, done) {
      if (charIndex >= text.length) {
        done();
        return;
      }
      element.textContent += text[charIndex];
      document.getElementById('term-body').scrollTop = 9999;
      this._tid = setTimeout(
        () => this._typeChars(element, text, charIndex + 1, done),
        42 + Math.random() * 28  /* slight human-like jitter */
      );
    },
  };

  /* ═══════════════════════════════════════════════════════════
     3. TIMELINE OBSERVER
  ═══════════════════════════════════════════════════════════ */
  const TimelineObserver = {
    init() {
      const nodes = document.querySelectorAll('.tl-node');
      if (!nodes.length) return;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const el    = entry.target;
          const delay = parseInt(el.dataset.tlDelay || '0', 10);
          setTimeout(() => el.classList.add('visible'), delay);
          observer.unobserve(el);
        });
      }, { threshold: 0.18 });

      nodes.forEach(n => observer.observe(n));
    },
  };

  /* ═══════════════════════════════════════════════════════════
     4. PROJECT FILTER
  ═══════════════════════════════════════════════════════════ */
  const ProjectFilter = {
    _current: 'all',

    init() {
      const bar   = document.querySelector('.filter-bar');
      const panel = document.getElementById('projects-panel');
      if (!bar || !panel) return;

      bar.addEventListener('click', e => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        const filter = btn.dataset.filter;
        if (filter === this._current) return;

        /* Update button states */
        bar.querySelectorAll('.filter-btn').forEach(b => {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });

        this._current = filter;
        this._filterCards(panel, filter);
      });
    },

    _filterCards(panel, filter) {
      const cards = panel.querySelectorAll('.project-card');
      cards.forEach(card => {
        const tags = (card.dataset.tags || '').split(',').map(t => t.trim());
        const show = filter === 'all' || tags.includes(filter);

        if (show) {
          card.classList.remove('hidden');
          /* Trigger fade-in animation */
          card.classList.remove('fading-in');
          void card.offsetWidth; /* reflow */
          card.classList.add('fading-in');
        } else {
          card.classList.add('hidden');
        }
      });
    },
  };

  /* ═══════════════════════════════════════════════════════════
     5. CARD TILT (3D Perspective on Hover)
  ═══════════════════════════════════════════════════════════ */
  const CardTilt = {
    INTENSITY: 8,   /* max tilt degrees */
    SCALE:     1.02,

    init() {
      const cards = document.querySelectorAll('.project-card');
      cards.forEach(card => {
        card.addEventListener('mousemove', e => this._onMove(e, card));
        card.addEventListener('mouseleave', () => this._onLeave(card));
        card.addEventListener('mouseenter', () => this._onEnter(card));
      });
    },

    _onEnter(card) {
      card.style.transition = 'box-shadow 0.2s ease, border-color 0.2s ease';
    },

    _onMove(e, card) {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const rotX   = -dy * this.INTENSITY;
      const rotY   =  dx * this.INTENSITY;

      card.style.transition = 'none';
      card.style.transform  =
        `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${this.SCALE})`;
    },

    _onLeave(card) {
      card.style.transition = 'transform 0.45s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.45s ease, border-color 0.2s ease';
      card.style.transform  = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale(1)';
    },
  };

  /* ═══════════════════════════════════════════════════════════
     6. NAV SCROLL — Glassmorphism header + active section link
  ═══════════════════════════════════════════════════════════ */
  const NavScroll = {
    _header:   null,
    _links:    [],
    _sections: [],

    init() {
      this._header   = document.getElementById('site-header');
      this._links    = Array.from(document.querySelectorAll('.nav-link'));
      this._sections = this._links
        .map(l => document.querySelector(l.getAttribute('href')))
        .filter(Boolean);

      if (!this._header) return;

      window.addEventListener('scroll', () => this._onScroll(), { passive: true });
      this._onScroll(); /* run once on load */
    },

    _onScroll() {
      const y = window.scrollY;

      /* Frosted glass border on scroll */
      this._header.classList.toggle('scrolled', y > 20);

      /* Active section highlight */
      let active = null;
      this._sections.forEach(sec => {
        const top = sec.getBoundingClientRect().top + y - 110;
        if (y >= top) active = sec;
      });

      this._links.forEach(link => {
        const match = active && link.getAttribute('href') === `#${active.id}`;
        link.classList.toggle('active', match);
      });
    },
  };

  /* ═══════════════════════════════════════════════════════════
     7. SKILL BAR OBSERVER
  ═══════════════════════════════════════════════════════════ */
  const SkillBarObserver = {
    init() {
      const clusters = document.querySelectorAll('.skill-cluster');
      if (!clusters.length) return;

      /* Observe clusters first (stagger entry animation) */
      const clusterObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const el    = entry.target;
          const delay = parseInt(el.dataset.skDelay || '0', 10);
          setTimeout(() => {
            el.classList.add('visible');
            /* Animate skill bars inside this cluster */
            el.querySelectorAll('.skill-bar').forEach((bar, i) => {
              const w = bar.dataset.width || '0';
              setTimeout(() => {
                bar.style.width = `${w}%`;
              }, i * 80);
            });
          }, delay);
          clusterObs.unobserve(el);
        });
      }, { threshold: 0.2 });

      clusters.forEach(c => clusterObs.observe(c));
    },
  };

  /* ═══════════════════════════════════════════════════════════
     8. MOBILE MENU
  ═══════════════════════════════════════════════════════════ */
  const MobileMenu = {
    _open: false,

    init() {
      const btn = document.getElementById('mobile-menu-btn');
      const nav = document.getElementById('mobile-nav');
      if (!btn || !nav) return;

      btn.addEventListener('click', () => this._toggle(btn, nav));

      /* Close on link click */
      nav.querySelectorAll('.mobile-nav-link').forEach(link => {
        link.addEventListener('click', () => this._close(btn, nav));
      });

      /* Close on outside click */
      document.addEventListener('click', e => {
        if (this._open && !btn.contains(e.target) && !nav.contains(e.target)) {
          this._close(btn, nav);
        }
      });
    },

    _toggle(btn, nav) {
      this._open ? this._close(btn, nav) : this._openMenu(btn, nav);
    },
    _openMenu(btn, nav) {
      this._open = true;
      btn.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      nav.classList.add('open');
      nav.setAttribute('aria-hidden', 'false');
    },
    _close(btn, nav) {
      this._open = false;
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
      nav.setAttribute('aria-hidden', 'true');
    },
  };

  /* ═══════════════════════════════════════════════════════════
     9. SMOOTH ANCHOR SCROLL (offset for fixed nav)
  ═══════════════════════════════════════════════════════════ */
  const SmoothScroll = {
    init() {
      document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', e => {
          const target = document.querySelector(link.getAttribute('href'));
          if (!target) return;
          e.preventDefault();
          const navH   = parseInt(getComputedStyle(root).getPropertyValue('--nav-h'), 10) || 72;
          const top    = target.getBoundingClientRect().top + window.scrollY - navH - 12;
          window.scrollTo({ top, behavior: 'smooth' });
        });
      });
    },
  };

  /* ═══════════════════════════════════════════════════════════
     10. TERMINAL GLITCH FX (subtle random glitch on hero title)
  ═══════════════════════════════════════════════════════════ */
  const GlitchFX = {
    _tid: null,

    init() {
      /* Only run in terminal mode */
      this._watchTheme();
      document.addEventListener('themeChange', () => this._watchTheme());
    },

    _watchTheme() {
      clearInterval(this._tid);
      if (root.getAttribute('data-theme') === 'terminal') {
        this._startGlitch();
      }
    },

    _startGlitch() {
      /* Observe data-theme attribute changes */
      const mo = new MutationObserver(() => {
        if (root.getAttribute('data-theme') !== 'terminal') {
          clearInterval(this._tid);
          mo.disconnect();
        }
      });
      mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

      this._tid = setInterval(() => {
        /* Small random flicker on .site-header logo */
        const logo = document.querySelector('.nav-logo');
        if (!logo) return;
        logo.style.opacity = '0.4';
        setTimeout(() => { logo.style.opacity = '1'; }, 60);
      }, 4000 + Math.random() * 8000);
    },
  };

  /* ═══════════════════════════════════════════════════════════
     INIT — Run all modules on DOMContentLoaded
  ═══════════════════════════════════════════════════════════ */
  document.addEventListener('DOMContentLoaded', () => {
    ThemeManager.init();
    TypewriterEngine.init();
    TimelineObserver.init();
    ProjectFilter.init();
    CardTilt.init();
    NavScroll.init();
    SkillBarObserver.init();
    MobileMenu.init();
    SmoothScroll.init();
    GlitchFX.init();

    /* If page loads in terminal mode, start typewriter immediately */
    if (root.getAttribute('data-theme') === 'terminal') {
      setTimeout(() => TypewriterEngine.restart(), 300);
    }
  });

})();
