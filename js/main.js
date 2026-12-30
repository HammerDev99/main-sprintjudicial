'use strict';

/* ========================================
   Sprint Judicial — Main Application
   ======================================== */

const SprintJudicial = (() => {

  // --- Constants ---
  const SCROLL_THRESHOLD = 50;
  const OBSERVER_THRESHOLD = 0.15;

  // --- State (Singleton) ---
  const state = {
    menuOpen: false,
    scrolled: false,
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches
  };

  // --- Helpers ---

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.from((context || document).querySelectorAll(selector));
  }

  // --- Navbar ---

  function initNavbar() {
    const navbar = $('.navbar');
    const toggle = $('.navbar__toggle');
    const links = $('.navbar__links');

    if (!navbar || !toggle || !links) { return; }

    // Toggle mobile menu
    function openMenu() {
      state.menuOpen = true;
      navbar.classList.add('navbar--menu-open');
      links.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
    }

    function closeMenu() {
      state.menuOpen = false;
      navbar.classList.remove('navbar--menu-open');
      links.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    toggle.addEventListener('click', function () {
      if (state.menuOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    // Close on ESC
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.menuOpen) {
        closeMenu();
        toggle.focus();
      }
    });

    // Close on nav link click
    $$('.navbar__link, .navbar__cta', links).forEach(function (link) {
      link.addEventListener('click', function () {
        if (state.menuOpen) {
          closeMenu();
        }
      });
    });

    // Close on outside click (clicking the overlay area)
    links.addEventListener('click', function (e) {
      if (e.target === links && state.menuOpen) {
        closeMenu();
      }
    });

    // Focus trap for mobile menu
    function handleFocusTrap(e) {
      if (!state.menuOpen || e.key !== 'Tab') { return; }

      const focusableElements = links.querySelectorAll('a, button');
      const focusable = [toggle].concat(Array.from(focusableElements));
      const firstFocusable = focusable[0];
      const lastFocusable = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          lastFocusable.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          firstFocusable.focus();
        }
      }
    }

    document.addEventListener('keydown', handleFocusTrap);

  }

  // --- Scroll Animations (IntersectionObserver) ---

  function initScrollAnimations() {
    if (state.prefersReducedMotion) {
      // Make everything visible immediately
      $$('[data-animate]').forEach(function (el) {
        el.classList.add('reveal--visible');
      });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: OBSERVER_THRESHOLD,
      rootMargin: '0px 0px -50px 0px'
    });

    $$('[data-animate]').forEach(function (el) {
      el.classList.add('reveal');
      if (el.hasAttribute('data-stagger')) {
        el.classList.add('reveal--stagger');
      }
      observer.observe(el);
    });
  }

  // --- Smooth Scroll ---

  function initSmoothScroll() {
    $$('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        const href = link.getAttribute('href');
        if (href === '#') { return; }

        const target = $(href);
        if (!target) { return; }

        e.preventDefault();
        const navHeight = parseInt(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-height'),
          10
        ) || 64;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({
          top: top,
          behavior: state.prefersReducedMotion ? 'auto' : 'smooth'
        });

        // Move keyboard focus to the target (skip-link, WCAG 2.4.1)
        if (!target.hasAttribute('tabindex')) {
          target.setAttribute('tabindex', '-1');
        }
        target.focus({ preventScroll: true });

        // Update URL without jump
        history.pushState(null, '', href);
      });
    });
  }

  // --- Scroll Indicator ---

  function initScrollIndicator() {
    const indicator = $('.hero__scroll-indicator');
    if (!indicator) { return null; }
    return indicator;
  }

  // --- Unified Scroll Handler ---

  function initUnifiedScroll() {
    const navbar = $('.navbar');
    const indicator = initScrollIndicator();
    const backToTop = $('.back-to-top');
    let ticking = false;

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          const scrollY = window.scrollY;

          // Navbar scroll state
          if (navbar) {
            const isScrolled = scrollY > SCROLL_THRESHOLD;
            if (isScrolled !== state.scrolled) {
              state.scrolled = isScrolled;
              navbar.classList.toggle('navbar--scrolled', isScrolled);
            }
          }

          // Scroll indicator fade
          if (indicator) {
            indicator.style.opacity = Math.max(0, 1 - scrollY / 300);
          }

          // Back to top visibility
          if (backToTop) {
            backToTop.classList.toggle('is-visible', scrollY > 500);
          }

          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // --- Active Nav Tracking ---

  function initActiveNav() {
    const navLinks = $$('.navbar__link[href^="#"]');
    if (navLinks.length === 0) { return; }

    const sections = [];
    navLinks.forEach(function (link) {
      const id = link.getAttribute('href').slice(1);
      const section = document.getElementById(id);
      if (section) {
        sections.push({ el: section, link: link });
      }
    });

    if (sections.length === 0) { return; }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove('is-active'); });
          const match = sections.find(function (s) { return s.el === entry.target; });
          if (match) {
            match.link.classList.add('is-active');
          }
        }
      });
    }, {
      rootMargin: '-20% 0px -60% 0px'
    });

    sections.forEach(function (s) { observer.observe(s.el); });
  }

  // --- Resize Handler ---

  function initResizeHandler() {
    const toggle = $('.navbar__toggle');
    const links = $('.navbar__links');

    if (!toggle || !links) { return; }

    const mql = window.matchMedia('(min-width: 768px)');

    function handleResize() {
      if (mql.matches && state.menuOpen) {
        state.menuOpen = false;
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        document.querySelector('.navbar').classList.remove('navbar--menu-open');
      }
    }

    mql.addEventListener('change', handleResize);
  }

  // --- Blog Feed ---

  function initBlogFeed() {
    const grid = document.getElementById('blog-feed');
    const fallback = document.getElementById('blog-fallback');
    if (!grid) { return; }

    const BLOG_RSS = 'https://blog.sprintjudicial.com/index.xml';
    const MAX_POSTS = 3;

    const controller = new AbortController();
    const timeoutId = setTimeout(function () { controller.abort(); }, 8000);

    fetch(BLOG_RSS, { signal: controller.signal })
      .then(function (res) {
        clearTimeout(timeoutId);
        if (!res.ok) { throw new Error('RSS fetch failed'); }
        return res.text();
      })
      .then(function (text) {
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'text/xml');
        const items = xml.querySelectorAll('item');

        if (items.length === 0) { throw new Error('No items'); }

        let count = 0;
        const fragment = document.createDocumentFragment();

        items.forEach(function (item) {
          if (count >= MAX_POSTS) { return; }

          const itemTitle = item.querySelector('title');
          const itemLink = item.querySelector('link');
          const description = item.querySelector('description');
          const pubDate = item.querySelector('pubDate');

          if (!itemTitle || !itemLink) { return; }

          const titleText = itemTitle.textContent;
          const linkText = itemLink.textContent;

          // Skip non-article pages
          if (titleText === 'Archives' || titleText === 'Tags') { return; }

          let excerptText = '';
          if (description) {
            const tmp = document.createElement('div');
            tmp.textContent = description.textContent;
            let plainText = tmp.textContent.substring(0, 150);
            if (tmp.textContent.length > 150) { plainText += '\u2026'; }
            excerptText = plainText;
          }

          let dateStr = '';
          if (pubDate) {
            const d = new Date(pubDate.textContent);
            if (!isNaN(d)) {
              dateStr = d.toLocaleDateString('es-CO', {
                year: 'numeric', month: 'long', day: 'numeric'
              });
            }
          }

          const card = document.createElement('a');
          card.href = linkText;
          card.className = 'blog__card';
          card.target = '_blank';
          card.rel = 'noopener noreferrer';

          if (dateStr) {
            const dateSpan = document.createElement('span');
            dateSpan.className = 'blog__card-date';
            dateSpan.textContent = dateStr;
            card.appendChild(dateSpan);
          }

          const titleEl = document.createElement('h4');
          titleEl.className = 'blog__card-title';
          titleEl.textContent = titleText;
          card.appendChild(titleEl);

          if (excerptText) {
            const excerptEl = document.createElement('p');
            excerptEl.className = 'blog__card-excerpt';
            excerptEl.textContent = excerptText;
            card.appendChild(excerptEl);
          }

          const readMore = document.createElement('span');
          readMore.className = 'blog__card-link';
          readMore.textContent = 'Leer m\u00E1s \u2192';
          card.appendChild(readMore);

          fragment.appendChild(card);
          count++;
        });

        if (count > 0) {
          grid.textContent = '';
          grid.appendChild(fragment);
          if (fallback) { fallback.style.display = 'none'; }
        }
      })
      .catch(function () {
        // CORS or network error: show fallback link
        grid.style.display = 'none';
      });
  }

  // --- Hero Rotator ---

  function initHeroRotator() {
    const rotator = $('.rotator');
    if (!rotator || typeof HeroRotator === 'undefined') { return; }

    HeroRotator.create({
      items: $$('.rotator__item', rotator),
      toggle: $('.rotator__toggle'),
      toggleText: $('.rotator__toggle-text'),
      hoverTarget: $('.hero__title'),
      doc: document,
      reducedMotion: state.prefersReducedMotion
    });
  }

  // --- Public API ---

  return {
    init: function () {
      initNavbar();
      initUnifiedScroll();
      initScrollAnimations();
      initSmoothScroll();
      initResizeHandler();
      initActiveNav();
      initHeroRotator();
      initBlogFeed();
    }
  };

})();

document.addEventListener('DOMContentLoaded', SprintJudicial.init);
