import { createMockPhotoService } from './mock-photo-service.js';
import { createAzurePhotoService } from './azure-photo-service.js';

/**
 * Shared adapter surface:
 * listPhotos({ restaurantId, category?, search?, signal? }) -> PhotoRecord[]
 * getPhoto({ restaurantId, id, signal? }) -> PhotoRecord
 * uploadPhoto({ restaurantId, file, metadata, signal? }) -> PhotoRecord
 * updatePhoto({ restaurantId, id, metadata, signal? }) -> PhotoRecord
 * deletePhoto({ restaurantId, id, signal? }) -> void
 * Provisional multipart encoding and response contract: backend/contracts/photo-api.md.
 */
export function createPhotoService(config) {
  if (config.mode === 'mock') return createMockPhotoService();
  if (config.mode === 'azure') return createAzurePhotoService(config.azure);
  throw new Error('Unsupported photo service mode.');
}
