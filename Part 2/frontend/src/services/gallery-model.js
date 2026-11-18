export const trustedPhotoUrls = new Set();
export const categories = Object.freeze(['All', 'Menu', 'Starters', 'Mains', 'Desserts', 'Drinks']);
const dishCategories = { Starters: 'starter', Mains: 'main', Desserts: 'dessert' };

export function normalizeSearch(value = '') {
  return String(value).normalize('NFKC').toLocaleLowerCase('en').trim().replace(/\s+/g, ' ');
}

export function filterPhotos(records, { category = 'All', search = '' } = {}) {
  const terms = normalizeSearch(search).split(' ').filter(Boolean);
  return records.filter((photo) => {
    const matchesCategory = category === 'All'
      || (category === 'Menu' && photo.category === 'menu')
      || (category === 'Drinks' && photo.category === 'drink')
      || (dishCategories[category] && photo.category === 'dish' && photo.dishCategory === dishCategories[category]);
    if (!matchesCategory) return false;
    const searchable = normalizeSearch([photo.dishName, photo.caption, ...(Array.isArray(photo.tags) ? photo.tags : [])].filter(Boolean).join(' '));
    return terms.every((term) => searchable.includes(term));
  });
}

export function categoryLabel(photo) {
  if (photo.category === 'menu') return 'Menu';
  if (photo.category === 'drink') return 'Drink';
  return { starter: 'Starter', main: 'Main', dessert: 'Dessert' }[photo.dishCategory] ?? 'Dish';
}

export function safeImageUrl(value, baseUrl) {
  if (trustedPhotoUrls.has(value)) return value;
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const base = new URL(baseUrl);
    const url = new URL(value, base);
    if (url.username || url.password) return null;
    if (url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === base.origin)) return url.href;
  } catch { /* Invalid URLs render a fallback, never executable content. */ }
  return null;
}

export function safeCreditUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
