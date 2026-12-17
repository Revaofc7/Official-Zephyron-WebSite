(() => {
  const root = document.documentElement;
  const themes = { base: '#05070a', tiffany: '#041312', white: '#eff2f5' };
  const languages = ['ru', 'en', 'es'];
  const query = new URLSearchParams(location.search);
  function remembered(key) {
    try { return localStorage.getItem('zephyron-site-' + key); } catch { return null; }
  }
  function applyTheme(theme) {
    root.dataset.theme = theme;
    document.querySelector('meta[name=theme-color]').content = themes[theme];
  }
  const theme = query.get('theme') || remembered('theme');
  const language = query.get('lang') || remembered('lang');
  applyTheme(Object.hasOwn(themes, theme) ? theme : 'base');
  root.lang = languages.includes(language) ? language : 'ru';

  document.addEventListener('DOMContentLoaded', () => {
    const preferences = document.querySelector('.preferences');
    const toggle = preferences.querySelector('summary');
    const mobileMenu = document.querySelector('.mobile-menu');
    const localLinks = [...document.querySelectorAll('a[href]')].filter(link => /^(?:\.\/)?[\w-]+\.html(?:[?#]|$)/.test(link.getAttribute('href')));

    function syncLinks() {
      for (const link of localLinks) {
        const url = new URL(link.href);
        url.searchParams.set('lang', root.lang);
        url.searchParams.set('theme', root.dataset.theme);
        link.href = url.href;
      }
    }
    function syncButtons() {
      preferences.querySelector('[data-lang-code]').textContent = root.lang.toUpperCase();
      for (const button of preferences.querySelectorAll('button')) {
        const active = button.dataset.themeOption === root.dataset.theme || button.dataset.langOption === root.lang;
        button.setAttribute('aria-pressed', String(active));
      }
    }
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const code = preferences.querySelector('[data-lang-code]');
    const wash = document.createElement('div');
    wash.className = 'theme-wash';
    wash.setAttribute('aria-hidden', 'true');
    document.body.append(wash);
    let transitions = [];

    function animatePreference(key) {
      for (const animation of transitions) animation.cancel();
      transitions = [];
      if (motion.matches || typeof code.animate !== 'function') return;
      const easing = 'cubic-bezier(.22,.75,.22,1)';
      if (key === 'theme') {
        transitions.push(wash.animate([{ opacity: .16 }, { opacity: 0 }], { duration: 520, easing }));
      } else {
        const headings = [...document.querySelectorAll('main h1, main h2')].filter(heading => {
          const bounds = heading.getBoundingClientRect();
          return bounds.top >= 0 && bounds.top < window.innerHeight && bounds.height > 0;
        }).slice(0, 3);
        for (const [index, element] of [code, ...headings].entries()) {
          transitions.push(element.animate(
            [{ opacity: .42, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
            { duration: 290, delay: index * 36, fill: 'backwards', easing }
          ));
        }
      }
    }

    function changePreference(key, value) {
      const current = key === 'theme' ? root.dataset.theme : root.lang;
      if (current === value) return;
      if (key === 'theme') applyTheme(value);
      else root.lang = value;

      try { localStorage.setItem('zephyron-site-' + key, value); } catch { /* Links carry settings between local files. */ }
      const url = new URL(location.href);
      url.searchParams.set(key, value);
      try { history.replaceState(null, '', url); } catch { /* Some local previews disallow URL changes. */ }
      syncButtons();
      syncLinks();
      if (key === 'lang') {
        window.ZephyronLocale.apply();
        document.dispatchEvent(new Event('zephyron-language'));
      }
      animatePreference(key);
    }

    preferences.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.themeOption) changePreference('theme', button.dataset.themeOption);
      else changePreference('lang', button.dataset.langOption);
    });
    for (const [current, other] of [[preferences, mobileMenu], [mobileMenu, preferences]]) {
      current.addEventListener('toggle', () => { if (current.open) other.open = false; });
      document.addEventListener('click', event => { if (!current.contains(event.target)) current.open = false; });
    }
    preferences.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !preferences.open) return;
      preferences.open = false;
      toggle.focus();
    });
    mobileMenu.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mobileMenu.open) {
        mobileMenu.open=false;
        mobileMenu.querySelector('summary').focus();
      }
    });
    syncButtons();
    syncLinks();
  });
})();
