import { plateOf } from '@/lib/plates';

/** A project's drawing, cut out so it sits on the page in both themes. Inside <picture>, React does not
    preload it, so pages that only link to a project never download its drawing. */
export default function Plate({ slug, sizes, lazy }: { slug: string; sizes: string; lazy?: boolean }) {
  const src = plateOf(slug);
  if (!src) return null;
  return (
    <picture className="plate">
      <img className="etching" src={src} srcSet={`${src.replace('.webp', '-s.webp')} 480w, ${src} 960w`} sizes={sizes} alt="" width="960" height="1200" loading={lazy ? 'lazy' : undefined} />
    </picture>
  );
}
