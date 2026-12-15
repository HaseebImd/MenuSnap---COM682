const assetRoot = './public/images/demo/';
const imageMetadata = {
  "layer-cake.jpg": {
    "width": 1200,
    "height": 1800,
    "fileSizeKB": 309.46
  },
  "garden-salad.jpg": {
    "width": 1200,
    "height": 800,
    "fileSizeKB": 229.69
  },
  "paneer.jpg": {
    "width": 1200,
    "height": 1600,
    "fileSizeKB": 401.86
  },
  "sample-menu.png": {
    "width": 1000,
    "height": 1400,
    "fileSizeKB": 69.98
  },
  "curry-rice.jpg": {
    "width": 1200,
    "height": 800,
    "fileSizeKB": 220.49
  },
  "lemonade.jpg": {
    "width": 1200,
    "height": 1500,
    "fileSizeKB": 148.89
  }
};
export const demoRestaurant = Object.freeze({ id: 'rest-demo', name: 'Spice Garden' });

function photo(id, name, file, category, dishCategory, caption, tags, altText, credit) {
  return {
    id, ...imageMetadata[file], restaurantId: demoRestaurant.id, userId: 'demo-owner', userName: 'Spice Garden (demo)',
    fileName: file, fileLocator: assetRoot + file, filePath: `demo/${file}`,
    contentType: file.endsWith('.png') ? 'image/png' : 'image/jpeg',
    category, ...(dishCategory ? { dishCategory } : {}), dishName: name, caption, tags, altText,
    uploadedAt: '2026-11-10T12:00:00Z', updatedAt: '2026-11-10T12:00:00Z',
    ...(credit ? { credit } : {}),
  };
}

// Illustrative records and captions, not an actual restaurant's menu or dietary advice.
export const demoPhotos = [
  photo('demo-curry', 'Spiced curry & rice', 'curry-rice.jpg', 'dish', 'main',
    'Warming spices, fluffy rice and flatbread. A little comfort from our kitchen.', ['warming', 'spiced', 'rice'],
    'A bowl of curry alongside yellow rice and flatbread.',
    { author: 'LOLA AZIZADA', url: 'https://unsplash.com/photos/LxkWpGMEwlM', provider: 'Unsplash' }),
  photo('demo-salad', 'Garden salad', 'garden-salad.jpg', 'dish', 'starter',
    'Fresh greens, avocado and chickpeas, with a bright finish.', ['fresh', 'greens', 'avocado'],
    'Colourful salad with leafy greens, avocado and chickpeas in a bowl.',
    { author: 'Anna Pelzer', url: 'https://unsplash.com/photos/IGfIGP5ONV0', provider: 'Unsplash' }),
  photo('demo-cake', 'Layered chocolate cake', 'layer-cake.jpg', 'dish', 'dessert',
    'Layers of chocolate, a soft crumb and a moment to slow down.', ['chocolate', 'sweet', 'cake'],
    'A layered cake with chocolate topping.',
    { author: 'Anthony Espinosa', url: 'https://unsplash.com/photos/6iqpLKqeaE0', provider: 'Unsplash' }),
  photo('demo-menu', 'The Spice Garden menu', 'sample-menu.png', 'menu', null,
    'An original sample menu. Open the full page for a closer look.', ['menu', 'kitchen', 'dishes'],
    'Spice Garden sample menu listing a salad, curry, paneer, chocolate cake and lemonade.',
    { author: 'MenuSnap coursework', provider: 'Original demo document' }),
  photo('demo-paneer', 'Paneer masala', 'paneer.jpg', 'dish', 'main',
    'Paneer in a rich, gently spiced sauce. Made for a leisurely lunch.', ['paneer', 'masala', 'spiced'],
    'A pan of paneer in a rich curry sauce.',
    { author: 'Vimal Venugopal', url: 'https://unsplash.com/photos/0aoa87mpy18', provider: 'Unsplash' }),
  photo('demo-lemonade', 'Fresh lemonade', 'lemonade.jpg', 'drink', null,
    'Bright citrus over ice. A refreshing companion for your next meal.', ['citrus', 'lemon', 'refreshing'],
    'A glass of lemonade with a lemon slice on a cutting board.',
    { author: 'Shreevardhan Iyer', url: 'https://unsplash.com/photos/0V5tbnNdKHA', provider: 'Unsplash' }),
];
