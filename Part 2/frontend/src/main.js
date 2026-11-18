import { loadConfig } from './config.js';
import { createPhotoService } from './services/photo-service.js';
import { renderStartupError } from './components/startup-error.js';
import { renderAppShell } from './components/app-shell.js';

const root = document.querySelector('#app');

try {
  const config = await loadConfig();
  const service = createPhotoService(config);
  const restaurantId = new URL(location.href).searchParams.get('restaurant') ?? config.restaurantId;
  renderAppShell(root, { config: { ...config, restaurantId }, service });
} catch (error) {
  renderStartupError(root, error);
} finally {
  root.setAttribute('aria-busy', 'false');
}
