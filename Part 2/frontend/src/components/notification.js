import { icon } from './icons.js';
export function createNotifier() {
  const region = document.createElement('div');
  region.className = 'notifications';
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');
  document.body.append(region);
  let timer;
  return {
    show(message) {
      clearTimeout(timer);
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.innerHTML = `${icon('check')}<span></span>`;
      toast.querySelector('span').textContent = message;
      region.replaceChildren(toast);
      timer = setTimeout(() => region.replaceChildren(), 4500);
    },
    destroy() { clearTimeout(timer); region.remove(); },
  };
}
