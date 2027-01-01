import { notFound } from 'next/navigation';

/* Any address the site doesn't have gets the site's own missing page, inside its header and footer. */
export default function Missing() {
  notFound();
}
