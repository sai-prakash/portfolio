// The site's design system as data. The :root blocks in app/(site)/globals.css carry the same values,
// and tests/tokens.test.mjs fails if they differ or if any stylesheet uses a value that isn't here.
// /system renders this file and /design-system.json serves it to agents.
export const colors = [
  { name: 'paper', light: '#F3F2EE', dark: '#131518', use: 'The floor. Stone, unless a visitor changes it' },
  { name: 'paper-2', light: '#EBE9E3', dark: '#1A1C1F', use: 'A hollow in the floor' },
  { name: 'card', light: '#FCFBF9', dark: '#1E2023', use: 'A sheet that stands on the floor' },
  { name: 'ink', light: '#17191E', dark: '#F2F3F5', use: 'Text and lines that matter' },
  { name: 'ink-2', light: '#5A5F68', dark: '#A8ADB7', use: 'Secondary text' },
  { name: 'line', light: '#D3D1CA', dark: '#3A3D43', use: 'Dividers and sketch lines, never text' },
  { name: 'field', light: '#BDBBB3', dark: '#4E525A', use: 'A sentence on the home page, seen from far away' },
  { name: 'indigo', light: '#17191E', dark: '#F2F3F5', use: 'Links and focus. The same as ink, so colour is left for evidence' },
  { name: 'indigo-wash', light: '#E5E3DC', dark: '#2A2D32', use: 'Selected, quietly' },
  { name: 'haldi', light: '#FFD84D', dark: '#FFD84D', use: 'Evidence. The only colour on the page' },
  { name: 'haldi-wash', light: '#FFE588', dark: '#5A4A12', use: 'Behind evidence' },
  { name: 'kumkum', light: '#B3261E', dark: '#FF9A90', use: 'A failure inside a demo, with a word' },
  { name: 'kumkum-wash', light: '#F9E3E1', dark: '#4A2220', use: 'Behind a failure' },
  { name: 'pass', light: '#1B6E47', dark: '#74D3A2', use: 'A pass inside a demo, with a word' },
  { name: 'pass-wash', light: '#DFF0E6', dark: '#1B3B2C', use: 'Behind a pass' },
  { name: 'building', light: '#5A5F68', dark: '#A8ADB7', use: 'Work in progress, with a word' },
] as const;

// Surfaces that keep their character in both themes: the night panels, and paper documents inside demos.
export const fixed = [
  { name: 'night', light: '#17191E', dark: '#202327', use: 'Panels that stay dark' },
  { name: 'shade', light: '#17191E', dark: '#000000', use: 'What the lamp doesn’t reach. Every shadow is made of it' },
  { name: 'on-night', light: '#FFFFFF', dark: '#FFFFFF', use: 'Text on night' },
  { name: 'on-night-2', light: '#C9CDD4', dark: '#C9CDD4', use: 'Secondary text on night' },
  { name: 'night-line', light: '#4A4F59', dark: '#4A4F59', use: 'Borders on night' },
  { name: 'dot-warm', light: '#FF9F45', dark: '#FF9F45', use: 'The dot, when the visitor looks interested' },
  { name: 'dot-cool', light: '#7DB7FF', dark: '#7DB7FF', use: 'The dot, when the visitor looks lost' },
  { name: 'sheet', light: '#FFFFFF', dark: '#FFFFFF', use: 'A document or screen inside a demo' },
  { name: 'sheet-ink', light: '#17191E', dark: '#17191E', use: 'Text on a sheet' },
  { name: 'sheet-ink-2', light: '#5A5F68', dark: '#5A5F68', use: 'Secondary text on a sheet' },
  { name: 'sheet-line', light: '#C6CAD1', dark: '#C6CAD1', use: 'Borders on a sheet' },
  { name: 'sheet-link', light: '#17191E', dark: '#17191E', use: 'Something to press on a sheet' },
  { name: 'sheet-link-wash', light: '#ECEEF1', dark: '#ECEEF1', use: 'Hover on a sheet' },
  { name: 'sheet-mark', light: '#FFE588', dark: '#FFE588', use: 'Highlighter' },
  { name: 'sheet-fail', light: '#B3261E', dark: '#B3261E', use: 'A failure on a sheet' },
  { name: 'sheet-fail-wash', light: '#F9E3E1', dark: '#F9E3E1', use: 'Behind a failure on a sheet' },
  { name: 'm-stone', light: '#33373F', dark: '#33373F', use: 'A piece of stone, in the tray' },
  { name: 'm-paper', light: '#E9E4D8', dark: '#E9E4D8', use: 'A piece of paper, in the tray' },
  { name: 'm-cloth', light: '#33508A', dark: '#33508A', use: 'A piece of cloth, in the tray' },
  { name: 'm-brass', light: '#BC9240', dark: '#BC9240', use: 'A piece of brass, in the tray' },
  { name: 'm-clay', light: '#A9603F', dark: '#A9603F', use: 'A piece of clay, in the tray' },
] as const;

/** How far something stands off the floor. The lamp decides where each shadow falls. */
export const heights = [
  { name: 'Floor', token: 'none', use: 'Words, and flour. Nothing here has an edge' },
  { name: 'Key', token: 'stand-1', use: 'Something to press. It sinks under a finger' },
  { name: 'Sheet', token: 'stand-2', use: 'Paper on the floor: a demo, a document, a card' },
  { name: 'Hand', token: 'stand-3', use: 'Held up in front of you: a dialog or a tray' },
] as const;

/** What each material is for. One job each, so nothing competes. */
export const jobs = [
  { name: 'Stone', rule: 'The floor. It’s quiet, and it carries the words.' },
  { name: 'Paper', rule: 'Anything to read closely or check. It lies on the floor and throws a shadow.' },
  { name: 'Flour', rule: 'The visitor. A clear stroke of the hand puts it there: white rice flour in the dark, turmeric in the light.' },
  { name: 'Yellow', rule: 'Evidence, and the dots of a kolam. Never decoration.' },
  { name: 'Lamp', rule: 'There’s one, in the visitor’s hand. Every shadow on the page points away from it.' },
  { name: 'Sound', rule: 'Only when someone asks for it. It’s in the voice of the surface.' },
] as const;

export const type = [
  { name: 'hero', value: 'clamp(2.6rem, 7vw, 5.5rem)', font: 'Hanken Grotesk 500', use: 'Home, once' },
  { name: '3xl', value: 'clamp(2.25rem, 5vw, 4rem)', font: 'Hanken Grotesk 500', use: 'Page titles' },
  { name: '2xl', value: 'clamp(1.6rem, 2.9vw, 2.25rem)', font: 'Hanken Grotesk 500', use: 'Section titles' },
  { name: 'xl', value: 'clamp(1.4rem, 2.1vw, 1.75rem)', font: 'Hanken Grotesk 500', use: 'Sub-sections and answers' },
  { name: 'h', value: 'clamp(1.2rem, 1.6vw, 1.375rem)', font: 'Hanken Grotesk 500', use: 'Introductions and short titles' },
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
  { component: 'Closing', rule: 'A page ends with one invitation. The other ways to reach me are plain links under it.' },
  { component: 'Task', rule: 'If a task needs an action, that action must be there. This is checked per task, because the button rule alone passes an empty screen.' },
  { component: 'Card', rule: 'A card sets one thing apart. Not everything is a card.' },
  { component: 'Stat', rule: 'A big number always says what it counts.' },
  { component: 'Pill', rule: 'States a status in words, never by colour alone.' },
  { component: 'Field', rule: 'Every field has a visible label.' },
  { component: 'Heading', rule: 'Start at 1. Never skip a level.' },
  { component: 'Before / after', rule: 'Bars share one scale that starts at zero.' },
  { component: 'Demo', rule: 'Works with a keyboard and without WebGPU.' },
  { component: 'Motion', rule: 'Moves only to explain a change. With reduced motion, the change is instant.' },
  { component: 'Sketch', rule: 'Hand-drawn lines mean rebuilt, not a screenshot.' },
] as const;
