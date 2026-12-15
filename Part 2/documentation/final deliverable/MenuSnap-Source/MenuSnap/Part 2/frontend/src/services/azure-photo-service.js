import { validateMetadata, validatePhotoFile } from './photo-validation.js';
import { filterPhotos } from './gallery-model.js';

const operations = ['upload', 'list', 'detail', 'update', 'delete'];
const localErrors = new WeakSet();
function serviceError(message, status = 0) {
  const error = Object.assign(new Error(message), { status });
  localErrors.add(error);
  return error;
}
function httpError(status) {
  const messages = {
    400: 'Check the photo details and try again.',
    401: 'Access to the photo service was denied.',
    403: 'Access to the photo service was denied.',
    404: 'This photo is no longer available.',
    413: 'The image is too large for the photo service.',
    415: 'Choose a supported JPEG or PNG image.',
    429: 'The photo service is busy. Please try again later.',
  };
  return serviceError(messages[status] || 'The photo service could not complete the request. Please try again.', status);
}

// Callback URLs are sensitive: never include them or raw server errors in messages.
export function createAzurePhotoService({ endpoints } = {}, { fetchImpl = globalThis.fetch, timeoutMs = 30000 } = {}) {
  const urls = {};
  for (const operation of operations) {
    let url;
    try { url = new URL(endpoints?.[operation]); } catch { /* Report only the operation. */ }
    if (!url || url.protocol !== 'https:' || url.username || url.password || url.hash) {
      throw new Error(`Azure ${operation} endpoint must be a valid HTTPS callback URL.`);
    }
    urls[operation] = url.href;
  }
  if (typeof fetchImpl !== 'function' || !Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error('The photo service request configuration is invalid.');
  }
  function context(restaurantId, id, requireId = false) {
    if (typeof restaurantId !== 'string' || !restaurantId.trim()) throw serviceError('Restaurant context is required.', 400);
    if (requireId && (typeof id !== 'string' || !id.trim())) throw serviceError('A photo ID is required.', 400);
    return restaurantId.trim();
  }
  function record(value, restaurantId, id) {
    if (!value || typeof value !== 'object' || Array.isArray(value) || typeof value.id !== 'string' || !value.id || value.restaurantId !== restaurantId || (id !== undefined && value.id !== id)) {
      throw serviceError('The photo service returned an invalid response.', 502);
    }
    return value;
  }
  async function request(operation, { restaurantId, id, signal, method = 'GET', body, headers, status = 200 }) {
    signal?.throwIfAborted();
    const url = new URL(urls[operation]);
    url.searchParams.set('restaurantId', restaurantId);
    if (id !== undefined) url.searchParams.set('id', id);
    const controller = new AbortController();
    let timedOut = false;
    const abort = () => controller.abort(signal.reason);
    signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
    try {
      const response = await fetchImpl(url.href, { method, body, headers, signal: controller.signal, credentials: 'omit', cache: 'no-store', redirect: 'error', referrerPolicy: 'no-referrer' });
      if (!response.ok) throw httpError(response.status);
      if (response.status !== status) throw serviceError('The photo service returned an unexpected response.', 502);
      if (status === 204) return undefined;
      let value;
      try { value = await response.json(); } catch { throw serviceError('The photo service returned an invalid response.', 502); }
      if (controller.signal.aborted) throw controller.signal.reason;
      return value;
    } catch (error) {
      if (signal?.aborted) throw signal.reason ?? new DOMException('Request cancelled', 'AbortError');
      if (timedOut) throw Object.assign(serviceError('The photo service request timed out. Please try again.'), { name: 'TimeoutError' });
      if (localErrors.has(error)) throw error;
      throw serviceError('The photo service could not be reached. Check your connection and try again.');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  }
  return Object.freeze({
    mode: 'azure',
    async listPhotos({ restaurantId, category = 'All', search = '', signal } = {}) {
      restaurantId = context(restaurantId);
      const values = await request('list', { restaurantId, signal });
      if (!Array.isArray(values)) throw serviceError('The photo service returned an invalid response.', 502);
      return filterPhotos(values.map(value => record(value, restaurantId)), { category, search });
    },
    async getPhoto({ restaurantId, id, signal } = {}) {
      restaurantId = context(restaurantId, id, true);
      return record(await request('detail', { restaurantId, id, signal }), restaurantId, id);
    },
    async uploadPhoto({ restaurantId, file, metadata, signal } = {}) {
      restaurantId = context(restaurantId);
      signal?.throwIfAborted();
      const clean = validateMetadata(metadata);
      await validatePhotoFile(file);
      signal?.throwIfAborted();
      const body = new FormData();
      body.append('file', file, file.name);
      body.append('restaurantId', restaurantId);
      body.append('metadata', JSON.stringify(clean));
      return record(await request('upload', { restaurantId, signal, method: 'POST', body, status: 201 }), restaurantId);
    },
    async updatePhoto({ restaurantId, id, metadata, signal } = {}) {
      restaurantId = context(restaurantId, id, true);
      const body = JSON.stringify(validateMetadata(metadata));
      return record(await request('update', { restaurantId, id, signal, method: 'PUT', body, headers: { 'Content-Type': 'application/json' } }), restaurantId, id);
    },
    async deletePhoto({ restaurantId, id, signal } = {}) {
      restaurantId = context(restaurantId, id, true);
      await request('delete', { restaurantId, id, signal, method: 'DELETE', status: 204 });
    },
  });
}
