import Link from 'next/link';
import { pageMetadata } from '@/lib/page-metadata';
import StartEyes from '@/components/eyes/StartEyes';

export const metadata = pageMetadata('/eyes', 'An eye experiment', 'See which parts of Sai Prakash’s home page your eyes stop at. It runs on your device, and only if you turn your camera on.');

export default function EyesPage() {
  return (
    <div className="wrap page-head page-end">
      <h1>What do your eyes stop at?</h1>
      <p>I decide what should catch your eye first. I’d like to know if it does. This experiment uses your camera to work out which parts of my home page you look at, and shows you the result.</p>
      <div className="row" style={{ marginTop: '1.2rem' }}><StartEyes /></div>
      <section className="block" aria-labelledby="how">
        <h2 id="how">It takes about 90 seconds</h2>
        <ol><li>Look at 13 dots, so it can learn how your eyes move.</li><li>Read my home page for up to a minute, as you normally would.</li><li>The camera turns off, and you see where you looked.</li></ol>
      </section>
      <section className="block" aria-labelledby="camera">
        <h2 id="camera">What happens to the camera picture</h2>
        <p>It never leaves your device. Each frame is used once to see which way your eyes are turned, and then it’s gone. Nothing is recorded or saved.</p>
        <p>I see nothing unless you press “Send it to Sai”. That opens an email with the seconds you spent on each part, and you can read or change it before you send it.</p>
        <p>You can stop at any time, and the camera goes off. Leaving the tab stops it too.</p>
      </section>
      <section className="block" aria-labelledby="limits">
        <h2 id="limits">What it can’t do</h2>
        <p>A normal camera can tell which part of a page you look at, but not which word. It works best on a laptop, with light on your face. On a phone, hold it still. Please take the result as a hint.</p>
        <p>Would you rather not? <Link href="/">The site</Link> is exactly the same without it.</p>
      </section>
    </div>
  );
}
