// The site's design system as data. The :root blocks in app/(site)/globals.css carry the same values,
// and tests/tokens.test.mjs fails if they differ or if any stylesheet uses a value that isn't here.
// /system renders this file and /design-system.json serves it to agents.
export const colors = [
  { name: 'paper', light: '#FAF6EE', dark: '#191916', use: 'Page background' },
  { name: 'paper-2', light: '#F3EEE4', dark: '#22211D', use: 'Quiet surface' },
  { name: 'card', light: '#FFFCF6', dark: '#252521', use: 'Surface inside a demo' },
  { name: 'ink', light: '#151410', dark: '#FAF6EE', use: 'Text and lines that matter' },
  { name: 'ink-2', light: '#555148', dark: '#C4C1B7', use: 'Secondary text' },
  { name: 'line', light: '#D3CBBD', dark: '#47463F', use: 'Dividers and sketch lines, never text' },
  { name: 'field', light: '#CBC4B6', dark: '#545249', use: 'A sentence on the home page, seen from far away' },
  { name: 'indigo', light: '#151410', dark: '#FAF6EE', use: 'Links and focus. The same as ink, so colour is left for evidence' },
  { name: 'indigo-wash', light: '#ECE6DA', dark: '#302F29', use: 'Selected, quietly' },
  { name: 'haldi', light: '#FFC528', dark: '#FFC528', use: 'Evidence. The only colour on the page' },
  { name: 'haldi-wash', light: '#FFE588', dark: '#5A4A12', use: 'Behind evidence' },
  { name: 'kumkum', light: '#B3261E', dark: '#FF9A90', use: 'A failure inside a demo, with a word' },
  { name: 'kumkum-wash', light: '#F9E3E1', dark: '#4A2220', use: 'Behind a failure' },
  { name: 'pass', light: '#1B6E47', dark: '#74D3A2', use: 'A pass inside a demo, with a word' },
  { name: 'pass-wash', light: '#DFF0E6', dark: '#1B3B2C', use: 'Behind a pass' },
  { name: 'building', light: '#555148', dark: '#C4C1B7', use: 'Work in progress, with a word' },
] as const;

// Surfaces that keep their character in both themes: the night panels, and paper documents inside demos.
export const fixed = [
  { name: 'stock', light: '#FFFAF0', dark: '#FFFAF0', use: 'Engraved paper' },
  { name: 'night', light: '#151410', dark: '#2A2924', use: 'Panels that stay dark' },
  { name: 'shade', light: '#151410', dark: '#000000', use: 'What a shadow is made of' },
  { name: 'on-night', light: '#FFFFFF', dark: '#FFFFFF', use: 'Text on night' },
  { name: 'on-night-2', light: '#CFCABE', dark: '#CFCABE', use: 'Secondary text on night' },
  { name: 'night-line', light: '#504D44', dark: '#504D44', use: 'Borders on night' },
  { name: 'dot-warm', light: '#FF9F45', dark: '#FF9F45', use: 'The dot, when the visitor looks interested' },
  { name: 'dot-cool', light: '#7DB7FF', dark: '#7DB7FF', use: 'The dot, when the visitor looks lost' },
  { name: 'sheet', light: '#FFFFFF', dark: '#FFFFFF', use: 'A document or screen inside a demo' },
  { name: 'sheet-ink', light: '#151410', dark: '#151410', use: 'Text on a sheet' },
  { name: 'sheet-ink-2', light: '#555148', dark: '#555148', use: 'Secondary text on a sheet' },
  { name: 'sheet-line', light: '#CBC4B6', dark: '#CBC4B6', use: 'Borders on a sheet' },
  { name: 'sheet-link', light: '#151410', dark: '#151410', use: 'Something to press on a sheet' },
  { name: 'sheet-link-wash', light: '#ECE6DA', dark: '#ECE6DA', use: 'Hover on a sheet' },
  { name: 'sheet-mark', light: '#FFE588', dark: '#FFE588', use: 'Highlighter' },
  { name: 'sheet-fail', light: '#B3261E', dark: '#B3261E', use: 'A failure on a sheet' },
  { name: 'sheet-fail-wash', light: '#F9E3E1', dark: '#F9E3E1', use: 'Behind a failure on a sheet' },
] as const;

export const type = [
  { name: 'figure', value: '17cqw', font: 'Georgia', use: 'Printed amount' },
  { name: 'clause', value: 'clamp(.95rem, 4.15cqw, 1.4rem)', font: 'Georgia', use: 'Agreement text' },
  { name: 'compact', value: 'clamp(1.9rem, 9.4vw, 4.25rem)', font: 'Hanken Grotesk 770', use: 'Kinetic cover' },
  { name: 'cover', value: 'clamp(2rem, 5.36vw, 5.02rem)', font: 'Hanken Grotesk 770', use: 'Kinetic cover' },
  { name: 'hero', value: 'clamp(2.6rem, 7vw, 5.5rem)', font: 'Hanken Grotesk 650', use: 'Home, once' },
  { name: '3xl', value: 'clamp(2.25rem, 5vw, 4rem)', font: 'Hanken Grotesk 650', use: 'Page titles' },
  { name: '2xl', value: 'clamp(1.6rem, 2.9vw, 2.25rem)', font: 'Hanken Grotesk 650', use: 'Section titles' },
  { name: 'xl', value: 'clamp(1.4rem, 2.1vw, 1.75rem)', font: 'Hanken Grotesk 650', use: 'Sub-sections and answers' },
  { name: 'h', value: 'clamp(1.2rem, 1.6vw, 1.375rem)', font: 'Hanken Grotesk 650', use: 'Introductions and short titles' },
  { name: 'l', value: 'clamp(1.0625rem, 1.2vw, 1.1875rem)', font: 'Hanken Grotesk 400', use: 'Reading text' },
  { name: 'm', value: '1rem', font: 'Hanken Grotesk 400', use: 'Interface text' },
  { name: 's', value: '0.875rem', font: 'Hanken Grotesk 400', use: 'Captions. Nothing is smaller' },
] as const;

export const space = [4, 8, 12, 16, 24, 32, 48, 64, 96] as const;
export const radius = [
  { name: 'control', value: '999px', use: 'Dots and switches' },
  { name: 'card', value: '10px', use: 'A working demo' },
  { name: 'inset', value: '6px', use: 'Buttons, fields and rows' },
  { name: 'small', value: '3px', use: 'Highlights and code' },
] as const;

export const rules = [
  { component: 'Button', rule: 'At most one primary action per view. The text says what happens.' },
  { component: 'Task', rule: 'If a task needs an action, that action must be there. This is checked per task, because the button rule alone passes an empty screen.' },
  { component: 'Card', rule: 'A card sets one thing apart. Not everything is a card.' },
  { component: 'Stat', rule: 'A big number always says what it counts.' },
  { component: 'Pill', rule: 'States a status in words, never by colour alone.' },
  { component: 'Field', rule: 'Every field has a visible label.' },
  { component: 'Heading', rule: 'Start at 1. Never skip a level.' },
  { component: 'Before / after', rule: 'Bars share one scale that starts at zero.' },
  { component: 'Demo', rule: 'Works with a keyboard and without WebGPU.' },
  { component: 'Motion', rule: 'Moves only to explain a change. With reduced motion, the change is instant.' },
  { component: 'Cover', rule: 'Each lead project has one engraving, and it is the same on Home, on Work and on its own page.' },
  { component: 'Serif', rule: 'Only for words on paper: a document, a measurement or something another person said.' },
  { component: 'Case study', rule: 'The same order every time: result, example, problem, what changed, then how it was built.' },
  { component: 'Sketch', rule: 'Hand-drawn lines mean rebuilt, not a screenshot.' },
] as const;
