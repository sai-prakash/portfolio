import { preload } from 'react-dom';

const font = new URL('../node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2', import.meta.url);

/** Asks for the text font together with the page, instead of after the stylesheet. */
export default function FirstPaint() {
  preload(font.pathname.replace(/^.*(?=\/_next\/)/, ''), { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  return null;
}
