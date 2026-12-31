'use client';
import { useEffect } from 'react';
/** Ties the marked words to the answer, wherever the layout has put them. */
export default function Thread() {
  useEffect(() => {
    const b = document.querySelector<HTMLElement>('.bench')!, tie = () => {
      const box = b.getBoundingClientRect(), a = b.querySelector('mark[data-on]')!.getBoundingClientRect(), z = b.querySelector('.bench-side li[data-now]')!.getBoundingClientRect(), under = z.top > a.bottom + 20, x0 = a.right - box.left + 1, y0 = a.bottom - 2 - box.top, x1 = (under ? z.left + z.width * 0.5 : z.left) - box.left, y1 = (under ? z.top : z.top + z.height / 2) - box.top;
      b.querySelector('.bench-thread path')!.setAttribute('d', under ? `M${x0} ${y0}C${x0 + 30} ${y0 + 4} ${x1} ${y0 + 10} ${x1} ${y1}` : `M${x0} ${y0}C${x1 - 30} ${y0 + 8} ${x1 - 44} ${y0 - 10} ${x1 - 40} ${(y0 + y1) / 2}C${x1 - 37} ${y1 + 24} ${x1 - 24} ${y1} ${x1} ${y1}`);
    }; const o = new ResizeObserver(tie); o.observe(b); document.fonts.ready.then(tie); return () => o.disconnect();
  }, []);
  return null;
}
