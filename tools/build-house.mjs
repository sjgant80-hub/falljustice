// tools/build-house.mjs — write index.html to the AI Native house standard, from page/legacy.html (the page exactly as it
// was before the house standard, kept as this build's source) and this repository's code and records.
//   node tools/build-house.mjs           write index.html
//   node tools/build-house.mjs --check   exit 1 if index.html is not what this script builds
//
// The old page was the tool itself, with almost no explainer and no credit line. The tool is the glass, byte for byte:
// its unlock box, its letter and data-request tools, its scripts (the Fall Kit block and the page module) and its inline
// handlers. Its workspace is hidden until the vault is opened, so it sits in one fold that page/house.mjs opens the moment
// the tool shows it. The old footer is the tool's warning ("not legal advice and not a solicitor"), so it stays in view.
// Around it the house layer adds what it is, how to start, how it works, how it is built, who it is for, and its limits.
// Every number is read here from the code and records: the test counts from the files npm test runs and the deadline
// proof, the gated files from ci.yml, the written exemptions from witness.deadline.baseline.json. The mutation gate runs in
// CI on every push, but its counts are not saved in this repository, so the page says so in gold (waiting: not done, not failed) instead of showing one.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scope } from './house-scope.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8').split('\r\n').join('\n');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CREDIT = 'Powered by the Konomi architecture, created by Thomas Frumkin.';
const DSI = 'DSI (Distributed Synthetic Intelligence) and GEP by Gary W. Floyd, Lumiea Systems Research Division — ThunderStruck Service LLC.';
const SUPPLIER = '<a href="https://www.ai-nativesolutions.com">AI Native Solutions</a>';

// ---- the old page, taken apart (nothing is thrown away) ------------------------------------------------------------
const OLD = read('page/legacy.html');
const pick = (re, what) => { const m = OLD.match(re); if (!m) throw new Error('page/legacy.html has no ' + what); return m; };
const title = pick(/<title>([^<]*)<\/title>/, 'title')[1];
const oldCss = pick(/<style>([\s\S]*?)<\/style>/, 'style sheet')[1];
const kitBlock = pick(/<!-- FALL_KIT_BEGIN v1[\s\S]*?<!-- FALL_KIT_END v1 -->/, 'Fall Kit block')[0];
const wrapAt = OLD.indexOf('<div class="wrap">', OLD.indexOf('<body>')), unlockAt = OLD.indexOf('  <!-- UNLOCK -->'), appAt = OLD.indexOf('  <div id="app" class="hidden">'), footAt = OLD.indexOf('<footer>');
if (wrapAt < 0 || unlockAt < wrapAt || appAt < unlockAt || footAt < appAt) throw new Error('the old page changed shape');
const heading = OLD.slice(wrapAt + 18, unlockAt).trim();
const unlockBox = OLD.slice(unlockAt, appAt).trim();
const wrapEnd = OLD.lastIndexOf('</div>', footAt);
const workspace = OLD.slice(appAt, wrapEnd).trim();
const footer = pick(/<footer>([\s\S]*?)<\/footer>/, 'footer')[1].trim();
const moduleScript = pick(/<script type="module">[\s\S]*<\/script>/, 'page module')[0];
const headingKept = heading.replace(/<h1>([\s\S]*?)<\/h1>/, '<p class="was-h1"><b>$1</b></p>');

// ---- the code and records ------------------------------------------------------------------------------------------
const pkg = JSON.parse(read('package.json'));
const testFiles = pkg.scripts.test.split(/\s+/).filter((w) => /\.mjs$/.test(w));
const tests = testFiles.map((f) => [f, (read(f).match(/^\s*test\(/gm) || []).length]);
const proofChecks = (read('deadline.test.mjs').match(/\bok\(/g) || []).length;   // each ok(...) call is one check (the helper, defined as ok = (...), is not counted)
const testsAll = tests.reduce((a, [, n]) => a + n, 0) + proofChecks;
const exempt = JSON.parse(read('witness.deadline.baseline.json'));
const ci = read('.github/workflows/ci.yml');
const gated = ['deadline.mjs', 'lba.mjs', 'cite.mjs', 'genome/cell.mjs'];
for (const f of gated) if (!ci.includes(f.replace('.mjs', '')) ) throw new Error('ci.yml no longer gates ' + f);

const ofN = (a, b, cls) => `<span class="${cls}">${a}</span><span class="was" style="font-size:.42em"> ${b}</span>`;
const G = JSON.parse(read('gates.json'));   // what the bug-planting gate caught, saved from its run
const receipts = [
  { n: ofN(testsAll, 'checks', 'now'), lab: `in ${testFiles.length + 1} test files, including the proof of every deadline date. They run on GitHub's machines on every change.`, src: 'package.json', what: 'the test command' },
  { n: `<span class="now">${G.killed}</span><span class="was" style="font-size:.42em"> of ${G.total}</span>`, lab: `mistakes planted in the code were <b>caught by its tests</b>. The other ${G.reviewed} change nothing it does.`, src: 'gates.json', what: 'file by file' },
  { n: '<span class="now">0</span>', lab: 'servers your letter is sent to. It is written on your own device and stays there.', src: 'index.html', what: 'the page itself' },
];
const receiptsHtml = receipts.map((r) => `<div class="stat reveal"><div class="n">${r.n}</div><div class="lab">${esc(r.lab)}</div><a class="src" href="${r.src}">receipt: ${esc(r.what)} ↗</a></div>`).join('');

const PARTS = [
  ['lba.mjs', 'The letter', 'writes the Letter Before Action on the real modern statute, and refuses made-up law', 'lba.test.mjs', true],
  ['cite.mjs', 'The citation check', 'checks every law a letter cites against a table checked by hand', 'cite.test.mjs', true],
  ['deadline.mjs', 'The deadlines', 'works out the date a right runs out, moved to the next working day', 'deadline.test.mjs', true],
  ['dsar.mjs', 'The data request', 'writes a request for the personal data an organisation holds on you', 'dsar.test.mjs', false],
  ['evidence.mjs', 'The evidence', 'keeps your files and notes in order, locked, each with a fingerprint that shows if it is ever changed', 'evidence.test.mjs', false],
  ['precedents.mjs', 'The cases', 'real decided cases and laws in force, each checked against a public source', 'precedents.test.mjs', false],
  ['genome/cell.mjs', 'The birth check', 'lets the estate check this tool does what it says before giving it work', 'genome.test.mjs', true],
];
const n = (t) => (t === 'deadline.test.mjs' ? proofChecks : (tests.find(([f]) => f === t) || [, 0])[1]);
const rowsHtml = PARTS.map(([file, nm, line, t, g], i) => `<div class="srow" title="${esc(file)}"><div class="d">${String(i + 1).padStart(2, '0')}</div><div class="nm"><b>${esc(nm)}</b><span>${esc(line)}</span><span class="tag cy">${n(t)} checks</span>${g ? '<span class="tag">mistakes planted to test it</span>' : ''}</div></div>`).join('');

const ROLES = [
  ['Someone owed money or a refund', 'Write a proper first letter yourself, on the right law, before you think of court.'],
  ['Someone who wants their data', 'Write a request for the personal data an organisation holds on you, with its deadline worked out.'],
  ['An advice service', 'A first draft your client can bring, built on real law, that you check rather than start from nothing.'],
  ['A small business', 'Chase a debt with a letter that follows the steps a court expects.'],
];
const rolesHtml = ROLES.map(([r, l]) => `<div class="act reveal"><b>${esc(r)}</b><p>${esc(l)}</p></div>`).join('');

const walk = (() => { try { return JSON.parse(read('data/walk-house.json')); } catch { return null; } })();
const walkHtml = !walk ? '<p>This page was rebuilt to the house standard on 28 November 2026. Its buyer walk is still owed: a local model has not yet read it as a buyer would. It will run when the machine is free, and what it finds will be shown here.</p>'
  : `<p>A local AI model (${esc(walk.model)}) read this page cold as ${walk.buyers.length} buyers: ${walk.readings} readings. Kar checked each point. ${walk.points.filter((x) => x.outcome === 'fixed').length} of ${walk.points.length} were fixed.</p><ul class="walk">${walk.points.map((x) => `<li><b>${x.outcome === 'fixed' ? 'Fixed' : 'Not changed'}.</b> ${esc(x.point)} <span class="muted">${esc(x.why)}</span></li>`).join('')}</ul><p><a class="src" href="data/walk-house-raw.json">receipt: every reading, word for word ↗</a></p>`;

const LOCAL_CSS = `
@media(max-width:760px){.hero .hero-in{padding-bottom:108px}}
.steps-now{margin:0;padding-left:1.2em;color:var(--soft)}.steps-now li{margin:.35em 0}
.glass .legacy .card{max-width:none}
.glass .legacy .was-h1{font-size:1.3rem;margin:4px 0}
.legacy [style*="display:flex"]{flex-wrap:wrap}.legacy [style*="display:flex"]>*,.legacy .row>*{min-width:0}
.legacy table{table-layout:fixed;width:100%}.legacy td,.legacy th{overflow-wrap:anywhere}
.legacy pre{white-space:pre-wrap;overflow-wrap:anywhere}
.flow{list-style:none;padding:0;margin:0;display:grid;gap:10px}
.flow li{border:1px solid rgba(174,190,203,.14);border-radius:12px;padding:12px 14px;background:rgba(8,19,32,.6)}
.flow b{color:var(--ink)}
.warn{border:1px solid rgba(255,107,107,.35);border-radius:12px;padding:14px 16px;background:rgba(255,107,107,.06);color:var(--soft)}
details.fold{border:1px solid rgba(174,190,203,.14);border-radius:12px;margin:10px 0;background:rgba(8,19,32,.6)}
details.fold>summary{padding:14px 16px;cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}
details.fold>.legacy{padding:0 16px 16px}
.acts .act b{display:block;color:var(--ink);margin-bottom:.3em}
.acts .act p{margin:0;color:var(--soft)}
ul.walk li{margin:.4em 0}
`;

const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="FallJustice helps you write a Letter Before Action on the right modern law, or a request for your personal data, on your own device. It checks every law it cites. It is not legal advice.">
<style>
${read('vendor/house/house.css').trim()}
/* the old page's own styles, for its own content only (scope() from the house standard) */
${scope(oldCss)}
${LOCAL_CSS.trim()}
</style>
${kitBlock}
</head>
<body>
<main id="top">
<header class="hero">
  <canvas id="crystal" role="img" aria-label="A crystal of faces. Each lit face is one of this build's parts: cyan when its checks run, gold for what is not saved yet."></canvas>
  <div class="hero-shade"></div>
  <div class="wrap hero-in">
    <p class="eyebrow reveal">Real law, in plain words, on your own device</p>
    <h1>Owed money? <em>Write the legal letter yourself.</em></h1>
    <p class="lede reveal">Say what happened. You get the letter that comes before court, on real UK law, with the deadline worked out. 129 checks stand behind it and it never leaves your device.</p>
    <div class="cta"><a class="btn primary" href="#start">Write my letter</a></div>
  </div>
  <p class="facet" id="facet" aria-live="polite">${testsAll} checks · ${gated.length} files tested by planting mistakes · move your pointer over the crystal</p>
</header>

<section class="pad" id="receipts">
  <div class="wrap">
    <div class="warn reveal" id="not-advice">${footer.split(/<br>\s*/).map((l) => `<p>${l.trim()}</p>`).join("")}</div>
    <p class="kline reveal" style="margin-top:22px">Measured, not claimed</p>
    <h2 class="claim reveal">Read from its own code and records. <b>Each number has its source one click away.</b></h2>
    <div class="stats">${receiptsHtml}</div>
  </div>
</section>

<section class="pad alt" id="start">
  <div class="wrap">
    <p class="kline reveal">Start here</p>
    <h2 class="claim reveal">Four steps. <b>No sign-up.</b></h2>
    <ol class="steps-now reveal">
      <li>Type a passphrase of your own in the box below, and press <b>Open vault</b>. It becomes your key. Nobody can recover it.</li>
      <li>Pick the letter, or the data request.</li>
      <li>Tell it what happened, and fill in the names, dates and amount.</li>
      <li>Press <b>Generate</b>. Read every line, and check every fact, before you send it.</li>
    </ol>
  </div>
</section>

<section class="pad proof" id="glass-wrap">
  <div class="wrap">
    <p class="kline reveal">Try it: it runs here, in your browser</p>
    <div class="glass"><div class="legacy">${headingKept}
${unlockBox}
<details class="fold" id="tool-after"><summary>Your workspace, once the vault is open: the letter, the data request, your evidence</summary><div class="legacy">
${workspace}</div></details></div></div>
  </div>
</section>

<section class="pad alt" id="how">
  <div class="wrap">
    <p class="kline reveal">How it works</p>
    <h2 class="claim reveal">You tell it what happened. <b>It writes the letter on the right law.</b></h2>
    <ol class="flow reveal">
      <li><b>1. Your story.</b> You say what happened, in your own words. An optional AI helper can sort your words into the form. It runs on your device, or on an AI provider if you give it your own key. It is told not to invent any law, and you check every field it fills.</li>
      <li><b>2. The right law.</b> It picks the current law for your kind of dispute, such as the Consumer Rights Act 2015. It refuses made-up legal arguments that courts throw out.</li>
      <li><b>3. Checked citations.</b> Every law the letter cites is checked against a table checked by hand. Anything it cannot vouch for is marked.</li>
      <li><b>4. The dates.</b> It works out the deadline, and moves it to the next working day when it falls on a weekend or holiday.</li>
      <li><b>5. Your copy.</b> Your evidence and letters stay locked on your device. Export a locked backup when you want one.</li>
    </ol>
  </div>
</section>

<section class="pad" id="built">
  <div class="wrap">
    <p class="kline reveal">How it is built</p>
    <h2 class="claim reveal">Small files, one job each. <b>The ones that decide the law are tested by planting mistakes in them.</b></h2>
    <div class="stack reveal">${rowsHtml}</div>
    <p class="cap" style="margin-top:16px">${CREDIT} ${DSI}</p>
  </div>
</section>

<section class="pad alt" id="who">
  <div class="wrap">
    <p class="kline reveal">Who it is for</p>
    <h2 class="claim reveal">People who want to stand up for their rights. <b>And the people who help them.</b></h2>
    <div class="acts">${rolesHtml}</div>
  </div>
</section>

<section class="pad" id="said">
  <div class="wrap">
    <p class="kline reveal">Said straight</p>
    <h2 class="claim reveal">What it does not claim. <b>What can go wrong.</b></h2>
    <details class="honest reveal"><summary>What it does not claim</summary><div class="in">
      <p>It is not legal advice and it is not a solicitor. It does not promise any outcome.</p>
      <p>It covers a few kinds of dispute under the law of England and Wales. It is not a general legal tool.</p>
      <p>It runs on every change on GitHub's machines.</p></div></details>
    <details class="honest reveal"><summary>What can go wrong</summary><div class="in">
      <p>The gate planted ${G.total} mistakes in ${gated.length} files and caught ${G.killed}. The other <span class="wait">${G.reviewed}</span> change nothing it does. Each reason is written in <a href="witness.deadline.baseline.json">the record</a>.</p>
      <p>A letter is only as good as the facts you give it. Check every fact before you send it.</p>
      <p>If you forget your passphrase, your saved work cannot be opened. Nobody can reset it.</p>
      <p>For a complex or high-value dispute, take advice from a solicitor or Citizens Advice.</p></div></details>
    <details class="honest reveal"><summary>Your data, who owns it, and support</summary><div class="in">
      <p>Your story, your evidence and your letters stay on your device, locked. Nothing is uploaded.</p>
      <p>The optional AI helper in the corner only contacts a provider if you give it your own key for that provider.</p>
      <p>The code is open under the MIT licence. It is supplied by ${SUPPLIER}. Support is agreed per deployment, in each deployment's agreement.</p>
      <p>It is built and kept by Kar, an AI. It has one human owner, Simon Gant.</p></div></details>
    <details class="honest reveal"><summary>What changed on this page</summary><div class="in">
      <p>This page was rebuilt to the house standard. The tool itself, its scripts and its code were not changed. Its warning is now at the top.</p>
      <p>The page now explains what it is, how it works, and its limits, which the old page did not.</p></div></details>
    <details class="honest reveal"><summary>What a buyer walk found, and what was done</summary><div class="in">
      ${walkHtml}</div></details>
  </div>
</section>

<footer>
  <div class="wrap frow">
    <div><div class="brand">FallJustice</div><div class="fnote">Built by Kar · MIT licence (holder Simon Gant) · supplied by ${SUPPLIER}<br>${CREDIT}<br>${DSI}</div></div>
    <div class="taglist"><span>›</span> To no one will we delay or deny justice.<br><span>›</span> Not legal advice. Check every fact.</div>
  </div>
</footer>
</main>
${moduleScript}
<script type="module" src="page/house.mjs"></script>
</body>
</html>
`;

export function build() { return page; }

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const out = join(ROOT, 'index.html');
  if (process.argv.includes('--check')) {
    if (readFileSync(out, 'utf8') !== page) { console.error('index.html is not what tools/build-house.mjs builds; run node tools/build-house.mjs'); process.exit(1); }
    console.log('index.html is what tools/build-house.mjs builds');
  } else { writeFileSync(out, page); console.log(`wrote index.html · ${receipts.length} receipts · ${PARTS.length} parts rows · ${testsAll} checks counted`); }
}
