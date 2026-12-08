function isMediaUrl(value, host, prefix) {
  try {
    const url = new URL(value);
    return url.origin === 'https://' + host && url.pathname.startsWith(prefix);
  } catch {
    return false;
  }
}

function drawClassificationPhoto(row, item) {
  drawOnlinePhoto(row, item.photo);
}

function drawSourceGallery(parent, photos) {
  if (!Array.isArray(photos) || !photos.length) return;
  const gallery = el('div', '', parent);
  gallery.className = 'source-gallery';
  for (const photo of photos.slice(0, 3)) drawOnlinePhoto(gallery, photo);
}

function conceptPhotos(lesson, term) {
  const media = lesson.conceptPhotos;
  return media && Object.hasOwn(media, term) ? media[term] : undefined;
}

let discoverPhotoObserver;

function resetDiscoverPhotos() {
  discoverPhotoObserver?.disconnect();
  discoverPhotoObserver = undefined;
}

function drawDiscoverGallery(section, photos) {
  if (!Array.isArray(photos) || !photos.length) return;
  if (typeof IntersectionObserver !== 'function') {
    drawSourceGallery(section, photos);
    return;
  }
  discoverPhotoObserver ??= new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (entry.target.isConnected) drawSourceGallery(entry.target, entry.target.conceptMedia);
    }
  }, { rootMargin: '220px' });
  section.conceptMedia = photos;
  discoverPhotoObserver.observe(section);
}

function isSupportedPhoto(photo) {
  if (!photo) return false;
  const commonsImage = isMediaUrl(photo.url, 'upload.wikimedia.org', '/wikipedia/commons/') ||
    isMediaUrl(photo.url, 'thumb.wikimedia.org', '/wikipedia/commons/');
  if (commonsImage && isMediaUrl(photo.source, 'commons.wikimedia.org', '/wiki/File:')) return true;
  return (photo.url === 'https://www.donsmaps.com/images37/dsc00409habilishippodiorama.jpg' &&
    photo.source === 'https://donsmaps.com/habilis.html') ||
    (photo.url === 'https://www.artslookup.com/images/hunter-gatherer.jpg' &&
      photo.source === 'https://www.artslookup.com/prehistoric/modern-humans.html');
}

function drawOnlinePhoto(container, photo) {
  if (!isSupportedPhoto(photo)) return;

  const figure = el('figure', '', container);
  figure.dataset.onlineImage = '';
  figure.hidden = true;
  const img = el('img', '', figure);
  img.alt = typeof photo.alt === 'string' ? photo.alt : 'Ilustracja pomocnicza';
  img.decoding = 'async';
  img.referrerPolicy = 'no-referrer';
  const caption = el('figcaption', '', figure);
  if (typeof photo.caption === 'string') el('div', photo.caption, caption);
  const author = typeof photo.author === 'string' ? photo.author : '';
  const source = el('a', author || 'Źródło obrazu', caption);
  source.href = photo.source;
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  if (typeof photo.license === 'string' && photo.license) {
    el('span', ' · ', caption);
    if (isMediaUrl(photo.licenseUrl, 'creativecommons.org', '/licenses/') ||
        isMediaUrl(photo.licenseUrl, 'creativecommons.org', '/publicdomain/')) {
      const license = el('a', photo.license, caption);
      license.href = photo.licenseUrl;
      license.target = '_blank';
      license.rel = 'noopener noreferrer';
    } else {
      el('span', photo.license, caption);
    }
  }
  img.onload = () => { figure.hidden = !navigator.onLine; };
  img.onerror = () => { figure.hidden = true; };

  function load() {
    if (navigator.onLine) img.src = photo.url;
  }
  figure.addEventListener('photo-online', load);
  figure.addEventListener('photo-offline', () => {
    figure.hidden = true;
    img.removeAttribute('src');
  });
  load();
}

for (const state of ['online', 'offline']) {
  window.addEventListener(state, () => {
    for (const figure of document.querySelectorAll('figure[data-online-image]')) {
      figure.dispatchEvent(new Event('photo-' + state));
    }
  });
}
