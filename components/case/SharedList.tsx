/* Before: two people, two lists, and a conversation. Now: one list that every place reads. */
const Rows = ({ x, y, on }: { x: number; y: number; on: number[] }) => <>{[0, 1, 2].map((i) => <g key={i}>
  <path className="sl-row" d={`M${x + 22} ${y + i * 17}h${[58, 44, 52][i]}`} /><rect className={on.includes(i) ? 'sl-dot on' : 'sl-dot'} x={x + 4} y={y - 5 + i * 17} width="10" height="10" rx="5" />
</g>)}</>;
const Box = ({ x, y, w, h = 36, t }: { x: number; y: number; w: number; h?: number; t: string }) => <g><rect className="sl-box" x={x} y={y} width={w} height={h} rx="6" /><text className="sl-t" x={x + w / 2} y={y + h / 2 + 5.5}>{t}</text></g>;

export default function SharedList() {
  return (
    <div className="sl">
      <figure>
        <figcaption>Before</figcaption>
        <svg viewBox="0 0 340 250" role="img" aria-label="A designer and a developer each have a different list. Questions go back and forth between them: Looks wrong. Where? Which blue? Not sure.">
          <Box x={2} y={8} w={104} t="Designer" /><Box x={234} y={8} w={104} t="Developer" />
          <Rows x={8} y={68} on={[0]} /><Rows x={240} y={68} on={[2]} />
          {['Looks wrong', 'Where?', 'Which blue?', 'Not sure'].map((t, i) => <g key={t}>
            <path className="sl-go" d={i % 2 ? `M296 ${139 + i * 32}H52l7 -5m-7 5l7 5` : `M44 ${139 + i * 32}H288l-7 -5m7 5l-7 5`} />
            <text className="sl-t sl-say" x="170" y={133 + i * 32}>{t}</text>
          </g>)}
        </svg>
      </figure>
      <figure>
        <figcaption>Now</figcaption>
        <svg viewBox="0 0 340 250" role="img" aria-label="One shared list in the middle. Figma, code, AI agents, the live site, and iOS and Android all read it.">
          <path className="sl-go" d="M70 44V78H122M270 44V78H218M54 146V112H122M286 146V112H218M170 200V146" />
          <Box x={2} y={8} w={104} t="Figma" /><Box x={234} y={8} w={104} t="Code" />
          <Box x={2} y={146} w={104} t="AI agents" /><Box x={234} y={146} w={104} t="Live site" /><Box x={94} y={206} w={152} t="iOS and Android" />
          <rect className="sl-one" x="120" y="54" width="100" height="92" rx="8" />
          <text className="sl-t sl-on" x="170" y="77">One list</text>
          <Rows x={126} y={97} on={[0, 1, 2]} />
        </svg>
      </figure>
    </div>
  );
}
