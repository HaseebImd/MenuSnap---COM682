import { loadConfig } from './config.js';
import { createPhotoService } from './services/photo-service.js';
import { renderStartupError } from './components/startup-error.js';
import { renderAppShell } from './components/app-shell.js';

const root = document.querySelector('#app');

try {
  const config = await loadConfig();
  createPhotoService(config);
  renderAppShell(root, { config });
} catch (error) {
  renderStartupError(root, error);
} finally {
  root.setAttribute('aria-busy', 'false');
}
