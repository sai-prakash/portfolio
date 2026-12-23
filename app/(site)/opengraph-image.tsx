import { ogImage, ogSize } from '@/components/og';
export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'Sai Prakash: Design systems and applied AI.';
export default function Image() {
  return ogImage('Design systems and applied AI.', 'Sai Prakash · Staff Design Engineer');
}
