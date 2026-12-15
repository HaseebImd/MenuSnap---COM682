import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

// Explicit integration check: creates and deletes only its own uniquely scoped fixtures.
const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(await readFile(path.join(root, 'backend/configuration/private/azure-config.json'), 'utf8'));
const endpoints = config.azure.endpoints;
const restaurantId = `verify-${randomUUID()}`;
const otherRestaurant = `other-${randomUUID()}`;
const metadata = { dishName: 'Verification dish', caption: 'Disposable integration fixture', category: 'dish', dishCategory: 'main', tags: ['verification'] };
const image = await readFile(path.join(root, 'frontend/public/images/demo/curry-rice.jpg'));
const png = await readFile(path.join(root, 'frontend/public/images/demo/sample-menu.png'));
const results = [];
const owned = new Set();
const blobs = new Set();

async function request(operation, { method = 'GET', context = restaurantId, id, body, headers = {} } = {}) {
  const url = new URL(endpoints[operation]);
  if (context !== null) url.searchParams.set('restaurantId', context);
  if (id) url.searchParams.set('id', id);
  const response = await fetch(url, { method, body, headers, signal: AbortSignal.timeout(25000) });
  let value;
  const text = await response.text();
  try { value = text ? JSON.parse(text) : null; } catch { value = null; }
  if (operation === 'upload' && response.status === 201 && value?.id) {
    if (value.restaurantId !== restaurantId) throw new Error('Upload returned unexpected context; manual cleanup required.');
    owned.add(value.id);
    if (value.fileLocator) blobs.add(value.fileLocator);
  }
  return { status: response.status, value };
}
function form({ bytes = image, type = 'image/jpeg', details = metadata, context = restaurantId } = {}) {
  const data = new FormData();
  data.append('file', new Blob([bytes], { type }), type === 'image/png' ? 'fixture.png' : 'fixture.jpg');
  if (context !== null) data.append('restaurantId', context);
  data.append('metadata', typeof details === 'string' ? details : JSON.stringify(details));
  return data;
}
async function check(name, operation) {
  try {
    if (!await operation()) throw new Error('Unexpected status or response shape.');
    results.push({ name, passed: true });
    console.log('PASS', name);
  } catch (error) {
    results.push({ name, passed: false, reason: error.name === 'TimeoutError' ? 'Request timed out.' : 'Unexpected response or request failure.' });
    console.log('FAIL', name);
  }
}
const jsonHeaders = { 'Content-Type': 'application/json' };
const missingId = randomUUID();
let photo;
try {
  await check('List rejects missing restaurant', async () => (await request('list', { context: null })).status === 400);
  await check('List rejects blank restaurant', async () => (await request('list', { context: '  ' })).status === 400);
  await check('Empty isolated restaurant returns array', async () => {
    const r = await request('list'); return r.status === 200 && Array.isArray(r.value) && r.value.length === 0;
  });
  for (const [op, method] of [['detail', 'GET'], ['update', 'PUT'], ['delete', 'DELETE']]) {
    await check(`${op} rejects missing context`, async () => (await request(op, { method, context: null, id: missingId, body: method === 'PUT' ? JSON.stringify(metadata) : undefined, headers: jsonHeaders })).status === 400);
    await check(`${op} missing record returns 404`, async () => (await request(op, { method, id: missingId, body: method === 'PUT' ? JSON.stringify(metadata) : undefined, headers: jsonHeaders })).status === 404);
  }
  await check('Upload rejects missing restaurant', async () => (await request('upload', { method: 'POST', body: form({ context: null }) })).status === 400);
  await check('Upload rejects unsafe restaurant path', async () => {
    const body = form(); body.set('restaurantId', '../unsafe');
    return (await request('upload', { method: 'POST', body })).status === 400;
  });
  await check('Upload rejects empty image', async () => (await request('upload', { method: 'POST', body: form({ bytes: Buffer.alloc(0) }) })).status === 415);
  await check('Upload rejects malformed metadata', async () => (await request('upload', { method: 'POST', body: form({ details: '{broken' }) })).status === 400);
  await check('Upload rejects blank name', async () => (await request('upload', { method: 'POST', body: form({ details: { ...metadata, dishName: '   ' } }) })).status === 400);
  await check('Upload rejects unsupported MIME', async () => (await request('upload', { method: 'POST', body: form({ bytes: Buffer.from('text file'), type: 'text/plain' }) })).status === 415);
  await check('Upload rejects disguised image bytes', async () => (await request('upload', { method: 'POST', body: form({ bytes: Buffer.from('not an image'), type: 'image/jpeg' }) })).status === 415);
  await check('Upload enforces 8 MiB on server', async () => {
    const large = Buffer.alloc(8 * 1024 * 1024 + 1); image.copy(large, 0, 0, 32);
    return (await request('upload', { method: 'POST', body: form({ bytes: large }) })).status === 413;
  });
  await check('Upload creates raw record', async () => {
    const r = await request('upload', { method: 'POST', body: form() }); photo = r.value;
    return r.status === 201 && photo?.restaurantId === restaurantId && photo.dishName === metadata.dishName && typeof photo.fileSizeKB === 'number';
  });
  if (!photo?.id || !owned.has(photo.id)) throw new Error('Cannot continue CRUD without created fixture.');
  await check('Image loads directly from Blob', async () => {
    const r = await fetch(photo.fileLocator, { signal: AbortSignal.timeout(15000) });
    return r.ok && Buffer.from(await r.arrayBuffer()).equals(image);
  });
  await check('List includes persisted upload', async () => (await request('list')).value?.some(p => p.id === photo.id && p.restaurantId === restaurantId));
  await check('Detail returns correct record', async () => (await request('detail', { id: photo.id })).value?.id === photo.id);
  for (const [op, method] of [['detail', 'GET'], ['update', 'PUT'], ['delete', 'DELETE']]) {
    await check(`${op} cannot cross restaurant partition`, async () => (await request(op, { method, context: otherRestaurant, id: photo.id, body: method === 'PUT' ? JSON.stringify(metadata) : undefined, headers: jsonHeaders })).status === 404);
  }
  await check('Edit rejects whitespace-only name', async () => (await request('update', { method: 'PUT', id: photo.id, body: JSON.stringify({ ...metadata, dishName: '  ' }), headers: jsonHeaders })).status === 400);
  await check('Edit rejects dish without dish category', async () => (await request('update', { method: 'PUT', id: photo.id, body: JSON.stringify({ ...metadata, dishCategory: null }), headers: jsonHeaders })).status === 400);
  await check('Edit rejects excessive tags', async () => (await request('update', { method: 'PUT', id: photo.id, body: JSON.stringify({ ...metadata, tags: Array(11).fill('tag') }), headers: jsonHeaders })).status === 400);
  await check('Edit preserves immutable fields', async () => {
    const r = await request('update', { method: 'PUT', id: photo.id, headers: jsonHeaders, body: JSON.stringify({ ...metadata, dishName: 'Edited verification dish', id: randomUUID(), restaurantId: otherRestaurant, filePath: '/wrong', fileLocator: 'https://example.com/wrong', userId: 'changed', uploadedAt: 'changed' }) });
    return r.status === 200 && r.value?.dishName === 'Edited verification dish' && ['id', 'restaurantId', 'filePath', 'fileLocator', 'userId', 'uploadedAt', 'contentType', 'fileSizeKB'].every(k => r.value[k] === photo[k]);
  });
  await check('Independent read sees persisted edit', async () => (await request('detail', { id: photo.id })).value?.dishName === 'Edited verification dish');
  await check('Delete returns 204 without body', async () => {
    const r = await request('delete', { method: 'DELETE', id: photo.id });
    if (r.status === 204) owned.delete(photo.id);
    return r.status === 204 && r.value === null;
  });
  await check('Deleted record returns 404', async () => (await request('detail', { id: photo.id })).status === 404);
  await check('Deleted Blob no longer publicly exists', async () => (await fetch(photo.fileLocator, { signal: AbortSignal.timeout(15000), cache: 'no-store' })).status === 404);
  await check('PNG upload and delete succeed', async () => {
    const r = await request('upload', { method: 'POST', body: form({ bytes: png, type: 'image/png', details: { ...metadata, category: 'menu', dishCategory: null } }) });
    if (r.status !== 201 || !r.value?.id) return false;
    const file = await fetch(r.value.fileLocator, { signal: AbortSignal.timeout(15000) });
    const correct = file.ok && Buffer.from(await file.arrayBuffer()).equals(png) && r.value.contentType === 'image/png' && r.value.dishCategory === null;
    const removed = await request('delete', { method: 'DELETE', id: r.value.id });
    if (removed.status === 204) owned.delete(r.value.id);
    return correct && removed.status === 204;
  });
  await check('Isolated list is empty after cleanup', async () => {
    const r = await request('list'); return r.status === 200 && Array.isArray(r.value) && r.value.length === 0;
  });
} catch {
  console.log('Remaining checks stopped because fixture creation failed.');
} finally {
  for (const id of owned) {
    try { const r = await request('delete', { method: 'DELETE', id }); if ([204, 404].includes(r.status)) owned.delete(id); } catch { /* Record unresolved cleanup below. */ }
  }
  const output = path.join(root, 'evidence/local/live-regression.json');
  await mkdir(path.dirname(output), { recursive: true });
  const report = { verifiedAt: new Date().toISOString(), passed: results.filter(r => r.passed).length, total: results.length, unresolvedCleanup: owned.size, results };
  await writeFile(output, JSON.stringify(report, null, 2) + '\n');
  console.log(`Live regression: ${report.passed}/${report.total}; unresolved cleanup: ${owned.size}.`);
  if (results.some(r => !r.passed) || owned.size || !photo?.id) process.exitCode = 1;
}
