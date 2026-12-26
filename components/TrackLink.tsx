'use client';
import { track } from '@/lib/visits';
import type { AnchorHTMLAttributes } from 'react';

/** A link that counts how often it is used. */
export default function TrackLink({
  event,
  data,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { event: string; data?: Record<string, string> }) {
  return (
    <a
      {...props}
      onClick={(e) => {
        try {
          track(event, { ...data, href: props.href ?? '' });
        } catch {}
        props.onClick?.(e);
      }}
    />
  );
}
