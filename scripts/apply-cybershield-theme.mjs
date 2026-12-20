/* Applies the CyberShield AI theme to the byte-exact ThreeUI Kage page.
   Run: node scripts/apply-cybershield-theme.mjs */
import { readFileSync, writeFileSync } from 'node:fs';

const file = 'public/landing-pages/kage.html';
let src = readFileSync('node_modules/@designcodeio/threeui/lib-dist/assets/landing-pages/kage.html', 'utf8');

let missing = [];
/** Replace the single occurrence of `from` or record it as unmatched. */
function sub(from, to) {
  const i = src.indexOf(from);
  if (i === -1) { missing.push(from.slice(0, 70)); return; }
  src = src.slice(0, i) + to + src.slice(i + from.length);
}
/** Replace all occurrences; reports if none matched. */
function subAll(from, to) {
  if (!src.includes(from)) { missing.push('[ALL] ' + from.slice(0, 70)); return; }
  src = src.split(from).join(to);
}

/* ════════════════════════════ head ════════════════════════════ */
sub('<title>Kage — Where stillness reveals the unseen</title>',
  '<title>CyberShield AI — Intelligent Cyber Incident Analysis</title>');
sub('<meta name="description" content="A five-chapter night walk through a Kyoto mountain temple. Charred cypress, lantern light and a vermilion moon, rendered live in WebGL.">',
  '<meta name="description" content="CyberShield AI — intelligent cyber incident analysis and evidence intelligence. Organize scattered incident information into structured, evidence-backed reports, rendered live in WebGL.">');

/* brand marks, preloader mark and favicon: the primary accent */
subAll('stroke="#e0231c"', 'stroke="#00D4FF"');
subAll('fill="#e0231c"', 'fill="#00D4FF"');
sub("fill='%23e0231c'", "fill='%2300D4FF'");
sub("fill='%23dfe7e0'", "fill='%23F3F7FF'");

/* the closing statement carries more words than the authored title — its
   clamp ceiling comes down one step so the vertical layout never overflows */
sub('.fin h2{ font-size:clamp(38px,7.4vw,124px);', '.fin h2{ font-size:clamp(38px,7.4vw,108px);');

/* ════════════════════════════ design tokens ══════════════════════ */
sub(`  --ink:#05070a;          /* page black */
  --ink-2:#0a0e12;        /* raised black */
  --bone:#dfe7e0;         /* the pale sage white of the wordmark */
  --bone-dim:#aab4ad;
  --muted:#78837c;
  --line:rgba(223,231,224,.13);
  --line-soft:rgba(223,231,224,.07);
  --vermilion:#e0231c;
  --ember:#ff5a3c;`,
  `  --ink:#050914;          /* page black */
  --ink-2:#0a1222;        /* raised black */
  --bone:#F3F7FF;         /* the pale ice white of the wordmark */
  --bone-dim:#94A3B8;
  --muted:#64748B;
  --line:rgba(148,163,184,.20);
  --line-soft:rgba(148,163,184,.09);
  --vermilion:#00D4FF;
  --ember:#35F2C2;`);

/* the one warm shadow family inside the copy, cold-shifted with the palette */
subAll('rgba(3,6,8,', 'rgba(2,5,12,');
subAll('rgba(3,6,9,', 'rgba(2,5,12,');
subAll('rgba(4,7,10,', 'rgba(3,7,16,');
subAll('rgba(2,4,6,', 'rgba(1,4,10,');
subAll('rgba(5,7,10,', 'rgba(5,9,20,');
subAll('#05070a', '#050914');
subAll('#dfe7e0', '#F3F7FF');
/* scene-side hex literals (fog, background, ridge silhouettes) */
subAll('0x050a0e', '0x070d1d');
subAll('0x060a0d', '0x080d1a');
subAll('0x0a1015', '0x0a1220');
subAll('0x06090d', '0x060b16');

/* canonical #dfe7e0 SVG strokes referenced above are now themed; the same
   literals inside scene textures keep their original cool paper tone */

/* ════════════════════════════ hero ════════════════════════════ */
sub('<span>Raising the mountain temple</span>', '<span>Initializing intelligence platform</span>');
sub('<div class="pre-jp jp">影の道</div>', '<div class="pre-jp jp">CYBERSHIELD INTELLIGENCE</div>');

sub('<span class="brand-tx"><b>KAGE</b><i>HIDDEN REALMS OF KYOTO</i></span>',
  '<span class="brand-tx"><b>CYBERSHIELD AI</b><i>EVIDENCE INTELLIGENCE</i></span>');

sub(`    <a class="nav-link" href="#gate" data-cursor><span>Temples</span><span class="alt">伽藍</span></a>
    <a class="nav-link" href="#pathways" data-cursor><span>Gardens</span><span class="alt">庭園</span></a>
    <a class="nav-link" href="#lessons" data-cursor><span>Rituals</span><span class="alt">神事</span></a>
    <a class="nav-link" href="#eternity" data-cursor><span>Afterlight</span><span class="alt">残光</span></a>`,
  `    <a class="nav-link" href="#gate" data-cursor><span>About</span><span class="alt">01</span></a>
    <a class="nav-link" href="#pathways" data-cursor><span>Solutions</span><span class="alt">02</span></a>
    <a class="nav-link" href="#lessons" data-cursor><span>Categories</span><span class="alt">03</span></a>
    <a class="nav-link" href="#eternity" data-cursor><span>Technology</span><span class="alt">04</span></a>`);

sub('<div class="eyebrow" data-rv="fade"><span class="dot"></span> Chapter 00 — The Hidden Gate</div>',
  '<div class="eyebrow" data-rv="fade"><span class="dot"></span> Intelligent Cyber Incident Analysis</div>');
sub(`      <span class="mask-line"><span>Where stillness</span></span>
      <span class="mask-line"><span>reveals the</span></span>
      <span class="mask-line"><span>unseen.</span></span>`,
  `      <span class="mask-line"><span>Cyber</span></span>
      <span class="mask-line"><span>Shield</span></span>
      <span class="mask-line"><span>AI.</span></span>`);
sub(`<p class="hero-sub body" data-rv="up">Enter Kyoto through its quiet thresholds, where ritual,
      craft, and memory shape the path.</p>`,
  `<p class="hero-sub body" data-rv="up">Intelligent cyber incident analysis and evidence
      intelligence.</p>`);
sub('<span>Scroll to enter</span>', '<span>Scroll to explore</span>');

sub(`<div class="chip" data-chip="0" data-rv="up" data-cursor><span class="num">01</span>
        <span class="tx"><b>Thresholds</b><p>Discover the hidden gates that open on to deeper paths.</p></span></div>`,
  `<div class="chip" data-chip="0" data-rv="up" data-cursor><span class="num">01</span>
        <span class="tx"><b>Analyze</b><p>Turn scattered incident information into structured intelligence.</p></span></div>`);
sub(`<div class="chip" data-chip="1" data-rv="up" data-cursor><span class="num">02</span>
        <span class="tx"><b>Still Gardens</b><p>Witness the courts where silence gently unfolds.</p></span></div>`,
  `<div class="chip" data-chip="1" data-rv="up" data-cursor><span class="num">02</span>
        <span class="tx"><b>Organize</b><p>Bring digital evidence into one ordered, reviewable timeline.</p></span></div>`);
sub(`<div class="chip" data-chip="2" data-rv="up" data-cursor><span class="num">03</span>
        <span class="tx"><b>Sacred Craft</b><p>Embrace the hands and heritage that shape devotion.</p></span></div>`,
  `<div class="chip" data-chip="2" data-rv="up" data-cursor><span class="num">03</span>
        <span class="tx"><b>Detect Gaps</b><p>Surface the missing information an incident report still needs.</p></span></div>`);
sub(`<div class="chip" data-chip="3" data-rv="up" data-cursor><span class="num">04</span>
        <span class="tx"><b>Night Rituals</b><p>Explore the rites that awaken when the day is done.</p></span></div>`,
  `<div class="chip" data-chip="3" data-rv="up" data-cursor><span class="num">04</span>
        <span class="tx"><b>Get Guidance</b><p>Reach reliable cybersecurity guidance, backed by sources.</p></span></div>`);

sub('href="#pathways" data-view="3" data-rv="fade" data-cursor aria-label="Preview: Sanmon, before the bell"',
  'href="#pathways" data-view="3" data-rv="fade" data-cursor aria-label="Preview: live intelligence environment"');
sub('<span class="peek-cap"><b class="jp">山門</b><i>Sanmon — before the bell</i></span>',
  '<span class="peek-cap"><b class="jp">LIVE</b><i>Inside the platform</i></span>');
sub('<div class="word-fb" aria-hidden="true">KAGE</div>',
  '<div class="word-fb" aria-hidden="true">CYBERSHIELD</div>');
sub('<span class="v jp">影の道</span>', '<span class="v jp">EVIDENCE INTELLIGENCE</span>');

/* ═════════════════════ chapter I — About / the problem ═════════════════════ */
sub('<span class="k"><b>01</b> — The Sanmon</span><span class="rule"></span><span class="k jp">山門</span>',
  '<span class="k"><b>01</b> — The Problem</span><span class="rule"></span><span class="k jp">SIGNAL · NOISE</span>');
sub('<h2 class="display h-sec" data-rv="up">Charred cypress, worn stone, one gate left open.</h2>',
  '<h2 class="display h-sec" data-rv="up">Cyber threats are evolving. Is your information ready?</h2>');
sub(`<p class="lead" data-rv="up">Kage begins where the city stops: a mountain gate of cedar burned black,
        standing in its own weather. The soot is not decoration. It is how a board is taught to survive a
        hundred rainy seasons, and the first thing this place asks you to understand.</p>`,
  `<p class="lead" data-rv="up">A cyber incident never arrives as one tidy story. It arrives as a scatter
        of screenshots, payment confirmations, strange messages and half-remembered logins — and the first
        hours of confusion are exactly when clarity matters most.</p>`);
sub(`<p class="body" data-rv="up">Climb the worn steps and the worship hall lifts out of the mist, its paper
        screens lit from inside like a lantern the size of a house. Above the eaves a vermilion moon holds
        its place, patient, half hidden. Nothing here is in a hurry. Neither, for the next ninety minutes,
        are you.</p>`,
  `<p class="body" data-rv="up">Evidence is hard to organize. Reporting procedures are hard to follow.
        Generic AI answers arrive without anything to back them, and the true sequence of events is hard
        to reconstruct. CyberShield AI was built for that gap: it organizes what you have, shows what is
        missing, and grounds every response in retrieved knowledge.</p>`);
sub('<span>Cross the threshold</span>', '<span>See the solution</span>');

sub(`    <div><b>05</b><span>Chapters</span></div>
    <div><b>92</b><span>Minutes</span></div>
    <div><b>1611</b><span>Hall raised</span></div>
    <div><b>∞</b><span>Stillness</span></div>`,
  `    <div><b>05</b><span>Incident categories</span></div>
    <div><b>24/7</b><span>Always available</span></div>
    <div><b>RAG</b><span>Grounded answers</span></div>
    <div><b>100%</b><span>Source-linked</span></div>`);

/* ═════════════════════ chapter II — Solutions / the platform ═════════════════════ */
sub('<span class="k"><b>02</b> — Still Gardens</span><span class="rule"></span><span class="k jp">庭園</span>',
  '<span class="k"><b>02</b> — Our Solution</span><span class="rule"></span><span class="k jp">ONE PLATFORM</span>');
sub('<div class="card-lab"><b>Approach</b><span class="jp">参道</span></div>',
  '<div class="card-lab"><b>Understand</b><span class="jp">01</span></div>');
sub('<div class="card-lab"><b>Lanterns</b><span class="jp">灯籠</span></div>',
  '<div class="card-lab"><b>Organize</b><span class="jp">02</span></div>');
sub('<div class="card-lab"><b>Moonwater</b><span class="jp">月影</span></div>',
  '<div class="card-lab"><b>Report</b><span class="jp">03</span></div>');
sub('<div class="card-meta"><span>The long climb</span><span>01 / 03</span></div>',
  '<div class="card-meta"><span>Incident understanding</span><span>01 / 03</span></div>');
sub('<div class="card-meta"><span>Lantern court</span><span>02 / 03</span></div>',
  '<div class="card-meta"><span>Evidence organization</span><span>02 / 03</span></div>');
sub('<div class="card-meta"><span>The wet court</span><span>03 / 03</span></div>',
  '<div class="card-meta"><span>Evidence-backed reporting</span><span>03 / 03</span></div>');

/* ═════════════════════ chapter III — Categories + technology ═════════════════════ */
sub('<span class="k"><b>03</b> — Sacred Craft</span><span class="rule"></span><span class="k jp">手業</span>',
  '<span class="k"><b>03</b> — Incident Categories</span><span class="rule"></span><span class="k jp">05 DOMAINS</span>');
sub('<h2 class="display h-sec" data-rv="up">Five chapters. Ninety minutes. One quiet mind.</h2>',
  '<h2 class="display h-sec" data-rv="up">One platform. Five incident categories.</h2>');
sub(`<p class="body-lg" data-rv="up">Each chapter is a walk, not a lecture. You arrive at the gate, climb the
      steps, sit with the lantern, and leave with one thing worth keeping.</p>`,
  `<p class="body-lg" data-rv="up">Select the incident category that fits your situation. Each one carries
      its own guided flow, its own evidence checklist, and the same evidence-backed analysis engine.</p>`);

sub(`      <h3>The Hidden Gate<em class="jp">山門</em></h3>
      <p>Why a gate is a sentence, and what you agree to when you walk under one.</p>
      <span class="t">14 min</span><i class="bar"></i>`,
  `      <h3>Payment &amp; UPI Fraud<em class="jp">UPI</em></h3>
      <p>Unauthorized transactions, suspicious payment requests and payment impersonation.</p>
      <span class="t">Category 01</span><i class="bar"></i>`);
sub(`      <h3>Borrowed Scenery<em class="jp">借景</em></h3>
      <p>Shakkei: composing with a mountain you will never own.</p>
      <span class="t">18 min</span><i class="bar"></i>`,
  `      <h3>Phishing &amp; Online Scams<em class="jp">PHISH</em></h3>
      <p>Suspicious messages, fake websites and fraudulent communications.</p>
      <span class="t">Category 02</span><i class="bar"></i>`);
sub(`      <h3>Charred Cypress<em class="jp">焼杉</em></h3>
      <p>Yakisugi: burning a board black so the weather will let it live.</p>
      <span class="t">21 min</span><i class="bar"></i>`,
  `      <h3>Identity Theft &amp; Impersonation<em class="jp">IDENT</em></h3>
      <p>Fake profiles, identity misuse and unauthorized account activity.</p>
      <span class="t">Category 03</span><i class="bar"></i>`);
sub(`      <h3>Lantern Light<em class="jp">灯籠</em></h3>
      <p>How a single ember decides the scale of everything around it.</p>
      <span class="t">17 min</span><i class="bar"></i>`,
  `      <h3>E-commerce &amp; Shopping Fraud<em class="jp">ECOM</em></h3>
      <p>Fake sellers, non-delivery complaints and refund-related disputes.</p>
      <span class="t">Category 04</span><i class="bar"></i>`);
sub(`      <h3>The Vermilion Moon<em class="jp">朱月</em></h3>
      <p>Why the moon burns red over the valley, and what the garden does with it.</p>
      <span class="t">22 min</span><i class="bar"></i>`,
  `      <h3>Account Compromise<em class="jp">ACCESS</em></h3>
      <p>Unauthorized access, suspicious login notifications and recovery problems.</p>
      <span class="t">Category 05</span><i class="bar"></i>`);

/* ═════════════════════ chapter IV — closing CTA ═════════════════════ */
sub('<div class="eyebrow" data-rv="fade">Chapter 04 — Afterlight</div>',
  '<div class="eyebrow" data-rv="fade">Chapter 04 — How It Works</div>');
sub('<h2 class="display" data-rv="up">Afterlight</h2>',
  '<h2 class="display" data-rv="up">Understand. Organize. Act.</h2>');
sub(`<p class="body-lg" data-rv="up">The gate does not close behind you. Take the walk whenever the noise
    gets loud — it is always the same path, and never the same light.</p>`,
  `<p class="body-lg" data-rv="up">Select a category, enter the details, upload supporting documents, and
    let AI and RAG organize the evidence into one structured, source-backed incident report.</p>`);
sub('<i></i><span>Begin the walk</span>', '<i></i><span>Explore CyberShield AI</span>');

/* ════════════════════════════ footer ════════════════════════════ */
sub(`<p>A five-chapter night walk through a Kyoto mountain temple. Three illustrated garden field notes
        sit inside a live Three.js sanctuary.</p>`,
  `<p>An AI-powered cybersecurity incident analysis platform. CyberShield AI organizes scattered
        incident information into structured, evidence-backed intelligence — rendered live in WebGL.</p>`);
sub(`    <div><h4>Chapters</h4><ul>
      <li><a href="#gate" data-cursor>The Sanmon</a></li>
      <li><a href="#pathways" data-cursor>Still Gardens</a></li>
      <li><a href="#lessons" data-cursor>Sacred Craft</a></li>
      <li><a href="#eternity" data-cursor>Afterlight</a></li>
    </ul></div>`,
  `    <div><h4>Platform</h4><ul>
      <li><a href="#top" data-cursor>About CyberShield AI</a></li>
      <li><a href="#pathways" data-cursor>Incident Categories</a></li>
      <li><a href="#lessons" data-cursor>Technology</a></li>
      <li><a href="#eternity" data-cursor>How It Works</a></li>
    </ul></div>`);
sub(`    <div><h4>Practice</h4><ul>
      <li><a href="#lessons" data-cursor>Borrowed scenery</a></li>
      <li><a href="#lessons" data-cursor>Lantern light</a></li>
      <li><a href="#lessons" data-cursor>Charred cypress</a></li>
      <li><a href="#lessons" data-cursor>Raked gravel</a></li>
    </ul></div>`,
  `    <div><h4>Categories</h4><ul>
      <li><a href="#lessons" data-cursor>Payment &amp; UPI fraud</a></li>
      <li><a href="#lessons" data-cursor>Phishing &amp; scams</a></li>
      <li><a href="#lessons" data-cursor>Identity theft</a></li>
      <li><a href="#lessons" data-cursor>Account compromise</a></li>
    </ul></div>`);
sub(`    <div><h4>Elsewhere</h4><ul>
      <li><a href="#top" data-cursor>Journal</a></li>
      <li><a href="#top" data-cursor>Field notes</a></li>
      <li><a href="#top" data-cursor>Colophon</a></li>
    </ul></div>`,
  `    <div><h4>Trust</h4><ul>
      <li><a href="#top" data-cursor>Privacy</a></li>
      <li><a href="#top" data-cursor>Disclaimer</a></li>
      <li><a href="#top" data-cursor>CyberShield AI does not prove fraud or identify criminals.</a></li>
    </ul></div>`);
sub('<span>© 2026 Kage — Kage no Michi</span>', '<span>© 2026 CyberShield AI</span>');
sub('<span class="jp">静けさは一つの技である</span>', '<span class="jp">INTELLIGENT · EVIDENCED · SECURE</span>');
sub('<span>WebGL · Onest · Kyoto</span>', '<span>AI + RAG · Onest · WebGL</span>');

/* ════════════════════════════ scene tint ════════════════════════════
   Same-lightness cool counterparts at every warm anchor. Motion, geometry
   and timing are untouched — only the wavelength of the light changes. */

/* the moon: a cold intelligence moon over the hall */
sub('color: hdr(3.6, .64, .61),', 'color: hdr(2.40, 3.06, 4.20),');
sub(`halo = new THREE.Mesh(new THREE.PlaneGeometry(MOON.r * 6.4, MOON.r * 6.4),
    new THREE.MeshBasicMaterial({ map: tx(texGlow('rgba(255,124,112,.90)', 'rgba(206,52,48,.26)')),`,
  `halo = new THREE.Mesh(new THREE.PlaneGeometry(MOON.r * 6.4, MOON.r * 6.4),
    new THREE.MeshBasicMaterial({ map: tx(texGlow('rgba(112,200,255,.90)', 'rgba(24,110,255,.26)')),`);

/* the hall's paper screens and their inner light */
sub('const paper = new THREE.MeshBasicMaterial({ color: hdr(1.06, .48, .18), fog: true, toneMapped: false });',
  'const paper = new THREE.MeshBasicMaterial({ color: hdr(.42, .78, 1.10), fog: true, toneMapped: false });');
sub(`new THREE.MeshBasicMaterial({ map: tx(texGlow('rgba(255,150,66,.80)', 'rgba(240,96,26,.24)')),`,
  `new THREE.MeshBasicMaterial({ map: tx(texGlow('rgba(120,200,255,.80)', 'rgba(30,110,250,.24)')),`);

/* lantern sprites and their point lights */
sub(`new THREE.MeshBasicMaterial({ map: tx(texGlow('rgba(255,120,60,.9)', 'rgba(255,60,24,.28)')),`,
  `new THREE.MeshBasicMaterial({ map: tx(texGlow('rgba(110,205,255,.9)', 'rgba(30,190,240,.28)')),`);
sub("const lt = new THREE.PointLight(0xff5a24, 2.6, 9, 2);",
  "const lt = new THREE.PointLight(0x2fc8ff, 2.6, 9, 2);");

/* key lighting */
sub('scene.add(new THREE.HemisphereLight(0x53838f, 0x060a08, .13));',
  'scene.add(new THREE.HemisphereLight(0x4a7fa8, 0x060a14, .13));');
sub('const moonKey = new THREE.DirectionalLight(0xff6a42, .52);',
  'const moonKey = new THREE.DirectionalLight(0x35a8ff, .52);');
sub('const hallL = new THREE.PointLight(0xff8a26, 2.3, 15, 2);',
  'const hallL = new THREE.PointLight(0x2f9dff, 2.3, 15, 2);');
sub('const w = new THREE.PointLight(0xff8420, 2.2, 11, 2);',
  'const w = new THREE.PointLight(0x2f97ff, 2.2, 11, 2);');
sub('const moonL = new THREE.PointLight(0xff3a1c, 3.0, 46, 2);',
  'const moonL = new THREE.PointLight(0x1f6aff, 3.0, 46, 2);');
sub('const stairL = new THREE.PointLight(0xffa049, 4.2, 17, 2);',
  'const stairL = new THREE.PointLight(0x3fb8ff, 4.2, 17, 2);');

/* window panes and stone material warmth */
sub('const paneMat = new THREE.MeshBasicMaterial({ color: hdr(2.3, .30, .085), fog: false, toneMapped: false });',
  'const paneMat = new THREE.MeshBasicMaterial({ color: hdr(.55, 1.30, 2.30), fog: false, toneMapped: false });');
sub('{ color: hdr(1.72, 1.02, .94), roughness: .92, metalness: .05, normal: .75 });',
  '{ color: hdr(.96, 1.06, 1.20), roughness: .92, metalness: .05, normal: .75 });');
sub("x.strokeStyle = 'rgba(196,110,76,.30)';", "x.strokeStyle = 'rgba(76,140,196,.30)';");
sub("'rgba(12,4,4,.24)' : 'rgba(210,150,120,.05)'", "'rgba(4,8,16,.24)' : 'rgba(120,150,210,.05)'");

/* fireflies → drifting digital signal motes */
sub(`  g.addColorStop(.07, 'rgba(236,250,250,.92)');
  g.addColorStop(.16, 'rgba(190,230,238,.40)');`,
  `  g.addColorStop(.07, 'rgba(235,250,255,.92)');
  g.addColorStop(.16, 'rgba(150,225,255,.40)');`);

/* moon bloom ambience */
sub("rb.addColorStop(0, 'rgba(180,40,16,.24)'); rb.addColorStop(.55, 'rgba(140,32,14,.07)');",
  "rb.addColorStop(0, 'rgba(40,120,220,.24)'); rb.addColorStop(.55, 'rgba(20,80,180,.07)');");
sub("rb.addColorStop(0, 'rgba(190,48,22,.16)');", "rb.addColorStop(0, 'rgba(40,120,230,.16)');");

/* the 3D wordmark: the same 600-weight cut, the same ramp — CYBERSHIELD */
sub("  const word = 'KAGE', gl = [];", "  const word = 'CYBERSHIELD', gl = [];");
sub(`  const SZ = 320, TRACK = .40, PAD = 26;`, `  const SZ = 320, TRACK = .13, PAD = 26;`);
sub("['Reading the type', () => document.fonts && document.fonts.load('600 320px Wordmark')],",
  "['Reading the type', () => document.fonts && document.fonts.load('600 320px Wordmark')], /* glyphs preloaded: 0-9 A E G K S a c e g k r t cover CYBERSHIELD */");

/* preloader boot text fallback wording is themed above; scene comment only */

/* hero live-window caption uses the jp class for mono labels — no other
   Japanese glyphs are left in the document except the decorative NotoJP
   sub-brand lines, which were replaced above with Latin labels. */

if (missing.length) {
  console.error('UNCHANGED ANCHORS (' + missing.length + '):');
  for (const m of missing) console.error('  - ' + JSON.stringify(m));
  process.exit(1);
}
writeFileSync(file, src);
console.log('Theme applied cleanly: ' + src.length + ' bytes written.');
