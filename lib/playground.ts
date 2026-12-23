// The playground's tiny design system, the checks that grade agent output, and prepared examples
// for browsers without WebGPU. Kept dependency-free so it can be unit-tested or reused.

export type UINode = { type: string; props?: Record<string, unknown>; children?: UINode[] | string };

// One description of every component. The prompt, the published JSON and the checks below all read it,
// so what an agent is told and what it is graded on cannot drift apart.
type Prop = { oneOf?: readonly (string | number)[]; required?: boolean };
export const SPEC: Record<string, { use: string; props: Record<string, Prop>; children: string | null }> = {
  Stack: { use: 'Vertical layout.', props: {}, children: 'nodes' },
  Row: { use: 'Horizontal layout.', props: {}, children: 'nodes' },
  Card: { use: 'A surface that groups content.', props: {}, children: 'nodes' },
  Heading: { use: '', props: { level: { oneOf: [1, 2, 3] } }, children: 'text' },
  Text: { use: '', props: { tone: { oneOf: ['default', 'muted'] } }, children: 'text' },
  Button: { use: '', props: { variant: { oneOf: ['primary', 'secondary'] } }, children: 'text, a short verb phrase' },
  TextField: { use: '', props: { label: { required: true }, type: { oneOf: ['text', 'email', 'number'] }, placeholder: {} }, children: null },
  Stat: { use: '', props: { label: { required: true }, value: { required: true } }, children: null },
  Badge: { use: '', props: { tone: { oneOf: ['info', 'success', 'warning', 'danger'] } }, children: 'text' },
};

const describe = ({ use, props, children }: (typeof SPEC)[string]) => {
  const list = Object.entries(props).map(([name, p]) => `${name} (${p.oneOf ? p.oneOf.map((v) => JSON.stringify(v)).join(' | ') : p.required ? 'required text' : 'text'})`);
  return [use, `props: ${list.join(', ') || 'none'}.`, children && `children: ${children}.`].filter(Boolean).join(' ');
};
export const COMPONENTS: Record<string, string> = Object.fromEntries(Object.entries(SPEC).map(([name, spec]) => [name, describe(spec)]));

/** Props the component doesn't have, and values it doesn't accept. Missing labels have their own check. */
export function propProblems(node: UINode): string[] {
  const spec = Object.hasOwn(SPEC, node.type) ? SPEC[node.type] : null;
  if (!spec) return [];
  return Object.entries(node.props ?? {}).flatMap(([name, value]) => {
    const prop = Object.hasOwn(spec.props, name) ? spec.props[name] : null;
    if (!prop) return [`${node.type} has no “${name}” prop`];
    return prop.oneOf && !prop.oneOf.some((v) => String(v) === String(value)) ? [`${node.type} ${name} can’t be “${value}”`] : [];
  });
}

export const SYSTEM_PROMPT = `You build user interfaces as JSON using ONLY this design system.
Components:
${Object.entries(COMPONENTS).map(([k, v]) => `- ${k}: ${v}`).join('\n')}
Rules: use only these components and only the listed prop values. Never use colours, hex codes, pixel sizes or HTML tags.
Every TextField needs a label. Use at most one primary Button. Start with a Heading level 1. Button text is a specific action like "Approve payment".
Reply with JSON only, shaped as {"type":"Stack","children":[...]} where every node is {"type", "props", "children"}.`;

export type Check = { id: string; name: string; ok: boolean; detail: string };

function walk(n: UINode, f: (n: UINode) => void) {
  f(n);
  if (Array.isArray(n.children)) n.children.forEach((c) => c && typeof c === 'object' && walk(c, f));
}
const textOf = (n: UINode) => (typeof n.children === 'string' ? n.children : '');

export function runChecks(root: UINode): Check[] {
  const nodes: UINode[] = [];
  walk(root, (n) => nodes.push(n));
  const unknown = nodes.filter((n) => !Object.hasOwn(COMPONENTS, n.type)).map((n) => n.type);
  const raw = nodes.flatMap((n) => Object.values(n.props ?? {}).map(String)).filter((v) => /#[0-9a-f]{3,8}\b|rgb\(|\d+px/i.test(v));
  const badProp = nodes.flatMap(propProblems);
  const fields = nodes.filter((n) => n.type === 'TextField');
  const unlabelled = fields.filter((n) => !String(n.props?.label ?? '').trim());
  const primaries = nodes.filter((n) => n.type === 'Button' && (n.props?.variant ?? 'primary') === 'primary');
  const headings = nodes.filter((n) => n.type === 'Heading').map((n) => Number(n.props?.level ?? 1));
  const skips = headings.some((l, i) => i > 0 && l - headings[i - 1] > 1);
  const vague = nodes.filter((n) => n.type === 'Button').map(textOf).filter((t) => /^(ok|submit|click here|go|button|yes|continue)$/i.test(t.trim()) || t.trim().split(/\s+/).length > 5 || !t.trim());

  return [
    { id: 'components', name: 'Uses system components', ok: unknown.length === 0, detail: unknown.length ? `Not in the system: ${[...new Set(unknown)].join(', ')}` : 'Every node is a system component.' },
    { id: 'tokens', name: 'Uses system values', ok: raw.length === 0 && badProp.length === 0, detail: raw.length ? `Raw values: ${raw.slice(0, 3).join(', ')}` : badProp.length ? `${badProp.slice(0, 2).join('. ')}.` : 'No hard-coded values, and every prop exists.' },
    { id: 'labels', name: 'Every field has a label', ok: unlabelled.length === 0, detail: fields.length ? (unlabelled.length ? `${unlabelled.length} field(s) without a label` : `${fields.length} field(s), all labelled`) : 'No fields to check.' },
    { id: 'primary', name: 'At most one primary action', ok: primaries.length <= 1, detail: `${primaries.length} primary button(s)` },
    { id: 'headings', name: 'Headings start at 1 and don’t skip', ok: headings.length > 0 && headings[0] === 1 && !skips, detail: headings.length ? `Levels: ${headings.join(', ')}` : 'No heading' },
    { id: 'actions', name: 'Buttons say what they do', ok: vague.length === 0, detail: vague.length ? `Vague: “${vague[0] || '(empty)'}”` : 'Every button names its action.' },
  ];
}

export function feedbackFor(checks: Check[]) {
  const failed = checks.filter((c) => !c.ok);
  return `Your JSON failed these checks. Fix them and reply with the full corrected JSON only:\n${failed.map((c) => `- ${c.name}: ${c.detail}`).join('\n')}`;
}

export function parseUI(text: string): UINode | null {
  try {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    const obj = JSON.parse(text.slice(start, end + 1));
    let count = 0;
    function valid(node: UINode, depth: number): boolean {
      if (!node || typeof node !== 'object' || typeof node.type !== 'string' || !node.type.trim() || depth > 15 || ++count > 300) return false;
      const { props, children } = node;
      if (props !== undefined && (!props || typeof props !== 'object' || Array.isArray(props) ||
        Object.values(props).some(v => typeof v !== 'string' && typeof v !== 'number'))) return false;
      if (Array.isArray(children)) return children.every(c => valid(c, depth + 1));
      return children === undefined || typeof children === 'string';
    }
    return valid(obj, 0) ? obj : null;
  } catch {
    return null;
  }
}

// Prepared examples for browsers without WebGPU. Written to show the loop, graded live by the same checks.
export const PRESETS: { prompt: string; attempts: UINode[] }[] = [
  {
    prompt: 'A card to approve a payment, with a reference field',
    attempts: [
      { type: 'Stack', children: [
        { type: 'Heading', props: { level: 2 }, children: 'Approve payment' },
        { type: 'Card', children: [
          { type: 'Stat', props: { label: 'Amount', value: '€2,400.00' } },
          { type: 'TextField', props: { label: '', type: 'text', placeholder: 'Reference' } },
          { type: 'div', props: { style: 'background:#0a5bd3' }, children: 'Submit' },
          { type: 'Button', props: { variant: 'primary' }, children: 'Reject' },
        ] },
      ] },
      { type: 'Stack', children: [
        { type: 'Heading', props: { level: 1 }, children: 'Approve payment' },
        { type: 'Card', children: [
          { type: 'Stat', props: { label: 'Amount', value: '€2,400.00' } },
          { type: 'TextField', props: { label: 'Reference', type: 'text' } },
          { type: 'Row', children: [
            { type: 'Button', props: { variant: 'primary' }, children: 'Approve payment' },
            { type: 'Button', props: { variant: 'secondary' }, children: 'Reject payment' },
          ] },
        ] },
      ] },
    ],
  },
  {
    prompt: 'A newsletter sign-up for design engineers',
    attempts: [
      { type: 'Stack', children: [
        { type: 'Heading', props: { level: 1 }, children: 'Design engineering, monthly' },
        { type: 'Text', props: { tone: 'muted', color: '#888888' }, children: 'One email a month. No spam.' },
        { type: 'TextField', props: { type: 'email' } },
        { type: 'Button', props: { variant: 'primary' }, children: 'OK' },
      ] },
      { type: 'Stack', children: [
        { type: 'Heading', props: { level: 1 }, children: 'Design engineering, monthly' },
        { type: 'Text', props: { tone: 'muted' }, children: 'One email a month. No spam.' },
        { type: 'TextField', props: { label: 'Email address', type: 'email' } },
        { type: 'Button', props: { variant: 'primary' }, children: 'Subscribe' },
      ] },
    ],
  },
  {
    prompt: 'An account summary with balance, pending items and a status badge',
    attempts: [
      { type: 'Stack', children: [
        { type: 'Heading', props: { level: 1 }, children: 'Operating account' },
        { type: 'Heading', props: { level: 3 }, children: 'Today' },
        { type: 'Row', children: [
          { type: 'Stat', props: { label: 'Balance', value: '€184,220' } },
          { type: 'Stat', props: { label: 'Pending', value: '6' } },
        ] },
        { type: 'Badge', props: { tone: 'green' }, children: 'Healthy' },
        { type: 'Button', props: { variant: 'primary' }, children: 'View' },
        { type: 'Button', props: { variant: 'primary' }, children: 'Export' },
      ] },
      { type: 'Stack', children: [
        { type: 'Heading', props: { level: 1 }, children: 'Operating account' },
        { type: 'Heading', props: { level: 2 }, children: 'Today' },
        { type: 'Card', children: [
          { type: 'Row', children: [
            { type: 'Stat', props: { label: 'Balance', value: '€184,220' } },
            { type: 'Stat', props: { label: 'Pending', value: '6' } },
          ] },
          { type: 'Badge', props: { tone: 'success' }, children: 'Healthy' },
        ] },
        { type: 'Row', children: [
          { type: 'Button', props: { variant: 'primary' }, children: 'Review pending items' },
          { type: 'Button', props: { variant: 'secondary' }, children: 'Export statement' },
        ] },
      ] },
    ],
  },
];

// These contracts apply only to the three named scenarios. Never infer success
// for free-form prompts. Structural checks cannot prove keyboard behaviour.
export function taskChecks(root: UINode, prompt: string): Check[] {
  const scenario = PRESETS.findIndex(p => p.prompt === prompt.trim());
  if (scenario < 0) return [];
  const nodes: UINode[] = [];
  function collect(node: UINode) {
    nodes.push(node);
    if (['Stack','Row','Card'].includes(node.type) && Array.isArray(node.children)) node.children.forEach(collect);
  }
  collect(root);
  const matches = (type: string, re: RegExp) => nodes.some(n => n.type === type && re.test(textOf(n).trim()));
  const field = (re: RegExp, kind: string) => nodes.some(n => n.type === 'TextField' &&
    re.test(String(n.props?.label ?? '').trim()) && (n.props?.type ?? 'text') === kind);
  const stat = (re: RegExp) => nodes.some(n => n.type === 'Stat' && re.test(String(n.props?.label ?? '')) &&
    String(n.props?.value ?? '').trim().length > 0);
  const check = (id: string, name: string, ok: boolean): Check => ({
    id, name, ok, detail: ok ? 'Present in the preview.' : 'Missing or unrecognised. ' + name
  });
  switch (scenario) {
    case 0: return [
      check('reference', 'Include a text field labelled Reference.', field(/^(?:payment )?reference(?: number| id)?$/i, 'text')),
      check('approve', 'Include an Approve payment button.', matches('Button', /^approve(?: payment)?$/i))
    ];
    case 1: return [
      check('email', 'Include an email field labelled Email.', field(/^e-?mail(?: address)?$/i, 'email')),
      check('subscribe', 'Include a Subscribe button.', matches('Button', /^(subscribe|sign up|join)(?: (?:to |for )?(?:the )?newsletter)?$/i))
    ];
    default: return [
      check('balance', 'Show a balance with a value.', stat(/^(?:available |current |account )?balance$/i)),
      check('pending', 'Show pending items with a value.', stat(/^pending(?: items| transactions)?$/i)),
      check('badge', 'Show a status badge with text.', nodes.some(n => n.type === 'Badge' && !!textOf(n).trim()))
    ];
  }
}

export function paymentExample(reference: boolean, approve: boolean): UINode {
  const keep = (node: UINode): UINode => Array.isArray(node.children) ? {
    ...node, children: node.children.filter(c =>
      (reference || c.type !== 'TextField') &&
      (approve || c.type !== 'Button' || c.children !== 'Approve payment')).map(keep)
  } : node;
  return keep(PRESETS[0].attempts[1]);
}

// Each selector describes a concrete element of the prepared fixture. Keep this
// independent of the grader so changes to a matcher cannot change the test set.
const omissions = [
  { name: 'Payment', elements: [
    ['reference', 'TextField', 'Reference'], ['approve', 'Button', 'Approve payment']
  ] },
  { name: 'Newsletter', elements: [
    ['email', 'TextField', 'Email address'], ['subscribe', 'Button', 'Subscribe']
  ] },
  { name: 'Account', elements: [
    ['balance', 'Stat', 'Balance'], ['pending', 'Stat', 'Pending'], ['badge', 'Badge', 'Healthy']
  ] },
] as const;

export function controlStudy() {
  return omissions.map(({ name, elements }, index) => {
    const preset = PRESETS[index];
    const trials = Array.from({ length: 2 ** elements.length }, (_, mask) => {
      const removed = elements.filter((_, i) => mask & (1 << i));
      const trim = (node: UINode): UINode => !Array.isArray(node.children) ? node : {
        ...node,
        children: node.children.filter(c => !removed.some(([,type,label]) =>
          type === c.type && label === (c.props?.label ?? c.children)
        )).map(trim)
      };
      const ui = trim(preset.attempts[1]);
      const system = runChecks(ui);
      const task = taskChecks(ui, preset.prompt);
      return {
        missing: removed.map(([id]) => id), system, task,
        systemPass: system.every(check => check.ok),
        taskPass: task.length > 0 && task.every(check => check.ok)
      };
    });
    return { name, trials };
  });
}
