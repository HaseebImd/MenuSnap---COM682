import test from 'node:test';
import assert from 'node:assert/strict';
import { createAzurePhotoService } from '../../frontend/src/services/azure-photo-service.js';

const restaurantId = 'rest-demo';
const metadata = { dishName: 'New dish', caption: 'Fresh', category: 'dish', dishCategory: 'main', tags: ['new'] };
const record = { ...metadata, id: 'photo-1', restaurantId, fileLocator: 'https://images.example/photo.jpg' };
const endpoints = Object.fromEntries(['upload', 'list', 'detail', 'update', 'delete'].map(key => [key, `https://api.example/${key}?api-version=1&sig=secret%2Bvalue`]));
const config = { endpoints };
const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
function fixture(responder, options = {}) {
  const calls = [];
  const service = createAzurePhotoService(config, { ...options, fetchImpl: async (url, init) => {
    calls.push({ url: new URL(url), init });
    return responder(url, init);
  } });
  return { service, calls };
}

test('Azure reads preserve signed callback parameters and scope restaurant/id', async () => {
  const { service, calls } = fixture(url => jsonResponse(new URL(url).pathname === '/list' ? [record] : record));
  assert.deepEqual(await service.listPhotos({ restaurantId }), [record]);
  assert.deepEqual(await service.getPhoto({ restaurantId, id: record.id }), record);
  for (const call of calls) {
    assert.equal(call.url.searchParams.get('sig'), 'secret+value');
    assert.equal(call.url.searchParams.get('api-version'), '1');
    assert.equal(call.url.searchParams.get('restaurantId'), restaurantId);
    assert.equal(call.init.method, 'GET');
  }
  assert.equal(calls[1].url.searchParams.get('id'), record.id);
});

test('Azure upload sends multipart file/context/allowlisted JSON metadata', async () => {
  const { service, calls } = fixture(() => jsonResponse(record, 201));
  const file = new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], 'test.png', { type: 'image/png' });
  assert.deepEqual(await service.uploadPhoto({ restaurantId, file, metadata: { ...metadata, id: 'evil', filePath: 'evil' } }), record);
  assert.equal(calls.length, 1);
  const { init } = calls[0];
  assert.equal(init.method, 'POST');
  assert.ok(init.body instanceof FormData);
  assert.equal(init.body.get('restaurantId'), restaurantId);
  assert.equal(init.body.get('file').name, 'test.png');
  assert.deepEqual(JSON.parse(init.body.get('metadata')), metadata);
  assert.equal(new Headers(init.headers).has('Content-Type'), false, 'browser must generate the multipart boundary');
});

test('Azure update excludes immutable fields and delete consumes no JSON', async () => {
  const { service, calls } = fixture((_url, init) => init.method === 'DELETE' ? new Response(null, { status: 204 }) : jsonResponse(record));
  await service.updatePhoto({ restaurantId, id: record.id, metadata: { ...metadata, id: 'evil', fileLocator: 'evil', uploadedAt: 'evil' } });
  assert.equal(calls[0].init.method, 'PUT');
  assert.deepEqual(JSON.parse(calls[0].init.body), metadata);
  assert.equal(new Headers(calls[0].init.headers).get('Content-Type'), 'application/json');
  assert.equal(await service.deletePhoto({ restaurantId, id: record.id }), undefined);
  assert.equal(calls[1].init.method, 'DELETE');
});

test('Azure rejects malformed or mismatched response data', async () => {
  for (const body of [{ photos: [record] }, [{ ...record, restaurantId: 'other' }], [null]]) {
    const { service } = fixture(() => jsonResponse(body));
    await assert.rejects(service.listPhotos({ restaurantId }));
  }
  for (const body of [{ ...record, id: 'other' }, { ...record, restaurantId: 'other' }]) {
    const { service } = fixture(() => jsonResponse(body));
    await assert.rejects(service.getPhoto({ restaurantId, id: record.id }));
  }
});

test('Azure HTTP and network errors hide callback secrets and never retry', async () => {
  for (const status of [400, 404, 413, 415, 429, 500, 503]) {
    const { service, calls } = fixture(() => jsonResponse({ error: { message: endpoints.list } }, status));
    await assert.rejects(service.listPhotos({ restaurantId }), error => {
      assert.equal(error.status, status);
      assert.doesNotMatch(error.message, /secret|api\.example|sig=/);
      return true;
    });
    assert.equal(calls.length, 1);
  }
  const { service, calls } = fixture(() => { throw new Error(endpoints.list); });
  await assert.rejects(service.listPhotos({ restaurantId }), error => {
    assert.doesNotMatch(error.message, /secret|api\.example|sig=/);
    return true;
  });
  assert.equal(calls.length, 1);
});

test('Azure abort and timeout cancel requests without retrying', async () => {
  const pending = (_url, { signal }) => new Promise((_resolve, reject) => {
    if (signal.aborted) reject(signal.reason);
    else signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  });
  const aborted = fixture(pending);
  const controller = new AbortController();
  const read = aborted.service.listPhotos({ restaurantId, signal: controller.signal });
  controller.abort();
  await assert.rejects(read, { name: 'AbortError' });
  assert.equal(aborted.calls.length, 1);
  const timed = fixture(pending, { timeoutMs: 10 });
  await assert.rejects(timed.service.listPhotos({ restaurantId }), error => {
    assert.equal(error.name, 'TimeoutError');
    return true;
  });
  assert.equal(timed.calls.length, 1);
});
