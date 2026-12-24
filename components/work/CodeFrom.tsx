import { readSource } from './source';
import Lines from './Lines';
import './work.css';

/* A short piece of real code in a case study: <CodeFrom file="lib/lint.ts" name="applyFixes" caption="" /> */
export default function CodeFrom({ file, name, caption }: { file: string; name: string; caption?: string }) {
  const s = readSource(file, name.split(/,\s*/));
  return (
    <figure className="code-from">
      <pre tabIndex={0} aria-label={`Code from ${file}`}><Lines code={s.code} /></pre>
      <figcaption>{caption} <a href={s.href}>{file}</a></figcaption>
    </figure>
  );
}
