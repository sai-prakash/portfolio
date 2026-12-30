import './apps.css';

/* Three things the prototype could do, redrawn from the list of what it contained. Not screenshots: the
   delivery, the layout and most of the words are made up. The screen counts are real. */
const ROLES = [['Driver', 17, true], ['Transporter', 10, true], ['Warehouse operator', 25, true], ['Terminal manager', 37, false], ['Quality expert', 12, false]] as const;

export default function Apps() {
  return (
    <figure className="ap">
      <div className="ap-three">
        <section aria-label="On the road">
          <p className="ap-when">On the road</p>
          <div className="ap-screen">
            <p className="ap-title">Trip to the customer</p>
            <svg viewBox="0 0 240 190" role="img" aria-label="A route from the terminal to the customer, with an alert two thirds of the way along">
              <path className="ap-road" d="M0 62h240M0 138h240M52 0v190M150 0v190M205 0v190" />
              <path className="ap-left" d="M150 100V62h55V26" />
              <path className="ap-trip" d="M24 164h28v-26h98v-38" />
              <circle cx="24" cy="164" r="7" /><circle className="ap-to" cx="205" cy="26" r="7" />
              <path className="ap-alert" d="M150 78l19 33h-38z" /><path className="ap-bang" d="M150 90v10M150 104v2" />
            </svg>
            <p className="ap-mark"><b>Stopped for 20 minutes</b><span>The transporter can see this too</span></p>
          </div>
          <p>A trip map, with an alert when something happens on the way.</p>
        </section>
        <section aria-label="At the gate">
          <p className="ap-when">At the gate</p>
          <div className="ap-screen">
            <p className="ap-title">Problem with this delivery</p>
            <ol><li><b>Truck arrived</b><span>09:40</span></li><li><b>Fuel looks cloudy</b><span>Customer, 09:52</span></li><li><b>No problem on the road</b><span>Driver, 09:58</span></li><li data-next><b>Next: transporter</b><span>The truck has to wait</span></li></ol>
          </div>
          <p>One timeline for a dispute. Everyone sees the same lines.</p>
        </section>
        <section aria-label="With busy hands">
          <p className="ap-when">With busy hands</p>
          <div className="ap-screen">
            <p className="ap-title">Say what happened</p>
            <div className="ap-chat">
              <p lang="hi">ईंधन साफ़ नहीं है</p><p className="ap-me" lang="en">The fuel isn’t clear</p>
              <p>Shall I report a problem with this delivery?</p>
            </div>
            <div className="ap-talk"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3" /></svg>Speak or type</div>
          </div>
          <p>A chatbot and voice entry. Some later screens were in Hindi.</p>
        </section>
      </div>
      <table>
        <caption>Screens I designed for each role</caption>
        <tbody>{ROLES.map(([who, n, pilot]) => <tr key={who}><th scope="row">{who}</th><td><i aria-hidden="true" style={{ width: `calc((100% - 3rem) * ${n / 37})` }} />{n}</td><td>{pilot ? 'Planned for the pilot' : ''}</td></tr>)}</tbody>
      </table>
      <figcaption>The three screens are redrawn for this site. They aren’t screenshots, and the delivery, layout and words are made up. The numbers count the screens in my prototype files.</figcaption>
    </figure>
  );
}
