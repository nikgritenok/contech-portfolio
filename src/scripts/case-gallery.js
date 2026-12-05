const gallery = document.querySelector('[data-case-gallery]');
const controls = document.querySelector('[data-case-controls]');
const dots = document.querySelector('[data-case-dots]');

if (gallery && controls && dots) {
  const slides = [...gallery.querySelectorAll('[data-case-slide]')];
  if (slides.length > 1) {
    const count = controls.querySelector('.case-count');
    const en = document.documentElement.lang === 'en';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = Math.max(0, slides.findIndex(slide => `#${slide.id}` === location.hash));
    let revision = 0;
    let gesture = null;
    let suppressClick = false;
    const buttons = slides.map((slide, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'case-dot';
      button.setAttribute('aria-label', `${en ? 'Show project' : 'Mostrar proyecto'} ${index + 1}: ${slide.querySelector('h3').textContent.trim()}`);
      button.addEventListener('click', () => go(index, index > current ? 1 : -1));
      dots.append(button);
      return button;
    });
    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== current; });
      buttons.forEach((button, i) => { button.setAttribute('aria-current', i === current ? 'true' : 'false'); });
      count.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }
    function go(index, direction, offset = 0) {
      if ((index + slides.length) % slides.length === current) return;
      const version = ++revision;
      const outgoing = slides[current];
      outgoing.getAnimations().forEach(animation => animation.cancel());
      outgoing.style.transform = '';
      if (reducedMotion.matches || !outgoing.animate) { show(index); return; }
      const exit = outgoing.animate([
        { transform: `translateX(${offset}px)`, opacity: 1 },
        { transform: `translateX(${-direction * 36}px)`, opacity: 0 },
      ], { duration: 180, easing: 'ease-in', fill: 'forwards' });
      exit.finished.then(() => {
        if (version !== revision) return;
        show(index);
        exit.cancel();
        slides[current].animate([
          { transform: `translateX(${direction * 36}px)`, opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 },
        ], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
      }).catch(() => {});
    }
    controls.querySelector('[data-case-prev]').addEventListener('click', () => go(current - 1, -1));
    controls.querySelector('[data-case-next]').addEventListener('click', () => go(current + 1, 1));
    gallery.addEventListener('pointerdown', event => {
      if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || event.target.closest('a, button')) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0, dragging: false };
    });
    gallery.addEventListener('pointermove', event => {
      if (!gesture || event.pointerId !== gesture.id) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (!gesture.dragging && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        gesture.dragging = true;
        gallery.setPointerCapture(event.pointerId);
        gallery.classList.add('is-dragging');
        slides[current].getAnimations().forEach(animation => animation.cancel());
      }
      if (gesture.dragging) {
        event.preventDefault();
        gesture.dx = dx;
        if (!reducedMotion.matches) slides[current].style.transform = `translateX(${dx}px)`;
      }
    });
    function endGesture(event) {
      if (!gesture || event.pointerId !== gesture.id) return;
      const { dx, dragging } = gesture;
      gesture = null;
      gallery.classList.remove('is-dragging');
      if (!dragging) return;
      suppressClick = true;
      const slide = slides[current];
      slide.style.transform = '';
      if (event.type !== 'pointercancel' && Math.abs(dx) >= 50) {
        go(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, reducedMotion.matches ? 0 : dx);
      } else if (!reducedMotion.matches) {
        slide.animate([{ transform: `translateX(${dx}px)` }, { transform: 'translateX(0)' }], { duration: 180, easing: 'ease-out' });
      }
    }
    gallery.addEventListener('pointerup', endGesture);
    gallery.addEventListener('pointercancel', endGesture);
    gallery.addEventListener('click', event => {
      if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; }
    }, true);
    gallery.addEventListener('pointerdown', () => { suppressClick = false; }, true);
    gallery.addEventListener('dragstart', event => event.preventDefault());
    window.addEventListener('hashchange', () => {
      const index = slides.findIndex(slide => `#${slide.id}` === location.hash);
      if (index !== -1) { revision++; slides[current].getAnimations().forEach(animation => animation.cancel()); show(index); }
    });
    show(current);
    controls.hidden = false;
    dots.hidden = false;
  }
}
