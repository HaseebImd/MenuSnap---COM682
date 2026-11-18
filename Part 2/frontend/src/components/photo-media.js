import { icon } from './icons.js';
import { safeImageUrl } from '../services/gallery-model.js';

export function createPhotoMedia(photo, { detail = false } = {}) {
  const media = document.createElement('div');
  media.className = detail ? 'photo-detail-media' : 'photo-card__image';
  media.dataset.imageState = 'loading';
  media.dataset.photoCategory = photo.category;
  const fallback = document.createElement('div');
  fallback.className = 'image-fallback';
  fallback.hidden = true;
  fallback.setAttribute('role', 'img');
  fallback.setAttribute('aria-label', `Image unavailable: ${photo.dishName || 'Untitled photo'}`);
  fallback.innerHTML = `${icon('image')}<span>Photo unavailable</span>`;
  media.append(fallback);
  const url = safeImageUrl(photo.fileLocator, document.baseURI);
  function showFallback() {
    media.dataset.imageState = 'error';
    fallback.hidden = false;
  }
  if (!url) { showFallback(); return media; }
  const image = document.createElement('img');
  image.alt = photo.altText || photo.dishName || 'Restaurant photo';
  image.width = photo.width || 1200;
  image.height = photo.height || 800;
  image.loading = detail ? 'eager' : 'lazy';
  image.decoding = 'async';
  image.addEventListener('load', () => { media.dataset.imageState = 'ready'; }, { once: true });
  image.addEventListener('error', () => { image.hidden = true; showFallback(); }, { once: true });
  image.src = url;
  media.append(image);
  return media;
}
