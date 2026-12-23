import type { ReactNode } from 'react';
import type { Status } from '@/lib/badge-release';

/** Version 2. The shape and the words carry the state; colour only repeats it. */
const SHAPE: Record<Status, ReactNode> = {
  info: <circle cx="6" cy="6" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />,
  success: <path d="M2 6.4 4.8 9 10 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  waiting: <path d="M6 2v4l2.6 1.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />,
  failed: <path d="m3 3 6 6m0-6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />,
  blocked: <path d="M2.5 6h7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />,
};

export default function StatusBadge({ status, children }: { status: Status; children: ReactNode }) {
  return <span className="status-badge" data-status={status}><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">{SHAPE[status]}</svg>{children}</span>;
}
