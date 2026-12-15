export const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
export function validateMetadata(value) {
  const dishName = String(value?.dishName ?? '').trim();
  const caption = String(value?.caption ?? '').trim();
  const category = value?.category;
  if (!dishName || dishName.length > 100) throw new Error('Enter a photo name of 1–100 characters.');
  if (caption.length > 1000) throw new Error('Keep the caption within 1000 characters.');
  if (!['dish','menu','drink'].includes(category)) throw new Error('Choose a valid photo type.');
  if (category === 'dish' && !['starter','main','dessert'].includes(value.dishCategory)) throw new Error('Choose a dish category.');
  const tags = (Array.isArray(value.tags) ? value.tags : String(value.tags ?? '').split(',')).map(t => String(t).trim()).filter(Boolean);
  if (tags.length > 10 || tags.some(t => t.length > 30)) throw new Error('Use up to 10 tags, each at most 30 characters.');
  return { dishName, caption, category, dishCategory: category === 'dish' ? value.dishCategory : null, tags: [...new Set(tags)] };
}
export async function validatePhotoFile(file, maxBytes = MAX_PHOTO_BYTES) {
  if (!file || !['image/jpeg','image/png'].includes(file.type)) throw new Error('Choose a JPEG or PNG image.');
  if (!file.size || file.size > maxBytes) throw new Error('Choose a non-empty image no larger than 8 MiB.');
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const valid = file.type === 'image/png' ? [137,80,78,71,13,10,26,10].every((b,i) => bytes[i] === b) : bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (!valid) throw new Error('This file is not a valid JPEG or PNG image.');
}
