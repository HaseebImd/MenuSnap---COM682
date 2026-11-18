// Executed in a dedicated local MenuSnap tab by scripts/browser-tests.mjs.
export async function runGalleryAcceptance() {
  if (!['127.0.0.1', 'localhost'].includes(location.hostname)) throw new Error('Run against the local development app only.');
  const { createDinerGallery } = await import('/src/components/diner-gallery.js');
  const { createMockPhotoService } = await import('/src/services/mock-photo-service.js');
  const { demoPhotos } = await import('/src/data/demo-photos.js');
  const { renderAppShell } = await import('/src/components/app-shell.js');
  const results = [];
  let root;
  let gallery;
  let shellCleanup;
  const tick = () => new Promise(resolve => setTimeout(resolve, 10));
  function assert(condition, message) { if (!condition) throw new Error(message); }
  async function until(predicate, message = 'Timed out waiting for UI') {
    const deadline = Date.now() + 2500;
    while (!predicate()) { if (Date.now() > deadline) throw new Error(message); await tick(); }
  }
  async function cleanup() {
    gallery?.destroy(); gallery = null;
    shellCleanup?.(); shellCleanup = null;
    root?.remove(); root = null;
    await tick();
  }
  async function check(name, task) {
    try { await task(); results.push({ name, passed: true }); }
    catch (error) { results.push({ name, passed: false, error: error.message }); }
    finally { await cleanup(); }
  }
  function fixture(service = createMockPhotoService({ latencyMs: 0 })) {
    root = document.createElement('section');
    root.style.cssText = 'position:fixed;inset:0;overflow:auto;z-index:100;background:var(--canvas);padding:18px';
    root.innerHTML = `<div class="category-list">${['All','Menu','Starters','Mains','Desserts','Drinks'].map(name => `<button data-category="${name}">${name}<span data-category-count></span></button>`).join('')}</div><input data-gallery-search aria-label="Test search"><button data-clear-search>Clear search</button><button data-clear-filters>Clear filters</button><p data-gallery-status role="status"></p><div class="photo-grid" data-photo-grid></div>`;
    document.body.append(root);
    gallery = createDinerGallery(root, { service, restaurantId: 'rest-demo' });
    return root;
  }
  const grid = () => root.querySelector('[data-photo-grid]');
  const cards = () => [...root.querySelectorAll('[data-photo-id]')];
  const choose = name => root.querySelector(`[data-category="${name}"]`).click();
  const search = value => { const input = root.querySelector('[data-gallery-search]'); input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); };
  const ready = () => until(() => grid().dataset.state === 'ready');
  const modal = () => document.querySelector('.dialog--photo[open]');

  await check('G01/G08: pending skeleton becomes a six-photo gallery', async () => {
    fixture(createMockPhotoService({ latencyMs: 40 }));
    assert(grid().getAttribute('aria-busy') === 'true' && grid().querySelectorAll('.gallery-skeleton').length === 3, 'Missing loading skeleton');
    await ready();
    assert(cards().length === 6 && grid().getAttribute('aria-busy') === 'false', 'Initial gallery incorrect');
    assert(root.querySelector('[data-gallery-status]').textContent === '6 photos', 'Count not announced');
  });
  await check('G02: all six category buttons filter actual cards', async () => {
    fixture(); await ready();
    for (const [name, count] of Object.entries({ All:6, Menu:1, Starters:1, Mains:2, Desserts:1, Drinks:1 })) {
      choose(name);
      assert(cards().length === count, `${name} count wrong`);
      assert(root.querySelector(`[data-category="${name}"]`).getAttribute('aria-pressed') === 'true', 'Selected state missing');
    }
  });
  await check('G03/G04: combined search, preserved category and reset', async () => {
    fixture(); await ready();
    search('  SPICED  '); choose('Mains');
    assert(cards().length === 2, 'Combined search incorrect');
    search('chocolate'); assert(grid().dataset.state === 'no-results', 'Filters should combine');
    root.querySelector('[data-clear-search]').click();
    assert(cards().length === 2 && root.querySelector('[data-category="Mains"]').getAttribute('aria-pressed') === 'true', 'Clear search reset category');
    root.querySelector('[data-clear-filters]').click();
    assert(cards().length === 6 && !root.querySelector('[data-gallery-search]').value, 'Clear filters failed');
  });
  await check('G05: no-match reset returns focus to search', async () => {
    fixture(); await ready(); search('no-such-dish');
    assert(grid().dataset.state === 'no-results' && cards().length === 0, 'No results state missing');
    grid().querySelector('button').click();
    assert(cards().length === 6 && document.activeElement === root.querySelector('[data-gallery-search]'), 'No results recovery failed');
  });
  await check('G05: empty restaurant is different from no matches', async () => {
    fixture(createMockPhotoService({ records: [], latencyMs: 0 }));
    await until(() => grid().dataset.state === 'empty');
    assert(grid().textContent.includes('no photos') && !grid().querySelector('button'), 'Empty gallery inaccurate');
  });
  await check('G06/G07: correct menu detail, contained image and full-size link', async () => {
    let requestedId;
    const service = createMockPhotoService({ latencyMs: 0 });
    fixture({ ...service, getPhoto(args) { requestedId = args.id; return service.getPhoto(args); } });
    await ready(); choose('Menu');
    root.querySelector('.photo-card__open').click();
    await until(() => modal()?.querySelector('.photo-detail-media'));
    assert(requestedId === 'demo-menu' && modal().querySelector('h2').textContent === 'The Spice Garden menu', 'Wrong detail');
    assert(getComputedStyle(modal().querySelector('.photo-detail-media img')).objectFit === 'contain', 'Menu cropped');
    assert(modal().querySelector('a[aria-label="Open full-size image in a new tab"]'), 'Full-size link missing');
    const opener = root.querySelector('.photo-card__open');
    modal().querySelector('[data-close]').click();
    await until(() => !document.querySelector('.dialog--photo'));
    assert(document.activeElement === opener, 'Detail focus did not return');
  });
  await check('G08: list error retries with filters preserved', async () => {
    fixture(createMockPhotoService({ latencyMs: 0, failures: { list: 1 } }));
    await until(() => grid().dataset.state === 'error');
    choose('Mains'); search('paneer'); grid().querySelector('button').click();
    await ready();
    assert(cards().length === 1 && cards()[0].dataset.photoId === 'demo-paneer', 'Retry lost filters');
  });
  await check('G08: detail error recovers on retry', async () => {
    fixture(createMockPhotoService({ latencyMs: 0, failures: { detail: 1 } })); await ready();
    root.querySelector('.photo-card__open').click();
    await until(() => modal()?.querySelector('.gallery-state button'));
    modal().querySelector('.gallery-state button').click();
    await until(() => modal()?.querySelector('.photo-detail-media'));
    assert(modal().querySelector('h2').textContent === 'Spiced curry & rice', 'Detail retry incorrect');
  });
  await check('G09: broken-image event shows fallback and preserves card', async () => {
    fixture(); await ready();
    const card = cards()[0]; const media = card.querySelector('.photo-card__image');
    const previousHeight = media.getBoundingClientRect().height;
    card.querySelector('img').dispatchEvent(new Event('error'));
    assert(media.dataset.imageState === 'error' && !card.querySelector('.image-fallback').hidden, 'Fallback missing');
    assert(card.querySelector('.photo-card__open') && media.getBoundingClientRect().height === previousHeight, 'Image failure changed geometry');
  });
  await check('G09: a real missing image request recovers without losing metadata', async () => {
    const record = { ...demoPhotos[0], fileLocator: '/public/images/demo/intentionally-missing.jpg' };
    fixture(createMockPhotoService({ records: [record], latencyMs: 0 })); await ready();
    cards()[0].querySelector('img').loading = 'eager';
    await until(() => cards()[0].querySelector('.photo-card__image').dataset.imageState === 'error');
    assert(cards()[0].querySelector('h3').textContent === record.dishName && !cards()[0].querySelector('.image-fallback').hidden, 'Real image failure removed metadata');
  });
  await check('G10: stale list response cannot replace a newer result', async () => {
    const reads = [];
    fixture({ listPhotos: () => new Promise(resolve => reads.push(resolve)) });
    gallery.reload(); assert(reads.length === 2, 'Expected two overlapping reads');
    reads[1]([demoPhotos[1]]); await ready();
    reads[0]([demoPhotos[0]]); await tick();
    assert(cards().length === 1 && cards()[0].dataset.photoId === 'demo-salad', 'Stale list replaced current result');
  });
  await check('G10: closing pending detail prevents late content and unlocks page', async () => {
    let resolveDetail;
    const service = createMockPhotoService({ latencyMs: 0 });
    fixture({ ...service, getPhoto: () => new Promise(resolve => { resolveDetail = resolve; }) }); await ready();
    root.querySelector('.photo-card__open').click();
    modal().querySelector('[data-close]').click(); await until(() => !document.querySelector('.dialog--photo'));
    resolveDetail(demoPhotos[0]); await tick();
    assert(!document.querySelector('.dialog--photo') && !document.body.classList.contains('modal-open'), 'Late detail reopened or locked page');
  });
  await check('G11/G12: names, captions and tags render literally, with long text wrapping', async () => {
    const name = '<img src=x onerror="globalThis.__galleryXss=1">';
    const record = { ...demoPhotos[0], dishName: name, caption: 'Long caption '.repeat(80), tags: ['<script>bad()</script>'] };
    fixture(createMockPhotoService({ records: [record], latencyMs: 0 })); await ready();
    assert(cards()[0].querySelector('h3').textContent === name && !globalThis.__galleryXss && !cards()[0].querySelector('script'), 'Unsafe card markup');
    assert(root.scrollWidth <= root.clientWidth, 'Long content overflows');
    root.querySelector('.photo-card__open').click(); await until(() => modal()?.querySelector('.photo-tags'));
    assert(modal().querySelector('.photo-tags').textContent === '<script>bad()</script>' && !modal().querySelector('script'), 'Unsafe detail markup');
  });
  await check('G14: unknown restaurant is not branded as the demo restaurant', async () => {
    root = document.createElement('div'); document.body.append(root);
    shellCleanup = renderAppShell(root, { config: { mode: 'mock', restaurantId: 'unknown' }, service: {} });
    assert(root.textContent.includes('Restaurant unavailable') && !root.querySelector('.restaurant-hero'), 'Unknown restaurant mislabelled');
  });
  await check('G15: staff controls remain a non-saving preview', async () => {
    root = document.createElement('div'); document.body.append(root);
    shellCleanup = renderAppShell(root, { config: { mode: 'mock', restaurantId: 'rest-demo' }, service: createMockPhotoService({ latencyMs: 0 }) });
    root.querySelector('[data-view="staff"]').click(); root.querySelector('[data-upload]').click();
    const panel = document.querySelector('.dialog--panel[open]');
    assert(panel?.textContent.includes('Nothing is uploaded or saved') && panel.querySelector('.button--primary').disabled, 'Writes look active');
    panel.querySelector('[data-close]').click();
  });
  return { specification: 'docs/specs/03-diner-gallery.spec.md', viewport: { width: innerWidth, height: innerHeight }, checkedAt: new Date().toISOString(), checks: results };
}
