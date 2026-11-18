import { icon } from './icons.js';
let sequence = 0;

/** Native modal semantics contain focus and make the background inert. */
export function createDialog({ title, description, content, panel = false }) {
  const id = `menusnap-dialog-${++sequence}`;
  const dialog = document.createElement('dialog');
  dialog.className = `dialog${panel ? ' dialog--panel' : ''}`;
  dialog.setAttribute('aria-labelledby', `${id}-title`);
  dialog.setAttribute('aria-describedby', `${id}-description`);
  dialog.innerHTML = `<div class="dialog__header"><span class="eyebrow">MENUSNAP</span><button class="icon-button" type="button" data-close aria-label="Close dialog" autofocus>${icon('close')}</button></div><h2 id="${id}-title"></h2><p class="dialog__description" id="${id}-description"></p><div class="dialog__body"></div>`;
  dialog.querySelector('h2').textContent = title;
  dialog.querySelector('.dialog__description').textContent = description;
  dialog.querySelector('.dialog__body').append(content);
  document.body.append(dialog);
  let opener;
  let active = false;
  // Native close events can wait for rendering in background tabs. Finalise UI closes
  // synchronously, and retain the native listener for external/native closure paths.
  function finaliseClose() {
    if (!active || dialog.open) return;
    active = false;
    if (!document.querySelector('dialog:modal')) {
      document.body.classList.remove('modal-open');
      if (opener?.isConnected) opener.focus();
    }
    dialog.dispatchEvent(new Event('menusnap:closed'));
  }
  function close() { if (dialog.open) dialog.close(); finaliseClose(); }
  dialog.querySelector('[data-close]').addEventListener('click', close);
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button, input, select, textarea, a[href], [tabindex]')]
      .filter((node) => !node.disabled && node.tabIndex >= 0 && node.getClientRects().length);
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });
  dialog.addEventListener('click', (event) => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) close();
  });
  dialog.addEventListener('close', finaliseClose);
  return {
    element: dialog,
    open(trigger = document.activeElement) {
      if (dialog.open) return;
      opener = trigger;
      dialog.showModal();
      active = true;
      document.body.classList.add('modal-open');
    },
    close,
    destroy() { close(); dialog.remove(); },
  };
}
