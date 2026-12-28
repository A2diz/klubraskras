// Компактные раскрывающиеся галереи участниц.
document.querySelectorAll('.participants .participant-block').forEach((block) => {
  const header = block.querySelector('.participant-header');
  if (!header) return;

  const avatar = header.querySelector('.participant-avatar');
  const name = header.querySelector('.participant-name');
  const gallery = block.querySelector('.gallery-grid');
  const photoItems = gallery ? [...gallery.querySelectorAll('.gallery-item[data-src]')] : [];
  const personName = name?.firstChild?.textContent?.trim() || 'Участница';
  const count = photoItems.length;
  const firstImage = photoItems[0]?.dataset.src;

  const details = document.createElement('details');
  details.className = 'participant-block participant-accordion';
  details.open = true;

  const summary = document.createElement('summary');
  summary.className = 'participant-summary';
  if (avatar) {
    const mascot = document.createElement('img');
    mascot.className = 'participant-avatar mascot-avatar';
    mascot.src = personName === 'Лена' ? 'images/lena-mascot.png' : 'images/vasilina-mascot.png';
    mascot.alt = personName === 'Лена'
      ? 'Лена — рыжая участница клуба'
      : 'Василина — кудрявая участница клуба в очках';
    summary.append(mascot);
  }

  const copy = document.createElement('span');
  copy.className = 'participant-summary-copy';
  const title = document.createElement('strong');
  title.textContent = personName;
  const caption = document.createElement('small');
  caption.textContent = count
    ? `${count} ${count === 1 ? 'страница' : count < 5 ? 'страницы' : 'страниц'} · посмотреть работы`
    : 'Посмотреть галерею';
  copy.append(title, caption);
  summary.append(copy);

  const preview = document.createElement('span');
  preview.className = 'participant-summary-preview';
  preview.setAttribute('aria-hidden', 'true');
  if (firstImage) preview.style.backgroundImage = `url("${firstImage}")`;
  summary.append(preview);

  const toggle = document.createElement('span');
  toggle.className = 'participant-summary-toggle';
  toggle.setAttribute('aria-hidden', 'true');
  summary.append(toggle);

  const content = document.createElement('div');
  content.className = 'participant-content';
  [...block.childNodes].forEach((child) => {
    if (child !== header) content.append(child);
  });

  details.append(summary, content);
  block.replaceWith(details);
});
