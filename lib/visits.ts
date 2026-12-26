/* What people do on this site, so I can see what helps and what doesn't. The rules it follows are written out on /privacy.
   Nothing is stored on a visitor's device, and nothing is recorded, unless they say yes. */
import { track as count } from '@vercel/analytics';
import type { PostHog } from 'posthog-js';

const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN, HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST;
/** False until the site has an account to send to. Then nothing loads and nobody is asked anything. */
export const measured = Boolean(TOKEN && HOST);
export const storedIn = HOST?.includes('//eu.') ? 'the EU' : 'the US';

type Facts = Record<string, string | number | boolean>;
export type Choice = 'off' | 'pending' | 'granted' | 'denied';
const OFF = 'visits-off', CHANGED = 'visits:changed';
let tool: PostHog | null = null, waiting: [string, Facts][] = [], started = false, code = '';

/** A link in a job application can end in ?for=some-code. Anything that isn't a short plain code is ignored. */
export function codeIn(search: string) { const c = new URLSearchParams(search).get('for')?.toLowerCase() ?? ''; return /^[a-z0-9][a-z0-9-]{1,39}$/.test(c) ? c : ''; }
/** Where a link goes, without the text of an email or a query. */
export function placeOf(href: string, here: string) {
  try {
    const to = new URL(href, here);
    if (to.protocol === 'mailto:') return 'email';
    if (to.pathname.endsWith('.pdf')) return 'cv';
    return to.origin === new URL(here).origin ? to.pathname + to.hash : to.hostname.replace(/^www\./, '');
  } catch { return 'unknown'; }
}
const asked = () => { const n = navigator as Navigator & { globalPrivacyControl?: boolean }; return n.doNotTrack === '1' || n.globalPrivacyControl === true; };
const off = () => { try { return localStorage.getItem(OFF) === '1'; } catch { return false; } };

/** Record that something happened. Never pass anything a visitor typed. */
export function track(name: string, facts: Facts = {}) {
  try { count(name, facts); } catch { /* counting is optional */ }
  if (measured && !/^(cta_|cv_)/.test(name)) send(name, facts);
}
/** For my own dashboard only. */
export function send(name: string, facts: Facts = {}) {
  if (tool) tool.capture(name, facts); else if (measured && waiting.length < 60) waiting.push([name, facts]);
}

export async function start() {
  if (started || !measured) return; started = true;
  if (off() || asked()) { waiting = []; return; }
  code = codeIn(location.search);
  const { default: posthog } = await import('posthog-js');
  posthog.init(TOKEN!, {
    api_host: HOST, defaults: '2026-08-30',
    // Until someone says yes, a visit is counted without cookies, storage or recording.
    cookieless_mode: 'on_reject', opt_out_capturing_by_default: true, opt_out_capturing_persistence_type: 'localStorage', consent_persistence_name: 'visit-choice', respect_dnt: true, person_profiles: 'never',
    // Links can carry text from a pasted job ad, so clicks are described by Visits.tsx and not collected in bulk.
    autocapture: false, capture_heatmaps: true, capture_exceptions: true, capture_performance: false, disable_surveys: true, advanced_disable_feature_flags: true,
    session_recording: { maskAllInputs: true, blockClass: 'ph-no-capture' },
    before_send: (e) => { if (e && code) e.properties.application = code; return e; },
  });
  tool = posthog; for (const [n, f] of waiting) posthog.capture(n, f); waiting = []; changed();
}
const changed = () => dispatchEvent(new Event(CHANGED));
export const onChoice = (fn: () => void) => { addEventListener(CHANGED, fn); return () => removeEventListener(CHANGED, fn); };
export function choice(): Choice { return !measured || off() || asked() || !tool ? 'off' : tool.get_explicit_consent_status(); }
export function choose(yes: boolean) { if (!tool) return; if (yes) tool.opt_in_capturing({ captureEventName: false }); else tool.opt_out_capturing(); changed(); }
/** Stop counting this browser altogether, or start again. */
export function leaveMeOut(out: boolean) {
  if (out && tool) tool.opt_out_capturing();
  try { if (out) localStorage.setItem(OFF, '1'); else localStorage.removeItem(OFF); } catch { /* private windows */ }
  location.reload();
}
export const leftOut = () => off() || asked();
