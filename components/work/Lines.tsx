/* Code, one line at a time. `ran` holds snippets of the lines that decided what the visitor sees. */
export default function Lines({ code, ran = [] }: { code: string; ran?: string[] }) {
  let comment = false;
  return (
    <code>
      {code.split('\n').map((line, i) => {
        if (/^\s*\/\*/.test(line)) comment = true;
        const quiet = comment || /^\s*\/\//.test(line);
        if (/\*\/\s*$/.test(line)) comment = false;
        const on = ran.some((r) => line.includes(r));
        return <span key={i} className="work-line" data-ran={on || undefined} data-quiet={quiet || undefined}>{on && <span className="visually-hidden">This line ran: </span>}{line || ' '}{'\n'}</span>;
      })}
    </code>
  );
}
