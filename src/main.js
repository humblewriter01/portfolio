const THEME_STORAGE_KEY = 'aj-portfolio-theme';

function getPreferredTheme() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Storage unavailable; fall back to dark default
  }
  return 'dark';
}

function applyTheme(theme) {
  const root = document.documentElement;
  const isDark = theme === 'dark';
  root.classList.toggle('dark', isDark);
  root.classList.toggle('light', !isDark);

  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', isDark ? '#070b11' : '#f8fafc');
  }

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(!isDark));
    btn.setAttribute(
      'aria-label',
      isDark ? 'Switch to light mode' : 'Switch to dark mode'
    );
    const labelEl = btn.querySelector('[data-theme-label]');
    if (labelEl) {
      labelEl.textContent = isDark ? 'Light mode' : 'Dark mode';
    }
  });
}

function initTheme() {
  applyTheme(getPreferredTheme());

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTheme = document.documentElement.classList.contains('dark')
        ? 'light'
        : 'dark';
      try {
        localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage errors
      }
      applyTheme(nextTheme);
    });
  });
}

function initMobileNav() {
  const menuBtn = document.getElementById('mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!menuBtn || !mobileMenu) return;

  const openIcon = menuBtn.querySelector('[data-menu-icon="open"]');
  const closeIcon = menuBtn.querySelector('[data-menu-icon="close"]');

  const setOpen = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute(
      'aria-label',
      open ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileMenu.classList.toggle('hidden', !open);
    if (openIcon) openIcon.classList.toggle('hidden', open);
    if (closeIcon) closeIcon.classList.toggle('hidden', !open);
  };

  menuBtn.addEventListener('click', () => {
    const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      menuBtn.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (
      menuBtn.getAttribute('aria-expanded') === 'true' &&
      !mobileMenu.contains(event.target) &&
      !menuBtn.contains(event.target)
    ) {
      setOpen(false);
    }
  });
}

function initScrollSpy() {
  const sections = ['about', 'projects', 'skills', 'experience', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navLinks = document.querySelectorAll('[data-nav-link]');
  if (!sections.length || !navLinks.length || !('IntersectionObserver' in window)) {
    return;
  }

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', active);
      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length > 0) {
        setActive(visible[0].target.id);
      }
    },
    {
      rootMargin: '-22% 0px -58% 0px',
      threshold: [0.1, 0.35, 0.6],
    }
  );

  sections.forEach((section) => observer.observe(section));
}

function initScrollReveal() {
  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  document.documentElement.classList.add('js-reveal-ready');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: '0px 0px -6% 0px',
      threshold: 0.08,
    }
  );

  revealEls.forEach((el) => observer.observe(el));
}

function initProjectShowcase() {
  const showcase = document.getElementById('project-showcase');
  if (!showcase) return;

  const slides = Array.from(showcase.querySelectorAll('[data-carousel-slide]'));
  const prevBtn = showcase.querySelector('[data-carousel-prev]');
  const nextBtn = showcase.querySelector('[data-carousel-next]');
  const dots = Array.from(showcase.querySelectorAll('[data-carousel-dot]'));
  const tabs = Array.from(showcase.querySelectorAll('[data-carousel-tab]'));
  const currentCounter = showcase.querySelector('[data-carousel-current]');
  const statusEl = document.getElementById('showcase-status');
  const viewport = showcase.querySelector('[data-carousel-viewport]');

  if (!slides.length) return;

  let activeIndex = 0;
  showcase.classList.add('is-carousel-ready');

  const pad = (num) => String(num).padStart(2, '0');

  const goToSlide = (nextIndex, announce = true) => {
    const total = slides.length;
    const normalized = ((nextIndex % total) + total) % total;
    activeIndex = normalized;

    slides.forEach((slide, idx) => {
      const isActive = idx === activeIndex;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
      slide.querySelectorAll('a, button').forEach((interactiveEl) => {
        if (isActive) {
          interactiveEl.removeAttribute('tabindex');
        } else {
          interactiveEl.setAttribute('tabindex', '-1');
        }
      });
    });

    dots.forEach((dot, idx) => {
      const isActive = idx === activeIndex;
      dot.classList.toggle('is-active', isActive);
      dot.setAttribute('aria-current', String(isActive));
    });

    tabs.forEach((tab, idx) => {
      const isActive = idx === activeIndex;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });

    if (currentCounter) {
      currentCounter.textContent = pad(activeIndex + 1);
    }

    if (announce && statusEl) {
      const activeSlide = slides[activeIndex];
      const title =
        activeSlide.getAttribute('data-project-name') || `Project ${activeIndex + 1}`;
      statusEl.textContent = `Slide ${activeIndex + 1} of ${total}: ${title}`;
    }
  };

  // Initialize first slide
  goToSlide(0, false);

  if (prevBtn) {
    prevBtn.addEventListener('click', () => goToSlide(activeIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => goToSlide(activeIndex + 1));
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.getAttribute('data-carousel-dot'));
      if (!Number.isNaN(idx)) goToSlide(idx);
    });
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.getAttribute('data-carousel-tab'));
      if (!Number.isNaN(idx)) goToSlide(idx);
    });
  });

  // Keyboard navigation within showcase
  showcase.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToSlide(activeIndex - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToSlide(activeIndex + 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      goToSlide(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goToSlide(slides.length - 1);
    }
  });

  // Mobile swipe support without hijacking vertical page scroll
  if (viewport) {
    let startX = 0;
    let startY = 0;
    let tracking = false;

    viewport.addEventListener(
      'touchstart',
      (event) => {
        if (event.touches.length !== 1) return;
        startX = event.touches[0].clientX;
        startY = event.touches[0].clientY;
        tracking = true;
      },
      { passive: true }
    );

    viewport.addEventListener(
      'touchend',
      (event) => {
        if (!tracking || !event.changedTouches.length) return;
        tracking = false;
        const deltaX = event.changedTouches[0].clientX - startX;
        const deltaY = event.changedTouches[0].clientY - startY;
        if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
          if (deltaX < 0) {
            goToSlide(activeIndex + 1);
          } else {
            goToSlide(activeIndex - 1);
          }
        }
      },
      { passive: true }
    );
  }

  // Allow "View in Showcase" buttons on project cards to jump directly to that slide
  document.querySelectorAll('[data-showcase-jump]').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const idx = Number(trigger.getAttribute('data-showcase-jump'));
      if (!Number.isNaN(idx)) {
        goToSlide(idx);
        showcase.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showcase.focus({ preventScroll: true });
      }
    });
  });
}

function initProjectFilter() {
  const filterButtons = document.querySelectorAll('[data-project-filter]');
  const projectCards = document.querySelectorAll('[data-project-category]');
  if (!filterButtons.length || !projectCards.length) return;

  const statusEl = document.getElementById('project-filter-status');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-project-filter');

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      let visibleCount = 0;
      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-project-category') || '').split(' ');
        const matches = filter === 'all' || categories.includes(filter);
        card.classList.toggle('hidden', !matches);
        if (matches) visibleCount += 1;
      });

      if (statusEl) {
        statusEl.textContent = `Showing ${visibleCount} of ${projectCards.length} projects.`;
      }
    });
  });
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const succeeded = document.execCommand('copy');
  document.body.removeChild(textarea);
  return succeeded;
}

function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  const feedbackEl = document.getElementById('copy-email-feedback');
  if (!copyBtn) return;

  const email = copyBtn.getAttribute('data-email');
  let resetTimer;

  copyBtn.addEventListener('click', async () => {
    if (!email) return;
    try {
      const ok = await copyText(email);
      if (!ok) throw new Error('Copy failed');

      const label = copyBtn.querySelector('[data-copy-label]');
      if (label) label.textContent = 'Copied!';
      copyBtn.classList.add('border-accent-border', 'text-accent');
      if (feedbackEl) {
        feedbackEl.textContent = `Email ${email} copied to clipboard.`;
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (label) label.textContent = 'Copy email';
        copyBtn.classList.remove('border-accent-border', 'text-accent');
        if (feedbackEl) feedbackEl.textContent = '';
      }, 2200);
    } catch {
      if (feedbackEl) {
        feedbackEl.textContent = `Unable to copy automatically. Email: ${email}`;
      }
    }
  });
}

function initYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

initTheme();
initMobileNav();
initScrollSpy();
initScrollReveal();
initProjectShowcase();
initProjectFilter();
initCopyEmail();
initYear();
