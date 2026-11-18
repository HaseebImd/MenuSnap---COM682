async function pendingOperation() {
  throw new Error('Mock photo operations will be implemented in Modules 03–04.');
}

export function createMockPhotoService() {
  return Object.freeze({
    mode: 'mock',
    listPhotos: pendingOperation,
    getPhoto: pendingOperation,
    uploadPhoto: pendingOperation,
    updatePhoto: pendingOperation,
    deletePhoto: pendingOperation,
  });
}
