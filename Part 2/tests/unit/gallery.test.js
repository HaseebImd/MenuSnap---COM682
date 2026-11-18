import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { demoPhotos } from '../../frontend/src/data/demo-photos.js';
import { categories, filterPhotos, normalizeSearch, safeImageUrl } from '../../frontend/src/services/gallery-model.js';
import { createMockPhotoService } from '../../frontend/src/services/mock-photo-service.js';

for (const [category, count] of Object.entries({ All: 6, Menu: 1, Starters: 1, Mains: 2, Desserts: 1, Drinks: 1 })) {
  test(`G02: ${category} has ${count} sample photos`, () => {
    assert.equal(filterPhotos(demoPhotos, { category }).length, count);
  });
}
test('G03: name, caption and tag search ignore casing and extra whitespace', () => {
  assert.equal(normalizeSearch('  GARDEN\n  SALAD  '), 'garden salad');
  assert.deepEqual(filterPhotos(demoPhotos, { search: '  GARDEN\n SALAD ' }).map(p => p.id), ['demo-salad']);
  assert.deepEqual(filterPhotos(demoPhotos, { search: 'rice comfort' }).map(p => p.id), ['demo-curry']);
  assert.deepEqual(filterPhotos(demoPhotos, { search: 'refreshing' }).map(p => p.id), ['demo-lemonade']);
});
test('G03–G04: all words must match and category combines with search', () => {
  assert.equal(filterPhotos(demoPhotos, { category: 'Mains', search: 'spiced' }).length, 2);
  assert.equal(filterPhotos(demoPhotos, { category: 'Desserts', search: 'spiced' }).length, 0);
  assert.equal(filterPhotos(demoPhotos, { search: 'chocolate nonexistent' }).length, 0);
  assert.equal(filterPhotos(demoPhotos, { search: '   ' }).length, 6);
});
test('G02: unknown categories do not reveal unrelated records', () => {
  assert.equal(filterPhotos(demoPhotos, { category: 'unknown' }).length, 0);
  assert.equal(categories.length, 6);
});
test('G01: every fixture has the CW1 fields and a real local image', async () => {
  const fields = ['id','restaurantId','userId','userName','fileName','fileLocator','filePath','contentType','fileSizeKB','category','dishName','caption','tags','uploadedAt','updatedAt'];
  for (const photo of demoPhotos) {
    for (const key of fields) assert.ok(key in photo, `${photo.id}: ${key}`);
    const file = await stat(new URL(`../../frontend/public/images/demo/${photo.fileName}`, import.meta.url));
    assert.equal(Math.round(file.size / 1024 * 100) / 100, photo.fileSizeKB);
    assert.ok(photo.width > 0 && photo.height > 0);
    assert.ok(['image/jpeg', 'image/png'].includes(photo.contentType));
  }
});
test('G01: list is restaurant scoped, including an empty unknown restaurant', async () => {
  const other = { ...demoPhotos[0], id: 'other-photo', restaurantId: 'other' };
  const service = createMockPhotoService({ records: [...demoPhotos, other], latencyMs: 0 });
  assert.equal((await service.listPhotos({ restaurantId: 'rest-demo' })).length, 6);
  assert.deepEqual((await service.listPhotos({ restaurantId: 'other' })).map(p => p.id), ['other-photo']);
  assert.deepEqual(await service.listPhotos({ restaurantId: 'unknown' }), []);
});
test('G01: callers cannot mutate service data or shared fixtures', async () => {
  const service = createMockPhotoService({ latencyMs: 0 });
  const response = await service.listPhotos({ restaurantId: 'rest-demo' });
  response[0].tags.push('mutated'); response[0].dishName = 'Changed';
  const fresh = await service.getPhoto({ restaurantId: 'rest-demo', id: 'demo-curry' });
  assert.equal(fresh.dishName, 'Spiced curry & rice');
  assert.ok(!fresh.tags.includes('mutated'));
  assert.ok(!demoPhotos[0].tags.includes('mutated'));
});
test('G06: detail returns the requested record and does not cross restaurants', async () => {
  const service = createMockPhotoService({ latencyMs: 0 });
  assert.equal((await service.getPhoto({ restaurantId: 'rest-demo', id: 'demo-menu' })).category, 'menu');
  await assert.rejects(service.getPhoto({ restaurantId: 'other', id: 'demo-menu' }), { status: 404 });
  await assert.rejects(service.getPhoto({ restaurantId: 'rest-demo', id: 'missing' }), { status: 404 });
  await assert.rejects(service.listPhotos({}), { status: 400 });
});
test('G08: list and detail failures are recoverable independently', async () => {
  const service = createMockPhotoService({ latencyMs: 0, failures: { list: 1, detail: 1 } });
  await assert.rejects(service.listPhotos({ restaurantId: 'rest-demo' }), { status: 503 });
  assert.equal((await service.listPhotos({ restaurantId: 'rest-demo' })).length, 6);
  await assert.rejects(service.getPhoto({ restaurantId: 'rest-demo', id: 'demo-curry' }), { status: 503 });
  assert.equal((await service.getPhoto({ restaurantId: 'rest-demo', id: 'demo-curry' })).id, 'demo-curry');
});
test('G10: already-aborted and pending reads reject as aborted', async () => {
  const service = createMockPhotoService({ latencyMs: 30 });
  const before = new AbortController(); before.abort();
  await assert.rejects(service.listPhotos({ restaurantId: 'rest-demo', signal: before.signal }), { name: 'AbortError' });
  const during = new AbortController();
  const pending = service.getPhoto({ restaurantId: 'rest-demo', id: 'demo-curry', signal: during.signal });
  during.abort();
  await assert.rejects(pending, { name: 'AbortError' });
});
test('G09: image URL policy allows local and HTTPS images, rejects executable or credentialled URLs', () => {
  const base = 'http://127.0.0.1:5173/';
  assert.equal(safeImageUrl('./public/a.jpg', base), `${base}public/a.jpg`);
  assert.equal(safeImageUrl('https://images.example/a.jpg', base), 'https://images.example/a.jpg');
  for (const url of ['javascript:alert(1)', 'data:image/svg+xml,bad', 'http://external.example/a.jpg', 'https://user:secret@example.com/a', '', null]) assert.equal(safeImageUrl(url, base), null);
});
test('G15: write operations remain explicitly unavailable', async () => {
  const service = createMockPhotoService({ latencyMs: 0 });
  for (const action of ['uploadPhoto', 'updatePhoto', 'deletePhoto']) await assert.rejects(service[action]({}), /Module 04/);
});
