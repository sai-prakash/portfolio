// The site's design system as data. The :root blocks in app/(site)/globals.css carry the same values,
// and tests/tokens.test.mjs fails if they differ or if any stylesheet uses a value that isn't here.
// /system renders this file and /design-system.json serves it to agents.
export const colors = [
  { name: 'paper', light: '#EAEDF7', dark: '#0E1233', use: 'Page background' },
  { name: 'paper-2', light: '#F5F6FC', dark: '#151A45', use: 'Quiet surface, code' },
  { name: 'card', light: '#FFFFFF', dark: '#1C2257', use: 'Raised surface' },
  { name: 'ink', light: '#12163A', dark: '#ECEBF7', use: 'Text and primary actions' },
  { name: 'ink-2', light: '#4B5180', dark: '#AEB3DA', use: 'Secondary text' },
  { name: 'line', light: '#C6CBE6', dark: '#343B7A', use: 'Borders, never text' },
  { name: 'indigo', light: '#2E3BC4', dark: '#9AA6FF', use: 'What machines read: links, the agent line' },
  { name: 'indigo-wash', light: '#D9DDF6', dark: '#262D6B', use: 'Behind indigo, quiet highlight' },
  { name: 'haldi', light: '#F5B82E', dark: '#F5B82E', use: 'What a person should notice. A fill on light surfaces, text only on night' },
  { name: 'haldi-wash', light: '#FBEAC0', dark: '#4A3A12', use: 'Behind a passage to notice' },
  { name: 'kumkum', light: '#B8322A', dark: '#FF8A80', use: 'Failures, with a word, never colour alone' },
  { name: 'kumkum-wash', light: '#F7DEDB', dark: '#4A1D22', use: 'Behind a failure' },
  { name: 'pass', light: '#1B6E47', dark: '#6FD3A0', use: 'Passes, with a word' },
  { name: 'pass-wash', light: '#DCEFE4', dark: '#173D2C', use: 'Behind a pass' },
  { name: 'building', light: '#7A5200', dark: '#F5B82E', use: 'Work still in progress, with a word' },
] as const;

// Surfaces that keep their character in both themes: the night panels, and paper documents inside demos.
export const fixed = [
  { name: 'night', light: '#12163A', dark: '#1C2257', use: 'Panels that stay dark' },
  { name: 'on-night', light: '#FFFFFF', dark: '#FFFFFF', use: 'Text on night' },
  { name: 'on-night-2', light: '#D7DAF2', dark: '#D7DAF2', use: 'Secondary text on night' },
  { name: 'night-line', light: '#444C89', dark: '#444C89', use: 'Borders on night' },
  { name: 'night-pass', light: '#7FE3C8', dark: '#7FE3C8', use: 'A pass on night' },
  { name: 'night-warm', light: '#FF8A80', dark: '#FF8A80', use: 'Second line in the kolam' },
  { name: 'night-cool', light: '#9AA6FF', dark: '#9AA6FF', use: 'Third line in the kolam' },
  { name: 'sheet', light: '#FFFDF6', dark: '#FFFDF6', use: 'A document or screen inside a demo' },
  { name: 'sheet-ink', light: '#12163A', dark: '#12163A', use: 'Text on a sheet' },
  { name: 'sheet-ink-2', light: '#4B5180', dark: '#4B5180', use: 'Secondary text on a sheet' },
  { name: 'sheet-line', light: '#A1A8D3', dark: '#A1A8D3', use: 'Borders on a sheet' },
  { name: 'sheet-link', light: '#2E3BC4', dark: '#2E3BC4', use: 'Something to press on a sheet' },
  { name: 'sheet-link-wash', light: '#D9DDF6', dark: '#D9DDF6', use: 'Hover on a sheet' },
  { name: 'sheet-mark', light: '#FFDF8A', dark: '#FFDF8A', use: 'Highlighter' },
  { name: 'sheet-fail', light: '#B8322A', dark: '#B8322A', use: 'A failure on a sheet' },
  { name: 'sheet-pass', light: '#1B6E47', dark: '#1B6E47', use: 'A pass on a sheet' },
  { name: 'sheet-fail-wash', light: '#F7DEDB', dark: '#F7DEDB', use: 'Behind a failure on a sheet' },
] as const;

export const type = [
  { name: 'hero', value: 'clamp(2.6rem, 6.4vw, 5.4rem)', font: 'Eczar 600', use: 'The page title, once' },
  { name: '3xl', value: 'clamp(2.3rem, 5vw, 4.2rem)', font: 'Eczar 600', use: 'Case study and article titles' },
  { name: '2xl', value: 'clamp(1.875rem, 3.3vw, 2.75rem)', font: 'Eczar 600', use: 'Section titles' },
  { name: 'xl', value: 'clamp(1.5rem, 2.3vw, 2rem)', font: 'Eczar 600', use: 'Sub-sections and big answers' },
  { name: 'h', value: 'clamp(1.2rem, 1.5vw, 1.35rem)', font: 'Eczar 600', use: 'Card titles and introductions' },
  { name: 'l', value: 'clamp(1.0625rem, 1.2vw, 1.1875rem)', font: 'Hanken Grotesk', use: 'Reading text' },
  { name: 'm', value: '1rem', font: 'Hanken Grotesk', use: 'Interface text' },
  { name: 's', value: '0.875rem', font: 'Hanken Grotesk', use: 'Labels and captions. Nothing is smaller' },
] as const;

export const space = [4, 8, 12, 16, 24, 32, 48, 64, 96] as const;
export const radius = [
  { name: 'control', value: '999px', use: 'Page buttons, pills, dots' },
  { name: 'card', value: '14px', use: 'Cards, demos and panels' },
  { name: 'inset', value: '8px', use: 'Anything inside a card' },
  { name: 'small', value: '4px', use: 'Highlights, code and bars' },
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
] as const;
