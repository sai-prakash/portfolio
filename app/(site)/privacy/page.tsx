import Link from 'next/link';
import { pageMetadata } from '@/lib/page-metadata';
import YourChoice from '@/components/visits/YourChoice';
import { measured, storedIn } from '@/lib/visits';
import { site } from '@/lib/site';

export const metadata = pageMetadata('/privacy', 'Privacy: what this site notices', 'What Sai Prakash’s site counts, what it records only if you agree, and how to switch both off.');

export default function PrivacyPage() {
  return (
    <div className="wrap page-head page-end">
      <h1>What this site notices</h1>
      <p>I use it to see what helps people and what confuses them. I don’t sell it, and I don’t use it for ads.</p>
      {measured && <YourChoice />}
      <section className="block" aria-labelledby="always">
        <h2 id="always">On every visit</h2>
        <p>The site counts which pages are opened, which buttons are pressed and how fast pages load. It doesn’t put cookies on your device for this{measured ? ', and it doesn’t keep your IP address. PostHog turns the address into an anonymous code that changes every day, so one visit isn’t counted twice' : ''}.</p>
        {measured && <p>If your browser asks sites not to track you, PostHog doesn’t load at all.</p>}
      </section>
      {measured && <section className="block" aria-labelledby="yes">
        <h2 id="yes">Only if you say yes</h2>
        <p>I can replay how a visit went: where someone scrolled, clicked or got stuck. It also shows a rough location, such as a city. What you type is hidden, and so is any job description you paste. Your browser stores a small ID so your pages stay together. Recordings are deleted after 30 days.</p>
      </section>}
      {measured && <section className="block" aria-labelledby="apply">
        <h2 id="apply">Links in my job applications</h2>
        <p>A link I send with an application may end in a short code, like <code>?for=berlin-1</code>. It tells me that the link was opened and which pages were useful. It doesn’t tell me who opened it. Delete the code from the address and the site works just the same.</p>
      </section>}
      <section className="block" aria-labelledby="stays">
        <h2 id="stays">What stays with you</h2>
        <p>Your questions and any job description you paste are read in your browser and never sent to me. If you say what you do, that’s kept until you close the tab.</p>
        <p>The trail you leave on the stone, where you moved, pressed and selected words, is saved in your browser and never sent to me. “Sweep it clean”, near the end of a page, deletes that page’s trail. If you change what the site is made of, or turn its sound on, your browser remembers that too.</p>
        <p>Your browser also works out which parts you stopped at and for how long, to draw your kolam. If you correct the AI’s answer in an example, the open tab remembers that too, and it becomes the largest dot. That lives in the open page and is gone when you leave. Your browser remembers the names of the last few forms, so you get a new one each time. The picture and the film are made on your device. I only see them if you send them. If you use “Say hello”, the draft names your kolam’s form and nothing else about your visit.</p>
      </section>
      <section className="block" aria-labelledby="eyes">
        <h2 id="eyes">The eye experiment</h2>
        <p>The <Link href="/eyes">eye experiment</Link> only uses your camera after you press the button there and your browser asks you. The picture is read on your device, frame by frame, and is never saved or sent. The result disappears when you close it. I only see it if you email it to me.</p>
      </section>
      <section className="block" aria-labelledby="who">
        <h2 id="who">Who handles it</h2>
        <p>I run this site myself. {measured ? `PostHog stores the visit data in ${storedIn}, and Vercel` : 'Vercel'} hosts the site and counts page views. To ask a question, or to have something deleted, email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      </section>
    </div>
  );
}
