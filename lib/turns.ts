/** Lets the page answer a tap or a scroll before the next piece of work. */
export const breathe = () => new Promise<void>((r) => setTimeout(r));
