const storageKey = 'portfolio-language';
for (const link of document.querySelectorAll('[data-lang-choice]')) {
  link.addEventListener('click', () => {
    try { localStorage.setItem(storageKey, link.dataset.langChoice); } catch { /* Links still work. */ }
  });
}
