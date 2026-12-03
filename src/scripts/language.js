const spanishCountries = new Set([
  'AR', 'BO', 'CL', 'CO', 'CR', 'CU', 'DO', 'EC', 'ES', 'GQ', 'GT',
  'HN', 'MX', 'NI', 'PA', 'PE', 'PR', 'PY', 'SV', 'UY', 'VE',
]);
const base = document.documentElement.dataset.base;
const storageKey = 'portfolio-language';
let manualChoiceMade = false;

for (const link of document.querySelectorAll('[data-lang-choice]')) {
  link.addEventListener('click', () => {
    manualChoiceMade = true;
    try { localStorage.setItem(storageKey, link.dataset.langChoice); } catch { /* Links still work. */ }
  });
}

// A deep link always wins over a saved preference and never performs a lookup.
if (location.pathname === base || location.pathname === base.slice(0, -1)) {
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch { /* Private browsing can block storage. */ }
  if (saved === 'en' || saved === 'es') {
    location.replace(`${base}${saved}/`);
  } else {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    // Promise.race also covers environments where fetch fails to honour abort.
    const deadline = new Promise((_, reject) => controller.signal.addEventListener('abort', () => reject(new Error('timeout'))));
    Promise.race([
      fetch('https://ipapi.co/json/', { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
        .then(response => { if (!response.ok) throw new Error('lookup failed'); return response.json(); }),
      deadline,
    ]).then(data => spanishCountries.has(typeof data.country_code === 'string' ? data.country_code.toUpperCase() : '') ? 'es' : 'en')
      .catch(() => 'en')
      .then(lang => { if (!manualChoiceMade) location.replace(`${base}${lang}/`); })
      .finally(() => clearTimeout(timeout));
  }
}
