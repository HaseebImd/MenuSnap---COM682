// Original inline UI icons; no external requests or dependencies.
const paths = {
  camera: '<path d="M14.5 5 13 3H7L5.5 5H2v13h18V5z"/><circle cx="11" cy="11" r="4"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  arrow: '<path d="M4 11h14m-5-5 5 5-5 5"/>',
  plus: '<path d="M11 4v14M4 11h14"/>',
  close: '<path d="m5 5 12 12M17 5 5 17"/>',
  grid: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="13" y="3" width="6" height="6" rx="1"/><rect x="3" y="13" width="6" height="6" rx="1"/><rect x="13" y="13" width="6" height="6" rx="1"/>',
  image: '<rect x="2" y="3" width="18" height="16" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 16 5-5 4 4 3-3 5 5"/>',
  leaf: '<path d="M18 3C5 2 1 10 6 16s15 0 12-13Z"/><path d="M4 20 15 7"/>',
  info: '<circle cx="11" cy="11" r="9"/><path d="M11 10v6M11 6v1"/>',
  check: '<path d="m5 11 4 4L18 6"/>',
  upload: '<path d="M11 15V3m-4 4 4-4 4 4M3 14v5h16v-5"/>',
};
export function icon(name) {
  return `<svg class="icon" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.image}</svg>`;
}
