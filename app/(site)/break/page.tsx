import Break from '@/components/home/Break';
import { pageMetadata } from '@/lib/page-metadata';
import '../engineering.css';

export const metadata = pageMetadata('/break', 'Break this page', 'Tilt the page, fade the headline or shrink the button. The page measures itself and puts it right.');

export default function BreakPage() {
  return <div className="wrap engineer"><Break><p>A design check, running on itself</p><h1>This page<br />checks itself</h1></Break></div>;
}
