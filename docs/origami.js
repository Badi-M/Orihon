'use strict';
/* Origami: katlamayı gerçekten hesaplayan küçük bir motor + Japonca adımlar.
   Kâğıt, üst üste duran yüzlerden oluşur; her adım yüzleri bir çizgiden keser ve bir yanını yansıtır. */
const Ori = (() => {
  const side = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  function cut(poly, a, b, sg) {   // çizginin sg tarafında kalan parça
    const o = []; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], s = side(p, a, b) * sg, t = side(q, a, b) * sg; if (s >= -1e-9) o.push(p); if (s * t < -1e-12) { const k = s / (s - t); o.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); } });
    let ar = 0; o.forEach((p, i) => { const q = o[(i + 1) % o.length]; ar += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(ar) > 1e-5 ? o : null;
  }
  // k: 1 açık, -1 tam katlanmış; aradaki değerler canlandırma için
  const turn = (p, a, b, k) => { const d = [b[0] - a[0], b[1] - a[1]], l = d[0] * d[0] + d[1] * d[1], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l, m = [a[0] + d[0] * t, a[1] + d[1] * t]; return [m[0] + (p[0] - m[0]) * k, m[1] + (p[1] - m[1]) * k]; };
  const mid = f => f.p.reduce((s, q) => [s[0] + q[0] / f.p.length, s[1] + q[1] / f.p.length], [0, 0]);
  function split(faces, op) {
    const [a, b] = op.line, sg = Math.sign(side(op.move, a, b)), still = [], moved = [];
    faces.forEach(f => { const sel = !op.pick || op.pick(f, mid(f)), mv = sel && cut(f.p, a, b, sg); if (!mv) { still.push(f); return; } const st = cut(f.p, a, b, -sg); if (st) still.push({ ...f, p: st }); moved.push({ ...f, p: mv }); });
    return { still, moved };
  }
  function apply(faces, op, n) {
    if (op.turn) return [...faces].reverse().map(f => ({ ...f, p: f.p.map(q => [-q[0], q[1]]), up: !f.up }));
    if (!op.line || op.crease) return faces;
    let cur = faces; [op, ...(op.also || [])].forEach(o => { const { still, moved } = split(cur, o), m = moved.reverse().map(f => ({ ...f, up: !f.up, st: n, r: f.st === undefined && n === 0 ? 1 : f.r, p: f.p.map(q => turn(q, ...o.line, -1)) })); cur = o.behind ? [...m, ...still] : [...still, ...m]; });
    return cur;
  }
  return { side, turn, split, apply, mid };
})();

const SQ = [[0, -1], [1, 0], [0, 1], [-1, 0]], last = n => f => f.st === n;
const L = (x1, y1, x2, y2) => [[x1, y1], [x2, y2]];
/* Adım: jp|Türkçe|yanlış şıklar ve katlama tarifi */
const MODELS = [
  { id: 'inu', jp: '犬{いぬ}', tr: 'Köpek', lv: 'Kolay', color: '#C98B4E', start: SQ, steps: [
    { t: '三角{さんかく}に 折{お}ります。|Üçgen olacak şekilde katla.|Kâğıdı ters çevir.|Dört köşeyi ortaya getir.', line: L(-1, 0, 1, 0), move: [0, -1] },
    { t: '左{ひだり}と 右{みぎ}の 角{かど}を 下{した}に 折{お}ります。耳{みみ}です。|Sol ve sağ köşeyi aşağı katla. Bunlar kulak.|Alt köşeyi yukarı katla. Bu burun.|Yarıya katla ve geri aç.', line: L(.36, 0, .72, .28), move: [1, 0], also: [{ line: L(-.36, 0, -.72, .28), move: [-1, 0] }] },
    { t: '下{した}の 角{かど}を 上{うえ}に 折{お}ります。|Alt köşeyi yukarı katla.|Üst köşeyi aşağı katla.|Sağ köşeyi sola katla.', line: L(-1, .76, 1, .76), move: [0, 1] },
    { t: '顔{かお}を かきます。できあがり！|Yüzünü çiz. Bitti!|Kâğıdı ters çevir.|Kâğıdı aç.', face: '<circle cx="-.2" cy=".3" r=".055"/><circle cx=".2" cy=".3" r=".055"/><ellipse cx="0" cy=".56" rx=".09" ry=".06"/>' }] },
  { id: 'neko', jp: '猫{ねこ}', tr: 'Kedi', lv: 'Kolay', color: '#6D7F99', start: SQ, steps: [
    { t: '三角{さんかく}に 折{お}ります。|Üçgen olacak şekilde katla.|Kâğıdı aç.|Kenarları ortaya getir.', line: L(-1, 0, 1, 0), move: [0, 1] },
    { t: '上{うえ}の 角{かど}を 下{した}に 折{お}ります。|Üst köşeyi aşağı katla.|Alt köşeyi yukarı katla.|Sol köşeyi sağa katla.', line: L(-1, -.42, 1, -.42), move: [0, -1] },
    { t: '左{ひだり}と 右{みぎ}の 角{かど}を 上{うえ}に 折{お}ります。耳{みみ}です。|Sol ve sağ köşeyi yukarı katla. Bunlar kulak.|Sol ve sağ köşeyi aşağı katla. Bunlar kulak.|Üst köşeyi arkaya katla.', line: L(.22, 0, .77, -.27), move: [1, 0], also: [{ line: L(-.22, 0, -.77, -.27), move: [-1, 0] }] },
    { t: '裏返{うらがえ}します。|Ters çevir.|Yarıya katla.|Kâğıdı aç.', turn: true },
    { t: '顔{かお}を かきます。できあがり！|Yüzünü çiz. Bitti!|Kulaklarını katla.|Tekrar üçgen katla.', face: '<circle cx="-.24" cy="-.24" r=".05"/><circle cx=".24" cy="-.24" r=".05"/><path d="M-.05 -.14H.05L0 -.08ZM-.75 -.2L-.42 -.15M-.75 -.05L-.42 -.09M.75 -.2L.42 -.15M.75 -.05L.42 -.09" stroke="#16202f" stroke-width=".018"/>' }] },
  { id: 'inko', jp: 'インコ', tr: 'Muhabbet kuşu (Kaymak ve Aki)', lv: 'Kolay', color: '#93AE34', start: SQ, steps: [
    { t: '半分{はんぶん}に 折{お}って、開{ひら}きます。線{せん}が できます。|Yarıya katlayıp aç. Bir çizgi oluşur.|Üçgen katla ve öyle bırak.|Ters çevir ve yüz çiz.', line: L(0, -1, 0, 1), move: [1, 0], crease: true },
    { t: '右{みぎ}と 左{ひだり}を 真{ま}ん中{なか}の 線{せん}に 合{あ}わせて 折{お}ります。|Sağı ve solu ortadaki çizgiye denk getirip katla.|Üst köşeyi ortadaki çizgiye katla.|Sağı ve solu arkaya katla.', line: L(0, 1, .4142, 0), move: [1, 0], also: [{ line: L(0, 1, -.4142, 0), move: [-1, 0] }] },
    { t: '裏返{うらがえ}します。|Ters çevir.|Aç.|Yarıya katla.', turn: true },
    { t: '上{うえ}の 角{かど}を 前{まえ}に 折{お}ります。くちばしです。|Üst köşeyi öne katla. Bu gaga.|Alt köşeyi öne katla. Bu kuyruk.|Üst köşeyi arkaya katla. Bu kulak.', line: L(-1, -.62, 1, -.62), move: [0, -1] },
    { t: '目{め}を かきます。できあがり！|Gözlerini çiz. Bitti!|Kanatlarını aç.|Ters çevir.', face: '<circle cx="-.3" cy="-.44" r=".045"/><circle cx=".3" cy="-.44" r=".045"/>' }] },
  { id: 'koppu', jp: 'コップ', tr: 'Bardak', lv: 'Orta', color: '#3E8FC0', start: SQ, steps: [
    { t: '三角{さんかく}に 折{お}ります。|Üçgen olacak şekilde katla.|Kare olacak şekilde katla.|Ters çevir.', line: L(-1, 0, 1, 0), move: [0, 1] },
    { t: '右{みぎ}の 角{かど}を 左{ひだり}に 折{お}ります。|Sağ köşeyi sola katla.|Sol köşeyi sağa katla.|Üst köşeyi aşağı katla.', line: L(.4142, -.5858, .1716, 0), move: [1, 0] },
    { t: '左{ひだり}の 角{かど}を 右{みぎ}に 折{お}ります。|Sol köşeyi sağa katla.|Sağ köşeyi sola katla.|Alt kenarı yukarı katla.', line: L(-.4142, -.5858, -.1716, 0), move: [-1, 0] },
    { t: '上{うえ}の 角{かど}を 一枚{いちまい}だけ 前{まえ}に 折{お}ります。|Üst köşenin yalnızca bir katını öne katla.|Üst köşenin iki katını da öne katla.|Alt köşeyi öne katla.', line: L(-1, -.5858, 1, -.5858), move: [0, -1], pick: f => f.r === 1 },
    { t: '残{のこ}りの 角{かど}を 後{うし}ろに 折{お}ります。|Kalan köşeyi arkaya katla.|Kalan köşeyi öne katla.|Kalan köşeyi kes.', line: L(-1, -.5858, 1, -.5858), move: [0, -1], behind: true },
    { t: '上{うえ}を 開{ひら}きます。できあがり！|Üstünü aç. Bitti!|Altını aç. Bitti!|Üstünü kapat.' }] },
  { id: 'kabuto', jp: 'かぶと', tr: 'Samuray miğferi', lv: 'Orta', color: '#C9304B', start: SQ, steps: [
    { t: '三角{さんかく}に 折{お}ります。|Üçgen olacak şekilde katla.|Yarıya katlayıp aç.|Kenarları arkaya katla.', line: L(-1, 0, 1, 0), move: [0, -1] },
    { t: '左{ひだり}と 右{みぎ}の 角{かど}を 下{した}の 角{かど}に 合{あ}わせます。|Sol ve sağ köşeyi alt köşeye denk getir.|Sol ve sağ köşeyi üst köşeye denk getir.|Alt köşeyi üst kenara denk getir.', line: L(0, 0, .5, .5), move: [1, 0], also: [{ line: L(0, 0, -.5, .5), move: [-1, 0] }] },
    { t: 'その 角{かど}を 上{うえ}に 折{お}ります。|O köşeleri yukarı katla.|O köşeleri arkaya katla.|O köşeleri aç.', line: L(-1, .5, 1, .5), move: [0, 1], pick: last(1) },
    { t: '角{かど}を 外{そと}に 折{お}ります。かぶとの 角{つの}です。|Köşeleri dışa katla. Bunlar miğferin boynuzu.|Köşeleri içe katla. Bunlar miğferin gözü.|Köşeleri aşağı katla ve kes.', line: L(0, .5, .2, .2), move: [0, 0], pick: (f, c) => f.st === 2 && c[0] > 0, also: [{ line: L(0, .5, -.2, .2), move: [0, 0], pick: (f, c) => f.st === 2 && c[0] < 0 }] },
    { t: '下{した}の 角{かど}を 一枚{いちまい}だけ 上{うえ}に 折{お}ります。|Alt köşenin yalnızca bir katını yukarı katla.|Alt köşenin iki katını yukarı katla.|Üst köşenin bir katını aşağı katla.', line: L(-1, .62, 1, .62), move: [0, 1], pick: f => f.r === 1 },
    { t: 'もう一度{いちど} 上{うえ}に 折{お}ります。|Bir kez daha yukarı katla.|Bir kez daha aşağı katla.|Geri aç.', line: L(-1, .5, 1, .5), move: [0, 1], pick: f => f.r === 1 },
    { t: '残{のこ}りを 後{うし}ろに 折{お}ります。できあがり！|Kalanı arkaya katla. Bitti!|Kalanı öne katla. Bitti!|Kalanı kes. Bitti!', line: L(-1, .5, 1, .5), move: [0, 1], behind: true }] },
  { id: 'hikouki', jp: '紙飛行機{かみひこうき}', tr: 'Kâğıt uçak', lv: 'Kolay', color: '#F0A030', start: [[-.68, -.96], [.68, -.96], [.68, .96], [-.68, .96]], steps: [
    { t: '長{なが}い 紙{かみ}を 半分{はんぶん}に 折{お}って、開{ひら}きます。|Uzun kâğıdı yarıya katlayıp aç.|Uzun kâğıdı üçgen katla.|Uzun kâğıdı kes.', line: L(0, -1, 0, 1), move: [1, 0], crease: true },
    { t: '上{うえ}の 角{かど}を 真{ま}ん中{なか}に 折{お}ります。|Üst köşeleri ortaya katla.|Alt köşeleri ortaya katla.|Üst köşeleri arkaya katla.', line: L(0, -.96, .68, -.28), move: [.68, -.96], also: [{ line: L(0, -.96, -.68, -.28), move: [-.68, -.96] }] },
    { t: 'もう一度{いちど} 真{ま}ん中{なか}に 折{お}ります。|Bir kez daha ortaya katla.|Bir kez daha aç.|Bir kez daha ters çevir.', line: L(0, -.96, .68, .6817), move: [.68, -.28], also: [{ line: L(0, -.96, -.68, .6817), move: [-.68, -.28] }] },
    { t: '裏返{うらがえ}して、半分{はんぶん}に 折{お}ります。|Ters çevirip yarıya katla.|Ters çevirip aç.|Yarıya katlayıp kes.', pre: 'turn', line: L(0, -1, 0, 1), move: [1, 0] },
    { t: '羽{はね}を 折{お}ります。反対{はんたい}も 同{おな}じです。|Kanadı katla. Diğer taraf da aynı.|Kanadı kes. Diğer taraf kalsın.|Burnunu katla. Diğer taraf da aynı.', line: L(-.16, -1, -.16, 1), move: [-1, 0], pick: last(3), also: [{ line: L(-.16, -1, -.16, 1), move: [-1, 0], behind: true, pick: f => f.st !== 3 && f.st !== 4 }] },
    { t: '羽{はね}を 広{ひろ}げて、飛{と}ばしましょう！|Kanatları aç ve hadi uçuralım!|Kanatları kapat ve sakla.|Kanatları boya ve kurut.', open: 3, face: '<path d="M0 -.96L-.16 .96H.16Z" fill="#C97F1C"/><path d="M0 -.96V.96" stroke="#8A5410" stroke-width=".014"/>' }] }
];
// app.js, tok() hazır olunca çağırır.
function initOrigami() {
  for (const m of MODELS) { m.name = tok(m.jp); m.steps = m.steps.map(s => { const [jp, tr, a, b] = s.t.split('|'); return { ...s, jp, tr, wrong: [a, b] }; }); }
  ORI.items = ORI.items.map(([w, k, t]) => ITEMS[w] || (ITEMS[w] = item(w, k, t)));
}
function stateAt(m, k) { let f = [{ p: m.start, up: false, r: 0 }]; for (let i = 0; i < k; i++) { const s = m.steps[i]; if (s.pre) f = Ori.apply(f, { turn: true }, i); f = Ori.apply(f, s, i); } return f; }

const pts = p => p.map(q => q.map(v => v.toFixed(4)).join(',')).join(' ');
function paper(m, faces, opt = {}) {
  const back = '#F6F3EA', col = f => f.up ? m.color : back, all = faces.flatMap(f => f.p), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const vb = opt.fit ? [Math.min(...xs) - .12, Math.min(...ys) - .12, Math.max(...xs) - Math.min(...xs) + .24, Math.max(...ys) - Math.min(...ys) + .24] : [-1.25, -1.2, 2.5, 2.4];
  const poly = (f, i) => `<polygon points="${pts(f.p.map(q => [q[0], q[1] + .012]))}" fill="#000" opacity=".16"/><polygon points="${pts(f.p)}" fill="${Art.shade(col(f), f.up ? -(i % 3) * .05 : -(i % 3) * .025)}" stroke="${Art.shade(col(f), -.32)}" stroke-width=".008" stroke-linejoin="round"/>`;
  return `<svg class="ori" viewBox="${vb.join(' ')}" aria-hidden="true">${faces.map(poly).join('')}${opt.over || ''}</svg>`;
}
const faceSVG = s => s && s.face ? `<g fill="#16202f">${s.face}</g>` : '';
const finalAt = m => { const o = m.steps[m.steps.length - 1].open; return o ? Ori.apply(stateAt(m, o), { turn: true }, o) : stateAt(m, m.steps.length); };
const finished = m => paper(m, finalAt(m), { fit: true, over: faceSVG(m.steps[m.steps.length - 1]) });
function guide(s) {   // kesik çizgi ve hareket oku
  if (!s.line) return ''; return [s, ...(s.also || [])].map(o => { const [a, b] = o.line, d = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / d * .12, (b[1] - a[1]) / d * .12], c = Ori.turn(o.move, a, b, -1), mv = o.move, mx = (mv[0] + c[0]) / 2 + (c[1] - mv[1]) * .22, my = (mv[1] + c[1]) / 2 - (c[0] - mv[0]) * .22, an = Math.atan2(c[1] - my, c[0] - mx);
    return `<path d="M${a[0] - e[0]} ${a[1] - e[1]}L${b[0] + e[0]} ${b[1] + e[1]}" stroke="#1F6FD0" stroke-width=".018" stroke-dasharray=".05 .035" fill="none"/>` + `<path d="M${mv} Q${mx} ${my} ${c}" stroke="#C9304B" stroke-width=".026" fill="none"/><path d="M0 0L-.09 .045L-.09 -.045Z" fill="#C9304B" transform="translate(${c}) rotate(${an * 180 / Math.PI})"/>`; }).join('');
}
// Katlanmayı canlandır: hareket eden parça çizginin etrafında döner.
function foldAnim(m, k, host, done) {
  const s = m.steps[k]; let base = stateAt(m, k); if (s.pre) base = Ori.apply(base, { turn: true }, k); const t0 = performance.now(), dur = s.turn ? 700 : 900, legs = s.line ? [s, ...(s.also || [])] : [];
  if (!s.line && !s.turn) { host.innerHTML = paper(m, s.open ? finalAt(m) : base, { over: faceSVG(s) }); return done(); }
  const frame = now => { if (!host.isConnected) return; let t = Math.min(1, Math.max(0, (now - t0) / dur)); const e = t * t * (3 - 2 * t);
    if (s.turn) { const q = Math.cos(Math.PI * e), f = q > 0 ? base : Ori.apply(base, { turn: true }, k); host.innerHTML = paper(m, f.map(x => ({ ...x, p: x.p.map(v => [v[0] * Math.abs(q), v[1]]) }))); }
    else { const q = Math.cos(Math.PI * (s.crease ? Math.sin(Math.PI * e) * .999 : e)); let still = base, front = [], behind = []; legs.forEach(o => { const r = Ori.split(still, o); still = r.still; let mv = r.moved.map(f => ({ ...f, up: q < 0 ? !f.up : f.up, p: f.p.map(v => Ori.turn(v, ...o.line, q)) })); if (q < 0) mv = mv.reverse(); (o.behind ? behind : front).push(...mv); }); host.innerHTML = paper(m, [...behind, ...still, ...front]); }
    if (t < 1) requestAnimationFrame(frame); else { host.innerHTML = paper(m, stateAt(m, k + 1), { over: s.crease ? '<path d="M0 -1V1" stroke="#9fb0b8" stroke-width=".01" stroke-dasharray=".03 .03"/>' : '' }); done(); } };
  requestAnimationFrame(frame);
}

const ORI = { id: 'ori', items: ['折る|おる|katlamak', '開く|ひらく|açmak (kâğıdı)', '裏返す|うらがえす|ters çevirmek', '合わせる|あわせる|denk getirmek', '半分|はんぶん|yarım', '三角|さんかく|üçgen', '四角|しかく|kare', '角|かど|köşe', '真ん中|まんなか|orta', '線|せん|çizgi', '上|うえ|üst, yukarı', '下|した|alt, aşağı', '前|まえ|ön', '後ろ|うしろ|arka', '顔|かお|yüz', '折り紙|おりがみ|origami'].map(x => x.split('|')) };

let oriTab = 'models';
const PAGE_ORIGAMI = () => {
  const made = S.ori || {}, body = {
    models: () => h('.models', {}, MODELS.map(m => h('button.model', { onclick: () => foldModel(m) }, raw(finished(m)), h('span.jp', { lang: 'ja' }, raw(m.name.html)), h('b', {}, m.tr), h('small', {}, `${m.lv}, ${m.steps.length} adım`), made[m.id] ? h('span.hanko', { lang: 'ja', 'aria-label': 'yapıldı' }, '済') : null))),
    words: () => h('.words', { style: 'max-width:760px;max-height:none' }, ORI.items.map(i => h('button.wrow', { onclick: () => say(i.k) }, jp(i), h('span', {}, i.t), h('span.dots', {}, [1, 3, 5].map(n => h('i' + ((S.it[i.id] || {}).b >= n ? '.on' : ''))))))),
    quiz: () => h('div', {}, h('p', { style: 'margin-bottom:16px' }, 'Katlama kelimelerinden 12 soruluk karışık alıştırma.'), h('button.btn.go', { onclick: () => { const s = shuffle(ORI.items), P = ORI.items; runner([['match', s.slice(0, 5), P], ...s.slice(0, 4).map(i => ['read', i, P]), ...s.slice(4, 8).map(i => ['pick', i, P]), ...s.slice(8, 11).map(i => ['type', i, P])], { retry: true, back: 'origami', end: r => { gain(8 + r.right); pluck(SND.win); go('origami'); } }); } }, 'Başla')) };
  show(h('.page', {}, h('h1', {}, 'Origami'), h('p.soft', {}, 'Eline kare bir kâğıt al (uçak için A4). Talimatlar Japonca; ne dediğini anla, sonra katla.'),
    tabs([['models', 'Modeller'], ['words', 'Kelimeler'], ['quiz', 'Alıştırma']], oriTab, t => { oriTab = t; PAGE_ORIGAMI(); }), body[oriTab]()));
};
function foldModel(m) {
  let k = 0, right = 0; const bar = h('i'), host = h('.fold'), box = h('div'), sheet = h('.sheet.foldsheet', {}, host, box);
  show(h('.lesson', { style: 'max-width:1040px' }, h('.lbar', {}, X('origami'), h('.prog', {}, bar), toggles()), sheet));
  const jpLine = s => h('.q.jp', { lang: 'ja', style: 'font-size:29px;margin-bottom:6px' }, s.jp.split(' ').map(x => h('span.tok', {}, raw(tok(x).html)))), plain = s => s.jp.replace(RB, '$1').replace(/ /g, '');
  const roma = s => h('p.roma', { style: 'margin-bottom:16px' }, s.jp.replace(RB, '$2').replace(/[。、！]/g, ' ').trim().split(/ +/).map(x => { const mm = x.match(/^(.+?)([をはがにのもと]|です|だけ)$/), cl = x.replace(/[。、！]/g, ''); return mm && x !== 'その' ? Kana.toRomaji(mm[1]) + ' ' + Kana.tokenRomaji(mm[2]) : Kana.toRomaji(cl); }).join(' '));
  const step = () => {
    bar.style.transform = `scaleX(${k / m.steps.length})`; if (k === m.steps.length) return end(); const s = m.steps[k]; let f = stateAt(m, k); if (s.pre) f = Ori.apply(f, { turn: true }, k); host.innerHTML = paper(m, stateAt(m, k));
    const opts = options(shuffle([s.tr, ...s.wrong]), s.tr, o => o, ok => { if (ok) right++; pluck(ok ? SND.ok : SND.no); miss(ok); host.innerHTML = paper(m, f, { over: guide(s) });
      const nx = h('button.btn.go', { disabled: true, onclick: () => { k++; step(); } }, k + 1 === m.steps.length ? 'Bitir' : 'Katladım'), again = h('button.btn.alt', { disabled: true, onclick: () => play1() }, 'Tekrar göster');
      const play1 = () => { nx.disabled = again.disabled = true; foldAnim(m, k, host, () => { nx.disabled = again.disabled = false; nx.focus({ preventScroll: true }); }); };
      box.append(h('.foot', {}, photo(ok ? 'aki' : 'kaymak'), h('.fb.' + (ok ? 'ok' : 'no'), { role: 'status' }, ok ? 'Doğru! ' : '', s.tr)), h('.row', { style: 'margin-top:14px' }, nx, again)); setTimeout(() => host.isConnected && play1(), 900); });
    opts.style.gridTemplateColumns = '1fr'; box.replaceChildren(h('.ask', {}, `Adım ${k + 1}/${m.steps.length}: ne yapman isteniyor?`), h('.row', { style: 'flex-wrap:nowrap;align-items:flex-start;gap:0' }, spk(plain(s)), jpLine(s)), roma(s), opts); say(plain(s));
  };
  const end = () => { const first = !(S.ori[m.id]); S.ori[m.id] = 1; const xp = (first ? 15 : 5) + right; gain(xp); top_(); pluck(SND.win); host.innerHTML = finished(m); const b = h('button.btn.go', { onclick: () => { oriTab = 'quiz'; go('origami'); } }, 'Kelimeleri pekiştir');
    box.replaceChildren(h('h1', {}, raw(m.name.html), ' hazır!'), h('p', { style: 'margin:10px 0 18px' }, `${m.steps.length} talimatın ${right} tanesini doğru anladın. +${xp} puan`), h('.row', {}, b, h('button.btn.alt', { onclick: () => { oriTab = 'models'; go('origami'); } }, 'Başka model'))); b.focus({ preventScroll: true }); };
  step();
}
