// Headless check for the MapMinds deck — Sakuga input/toggle/button on the demo slide.
import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';

const URL_ = process.argv[2] || 'http://localhost:8137/mapminds-presentation.html';
const PORT = 9800 + Math.floor(Math.random() * 150);
const PROFILE = '/tmp/mm-check-profile';
rmSync(PROFILE, { recursive: true, force: true });
const CHROME = process.env.CHROME || '/usr/local/bin/chromium';

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${PROFILE}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

let targets;
for (let i = 0; i < 60; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); if (Array.isArray(targets) && targets.some(t => t.type === 'page')) break; } catch {}
  await sleep(200);
}
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));

let id = 0; const pending = new Map(); const logs = [];
ws.addEventListener('message', e => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') logs.push('EXC ' + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
});
const send = (method, params = {}) => new Promise((res, rej) => {
  const i = ++id; pending.set(i, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result)));
  ws.send(JSON.stringify({ id: i, method, params }));
});
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;

await send('Runtime.enable');
await send('Page.enable');
await send('Page.navigate', { url: URL_ });
await sleep(2500);

const find = (host, inner) => inner
  ? `document.querySelector(${JSON.stringify(host)}).shadowRoot.querySelector(${JSON.stringify(inner)})`
  : `document.querySelector(${JSON.stringify(host)})`;

const goSlide = async (i) => { await ev(`document.querySelectorAll('#dots button')[${i}].click()`); await sleep(500); };
const at = async (host, inner, fx = .5, fy = .5) => JSON.parse(await ev(`(() => { const e = ${find(host, inner)}; const b = e.getBoundingClientRect(); return JSON.stringify([b.left + b.width*${fx}, b.top + b.height*${fy}]); })()`));
const mouse = async (type, x, y, buttons = 0) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1 });
const tap = async (host, inner, fx, fy) => {
  const [x, y] = await at(host, inner, fx, fy);
  await sleep(120);
  await mouse('mouseMoved', x, y, 0);
  await mouse('mousePressed', x, y, 1);
  await sleep(60);
  await mouse('mouseReleased', x, y, 0);
};
const key = async (ch) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, text: ch }); };

let fails = 0;
const check = (name, ok, got) => { if (!ok) fails++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${got !== undefined ? `  ->  ${JSON.stringify(got)}` : ''}`); };

check('input/toggle/button elements defined', await ev(`['input','toggle','button'].every(n => customElements.get('sakuga-' + n))`));

// Demo slide (Objectives) is index 4
await goSlide(4);
check('demo slide active', await ev(`document.querySelectorAll('.slide')[4].classList.contains('active')`));

const qHost = 'sakuga-input[name=place_q]';
await tap(qHost, 'input[part=input]');
await ev(`(() => { const e=${find(qHost,'input[part=input]')}; e.focus(); })()`);
for (const ch of 'Library North') await key(ch);
await sleep(120);
check('input: host el.value matches typed', (await ev(`document.querySelector(${JSON.stringify(qHost)}).value`)) === 'Library North');
check('input: readout reflects query', /Library North/.test(await ev(`document.getElementById('searchOut').textContent`)));

const amenHost = 'sakuga-toggle[name=amenities]';
const before = await ev(`document.querySelector(${JSON.stringify(amenHost)}).checked`);
await ev(`${find(amenHost,'button.tog')}.click()`);
await sleep(400);
const after = await ev(`document.querySelector(${JSON.stringify(amenHost)}).checked`);
check('toggle: tap flips amenities', before === false && after === true, { before, after });

const fd = JSON.parse(await ev(`(() => { const fd=new FormData(document.getElementById('searchForm')); const o={}; for(const [k,v] of fd) o[k]=v; return JSON.stringify(o); })()`));
check('FormData: place_q present', fd.place_q === 'Library North', fd);
check('FormData: offline=on (checked)', fd.offline === 'on', fd.offline);
check('FormData: bilingual=on (checked)', fd.bilingual === 'on', fd.bilingual);
check('FormData: amenities=on after tap', fd.amenities === 'on', fd.amenities);

await ev(`${find('#findBtn','button.btn')}.click()`);
await sleep(1000);
const readout = await ev(`document.getElementById('searchOut').textContent`);
check('button: submit readout shows route ready', /Route ready to/.test(readout), readout);
const landed = await ev(`(() => { const b=document.querySelector('#findBtn').shadowRoot.querySelector('.btn'); return b ? (b.innerHTML.includes('check') || parseFloat(b.style.getPropertyValue('--ok')) > 0) : false; })()`);
check('button: done() check landed', !!landed);

await ev(`${find('#clearBtn','button.btn')}.click()`);
await sleep(300);
check('clear: query reset', (await ev(`document.querySelector(${JSON.stringify(qHost)}).value`)) === '');

for (const [w,h] of [[1280,800],[390,900]]) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 500 });
  await sleep(300);
  const overflow = await ev(`document.documentElement.scrollWidth - window.innerWidth`);
  check(`no horizontal overflow at ${w}px`, overflow <= 2, overflow);
}

check('no JS exceptions', logs.length === 0, logs);

chrome.kill();
console.log(fails === 0 ? '\nALL CHECKS PASSED' : `\n${fails} CHECK(S) FAILED`);
process.exit(fails === 0 ? 0 : 1);
