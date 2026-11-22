import { createPhotoManager } from './photo-manager.js';
import { icon } from './icons.js';
import { createDialog } from './dialog.js';
import { createNotifier } from './notification.js';
import { createDinerGallery } from './diner-gallery.js';
import { categories } from '../services/gallery-model.js';
import { demoRestaurant } from '../data/demo-photos.js';

function element(markup) {
  const container = document.createElement('div');
  container.innerHTML = markup;
  return container;
}

export function renderAppShell(root, { config, service }) {
  if (config.mode === 'mock' && config.restaurantId !== demoRestaurant.id) {
    document.title = 'Restaurant unavailable · MenuSnap';
    root.innerHTML = '<main class="startup-error"><span class="eyebrow">MENUSNAP</span><h1>Restaurant unavailable.</h1><p>This restaurant is not part of the sample gallery.</p><a class="button button--primary" href="?restaurant=rest-demo">Explore Spice Garden</a></main>';
    return () => {};
  }
  const mock = config.mode !== 'azure';
  document.title = mock ? `${demoRestaurant.name} · MenuSnap` : 'Restaurant gallery · MenuSnap';
  const notifier = createNotifier();
  root.innerHTML = `
    <a class="skip-link" href="#gallery">Skip to gallery</a>
    <header class="site-header"><div class="container header-inner">
      <a class="brand" href="./" aria-label="MenuSnap home"><span class="brand__mark">${icon('camera')}</span>Menu<span class="brand__accent">Snap.</span></a>
      <span class="header-caption">A little look. A lot of flavour.</span>
      <div class="header-actions"><button type="button" class="text-button" data-about>About MenuSnap ${icon('arrow')}</button><span class="preview-badge"><span></span>Sample gallery</span></div>
    </div></header>
    <main class="container page-content">
      <div class="page-meta"><span>YOUR NEXT GOOD MEAL STARTS HERE</span><span class="meta-right">Independent kitchens. In focus.</span></div>
      <section class="restaurant-hero" aria-labelledby="restaurant-title">
        <div class="hero-copy">
          <div class="restaurant-identity"><span class="restaurant-avatar" aria-hidden="true">sg<span>✳</span></span><div><span class="eyebrow">THE RESTAURANT GALLERY</span><p>Spice Garden <span class="small-tag">Demo restaurant</span></p></div></div>
          <h1 id="restaurant-title">Good food.<br>A closer <em>look.</em></h1>
          <p class="hero-description">From the first bite to your new favourite. <br>Discover what’s cooking at Spice Garden.</p>
          <div class="hero-footer"><span>${icon('leaf')}Made with care. Shared with you.</span><a class="hero-link" href="#gallery" aria-label="Explore the gallery">${icon('arrow')}</a></div>
        </div>
        <div class="hero-art"><img src="./public/table-setting.svg" alt="" width="600" height="400"><span class="art-label">A TASTE OF WHAT’S TO COME ${icon('leaf')}</span><span class="art-caption">Pull up a chair.</span></div>
      </section>
      <section id="gallery" class="gallery-section" aria-labelledby="gallery-title" tabindex="-1">
        <div class="section-heading"><div><span class="eyebrow">EXPLORE THE TABLE</span><h2 id="gallery-title">On the menu<span class="heading-dot">.</span></h2><p class="section-description">A place for every dish, drink and delicious detail.</p></div><div class="view-switch" role="group" aria-label="Demo interface view"><button type="button" aria-pressed="true" data-view="diner">Diner view</button><button type="button" aria-pressed="false" data-view="staff">Staff demo</button></div></div>
        <div class="management-toolbar" data-staff-toolbar hidden><div><span class="staff-indicator">${icon('camera')}</span><div><strong>Your gallery, beautifully organised.</strong><p>Demo controls · no authentication · resets on reload</p></div></div><button class="button button--primary" type="button" data-upload>${icon('plus')}Upload photo</button></div>
        <div class="gallery-toolbar"><div class="category-list" role="group" aria-label="Gallery category">${categories.map((name, index) => `<button type="button" class="chip" data-category="${name}" aria-pressed="${index === 0}">${index === 0 ? icon('grid') : ''}${name}<span class="chip-count" data-category-count>–</span></button>`).join('')}</div><div class="search-field">${icon('search')}<input type="search" data-gallery-search aria-label="Search dishes, captions and tags" placeholder="Search dishes…" maxlength="200" autocomplete="off"><button type="button" class="icon-button search-clear" data-clear-search aria-label="Clear search" hidden>${icon('close')}</button></div></div>
        <div class="gallery-preview-notice">${icon('info')}<p><strong>A little taste of MenuSnap.</strong> Explore sample photos from our demo kitchen. Changes last for this page session only.</p><button type="button" class="text-button" data-preview-info>About this gallery ${icon('arrow')}</button></div>
        <div class="gallery-summary"><p role="status" data-gallery-status>Setting the table…</p><div class="gallery-summary-actions"><button class="text-button" type="button" data-clear-filters hidden>Clear filters</button><span>SAMPLE PHOTO GALLERY</span></div></div>
        <div class="photo-grid" data-photo-grid role="region" aria-label="Restaurant photos" aria-busy="true"></div>
        <div class="gallery-bottom"><span class="mini-brand">${icon('camera')}Every dish has a story.</span><p>Real photos. Local kitchens. A little inspiration.</p></div>
      </section>
    </main>
    <footer class="site-footer"><div class="container footer-inner"><span>MenuSnap<span class="heading-dot">.</span> <span class="footer-divider">/</span> A home for every dish.</span><span>Made for independent restaurants <span aria-hidden="true">↗</span></span></div></footer>`;
  root.querySelector('.restaurant-hero').dataset.restaurantId = config.restaurantId;
  if (!mock) {
    root.querySelector('.preview-badge').lastChild.textContent = 'Azure gallery';
    root.querySelector('.restaurant-avatar').textContent = 'ms';
    const identity = root.querySelector('.restaurant-identity p');
    identity.textContent = 'Restaurant gallery ';
    const partition = document.createElement('span');
    partition.className = 'small-tag';
    partition.textContent = config.restaurantId;
    identity.append(partition);
    root.querySelector('.hero-description').textContent = 'Discover dishes, drinks and menu photos shared by this restaurant.';
    root.querySelector('[data-staff-toolbar] p').textContent = 'Demo controls · no authentication · changes are saved to Azure';
    root.querySelector('.gallery-preview-notice p').textContent = 'Photos are loaded from Azure. Successful staff changes are saved and remain after page reload.';
    root.querySelector('.gallery-summary-actions > span').textContent = 'RESTAURANT PHOTO GALLERY';
  }

  const aboutContent = element(`<div class="info-card">${icon('camera')}<p>Discover dishes before you visit. MenuSnap gives independent restaurants a simple home for their menu and food photography.</p></div><p class="muted">You’re browsing a fictional restaurant with sample photos. Search, filters and photo details work locally; staff changes reset on page reload. Sample captions are illustrative.</p><button type="button" class="button button--primary" data-done>Back to the table ${icon('arrow')}</button>`);
  if (!mock) aboutContent.querySelector('.muted').textContent = 'Browse restaurant photos stored in Azure. Staff controls are a coursework demo without sign-in; successful changes are saved to the connected backend.';
  const about = createDialog({ title: 'Good food deserves a closer look.', description: 'Meet MenuSnap', content: aboutContent });
  aboutContent.querySelector('[data-done]').addEventListener('click', about.close);
  root.querySelectorAll('[data-about], [data-preview-info]').forEach((button) => button.addEventListener('click', () => about.open(button)));
  const gallery = createDinerGallery(root, { service, restaurantId: config.restaurantId });
  const manager = createPhotoManager({ service, restaurantId: config.restaurantId, gallery, notifier, fallback: root.querySelector('[data-upload]') });
  root.querySelector('[data-upload]').addEventListener('click', event => manager.upload(event.currentTarget));
  root.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => {
    const staff = button.dataset.view === 'staff';
    root.querySelectorAll('[data-view]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    root.querySelector('[data-staff-toolbar]').hidden = !staff;
    gallery.setStaff(staff, manager);
    notifier.show(staff ? mock ? 'Staff demo enabled. Changes last until reload.' : 'Staff demo enabled. Changes are saved to Azure.' : 'You’re back in diner view.');
  }));
  return () => { gallery.destroy(); about.destroy(); manager.destroy(); notifier.destroy(); };
}
