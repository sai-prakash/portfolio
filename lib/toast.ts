/** Shows a short message at the bottom of the screen. Read out by screen readers. */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent('sai:toast', { detail: message }));
}
