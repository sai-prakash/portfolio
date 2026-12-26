import Link from 'next/link';
import { says, spoken } from '@/lib/story';
import { site } from '@/lib/site';
import Story from './Story';

/** The film with its words and its ending, for any page that offers it. */
export default function MyStory({ portrait }: { portrait?: boolean }) {
  return <Story says={says} words={spoken()} portrait={portrait} end={<>
    <p className="tale-where">What’s next</p>
    <h2>Maybe we find out together</h2>
    <p>I open complicated things, so a child or a grandparent won’t have to. I’m looking for a team that builds AI products or design systems. What should we open first?</p>
    <div className="row"><Link className="btn" href="/hire#time">Suggest a call</Link><a className="btn ghost" href={`mailto:${site.email}`}>Email me</a></div>
    <p className="tale-note">This isn’t a video. Your browser drew every frame.</p>
  </>} />;
}
