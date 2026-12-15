import { loadConfig } from './config.js';
import { createPhotoService } from './services/photo-service.js';
import { renderStartupError } from './components/startup-error.js';
import { renderAppShell } from './components/app-shell.js';

const root = document.querySelector('#app');
const splash = document.querySelector('#startup-splash');
// Count from navigation so module downloads also count toward the short intro.
const introReady = new Promise(resolve => setTimeout(resolve, Math.max(0, 1000 - performance.now())));

try {
  const config = await loadConfig();
  const service = createPhotoService(config);
  window.addEventListener('pagehide', event => { if (!event.persisted) service.dispose?.(); });
  const restaurantId = new URL(location.href).searchParams.get('restaurant') ?? config.restaurantId;
  renderAppShell(root, { config: { ...config, restaurantId }, service });
} catch (error) {
  renderStartupError(root, error);
} finally {
  await introReady;
  root.setAttribute('aria-busy', 'false');
  root.hidden = false;
  if (splash) {
    // Keep keyboard focus on the page when its temporary plate control disappears.
    if (splash.contains(document.activeElement)) document.activeElement.blur();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      splash.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 180,
        easing: 'ease-out',
        fill: 'forwards',
      });
      // Animation frames may pause in background tabs; never gate startup on them.
      await new Promise(resolve => setTimeout(resolve, 180));
    }
    splash.remove();
  }
}
