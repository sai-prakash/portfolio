import { inBengaluru, slots } from './times';
import { site } from './site';

/** Starts that suit both people, in the visitor's own time zone: a different hour on each of the next three days. */
export const starts = () => slots(Date.now(), (t) => -new Date(t).getTimezoneOffset()).map((d, i) => d[i % d.length].at);
export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const time = (at: number) => new Date(at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const label = (at: number) => `${new Date(at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })} · ${time(at)}`;
const long = (at: number) => new Date(at).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
/** An email that asks for a call. Anything else someone wants to say goes under it. */
export const callMail = (at: number, more = '') => `mailto:${site.email}?subject=${encodeURIComponent('A call with Sai')}&body=${encodeURIComponent(`Hi Sai,\n\nWould a 30-minute call work on ${long(at)} at ${time(at)} (${zone()})? That is ${inBengaluru(at)} for you in Bengaluru.\n\n${more}`)}`;
