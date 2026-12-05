import posthog from 'posthog-js';

const PROJECT_KEY = 'phc_r2aXav3FoN9B5u2CSXjvFq4UeGBJKJEQJ9kpFeGHrH7P';
const PROD_PROXY = 'https://www.nikgretenok.online/ingest';
const UI_HOST = 'https://eu.posthog.com';

const { hostname, search } = window.location;
const isLocal = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(hostname);
// Single production project: skip local dev traffic unless forced (?ph_local=1) for a manual check.
if (!isLocal || new URLSearchParams(search).has('ph_local')) {
  posthog.init(PROJECT_KEY, {
    api_host: isLocal ? PROD_PROXY : `${window.location.origin}/ingest`,
    ui_host: UI_HOST,
    session_recording: { maskTextInputs: true },
  });

  // sendBeacon dies at the Vercel edge, so flush navigation-adjacent events
  // via fetch+keepalive in the same tick instead of relying on unload flush.
  function flushSync() {
    try {
      void posthog.flush('fetch').catch(() => {});
    } catch {
      /* best effort: interval flush covers the rest */
    }
  }

  document.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a');
    if (!link) return;
    if (link.hostname === 'wa.me') {
      const location = link.closest('.hero') ? 'hero' : link.closest('#contacto') ? 'contact' : 'other';
      posthog.capture('whatsapp_click', { location });
      flushSync();
      return;
    }
    if (link.dataset.langChoice) {
      posthog.capture('language_changed', { to: link.dataset.langChoice });
      flushSync();
    }
    if (link.getAttribute('href') === '#contacto') {
      posthog.capture('cta_click', { location: link.closest('header') ? 'nav' : 'other' });
    }
  });

  function onceVisible(selector, name, propsOf) {
    const els = document.querySelectorAll(selector);
    if (!els.length || !('IntersectionObserver' in window)) return;
    const seen = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting || seen.has(entry.target)) continue;
        seen.add(entry.target);
        observer.unobserve(entry.target);
        posthog.capture(name, propsOf ? propsOf(entry.target) : undefined);
      }
    }, { threshold: 0.5 });
    els.forEach(el => observer.observe(el));
  }

  onceVisible('#contacto', 'contact_view');
  onceVisible('#ejemplo', 'demo_view');
  onceVisible('.project-grid .project', 'case_study_view', card => {
    const index = [...document.querySelectorAll('.project-grid .project')].indexOf(card) + 1;
    const title = card.querySelector('h3')?.innerText.replace(/\s+/g, ' ').trim().slice(0, 120);
    return { index, title };
  });

  const milestones = [25, 50, 75, 100];
  const hit = new Set();
  let ticking = false;
  function checkDepth() {
    ticking = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max <= 0) return;
    const pct = Math.min(100, Math.round((window.scrollY / max) * 100));
    for (const m of milestones) {
      if (pct >= m && !hit.has(m)) {
        hit.add(m);
        posthog.capture('scroll_depth', { percent: m });
      }
    }
    if (hit.size === milestones.length) window.removeEventListener('scroll', onScroll);
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(checkDepth);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  checkDepth();

  const calc = document.querySelector('[data-calculator]');
  if (calc) {
    calc.addEventListener('input', () => {
      posthog.capture('calculator_used', { lang: calc.dataset.lang });
    }, { once: true });
  }
}
