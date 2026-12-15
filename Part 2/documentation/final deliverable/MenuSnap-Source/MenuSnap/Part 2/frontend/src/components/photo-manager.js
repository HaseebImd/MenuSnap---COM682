import { createDialog } from './dialog.js';
import { validatePhotoFile, validateMetadata } from '../services/photo-validation.js';

export function createPhotoManager({ service, restaurantId, gallery, notifier, fallback }) {
  const mock = service.mode !== 'azure';
  let active;
  function open(photo, trigger, deleting = false) {
    active?.destroy();
    const form = document.createElement('form');
    form.noValidate = true;
    form.innerHTML = deleting ? `<p data-delete-name></p><p class="field-hint">${mock ? 'This removes the photo from this demo session.' : 'This permanently removes the photo and its stored record.'}</p>` : `
      ${photo ? '' : '<label class="upload-zone">Choose or drop a JPEG / PNG<input type="file" name="file" accept="image/jpeg,image/png"><span>Up to 8 MiB</span></label><img class="upload-preview" alt="Selected photo preview" hidden>'}
      <div class="form-field"><label>Name<input name="dishName" maxlength="100" required></label></div>
      <div class="form-row"><div class="form-field"><label>Photo type<select name="category"><option value="dish">Dish</option><option value="menu">Menu</option><option value="drink">Drink</option></select></label></div><div class="form-field"><label>Dish category<select name="dishCategory"><option value="main">Main</option><option value="starter">Starter</option><option value="dessert">Dessert</option></select></label></div></div>
      <div class="form-field"><label>Caption<textarea name="caption" maxlength="1000" rows="3"></textarea></label></div><div class="form-field"><label>Tags, separated by commas<input name="tags" maxlength="310"></label></div>`;
    form.insertAdjacentHTML('beforeend', '<p class="form-error" role="alert" tabindex="-1" hidden></p><div class="dialog-actions"><button type="button" class="button button--secondary" data-cancel>Cancel</button><button class="button button--primary" type="submit"></button></div>');
    const submit = form.querySelector('[type=submit]');
    const label = deleting ? 'Delete photo' : photo ? 'Save changes' : 'Upload photo';
    submit.textContent = label;
    const error = form.querySelector('.form-error');
    let file, previewUrl, busy = false, selection = 0, alive = true;
    const controller = new AbortController();
    const dialog = createDialog({ title: deleting ? 'Remove this photo?' : photo ? 'A little refresh.' : 'Share something delicious.', description: mock ? 'Staff demo · session only · resets on page reload' : 'Staff demo · no authentication · changes are saved to Azure', content: form, panel: !deleting });
    active = dialog;
    if (photo && deleting) form.querySelector('[data-delete-name]').textContent = photo.dishName;
    else if (photo) for (const key of ['dishName','caption','category','dishCategory','tags']) form.elements[key].value = key === 'tags' ? photo.tags?.join(', ') ?? '' : photo[key] ?? '';
    function showError(message) { error.textContent = message; error.hidden = false; error.focus(); }
    async function selectFile(candidate) {
      if (busy) return;
      const generation = ++selection;
      file = null;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = null;
      const preview = form.querySelector('.upload-preview'); preview.hidden = true;
      try {
        await validatePhotoFile(candidate);
        const url = URL.createObjectURL(candidate);
        const image = new Image(); image.src = url;
        try { await image.decode(); } catch { URL.revokeObjectURL(url); throw new Error('This image cannot be opened. Choose another file.'); }
        if (!alive || generation !== selection) { URL.revokeObjectURL(url); return; }
        previewUrl = url; preview.src = url; preview.hidden = false; file = candidate; error.hidden = true;
      } catch (problem) { if (alive && generation === selection) showError(problem.message); }
    }
    if (!photo) {
      form.elements.file.addEventListener('change', () => selectFile(form.elements.file.files[0]));
      const zone = form.querySelector('.upload-zone');
      zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('is-dragging'); });
      zone.addEventListener('dragleave', () => zone.classList.remove('is-dragging'));
      zone.addEventListener('drop', e => { e.preventDefault(); zone.classList.remove('is-dragging'); selectFile(e.dataTransfer.files[0]); });
    }
    if (!deleting) {
      const sync = () => { form.elements.dishCategory.disabled = busy || form.elements.category.value !== 'dish'; };
      form.elements.category.addEventListener('change', sync); sync();
    }
    form.querySelector('[data-cancel]').addEventListener('click', dialog.close);
    dialog.element.addEventListener('menusnap:closed', () => {
      alive = false; selection++; controller.abort();
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      dialog.destroy(); if (active === dialog) active = null;
    }, { once: true });
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (busy) return;
      try {
        const metadata = deleting ? null : validateMetadata(Object.fromEntries(new FormData(form)));
        if (!photo && !file) throw new Error('Choose a valid JPEG or PNG image first.');
        busy = true; error.hidden = true;
        for (const field of form.querySelectorAll('input,select,textarea,button[type=submit]')) field.disabled = true;
        submit.setAttribute('aria-busy','true'); submit.textContent = 'Working…';
        const args = { restaurantId, id: photo?.id, metadata, file, signal: controller.signal };
        if (deleting) await service.deletePhoto(args);
        else if (photo) await service.updatePhoto(args);
        else await service.uploadPhoto(args);
        if (!alive) return;
        dialog.close();
        notifier.show(mock
          ? deleting ? 'Photo deleted from this session.' : photo ? 'Photo updated in this session.' : 'Photo added to this session. Clear filters if it is not visible.'
          : deleting ? 'Photo deleted.' : photo ? 'Photo changes saved.' : 'Photo uploaded. Clear filters if it is not visible.');
        await gallery.reload(); fallback?.focus();
      } catch (problem) {
        if (alive && !controller.signal.aborted) showError(problem.message || 'The change could not be saved. Please try again.');
      } finally {
        busy = false;
        if (alive) {
          for (const field of form.querySelectorAll('input,select,textarea,button[type=submit]')) field.disabled = false;
          if (!deleting) form.elements.dishCategory.disabled = form.elements.category.value !== 'dish';
          submit.removeAttribute('aria-busy'); submit.textContent = label;
        }
      }
    });
    dialog.open(trigger);
  }
  return { upload: trigger => open(null, trigger), edit: (photo, trigger) => open(photo, trigger), delete: (photo, trigger) => open(photo, trigger, true), destroy: () => active?.destroy() };
}
