import { icon } from './icons.js';
import { createDialog } from './dialog.js';
import { createNotifier } from './notification.js';

const categories = ['All', 'Menu', 'Starters', 'Mains', 'Desserts', 'Drinks'];
function element(markup) {
  const container = document.createElement('div');
  container.innerHTML = markup;
  return container;
}

export function renderAppShell(root, { config }) {
  const notifier = createNotifier();
  root.innerHTML = `
    <a class="skip-link" href="#gallery">Skip to gallery</a>
    <header class="site-header"><div class="container header-inner">
      <a class="brand" href="./" aria-label="MenuSnap home"><span class="brand__mark">${icon('camera')}</span>Menu<span class="brand__accent">Snap.</span></a>
      <span class="header-caption">A little look. A lot of flavour.</span>
      <div class="header-actions"><button type="button" class="text-button" data-about>About MenuSnap ${icon('arrow')}</button><span class="preview-badge"><span></span>Design preview</span></div>
    </div></header>
    <main class="container page-content">
      <div class="page-meta"><span>YOUR NEXT GOOD MEAL STARTS HERE</span><span class="meta-right">Independent kitchens. In focus.</span></div>
      <section class="restaurant-hero" aria-labelledby="restaurant-title">
        <div class="hero-copy">
          <div class="restaurant-identity"><span class="restaurant-avatar" aria-hidden="true">sg<span>✳</span></span><div><span class="eyebrow">THE RESTAURANT GALLERY</span><p>Spice Garden <span class="small-tag">Demo restaurant</span></p></div></div>
          <h1 id="restaurant-title">Good food.<br>A closer <em>look.</em></h1>
          <p class="hero-description">From the first bite to your new favourite. <br>Discover what’s cooking at Spice Garden.</p>
          <div class="hero-footer"><span>${icon('leaf')}Made with care. Shared with you.</span><a class="hero-link" href="#gallery" aria-label="Explore the gallery preview">${icon('arrow')}</a></div>
        </div>
        <div class="hero-art"><img src="./public/table-setting.svg" alt="" width="600" height="400"><span class="art-label">A TASTE OF WHAT’S TO COME ${icon('leaf')}</span><span class="art-caption">Pull up a chair.</span></div>
      </section>
      <section id="gallery" class="gallery-section" aria-labelledby="gallery-title" tabindex="-1">
        <div class="section-heading"><div><span class="eyebrow">EXPLORE THE TABLE</span><h2 id="gallery-title">On the menu<span class="heading-dot">.</span></h2><p class="section-description">A place for every dish, drink and delicious detail.</p></div><div class="view-switch" role="group" aria-label="Demo interface view"><button type="button" aria-pressed="true" data-view="diner">Diner view</button><button type="button" aria-pressed="false" data-view="staff">Staff preview</button></div></div>
        <div class="management-toolbar" data-staff-toolbar hidden><div><span class="staff-indicator">${icon('camera')}</span><div><strong>Your gallery, beautifully organised.</strong><p>Staff interface preview · no sign-in or saved changes</p></div></div><button class="button button--primary" type="button" data-upload>${icon('plus')}Preview upload panel</button></div>
        <div class="gallery-toolbar"><div class="category-list" role="group" aria-label="Preview gallery category">${categories.map((name, index) => `<button type="button" class="chip" data-category="${name}" aria-pressed="${index === 0}">${index === 0 ? icon('grid') : ''}${name}</button>`).join('')}</div><div class="search-field">${icon('search')}<input type="search" aria-label="Search dishes (available with the gallery in Module 03)" placeholder="Search dishes…" disabled><span class="search-coming">Soon</span></div></div>
        <div class="gallery-preview-notice">${icon('info')}<p><strong>You’re exploring the design preview.</strong> Photos and search arrive next; uploads follow after that.</p><button type="button" class="text-button" data-preview-info>Take a look ${icon('arrow')}</button></div>
        <div class="gallery-summary"><p role="status" data-category-status>All categories <span> / Layout preview</span></p><span>PHOTO GALLERY</span></div>
        <div class="photo-grid" aria-label="Photo card layout previews">${['Dish photography', 'Menu pages', 'Something to sip'].map((name, index) => `<article class="photo-card photo-card--preview"><div class="photo-card__image tone-${index + 1}"><span class="preview-stamp">LAYOUT PREVIEW</span><div class="photo-placeholder">${icon(index === 2 ? 'leaf' : 'image')}<span>Your ${index === 1 ? 'menu' : index === 2 ? 'drink' : 'dish'} in the spotlight</span></div><span class="photo-corner">0${index + 1}</span></div><div class="photo-card__body"><div class="card-kicker">${index === 1 ? 'THE WHOLE PICTURE' : index === 2 ? 'POUR A LITTLE JOY' : 'FRESH FROM THE KITCHEN'}</div><div class="photo-card__title"><h3>${name}</h3></div><p>${index === 1 ? 'The full menu, just a tap away.' : index === 2 ? 'Good company for your next meal.' : 'Let the food do the talking.'}</p></div></article>`).join('')}</div>
        <div class="gallery-bottom"><span class="mini-brand">${icon('camera')}Every dish has a story.</span><p>Real photos. Local kitchens. A little inspiration.</p></div>
      </section>
    </main>
    <footer class="site-footer"><div class="container footer-inner"><span>MenuSnap<span class="heading-dot">.</span> <span class="footer-divider">/</span> A home for every dish.</span><span>Made for independent restaurants <span aria-hidden="true">↗</span></span></div></footer>`;
  root.querySelector('.restaurant-hero').dataset.restaurantId = config.restaurantId;

  const aboutContent = element(`<div class="info-card">${icon('camera')}<p>Discover dishes before you visit. MenuSnap gives independent restaurants a simple home for their menu and food photography.</p></div><p class="muted">This is an interactive design preview. The photo gallery and staff photo management are being built in the next stages.</p><button type="button" class="button button--primary" data-done>Back to the table ${icon('arrow')}</button>`);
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
  root.querySelectorAll('[data-category]').forEach((button) => button.addEventListener('click', () => {
    root.querySelectorAll('[data-category]').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    const status = root.querySelector('[data-category-status]');
    status.replaceChildren(document.createTextNode(`${button.dataset.category === 'All' ? 'All categories' : button.dataset.category} `));
    const note = document.createElement('span');
    note.textContent = '/ Layout preview';
    status.append(note);
  }));
  return () => { about.destroy(); upload.destroy(); notifier.destroy(); };
}
