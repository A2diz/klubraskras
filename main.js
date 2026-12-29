// Мягкое появление блоков по мере прокрутки.
const revealItems = document.querySelectorAll(
  '.about-card, .book-card, .step, .naming-inner, .about-text, .gallery-card, .gallery-sample, .gallery-aside, .gallery-heading, .books-heading, .join-intro, .join-steps'
);

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((element) => {
    element.classList.add('reveal');
    observer.observe(element);
  });
} else {
  revealItems.forEach((element) => element.classList.add('visible'));
}

// Раскрывающееся меню для телефона.
const burger = document.getElementById('nav-burger');
const mobileMenu = document.getElementById('nav-mobile');
const nav = document.getElementById('nav');

function setMenuOpen(isOpen) {
  if (!burger || !mobileMenu) return;
  burger.classList.toggle('open', isOpen);
  mobileMenu.classList.toggle('open', isOpen);
  burger.setAttribute('aria-expanded', String(isOpen));
  burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
}

if (burger && mobileMenu) {
  burger.addEventListener('click', () => {
    setMenuOpen(burger.getAttribute('aria-expanded') !== 'true');
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });
}

if (nav) {
  const updateNavShadow = () => nav.classList.toggle('scrolled', window.scrollY > 10);
  updateNavShadow();
  window.addEventListener('scroll', updateNavShadow, { passive: true });
}

// Сообщение после отправки идеи названия.
const form = document.querySelector('.name-form');
if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('.btn-submit');
    button.textContent = 'Отправляем…';
    button.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });

      if (!response.ok) throw new Error('Не удалось отправить форму');

      form.innerHTML = `
        <div class="form-success" role="status" aria-live="polite">
          <div aria-hidden="true">💌</div>
          <p>Спасибо! Твоя идея уже у нас.</p>
          <span>Выберем самое классное название ✨</span>
        </div>`;
    } catch {
      button.textContent = 'Не получилось — попробуй ещё раз';
      button.disabled = false;
    }
  });
}

// Увеличенный просмотр шести примеров на главной.
const galleryLightbox = document.querySelector('.gallery-lightbox');
if (galleryLightbox) {
  const lightboxImage = galleryLightbox.querySelector('img');
  document.querySelectorAll('.gallery-sample[data-lightbox-src]').forEach((sample) => {
    sample.addEventListener('click', () => {
      lightboxImage.src = sample.dataset.lightboxSrc;
      lightboxImage.alt = sample.dataset.lightboxAlt || '';
      galleryLightbox.showModal();
    });
  });
  galleryLightbox.querySelector('.gallery-lightbox-close').addEventListener('click', () => galleryLightbox.close());
  galleryLightbox.addEventListener('click', (event) => {
    if (event.target === galleryLightbox) galleryLightbox.close();
  });
  galleryLightbox.addEventListener('close', () => { lightboxImage.src = ''; });
}
