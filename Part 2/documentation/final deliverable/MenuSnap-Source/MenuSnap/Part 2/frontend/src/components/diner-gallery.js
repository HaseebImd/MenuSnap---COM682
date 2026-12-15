import { createDialog } from './dialog.js';
import { icon } from './icons.js';
import { createPhotoMedia } from './photo-media.js';
import { filterPhotos, categoryLabel, normalizeSearch, safeImageUrl } from '../services/gallery-model.js';

function node(tag, className, text) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text !== undefined) result.textContent = text;
  return result;
}

function statePanel(title, description, actionLabel, action) {
  const panel = node('div', 'gallery-state');
  const illustration = node('span', 'gallery-state__icon');
  illustration.innerHTML = icon('image');
  panel.append(illustration, node('h3', '', title), node('p', '', description));
  if (action) {
    const button = node('button', 'button button--secondary', actionLabel);
    button.type = 'button';
    button.addEventListener('click', action);
    panel.append(button);
  }
  return panel;
}

export function createDinerGallery(root, { service, restaurantId }) {
  const mock = service.mode !== 'azure';
  const grid = root.querySelector('[data-photo-grid]');
  const summary = root.querySelector('[data-gallery-status]');
  const search = root.querySelector('[data-gallery-search]');
  const clearSearch = root.querySelector('[data-clear-search]');
  const clearFilters = root.querySelector('[data-clear-filters]');
  const categoryButtons = [...root.querySelectorAll('[data-category]')];
  const lifecycle = new AbortController();
  let records = [];
  let phase = 'loading';
  let category = 'All';
  let listRequest;
  let listGeneration = 0;
  let detailSession;
  let destroyed = false;
  let staff = false;
  let actions = {};

  function updateControls() {
    clearSearch.hidden = !search.value;
    clearFilters.hidden = category === 'All' && !search.value;
    categoryButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.category === category));
      const count = button.querySelector('[data-category-count]');
      if (count) count.textContent = phase === 'ready' ? filterPhotos(records, { category: button.dataset.category }).length : '–';
    });
  }

  function render() {
    updateControls();
    grid.setAttribute('aria-busy', String(phase === 'loading'));
    if (phase !== 'ready') return;
    const visible = filterPhotos(records, { category, search: search.value });
    summary.textContent = `${visible.length} ${visible.length === 1 ? 'photo' : 'photos'}${category === 'All' ? '' : ` · ${category}`}${normalizeSearch(search.value) ? ' · Search results' : ''}`;
    grid.dataset.state = visible.length ? 'ready' : records.length ? 'no-results' : 'empty';
    if (!visible.length) {
      grid.replaceChildren(records.length
        ? statePanel('Nothing on the table just yet.', 'Try a different search or explore all the photos.', 'Clear filters', resetFilters)
        : statePanel('A fresh start for this gallery.', 'There are no photos to explore here yet. Please check back soon.'));
      return;
    }
    const fragment = document.createDocumentFragment();
    for (const photo of visible) {
      const card = node('article', 'photo-card');
      card.dataset.photoId = photo.id;
      const media = createPhotoMedia(photo);
      const badge = node('span', 'photo-category', categoryLabel(photo));
      media.append(badge);
      const body = node('div', 'photo-card__body');
      const heading = node('h3', 'photo-card__title');
      const button = node('button', 'photo-card__open');
      button.type = 'button';
      button.setAttribute('aria-label', `View ${photo.dishName || 'Untitled photo'}`);
      button.append(node('span', '', photo.dishName || 'Untitled photo'));
      const arrow = node('span', 'card-arrow');
      arrow.innerHTML = icon('arrow');
      button.append(arrow);
      button.addEventListener('click', () => openDetail(photo.id, button));
      heading.append(button);
      body.append(heading, node('p', 'photo-caption', photo.caption || 'A little inspiration from the kitchen.'));
      const bottom = node('div', 'photo-card__bottom');
      bottom.append(node('span', '', photo.category === 'menu' ? 'The full picture' : 'From the kitchen'), node('span', 'demo-photo-label', mock ? 'Sample photo' : 'Photo'));
      body.append(bottom);
      if (staff) {
        const controls = node('div', 'staff-card-actions');
        for (const action of ['edit', 'delete']) {
          const control = node('button', 'button button--secondary', action === 'edit' ? 'Edit photo' : 'Delete photo');
          control.type = 'button'; control.dataset.staffAction = action;
          control.addEventListener('click', () => actions[action]?.(photo, control));
          controls.append(control);
        }
        body.append(controls);
      }
      card.append(media, body);
      fragment.append(card);
    }
    grid.replaceChildren(fragment);
  }

  function resetFilters() {
    category = 'All';
    search.value = '';
    render();
    search.focus();
  }

  async function load() {
    if (destroyed) return;
    listRequest?.abort();
    listRequest = new AbortController();
    const controller = listRequest;
    const generation = ++listGeneration;
    phase = 'loading';
    grid.dataset.state = 'loading';
    grid.setAttribute('aria-busy', 'true');
    summary.textContent = 'Setting the table…';
    updateControls();
    grid.replaceChildren(...Array.from({ length: 3 }, () => {
      const skeleton = node('div', 'photo-card gallery-skeleton');
      skeleton.setAttribute('aria-hidden', 'true');
      skeleton.innerHTML = '<div class="photo-card__image skeleton"></div><div class="photo-card__body"><div class="skeleton skeleton-line"></div><div class="skeleton skeleton-line skeleton-line--short"></div></div>';
      return skeleton;
    }));
    try {
      const response = await service.listPhotos({ restaurantId, signal: controller.signal });
      if (destroyed || generation !== listGeneration || controller.signal.aborted) return;
      if (!Array.isArray(response)) throw new Error('Invalid gallery response');
      records = response.filter((photo) => photo && photo.restaurantId === restaurantId && typeof photo.id === 'string');
      phase = 'ready';
      render();
    } catch (error) {
      if (destroyed || generation !== listGeneration || controller.signal.aborted) return;
      phase = 'error';
      grid.dataset.state = 'error';
      grid.setAttribute('aria-busy', 'false');
      summary.textContent = 'Gallery unavailable';
      grid.replaceChildren(statePanel('We couldn’t set the table.', 'The gallery could not be loaded. Your filters are still here — please try again.', 'Try again', load));
      updateControls();
    }
  }

  function openDetail(id, trigger) {
    detailSession?.dialog.destroy();
    const content = node('div', 'photo-detail-content');
    const dialog = createDialog({ title: 'A closer look.', description: 'Loading photo…', content });
    dialog.element.classList.add('dialog--photo');
    const session = { dialog, request: null, generation: 0 };
    detailSession = session;
    dialog.element.addEventListener('menusnap:closed', () => {
      session.request?.abort();
      if (detailSession === session) detailSession = null;
      dialog.destroy();
    }, { once: true });
    dialog.open(trigger);
    async function read() {
      session.request?.abort();
      const controller = new AbortController();
      session.request = controller;
      const generation = ++session.generation;
      content.setAttribute('aria-busy', 'true');
      const pending = node('div', 'detail-loading skeleton');
      pending.setAttribute('aria-hidden', 'true');
      content.replaceChildren(pending);
      try {
        const photo = await service.getPhoto({ restaurantId, id, signal: controller.signal });
        if (destroyed || controller.signal.aborted || generation !== session.generation || !dialog.element.open) return;
        if (!photo || photo.id !== id || photo.restaurantId !== restaurantId) throw new Error('Invalid detail response');
        dialog.element.querySelector('h2').textContent = photo.dishName || 'Untitled photo';
        dialog.element.querySelector('.dialog__description').textContent = `${categoryLabel(photo)} · ${mock ? 'Sample gallery' : 'Restaurant gallery'}`;
        const caption = node('p', 'detail-caption', photo.caption || 'A little inspiration from the kitchen.');
        const tags = node('ul', 'photo-tags');
        tags.setAttribute('aria-label', 'Photo tags');
        for (const tag of Array.isArray(photo.tags) ? photo.tags : []) tags.append(node('li', '', String(tag)));
        const credit = node('p', 'photo-credit');
        if (photo.credit) {
          credit.append(document.createTextNode(`Photo: ${photo.credit.author || 'Contributor'} · ${photo.credit.provider || (mock ? 'Sample asset' : 'Photo contributor')}`));
          const sourceUrl = safeImageUrl(photo.credit.url, document.baseURI);
          if (sourceUrl) {
            const source = node('a', '', 'View source');
            source.href = sourceUrl; source.target = '_blank'; source.rel = 'noopener noreferrer';
            credit.append(document.createTextNode(' · '), source);
          }
        }
        const actions = node('div', 'detail-actions');
        const imageUrl = safeImageUrl(photo.fileLocator, document.baseURI);
        if (imageUrl) {
          const full = node('a', 'button button--secondary', 'Open full-size image ↗');
          full.href = imageUrl; full.target = '_blank'; full.rel = 'noopener noreferrer';
          full.setAttribute('aria-label', 'Open full-size image in a new tab');
          actions.append(full);
        }
        content.replaceChildren(createPhotoMedia(photo, { detail: true }), caption, tags, credit, node('p', 'field-hint', mock ? 'Illustrative sample content. Ask restaurant staff about ingredients and allergens.' : 'Ask restaurant staff about ingredients and allergens.'), actions);
      } catch (error) {
        if (destroyed || controller.signal.aborted || generation !== session.generation || !dialog.element.open) return;
        dialog.element.querySelector('.dialog__description').textContent = 'Photo unavailable';
        content.replaceChildren(statePanel(error.status === 404 ? 'This photo is no longer here.' : 'We couldn’t load this photo.', 'Close this view or try loading the photo again.', 'Try again', read));
      } finally {
        if (generation === session.generation && !controller.signal.aborted) content.setAttribute('aria-busy', 'false');
      }
    }
    read();
  }

  categoryButtons.forEach((button) => button.addEventListener('click', () => { category = button.dataset.category; render(); }, { signal: lifecycle.signal }));
  search.addEventListener('input', render, { signal: lifecycle.signal });
  clearSearch.addEventListener('click', () => { search.value = ''; render(); search.focus(); }, { signal: lifecycle.signal });
  clearFilters.addEventListener('click', resetFilters, { signal: lifecycle.signal });
  load();
  return {
    reload: load,
    setStaff(value, callbacks = actions) { staff = value; actions = callbacks; render(); },
    destroy() {
      destroyed = true;
      lifecycle.abort();
      listRequest?.abort();
      detailSession?.request?.abort();
      detailSession?.dialog.destroy();
    },
  };
}
