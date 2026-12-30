/* Correcting the AI's answer is the one decision this site remembers for the visit. The kolam carries it as its largest dot. */
const KEY = 'visit:corrected';
export const corrected = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };
export const correct = () => { try { sessionStorage.setItem(KEY, '1'); } catch { /* the kolam just won't show it */ } };
