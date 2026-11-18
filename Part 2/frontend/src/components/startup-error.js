export function renderStartupError(root, error) {
  root.classList.add('startup-error');
  const title = document.createElement('h1');
  title.textContent = 'MenuSnap could not start';
  const message = document.createElement('p');
  message.setAttribute('role', 'alert');
  message.textContent = error.message;
  root.replaceChildren(title, message);
}
