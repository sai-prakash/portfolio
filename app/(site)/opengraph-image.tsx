import { ogImage, ogSize } from '@/components/og';
export const size = ogSize;
export const contentType = 'image/png';
export const alt = 'Sai Prakash: I build tools that help people check AI’s work.';
export default function Image() {
  return ogImage('I build tools that help people check AI’s work.', 'Sai Prakash · Staff Design Engineer');
}
