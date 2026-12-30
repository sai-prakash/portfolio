// Shows where a scene's yellow dot is, so only one of them is lit at a time.
export const tellDot = ({ visit }: { visit: Element | null }) => {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('[data-here]').forEach((e) => { if (e !== visit) e.removeAttribute('data-here'); }); visit?.setAttribute('data-here', '');
};
