// Token colours for canvas drawings, kept up to date when the theme changes.
export function palette<K extends string>(names: Record<K, string>, changed: () => void) {
  const swatch = document.createElement('i'); swatch.hidden = true; document.body.append(swatch);
  const now = {} as Record<K, string>;
  const read = () => { for (const k in names) { swatch.style.color = `var(--${names[k]})`; now[k] = getComputedStyle(swatch).color; } };
  read();
  const again = () => { read(); changed(); }, watch = new MutationObserver(again), scheme = matchMedia('(prefers-color-scheme: dark)');
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); scheme.addEventListener('change', again);
  return { now, end: () => { watch.disconnect(); scheme.removeEventListener('change', again); swatch.remove(); } };
}
