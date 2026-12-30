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
    initWorkCarousel();
    initKineticStack();
    initStackExplorer();
    initInteractiveSpotlights();
    initMagneticButtons();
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
          scope.dispatchEvent(new CustomEvent('work:filtered'));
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

          scope.dispatchEvent(new CustomEvent('work:filtered'));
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
     4b. Selected Work Carousel (#workCarousel / #workCarouselTrack)
     ------------------------------------------------------------------------ */
  function initWorkCarousel() {
    const shell = document.getElementById('workCarousel');
    const track = document.getElementById('workCarouselTrack');
    const prevBtn = document.getElementById('workPrev');
    const nextBtn = document.getElementById('workNext');
    const dotsWrap = document.getElementById('workDots');
    const navWrap = document.getElementById('workCarouselNav');
    if (!shell || !track) return;

    const section = shell.closest('section') || document;
    let activeIndex = 0;
    let scrollRaf = null;
    let programmaticTimer = null;
    let isProgrammatic = false;

    const getVisibleSlides = () =>
      Array.from(track.querySelectorAll('.work-slide')).filter((s) => !s.hidden);

    // Distinct scroll positions so every Prev/Next click always shifts by 1 card
    const getScrollStops = (slides) => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const stops = [];
      slides.forEach((slide, i) => {
        const rawLeft = Math.max(0, slide.offsetLeft - track.offsetLeft);
        const clamped = Math.min(rawLeft, maxScroll);
        if (i === 0 || clamped - stops[stops.length - 1].left > 8) {
          stops.push({ left: clamped, slideIndex: i });
        }
      });
      return stops;
    };

    const updateUI = (slides, stopIdx) => {
      const stops = getScrollStops(slides);
      const totalStops = stops.length;
      const safeIdx = totalStops > 0 ? Math.max(0, Math.min(stopIdx, totalStops - 1)) : 0;
      activeIndex = safeIdx;

      const canScroll = totalStops > 1;
      if (prevBtn) prevBtn.disabled = !canScroll;
      if (nextBtn) nextBtn.disabled = !canScroll;
      if (navWrap) navWrap.style.visibility = canScroll ? 'visible' : 'hidden';

      const activeSlideIdx = stops[safeIdx] ? stops[safeIdx].slideIndex : 0;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active-slide', i === activeSlideIdx);
      });

      if (dotsWrap) {
        dotsWrap.hidden = !canScroll;
        dotsWrap.querySelectorAll('.carousel-dot').forEach((dot, i) => {
          const isCurrent = i === safeIdx;
          dot.classList.toggle('is-active', isCurrent);
          dot.setAttribute('aria-selected', String(isCurrent));
        });
      }
    };

    const goToStop = (idx, instant = false) => {
      const slides = getVisibleSlides();
      const stops = getScrollStops(slides);
      if (!stops.length) return;

      const wrapped = ((idx % stops.length) + stops.length) % stops.length;
      const targetLeft = stops[wrapped].left;

      isProgrammatic = true;
      window.clearTimeout(programmaticTimer);
      programmaticTimer = window.setTimeout(() => {
        isProgrammatic = false;
      }, 480);

      track.scrollTo({
        left: targetLeft,
        behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth',
      });
      updateUI(slides, wrapped);
    };

    const stepBy = (delta) => {
      const slides = getVisibleSlides();
      const stops = getScrollStops(slides);
      if (stops.length <= 1) return;
      goToStop(activeIndex + delta);
    };

    const rebuildDots = () => {
      const slides = getVisibleSlides();
      const stops = getScrollStops(slides);
      if (dotsWrap) {
        dotsWrap.textContent = '';
        stops.forEach((stop, i) => {
          const slide = slides[stop.slideIndex];
          const titleEl = slide ? slide.querySelector('.project-title') : null;
          const titleText = titleEl ? titleEl.textContent.trim() : `Slide ${i + 1}`;
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot';
          dot.setAttribute('role', 'tab');
          dot.setAttribute('aria-label', `Show ${titleText}`);
          dot.addEventListener('click', () => goToStop(i));
          dotsWrap.appendChild(dot);
        });
      }
      updateUI(slides, 0);
    };

    const syncFromScroll = () => {
      scrollRaf = null;
      if (isProgrammatic) return;
      const slides = getVisibleSlides();
      const stops = getScrollStops(slides);
      if (!stops.length) return;

      const scrollLeft = track.scrollLeft;
      let nearestIdx = 0;
      let nearestDist = Infinity;

      stops.forEach((stop, i) => {
        const dist = Math.abs(stop.left - scrollLeft);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearestIdx = i;
        }
      });

      updateUI(slides, nearestIdx);
    };

    track.addEventListener(
      'scroll',
      () => {
        if (scrollRaf === null) {
          scrollRaf = window.requestAnimationFrame(syncFromScroll);
        }
      },
      { passive: true }
    );

    if (prevBtn) {
      prevBtn.addEventListener('click', () => stepBy(-1));
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => stepBy(1));
    }

    // Reliable keyboard arrow navigation whenever #work is focused or in viewport
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      const activeTag = (document.activeElement && document.activeElement.tagName) || '';
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag)) return;

      const focusInsideWork = section.contains(document.activeElement);
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const workInView = rect.top < vh * 0.65 && rect.bottom > vh * 0.35;

      if (!focusInsideWork && !workInView) return;

      event.preventDefault();
      stepBy(event.key === 'ArrowRight' ? 1 : -1);
    });

    // Smooth mouse drag-to-scroll with click protection
    let isPointerDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let dragged = false;

    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      isPointerDown = true;
      dragged = false;
      isProgrammatic = false;
      startX = event.clientX;
      startScrollLeft = track.scrollLeft;
      track.classList.add('is-dragging');
    });

    window.addEventListener(
      'pointermove',
      (event) => {
        if (!isPointerDown) return;
        const delta = event.clientX - startX;
        if (Math.abs(delta) > 6) dragged = true;
        track.scrollLeft = startScrollLeft - delta;
      },
      { passive: true }
    );

    const endDrag = () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      track.classList.remove('is-dragging');
      syncFromScroll();
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    track.addEventListener(
      'click',
      (event) => {
        if (dragged) {
          event.preventDefault();
          event.stopPropagation();
          dragged = false;
        }
      },
      true
    );

    let resizeTimer = null;
    window.addEventListener(
      'resize',
      () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          const prev = activeIndex;
          rebuildDots();
          goToStop(prev, true);
        }, 120);
      },
      { passive: true }
    );

    section.addEventListener('work:filtered', () => {
      isProgrammatic = false;
      track.scrollTo({ left: 0, behavior: 'auto' });
      rebuildDots();
    });

    rebuildDots();
  }

  /* ------------------------------------------------------------------------
     5a. Homepage Kinetic Logo Marquee Readout (#kineticStack)
     ------------------------------------------------------------------------ */
  function initKineticStack() {
    const stage = document.getElementById('kineticStack');
    const readoutText = document.getElementById('kineticReadoutText');
    const readoutIcon = document.getElementById('kineticReadoutIcon');
    const readoutImg = document.getElementById('kineticReadoutImg');
    const readoutDot = document.getElementById('kineticReadoutDot');
    const footerBar = readoutText ? readoutText.closest('.kinetic-footer-bar') : null;
    if (!stage || !readoutText) return;

    const defaultMessage = readoutText.textContent.trim();

    const showTech = (pill) => {
      const name = pill.getAttribute('data-tech-name') || '';
      const cat = pill.getAttribute('data-tech-cat') || '';
      const note = pill.getAttribute('data-tech-note') || '';
      const logo = pill.getAttribute('data-tech-logo') || '';
      const darkMode = pill.getAttribute('data-tech-dark') || 'normal';

      readoutText.textContent = '';
      const strong = document.createElement('strong');
      strong.textContent = name;
      readoutText.appendChild(strong);
      readoutText.appendChild(document.createTextNode(` · ${cat} — ${note}`));

      if (readoutIcon && readoutImg && logo) {
        readoutImg.src = logo;
        readoutImg.className = 'tech-logo';
        if (darkMode !== 'normal') {
          readoutImg.classList.add(`tech-logo--${darkMode}`);
        }
        readoutIcon.hidden = false;
        if (readoutDot) readoutDot.hidden = true;
      }

      if (footerBar) footerBar.classList.add('is-active');
    };

    const resetTech = () => {
      readoutText.textContent = defaultMessage;
      if (readoutIcon) readoutIcon.hidden = true;
      if (readoutDot) readoutDot.hidden = false;
      if (footerBar) footerBar.classList.remove('is-active');
    };

    stage.querySelectorAll('.marquee-pill').forEach((pill) => {
      pill.addEventListener('mouseenter', () => showTech(pill));
      pill.addEventListener('focus', () => showTech(pill));
    });

    stage.addEventListener('mouseleave', resetTech);
    stage.addEventListener('focusout', (event) => {
      if (!stage.contains(event.relatedTarget)) {
        resetTech();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5b. Dedicated /technologies/ Explorer (#stackFilters / #stackSearch / #stackGrid)
     ------------------------------------------------------------------------ */
  function initStackExplorer() {
    const filterContainer = document.getElementById('stackFilters');
    const grid = document.getElementById('stackGrid');
    if (!filterContainer || !grid) return;

    const buttons = Array.from(filterContainer.querySelectorAll('[data-stack-filter]'));
    const cards = Array.from(grid.querySelectorAll('.stack-card[data-category]'));
    const searchInput = document.getElementById('stackSearch');
    const countLabel = document.getElementById('stackCount');
    const emptyBox = document.getElementById('stackEmpty');
    const resetBtn = document.getElementById('stackResetBtn');
    if (!buttons.length || !cards.length) return;

    let activeCategory = 'all';
    let filterTimer = null;

    const applyFilters = (instant) => {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      window.clearTimeout(filterTimer);

      const matchesCard = (card) => {
        const cat = (card.getAttribute('data-category') || '').toLowerCase();
        const name = (card.getAttribute('data-name') || '').toLowerCase();
        const note = (card.getAttribute('data-note') || '').toLowerCase();
        const catOk = activeCategory === 'all' || cat === activeCategory;
        const queryOk = !query || name.includes(query) || note.includes(query) || cat.includes(query);
        return catOk && queryOk;
      };

      const toHide = [];
      const toShow = [];

      cards.forEach((card) => {
        if (matchesCard(card)) {
          toShow.push(card);
        } else if (!card.hidden) {
          toHide.push(card);
        }
      });

      if (countLabel) {
        countLabel.textContent = `Showing ${toShow.length} of ${cards.length}`;
      }
      if (emptyBox) {
        emptyBox.hidden = toShow.length > 0;
      }

      if (instant || prefersReducedMotion()) {
        cards.forEach((card) => {
          const match = matchesCard(card);
          card.classList.remove('is-filtering-out');
          card.hidden = !match;
          if (match) {
            card.style.removeProperty('--reveal-delay');
            card.classList.add('is-visible', 'is-revealed');
          }
        });
        return;
      }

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
        filterTimer = window.setTimeout(revealMatches, 140);
      } else {
        revealMatches();
      }
    };

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        activeCategory = (button.getAttribute('data-stack-filter') || 'all').toLowerCase();
        buttons.forEach((btn) => {
          const active = btn === button;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });
        applyFilters(false);
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', () => applyFilters(true));
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = 'all';
        if (searchInput) searchInput.value = '';
        buttons.forEach((btn) => {
          const active = (btn.getAttribute('data-stack-filter') || '').toLowerCase() === 'all';
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });
        applyFilters(true);
      });
    }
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
     7. Magnetic Buttons (.btn, .theme-toggle, .brand-mark, [data-magnetic])
     ------------------------------------------------------------------------ */
  function initMagneticButtons() {
    if (prefersReducedMotion() || window.matchMedia('(pointer: coarse)').matches) return;

    const targets = Array.from(
      document.querySelectorAll('.btn, .theme-toggle, .brand-mark, [data-magnetic]')
    );
    if (!targets.length) return;

    targets.forEach((el) => {
      const isCompact = el.classList.contains('theme-toggle') || el.classList.contains('brand-mark');
      const maxX = Number(el.dataset.magneticX) || (isCompact ? 6 : 11);
      const maxY = Number(el.dataset.magneticY) || (isCompact ? 6 : 8);
      const strength = Number(el.dataset.magneticStrength) || (isCompact ? 0.24 : 0.28);

      if (!el.classList.contains('btn')) {
        el.classList.add('magnetic-target');
      }

      // Wrap button inner content once for subtle secondary text parallax
      if (el.classList.contains('btn') && !el.querySelector('.magnetic-label')) {
        const wrapper = document.createElement('span');
        wrapper.className = 'magnetic-label';
        while (el.firstChild) {
          wrapper.appendChild(el.firstChild);
        }
        el.appendChild(wrapper);
      }

      let curX = 0;
      let curY = 0;
      let targetX = 0;
      let targetY = 0;
      let rafId = null;

      const tick = () => {
        const ease = targetX === 0 && targetY === 0 ? 0.14 : 0.22;
        curX += (targetX - curX) * ease;
        curY += (targetY - curY) * ease;

        el.style.setProperty('--mag-x', `${curX.toFixed(2)}px`);
        el.style.setProperty('--mag-y', `${curY.toFixed(2)}px`);
        el.style.setProperty('--mag-inner-x', `${(curX * 0.35).toFixed(2)}px`);
        el.style.setProperty('--mag-inner-y', `${(curY * 0.35).toFixed(2)}px`);

        if (Math.abs(targetX - curX) > 0.04 || Math.abs(targetY - curY) > 0.04) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          curX = targetX;
          curY = targetY;
          el.style.setProperty('--mag-x', `${curX}px`);
          el.style.setProperty('--mag-y', `${curY}px`);
          el.style.setProperty('--mag-inner-x', `${(curX * 0.35).toFixed(2)}px`);
          el.style.setProperty('--mag-inner-y', `${(curY * 0.35).toFixed(2)}px`);
          rafId = null;
        }
      };

      const startLoop = () => {
        if (rafId === null) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      el.addEventListener(
        'pointermove',
        (event) => {
          const rect = el.getBoundingClientRect();
          // Subtract current magnetic translation so bounds stay anchored to resting position
          const restLeft = rect.left - curX;
          const restTop = rect.top - curY;
          const centerX = restLeft + rect.width / 2;
          const centerY = restTop + rect.height / 2;

          const dx = (event.clientX - centerX) * strength;
          const dy = (event.clientY - centerY) * strength;

          targetX = Math.max(-maxX, Math.min(maxX, dx));
          targetY = Math.max(-maxY, Math.min(maxY, dy));

          el.style.setProperty('--btn-mx', `${(event.clientX - rect.left).toFixed(1)}px`);
          el.style.setProperty('--btn-my', `${(event.clientY - rect.top).toFixed(1)}px`);

          startLoop();
        },
        { passive: true }
      );

      const reset = () => {
        targetX = 0;
        targetY = 0;
        startLoop();
      };

      el.addEventListener('pointerleave', reset, { passive: true });
      el.addEventListener('blur', reset, { passive: true });
    });
  }

  /* ------------------------------------------------------------------------
     8. Copy Email (#copyEmailBtn / #copyEmailText)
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
