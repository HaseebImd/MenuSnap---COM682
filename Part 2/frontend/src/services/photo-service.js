import { createMockPhotoService } from './mock-photo-service.js';
import { createAzurePhotoService } from './azure-photo-service.js';

/**
 * Adapter surface for upcoming modules:
 * listPhotos({ restaurantId, category?, search?, signal? }) -> PhotoRecord[]
 * getPhoto({ restaurantId, id, signal? }) -> PhotoRecord
 * uploadPhoto({ restaurantId, file, metadata, signal? }) -> PhotoRecord
 * updatePhoto({ restaurantId, id, metadata, signal? }) -> PhotoRecord
 * deletePhoto({ restaurantId, id, signal? }) -> void
 * Payload encoding and exact backend responses are finalised in Module 05.
 */
export function createPhotoService(config) {
  if (config.mode === 'mock') return createMockPhotoService();
  if (config.mode === 'azure') return createAzurePhotoService(config.azure);
  throw new Error('Unsupported photo service mode.');
}
