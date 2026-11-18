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
  document.title = `${demoRestaurant.name} · MenuSnap`;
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
        <div class="section-heading"><div><span class="eyebrow">EXPLORE THE TABLE</span><h2 id="gallery-title">On the menu<span class="heading-dot">.</span></h2><p class="section-description">A place for every dish, drink and delicious detail.</p></div><div class="view-switch" role="group" aria-label="Demo interface view"><button type="button" aria-pressed="true" data-view="diner">Diner view</button><button type="button" aria-pressed="false" data-view="staff">Staff preview</button></div></div>
        <div class="management-toolbar" data-staff-toolbar hidden><div><span class="staff-indicator">${icon('camera')}</span><div><strong>Your gallery, beautifully organised.</strong><p>Staff interface preview · no sign-in or saved changes</p></div></div><button class="button button--primary" type="button" data-upload>${icon('plus')}Preview upload panel</button></div>
        <div class="gallery-toolbar"><div class="category-list" role="group" aria-label="Gallery category">${categories.map((name, index) => `<button type="button" class="chip" data-category="${name}" aria-pressed="${index === 0}">${index === 0 ? icon('grid') : ''}${name}<span class="chip-count" data-category-count>–</span></button>`).join('')}</div><div class="search-field">${icon('search')}<input type="search" data-gallery-search aria-label="Search dishes, captions and tags" placeholder="Search dishes…" maxlength="200" autocomplete="off"><button type="button" class="icon-button search-clear" data-clear-search aria-label="Clear search" hidden>${icon('close')}</button></div></div>
        <div class="gallery-preview-notice">${icon('info')}<p><strong>A little taste of MenuSnap.</strong> Explore sample photos from our demo kitchen. Staff uploads are still a preview.</p><button type="button" class="text-button" data-preview-info>About this gallery ${icon('arrow')}</button></div>
        <div class="gallery-summary"><p role="status" data-gallery-status>Setting the table…</p><div class="gallery-summary-actions"><button class="text-button" type="button" data-clear-filters hidden>Clear filters</button><span>SAMPLE PHOTO GALLERY</span></div></div>
        <div class="photo-grid" data-photo-grid role="region" aria-label="Restaurant photos" aria-busy="true"></div>
        <div class="gallery-bottom"><span class="mini-brand">${icon('camera')}Every dish has a story.</span><p>Real photos. Local kitchens. A little inspiration.</p></div>
      </section>
    </main>
    <footer class="site-footer"><div class="container footer-inner"><span>MenuSnap<span class="heading-dot">.</span> <span class="footer-divider">/</span> A home for every dish.</span><span>Made for independent restaurants <span aria-hidden="true">↗</span></span></div></footer>`;
  root.querySelector('.restaurant-hero').dataset.restaurantId = config.restaurantId;

  const aboutContent = element(`<div class="info-card">${icon('camera')}<p>Discover dishes before you visit. MenuSnap gives independent restaurants a simple home for their menu and food photography.</p></div><p class="muted">You’re browsing a fictional restaurant with sample photos. Search, filters and photo details work locally; staff uploads are a preview. Sample captions are illustrative.</p><button type="button" class="button button--primary" data-done>Back to the table ${icon('arrow')}</button>`);
  const about = createDialog({ title: 'Good food deserves a closer look.', description: 'Meet MenuSnap', content: aboutContent });
  aboutContent.querySelector('[data-done]').addEventListener('click', about.close);
  const uploadContent = element(`
    <div class="preview-note">${icon('info')}Panel preview only. Nothing is uploaded or saved.</div>
    <div class="upload-zone" aria-label="File upload layout preview">${icon('upload')}<strong>A delicious first impression.</strong><p>Dish photos and menu pages will go here.</p><span class="small-tag">JPEG or PNG</span></div>
    <div class="form-field"><label for="preview-name">Dish name</label><input id="preview-name" placeholder="e.g. Slow-cooked lamb biryani" aria-describedby="preview-form-note"></div>
    <div class="form-row"><div class="form-field"><label for="preview-type">Photo type</label><select id="preview-type"><option>Dish</option><option>Menu</option><option>Drink</option></select></div><div class="form-field"><label for="preview-category">Dish category</label><select id="preview-category"><option>Main</option><option>Starter</option><option>Dessert</option></select></div></div>
    <div class="form-field"><label for="preview-caption">A little about the dish <span>(optional)</span></label><textarea id="preview-caption" rows="3" placeholder="The ingredients, the inspiration, the little details…"></textarea></div>
    <p class="field-hint" id="preview-form-note">Try the fields to explore the layout. The working upload form comes in the photo management stage.</p>
    <div class="dialog-actions"><button class="button button--secondary" type="button" data-cancel>Close preview</button><button class="button button--primary" type="button" disabled>${icon('upload')}Upload coming soon</button></div>`);
  const upload = createDialog({ title: 'Share something delicious.', description: 'A little photo. A big appetite.', content: uploadContent, panel: true });
  uploadContent.querySelector('[data-cancel]').addEventListener('click', upload.close);
  root.querySelectorAll('[data-about], [data-preview-info]').forEach((button) => button.addEventListener('click', () => about.open(button)));
  root.querySelector('[data-upload]').addEventListener('click', (event) => upload.open(event.currentTarget));
  root.querySelectorAll('[data-view]').forEach((button) => button.addEventListener('click', () => {
    const staff = button.dataset.view === 'staff';
    root.querySelectorAll('[data-view]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    root.querySelector('[data-staff-toolbar]').hidden = !staff;
    notifier.show(staff ? 'Staff preview enabled. Changes are not saved.' : 'You’re back in diner view.');
  }));
  const gallery = createDinerGallery(root, { service, restaurantId: config.restaurantId });
  return () => { gallery.destroy(); about.destroy(); upload.destroy(); notifier.destroy(); };
}
