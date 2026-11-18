const operations = ['upload', 'list', 'detail', 'update', 'delete'];

export function validateConfig(value) {
  if (!value || !['mock', 'azure'].includes(value.mode)) {
    throw new Error('Configuration mode must be "mock" or "azure".');
  }
  if (typeof value.restaurantId !== 'string' || !value.restaurantId.trim()) {
    throw new Error('Configuration needs a restaurantId.');
  }
  const endpoints = value.azure?.endpoints;
  if (!endpoints || operations.some((key) => typeof endpoints[key] !== 'string')) {
    throw new Error('Configuration needs all five Azure endpoint fields (empty strings are allowed in mock mode).');
  }
  if (value.mode === 'azure') {
    for (const key of operations) {
      let url;
      try { url = new URL(endpoints[key]); } catch { /* Reject without exposing the endpoint. */ }
      if (!url || url.protocol !== 'https:') {
        throw new Error(`Azure ${key} endpoint must be an HTTPS URL.`);
      }
    }
  }
  return Object.freeze({
    mode: value.mode,
    restaurantId: value.restaurantId.trim(),
    azure: Object.freeze({ endpoints: Object.freeze({ ...endpoints }) }),
  });
}

export async function loadConfig() {
  const response = await fetch(new URL('../public/config.json', import.meta.url), { cache: 'no-store' });
  if (!response.ok) throw new Error('Local configuration could not be loaded. Run npm run setup from Part 2.');
  return validateConfig(await response.json());
}
