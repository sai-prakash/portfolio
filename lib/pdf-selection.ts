// Word boxes from the fictional PDF, measured once in PDF points, origin top left.
export type Point = { x: number; y: number };
export type Mode = 'text' | 'box';
type Word = [number, number, number, number, string];
export const words: Word[] = [
  [76,146.38,132.01,165.77,"Invoicing"],
  [76,167.31,96.22,184.65,"The"],
  [99.47,167.31,141.35,184.65,"supplier"],
  [144.6,167.31,164.83,184.65,"will"],
  [168.08,167.31,194.08,184.65,"issue"],
  [197.33,167.31,216.1,184.65,"one"],
  [219.35,167.31,257.62,184.65,"invoice"],
  [260.87,167.31,276.03,184.65,"for"],
  [279.28,167.31,303.1,184.65,"each"],
  [306.35,167.31,352.2,184.65,"delivery."],
  [355.45,167.31,381.44,184.65,"Each"],
  [384.69,167.31,422.96,184.65,"invoice"],
  [76,184.31,101.28,201.65,"must"],
  [104.53,184.31,131.98,201.65,"show"],
  [135.23,184.31,151.11,201.65,"the"],
  [154.36,184.31,181.79,201.65,"order"],
  [185.04,184.31,224.76,201.65,"number"],
  [228.01,184.31,246.78,201.65,"and"],
  [250.03,184.31,271.69,201.65,"date"],
  [274.94,184.31,285.77,201.65,"of"],
  [289.02,184.31,334.87,201.65,"delivery."],
  [76,229.38,128.88,248.77,"Payment"],
  [132.38,229.38,166.58,248.77,"terms"],
  [76,250.31,121.5,267.65,"Payment"],
  [124.75,250.31,147.14,267.65,"falls"],
  [150.39,250.31,169.16,267.65,"due"],
  [172.41,250.31,205.64,267.65,"within"],
  [208.89,250.31,221.89,267.65,"30"],
  [225.14,250.31,248.97,267.65,"days"],
  [252.22,250.31,263.04,267.65,"of"],
  [266.29,250.31,301.67,267.65,"receipt"],
  [304.92,250.31,315.75,267.65,"of"],
  [319,250.31,324.77,267.65,"a"],
  [328.02,250.31,354.02,267.65,"valid"],
  [357.27,250.31,398.79,267.65,"invoice."],
  [402.04,250.31,422.26,267.65,"The"],
  [76,267.31,105.6,284.65,"buyer"],
  [108.85,267.31,129.08,284.65,"will"],
  [132.33,267.31,151.1,284.65,"pay"],
  [154.35,267.31,170.24,284.65,"the"],
  [173.49,267.31,213.19,284.65,"balance"],
  [216.44,267.31,229.44,284.65,"by"],
  [232.69,267.31,257.96,284.65,"bank"],
  [261.21,267.31,304.16,284.65,"transfer."],
  [76,312.38,126.54,331.77,"Delivery"],
  [130.04,312.38,175.13,331.77,"records"],
  [76,333.31,96.22,350.65,"The"],
  [99.47,333.31,141.35,350.65,"supplier"],
  [144.6,333.31,169.89,350.65,"must"],
  [173.14,333.31,197.68,350.65,"keep"],
  [200.93,333.31,224.75,350.65,"each"],
  [228,333.31,270.6,350.65,"delivery"],
  [273.85,333.31,307.05,350.65,"record"],
  [310.3,333.31,325.46,350.65,"for"],
  [328.71,333.31,341.71,350.65,"60"],
  [344.96,333.31,368.79,350.65,"days"],
  [372.04,333.31,390.81,350.65,"and"],
  [394.06,333.31,421.49,350.65,"share"],
  [76,350.31,81.77,367.65,"a"],
  [85.02,350.31,110.29,367.65,"copy"],
  [113.54,350.31,136.66,367.65,"with"],
  [139.91,350.31,155.79,367.65,"the"],
  [159.04,350.31,188.65,367.65,"buyer"],
  [191.9,350.31,204.9,367.65,"on"],
  [208.15,350.31,248.94,367.65,"request."],
  [76,395.38,127.34,414.77,"Disputes"],
  [76,416.31,96.22,433.65,"The"],
  [99.47,416.31,129.07,433.65,"buyer"],
  [132.32,416.31,157.6,433.65,"must"],
  [160.85,416.31,201.29,433.65,"identify"],
  [204.54,416.31,220.43,433.65,"the"],
  [223.68,416.31,267.74,433.65,"disputed"],
  [270.99,416.31,294.1,433.65,"item"],
  [297.35,416.31,307.47,433.65,"in"],
  [310.72,416.31,351.52,433.65,"writing."],
  [354.77,416.31,371.39,433.65,"All"],
  [76,433.31,133.06,450.65,"undisputed"],
  [136.31,433.31,176.01,450.65,"charges"],
  [179.26,433.31,215.36,450.65,"remain"],
  [218.61,433.31,259.04,450.65,"payable"],
  [262.29,433.31,291.89,450.65,"under"],
  [295.14,433.31,327.63,450.65,"clause"],
  [330.88,433.31,350.38,450.65,"4.2."],
];

export function toPage(x: number, y: number, rect: { left: number; top: number; width: number; height: number }): Point {
  return { x: (x - rect.left) * 460 / rect.width, y: (y - rect.top) * 550 / rect.height };
}

function nearest(p: Point) {
  let best = -1, distance = Infinity;
  words.forEach(([x, y, r, b], i) => {
    const d = Math.hypot(Math.max(x - p.x, 0, p.x - r), 2 * Math.max(y - p.y, 0, p.y - b));
    if (d < distance) { best = i; distance = d; }
  });
  return { best, distance };
}

export function selectWords(mode: Mode, start: Point, end: Point) {
  const x = Math.min(start.x, end.x), y = Math.min(start.y, end.y);
  const width = Math.abs(end.x - start.x), height = Math.abs(end.y - start.y);
  const tap = Math.hypot(width, height) < 5;
  let picked: Word[];
  if (mode === 'box' && !tap) {
    picked = words.filter(([l, t, r, b]) =>
      (l+r)/2 >= x && (l+r)/2 <= x+width && (t+b)/2 >= y && (t+b)/2 <= y+height);
  } else {
    // A short horizontal drag can graze the line below the target.
    const sameLine = height <= 21 && width >= 30;
    const mid = y + height / 2;
    const a = nearest(sameLine ? { x:start.x, y:mid } : start);
    const b = nearest(sameLine ? { x:end.x, y:mid } : end);
    const lo = Math.min(a.best,b.best), hi = Math.max(a.best,b.best);
    picked = a.distance > 18 || b.distance > 32 ? [] : words.slice(lo,hi+1);
    if (tap && picked.length) {
      const n = words[lo][4] === 'days' ? lo-1 : lo;
      if (n >= 0 && words[n+1]?.[4] === 'days') picked = words.slice(n,n+2);
    }
  }
  const text = picked.map(w => w[4]).join(' ');
  const amounts = picked.filter(w => /^(30|60)$/.test(w[4]));
  const value = amounts.length === 1 ? amounts[0][4] + ' days' : null;
  return { picked, text, value, box: mode === 'box' && !tap ? { x,y,width,height } : null };
}
