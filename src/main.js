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
    themeColorMeta.setAttribute('content', isDark ? '#09090b' : '#fafafa');
  }

  const toggleBtns = document.querySelectorAll('[data-theme-toggle]');
  toggleBtns.forEach((btn) => {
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
      copyBtn.classList.add('border-accent-soft', 'text-accent');
      if (feedbackEl) {
        feedbackEl.textContent = `Email ${email} copied to clipboard.`;
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        if (label) label.textContent = 'Copy email';
        copyBtn.classList.remove('border-accent-soft', 'text-accent');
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
initProjectFilter();
initCopyEmail();
initYear();
