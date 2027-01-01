// The eye experiment runs on the visitor's device, from this site's own files. Nothing is fetched from anyone else.
import fs from 'node:fs';
const from = 'node_modules/@mediapipe/tasks-vision/wasm/', to = 'public/gaze/';
fs.mkdirSync(to, { recursive: true });
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) fs.copyFileSync(from + f, to + f);
