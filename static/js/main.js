(() => {
  'use strict';

  // Enable progressive reveal styles immediately when JS executes
  document.documentElement.classList.add('js-ready');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  const init = () => {
    initThemeToggle();
    initScrollUI();
    initScrollReveals();
    initProjectFilters();
    initStackExplorer();
    initInteractiveSpotlights();
    initCopyEmail();
    initMobileMenu();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  /* ------------------------------------------------------------------------
     1. Theme Switch (#themeToggle)
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const button = document.getElementById('themeToggle');
    const root = document.documentElement;
    const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const getStoredTheme = () => {
      try {
        const saved = localStorage.getItem('theme');
        return saved === 'light' || saved === 'dark' ? saved : null;
      } catch {
        return null;
      }
    };

    const getCurrentTheme = () => {
      const attr = root.getAttribute('data-theme');
      if (attr === 'light' || attr === 'dark') return attr;
      return getStoredTheme() || (colorSchemeQuery.matches ? 'dark' : 'light');
    };

    const applyTheme = (theme, persist) => {
      root.setAttribute('data-theme', theme);

      if (persist) {
        try {
          localStorage.setItem('theme', theme);
        } catch {
          // Ignore storage errors (private mode / restricted storage)
        }
      }

      if (button) {
        const isDark = theme === 'dark';
        button.setAttribute('aria-pressed', String(isDark));
        button.setAttribute(
          'aria-label',
          isDark ? 'Switch to light theme' : 'Switch to dark theme'
        );
      }
    };

    applyTheme(getCurrentTheme(), false);

    if (button) {
      button.addEventListener('click', () => {
        const next = getCurrentTheme() === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
      });
    }

    const handleSystemThemeChange = (event) => {
      if (getStoredTheme() === null) {
        applyTheme(event.matches ? 'dark' : 'light', false);
      }
    };

    if (typeof colorSchemeQuery.addEventListener === 'function') {
      colorSchemeQuery.addEventListener('change', handleSystemThemeChange);
    } else if (typeof colorSchemeQuery.addListener === 'function') {
      colorSchemeQuery.addListener(handleSystemThemeChange);
    }
  }

  /* ------------------------------------------------------------------------
     2. Scroll Progress Bar (#scrollProgress) & Scrolled Header (#siteHeader)
     ------------------------------------------------------------------------ */
  function initScrollUI() {
    const progressBar = document.getElementById('scrollProgress');
    const header = document.getElementById('siteHeader');
    if (!progressBar && !header) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      const scrollY = window.scrollY || window.pageYOffset || 0;

      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 12);
      }

      if (progressBar) {
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
        progressBar.style.setProperty('--progress', ratio.toFixed(4));
        progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     3. Staggered Scroll Reveals ([data-reveal])
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const elements = Array.from(document.querySelectorAll('[data-reveal]'));
    if (!elements.length) return;

    const revealElement = (el, delayMs) => {
      if (delayMs > 0) {
        el.style.setProperty('--reveal-delay', `${delayMs}ms`);
      } else {
        el.style.removeProperty('--reveal-delay');
      }

      el.classList.add('is-visible');

      // Clear reveal delay after animation completes so card hovers feel instant
      window.setTimeout(() => {
        el.style.removeProperty('--reveal-delay');
        el.classList.add('is-revealed');
      }, 700 + delayMs);
    };

    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      elements.forEach((el) => {
        el.classList.add('is-visible', 'is-revealed');
      });
      return;
    }

    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    let initialBatchIndex = 0;
    const pending = [];

    elements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom <= 0) {
        // Already scrolled past (e.g., hash anchor load) — reveal immediately without stagger
        el.classList.add('is-visible', 'is-revealed');
      } else if (rect.top < viewportHeight * 0.98) {
        const delay = Math.min(initialBatchIndex * 60, 240);
        initialBatchIndex += 1;
        revealElement(el, delay);
      } else {
        pending.push(el);
      }
    });

    if (!pending.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIndex = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Math.min(batchIndex * 60, 240);
          batchIndex += 1;
          revealElement(el, delay);
          observer.unobserve(el);
        });
      },
      {
        threshold: 0,
        rootMargin: '0px 0px -12px 0px',
      }
    );

    pending.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. Project Domain Filtering (#projectFilters)
     ------------------------------------------------------------------------ */
  function initProjectFilters() {
    const container = document.getElementById('projectFilters');
    if (!container) return;

    const buttons = Array.from(container.querySelectorAll('.filter-btn, .filter-pill'));
    const scope = container.closest('section') || document;
    const cards = Array.from(scope.querySelectorAll('.project-card[data-domain]'));
    if (!buttons.length || !cards.length) return;

    let filterTimer = null;

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = (button.getAttribute('data-filter') || 'all').toLowerCase();

        buttons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });

        window.clearTimeout(filterTimer);

        if (prefersReducedMotion()) {
          cards.forEach((card) => {
            const domain = (card.getAttribute('data-domain') || '').toLowerCase();
            const match = filter === 'all' || domain === filter;
            card.classList.remove('is-filtering-out');
            card.hidden = !match;
            if (match) {
              card.style.removeProperty('--reveal-delay');
              card.classList.add('is-visible', 'is-revealed');
            }
          });
          return;
        }

        const toHide = [];
        const toShow = [];

        cards.forEach((card) => {
          const domain = (card.getAttribute('data-domain') || '').toLowerCase();
          const match = filter === 'all' || domain === filter;

          if (match) {
            toShow.push(card);
          } else if (!card.hidden) {
            toHide.push(card);
          }
        });

        // Fade out cards being hidden
        toHide.forEach((card) => {
          card.style.removeProperty('--reveal-delay');
          card.classList.add('is-visible', 'is-revealed');
          card.classList.add('is-filtering-out');
        });

        const revealMatches = () => {
          toHide.forEach((card) => {
            card.hidden = true;
            card.classList.remove('is-filtering-out');
          });

          toShow.forEach((card) => {
            const wasHidden = card.hidden;
            card.style.removeProperty('--reveal-delay');
            card.classList.add('is-visible', 'is-revealed');

            if (wasHidden) {
              card.classList.add('is-filtering-out');
              card.hidden = false;
              // Force reflow before clearing fade-out class so fade-in animates cleanly
              void card.offsetWidth;
              card.classList.remove('is-filtering-out');
            } else {
              card.classList.remove('is-filtering-out');
            }
          });
        };

        if (toHide.length) {
          filterTimer = window.setTimeout(revealMatches, 170);
        } else {
          revealMatches();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive Technical Stack Explorer (#stackFilters / #stackGrid)
     ------------------------------------------------------------------------ */
  function initStackExplorer() {
    const filterContainer = document.getElementById('stackFilters');
    const grid = document.getElementById('stackGrid');
    if (!filterContainer || !grid) return;

    const buttons = Array.from(filterContainer.querySelectorAll('[data-stack-filter]'));
    const cards = Array.from(grid.querySelectorAll('.stack-card[data-category]'));
    const inspector = document.getElementById('stackInspector');
    const inspectorText = document.getElementById('stackInspectorText');
    if (!buttons.length || !cards.length) return;

    let filterTimer = null;
    let selectedCard = null;

    const updateInspector = (card) => {
      if (!inspector || !inspectorText) return;
      if (!card) {
        inspector.classList.remove('is-active');
        inspectorText.textContent = 'Select or hover a technology to inspect production usage';
        return;
      }
      const name = card.getAttribute('data-name') || '';
      const category = card.getAttribute('data-category') || '';
      const note = card.getAttribute('data-note') || '';
      inspector.classList.add('is-active');
      inspectorText.textContent = '';
      const strong = document.createElement('strong');
      strong.textContent = name;
      inspectorText.appendChild(strong);
      inspectorText.appendChild(document.createTextNode(` · ${category} — ${note}`));
    };

    cards.forEach((card) => {
      card.addEventListener('mouseenter', () => updateInspector(card));
      card.addEventListener('focus', () => updateInspector(card));
      card.addEventListener('mouseleave', () => updateInspector(selectedCard));
      card.addEventListener('click', () => {
        if (selectedCard === card) {
          card.classList.remove('is-selected');
          selectedCard = null;
          updateInspector(null);
        } else {
          if (selectedCard) selectedCard.classList.remove('is-selected');
          selectedCard = card;
          card.classList.add('is-selected');
          updateInspector(card);
        }
      });
    });

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = (button.getAttribute('data-stack-filter') || 'all').toLowerCase();

        buttons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });

        window.clearTimeout(filterTimer);

        if (prefersReducedMotion()) {
          cards.forEach((card) => {
            const cat = (card.getAttribute('data-category') || '').toLowerCase();
            const match = filter === 'all' || cat === filter;
            card.classList.remove('is-filtering-out');
            card.hidden = !match;
            if (match) {
              card.style.removeProperty('--reveal-delay');
              card.classList.add('is-visible', 'is-revealed');
            }
          });
          return;
        }

        const toHide = [];
        const toShow = [];

        cards.forEach((card) => {
          const cat = (card.getAttribute('data-category') || '').toLowerCase();
          const match = filter === 'all' || cat === filter;
          if (match) {
            toShow.push(card);
          } else if (!card.hidden) {
            toHide.push(card);
          }
        });

        toHide.forEach((card) => {
          card.style.removeProperty('--reveal-delay');
          card.classList.add('is-visible', 'is-revealed', 'is-filtering-out');
        });

        const revealMatches = () => {
          toHide.forEach((card) => {
            card.hidden = true;
            card.classList.remove('is-filtering-out');
          });

          toShow.forEach((card) => {
            const wasHidden = card.hidden;
            card.style.removeProperty('--reveal-delay');
            card.classList.add('is-visible', 'is-revealed');
            if (wasHidden) {
              card.classList.add('is-filtering-out');
              card.hidden = false;
              void card.offsetWidth;
              card.classList.remove('is-filtering-out');
            } else {
              card.classList.remove('is-filtering-out');
            }
          });
        };

        if (toHide.length) {
          filterTimer = window.setTimeout(revealMatches, 150);
        } else {
          revealMatches();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Pointer-Tracking Subtle Spotlights (Hero & .spotlight-card)
     ------------------------------------------------------------------------ */
  function initInteractiveSpotlights() {
    if (prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches) return;

    const hero = document.querySelector('.hero');
    const heroSpotlight = document.getElementById('heroSpotlight');
    if (hero && heroSpotlight) {
      hero.addEventListener(
        'pointermove',
        (event) => {
          const rect = hero.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          heroSpotlight.style.setProperty('--hero-mx', `${x.toFixed(1)}%`);
          heroSpotlight.style.setProperty('--hero-my', `${y.toFixed(1)}%`);
        },
        { passive: true }
      );
    }

    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener(
        'pointermove',
        (event) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
          card.style.setProperty('--my', `${event.clientY - rect.top}px`);
        },
        { passive: true }
      );
    });
  }

  /* ------------------------------------------------------------------------
     7. Copy Email (#copyEmailBtn / #copyEmailText)
     ------------------------------------------------------------------------ */
  function initCopyEmail() {
    const button = document.getElementById('copyEmailBtn');
    const label = document.getElementById('copyEmailText');
    if (!button || !label) return;

    let timer = null;

    button.addEventListener('click', async () => {
      const email = button.getAttribute('data-email');
      if (!email) return;

      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const area = document.createElement('textarea');
          area.value = email;
          area.setAttribute('readonly', '');
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }

        const original = label.dataset.original || label.textContent;
        label.dataset.original = original;
        label.textContent = 'Copied';
        button.setAttribute('data-copied', 'true');

        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          label.textContent = original;
          button.removeAttribute('data-copied');
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Mobile Navigation Drawer (#mobileMenuBtn / #mobileMenu)
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileMenu');
    if (!toggle || !drawer) return;

    const setOpen = (open) => {
      drawer.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      document.body.classList.toggle('is-menu-open', open);
    };

    toggle.addEventListener('click', () => {
      setOpen(drawer.hidden);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 860px)');
    const handleViewportChange = (event) => {
      if (event.matches && !drawer.hidden) {
        setOpen(false);
      }
    };

    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    } else if (typeof desktopMedia.addListener === 'function') {
      desktopMedia.addListener(handleViewportChange);
    }
  }
})();
