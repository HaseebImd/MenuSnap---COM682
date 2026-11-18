import { demoPhotos } from '../data/demo-photos.js';
import { filterPhotos } from './gallery-model.js';

function serviceError(message, status) { return Object.assign(new Error(message), { status }); }
function wait(milliseconds, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(signal.reason ?? new DOMException('Read cancelled', 'AbortError')); return; }
    const abort = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      reject(signal.reason ?? new DOMException('Read cancelled', 'AbortError'));
    };
    const timer = setTimeout(() => { signal?.removeEventListener('abort', abort); resolve(); }, milliseconds);
    signal?.addEventListener('abort', abort, { once: true });
  });
}
async function pendingOperation() { throw new Error('Mock write operations will be implemented in Module 04.'); }

// Optional inputs support isolated tests without public failure switches or global mutations.
export function createMockPhotoService({ records = demoPhotos, latencyMs = 220, failures = {} } = {}) {
  const photos = structuredClone(records);
  const remaining = { list: 0, detail: 0, ...failures };
  async function beforeRead(kind, restaurantId, signal) {
    if (typeof restaurantId !== 'string' || !restaurantId.trim()) throw serviceError('Restaurant context is required.', 400);
    await wait(latencyMs, signal);
    if (remaining[kind] > 0) {
      remaining[kind] -= 1;
      throw serviceError('The sample gallery could not be loaded. Please try again.', 503);
    }
  }
  return Object.freeze({
    mode: 'mock',
    async listPhotos({ restaurantId, category = 'All', search = '', signal } = {}) {
      await beforeRead('list', restaurantId, signal);
      return structuredClone(filterPhotos(photos.filter((photo) => photo.restaurantId === restaurantId), { category, search }));
    },
    async getPhoto({ restaurantId, id, signal } = {}) {
      await beforeRead('detail', restaurantId, signal);
      const photo = photos.find((item) => item.id === id && item.restaurantId === restaurantId);
      if (!photo) throw serviceError('This photo is no longer available.', 404);
      return structuredClone(photo);
    },
    uploadPhoto: pendingOperation,
    updatePhoto: pendingOperation,
    deletePhoto: pendingOperation,
  });
}
