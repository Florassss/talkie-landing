const paletteButtons = [...document.querySelectorAll('[data-theme-choice]')];
function setTheme(theme) {
  if (!paletteButtons.some(button => button.dataset.themeChoice === theme)) return;
  document.documentElement.dataset.theme = theme;
  paletteButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme));
  });
  document.querySelectorAll('[data-palette-link]').forEach(link => {
    const url = new URL(link.href);
    url.searchParams.set('palette', theme);
    link.href = url.href;
  });
}
const palette = new URLSearchParams(window.location.search).get('palette');
setTheme(palette || document.documentElement.dataset.theme);
paletteButtons.forEach(button => button.addEventListener('click', () => setTheme(button.dataset.themeChoice)));
