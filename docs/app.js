'use strict';
/* ---------- yardımcılar ---------- */
const $ = (s, r = document) => r.querySelector(s);
const raw = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };   // yalnızca kendi içeriğimiz için
function h(tag, a = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const k in a) { if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else if (a[k] === true) e.setAttribute(k, ''); else if (a[k] !== false && a[k] != null) e.setAttribute(k, a[k]); }
  e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e;
}
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const day = (o = 0) => { const d = new Date(); d.setDate(d.getDate() + o); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const num = '一二三四五六七八九十'; const kanjiNum = n => n <= 10 ? num[n - 1] : '十' + num[n - 11];

/* ---------- içerik ---------- */
const item = (w, k, t, kana) => ({ w, k, t, kana, id: w });
function parseSent(s) {
  const [jp, tr, wrong, strict] = s.split('|');
  const toks = jp.split(' ').map(x => { const gap = x[0] === '*'; if (gap) x = x.slice(1); return { ...tok(x), gap }; });
  return { toks, tr, wrong: wrong.split(',').map(tok), strict: !!strict, text: toks.map(t => t.p).join(''), id: 's:' + toks.map(t => t.p).join('') };
}
const RB = /([\u4e00-\u9fff々]+)\{([^}]+)\}/g;
function tok(x) { return { p: x.replace(RB, '$1'), k: x.replace(RB, '$2'), html: x.replace(RB, '<ruby>$1<rt>$2</rt></ruby>') }; }
const kanaItem = c => { const r = Kana.toRomaji(c), h2 = Kana.toHira(c); return item(c, c, { ぢ:'ji (di)', づ:'zu (du)', を:'o (wo)' }[h2] || r, true); };

for (const w of WORLDS) {
  if (w.kana) {
    w.lessons = [];
    for (const kata of [false, true]) KANA_ROWS.forEach(([t, s]) => {
      const list = s.includes(' ') ? s.split(' ') : [...s];
      w.lessons.push({ title: (kata ? 'Katakana: ' : 'Hiragana: ') + t, items: list.map(c => kanaItem(kata ? Kana.toKata(c) : c)), sents: [] });
    });
    w.items = w.lessons.flatMap(l => l.items); w.S = [];
  } else {
    w.items = w.words.map(x => item(...x.split('|'))); w.S = w.sents.map(parseSent);
    w.lessons = [0, 1, 2, 3].map(i => ({ title: 'Ders ' + (i + 1), items: w.items.slice(i * 4, i * 4 + 4), sents: w.S.slice(i * 2, i * 2 + 2), tip: w.tips[i].split('|') }));
  }
  // Bölüm haritası: dersler, araya vahşi yaratık, sonda boss.
  w.nodes = [];
  w.lessons.forEach((l, i) => { w.nodes.push({ kind: 'lesson', i }); const n = i + 1, last = n === w.lessons.length;
    if (MINI[w.id] && (n === 1 || n === 3)) w.nodes.push({ kind: 'mini', g: n >> 1 });
    if (last) w.nodes.push({ kind: 'boss', upto: n }); else if (w.kana ? [4, 8, 11, 15, 19].includes(n) : n === 2) w.nodes.push({ kind: 'wild', upto: n }); });
}
const W = Object.fromEntries(WORLDS.map(w => [w.id, w]));
const HALF = W.kana.items.length / 2;   // ilk yarı hiragana, ikinci yarı katakana
const ITEMS = {}, SENTS = {}; WORLDS.forEach(w => { w.items.forEach(i => ITEMS[i.id] = i); w.S.forEach(s => SENTS[s.id] = s); });
initOrigami();
const MATES = { kaymak: { tpl: 'parrot', name: 'カイマク', tr: 'Kaymak', color: '#F3F4EE', img: 'kaymak.png' }, aki: { tpl: 'parrot', name: 'アキ', tr: 'Aki', color: '#93AE34', img: 'aki.png' }, start: { tpl: 'crane', name: 'オリヅル', tr: 'Kâğıt Turna', color: '#F4F7F8' } };
WORLDS.forEach(w => CREATURES[w.id].forEach(([tpl, name, tr], i) => MATES[w.id + i] = { tpl, name, tr, color: i ? w.colors[4] : Art.shade(w.colors[1], .25) }));

/* ---------- kayıt ---------- */
const APP = location.hostname === 'localhost' && /^4783\d$/.test(location.port);   // exe içinde miyiz?
const fresh = () => ({ ts: 0, xp: 0, days: {}, streak: 0, last: '', it: {}, done: {}, team: { kaymak: 0, aki: 0, start: 0 }, mate: 'kaymak', world: 'kana', best: 0, hw: '', mg: {}, ori: {}, set: { romaji: true, furi: true, sound: true, auto: true, theme: '' } });
function clean(o) {   // içe aktarılan veriyi yalnızca bildiğimiz alanlara indir
  const s = fresh(); if (!o || typeof o !== 'object') return s;
  const n = v => Number.isFinite(v) && v >= 0 ? v : 0, dt = v => /^\d{4}-\d\d-\d\d$/.test(v) ? v : '';
  ['ts', 'xp', 'streak', 'best'].forEach(k => s[k] = n(o[k])); s.last = dt(o.last); s.hw = dt(o.hw);
  for (const k in o.days || {}) if (dt(k)) s.days[k] = n(o.days[k]);
  for (const k in o.it || {}) if (ITEMS[k] || SENTS[k]) { const v = o.it[k] || {}; s.it[k] = { b: Math.min(6, n(v.b)), d: dt(v.d) || day(), m: n(v.m) }; }
  for (const k in o.done || {}) if (W[k]) s.done[k] = Math.min(W[k].nodes.length, n(o.done[k]));
  for (const k in o.team || {}) if (MATES[k]) s.team[k] = n(o.team[k]);
  for (const k in o.mg || {}) if (MINI[k.slice(0, 3)]) s.mg[k] = n(o.mg[k]);
  MODELS.forEach(m => { if (o.ori && o.ori[m.id]) s.ori[m.id] = 1; });
  if (o.mate in s.team) s.mate = o.mate; if (W[o.world]) s.world = o.world;
  for (const k in s.set) if (o.set && typeof o.set[k] === typeof s.set[k]) s.set[k] = o.set[k];
  return s;
}
const readLocal = () => { try { return JSON.parse(localStorage.getItem('orihon')); } catch { return null; } };
let S = clean(readLocal()), saveT;
function save() {
  S.ts = Date.now(); try { localStorage.setItem('orihon', JSON.stringify(S)); } catch { }
  if (APP) { clearTimeout(saveT); saveT = setTimeout(() => fetch('/api/save', { method: 'POST', body: JSON.stringify(S), keepalive: true }).catch(() => { }), 250); }
}
const GAP = [0, 1, 2, 4, 8, 16, 35];   // gün: kutu yükseldikçe tekrar arası açılır
function grade(id, ok) {
  const v = S.it[id] || { b: 0, d: day(), m: 0 };
  if (ok) { if (v.d <= day() || !S.it[id]) { v.b = Math.min(6, v.b + 1); v.d = day(GAP[v.b]); } }
  else { v.b = Math.max(0, v.b - 2); v.d = day(); v.m++; }
  S.it[id] = v; save(); miss(ok);
}
// Yanlışlar birikince (üst üste 3 ya da dağınık 5) papağanlar tepki verir. Araya girmez, tıklamayı engellemez.
let heat = 0, oopsN = Math.random() * 2 | 0;
function miss(ok) { heat = ok ? Math.max(0, heat - .5) : heat + 1; if (heat >= 3) { heat = 0; oops(); } }
function oops() {
  $('.oops')?.remove(); const aki = oopsN++ % 2 === 0, img = (src, alt, cls = '') => h('img' + cls, { src, alt });
  const pic = aki ? h('.pic', {}, img('aki-saskin.webp', 'Aki şaşkın')) : h('.pic.kay', {}, img('kaymak-yakin.jpg', 'Kaymak sana bakıyor'), img('kaymak-origami.png', '', '.paper'));
  const e = h('.oops', { role: 'status' }, pic, h('p', {}, h('b', {}, aki ? 'Aki' : 'Kaymak'), pick(aki ? ['Bu ne hız? Bir nefes al, tekrar bak.', 'Başım döndü! Yavaş yavaş gidelim.'] : ['Yakından bakıyorum. Bir daha dene.', 'Şaşkınlıktan kâğıda döndüm! Acele etme.'])));
  document.body.append(e); setTimeout(() => e.remove(), 6000);
}
const due = () => Object.keys(S.it).filter(k => S.it[k].d <= day()).sort((a, b) => S.it[a].b - S.it[b].b || S.it[b].m - S.it[a].m);
function gain(xp) {
  const t = day(); S.xp += xp; S.days[t] = (S.days[t] || 0) + xp;
  if (S.last !== t) { S.streak = S.last === day(-1) ? S.streak + 1 : 1; S.last = t; }
  save();
}
const streak = () => S.last >= day(-1) ? S.streak : 0;
const mateLv = id => 1 + Math.floor((S.team[id] || 0) / 60);
const GOAL = 60;

/* ---------- ses ---------- */
let voice = null;
const findVoice = () => { const v = (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter(v => /^ja/i.test(v.lang)); voice = v.find(x => /nanami/i.test(x.name)) || v.find(x => x.localService) || v[0] || null; };
if (window.speechSynthesis) { findVoice(); speechSynthesis.onvoiceschanged = findVoice; }
function say(t, rate = .9) { if (!voice) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = voice; u.lang = 'ja-JP'; u.rate = rate; speechSynthesis.speak(u); }
let ac;
function pluck(notes) {   // küçük koto tınısı
  if (!S.set.sound) return;
  try { ac = ac || new AudioContext(); notes.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .08; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + .45); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .5); }); } catch { }
}
const SND = { ok: [587, 880], no: [196, 175], crit: [587, 740, 880, 1175], win: [440, 587, 659, 880, 1175] };
const SPK = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l6 5V4L7 9Z"/><path d="M16 8a5 5 0 0 1 0 8M18.500 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const spk = (t, huge) => voice ? h('button.spk' + (huge ? '.huge' : ''), { type: 'button', 'aria-label': 'Dinle', onclick: () => say(t) }, raw(SPK)) : null;

/* ---------- Japonca gösterimi ---------- */
const hasKanji = s => /[\u4e00-\u9fff]/.test(s);
function jpHTML(it) {
  if (!hasKanji(it.w)) return it.w;
  let w = it.w, k = Kana.toHira(it.k), tail = ''; while (w.length > 1 && Kana.toHira(w.slice(-1)) === k.slice(-1)) { tail = w.slice(-1) + tail; w = w.slice(0, -1); k = k.slice(0, -1); }
  return `<ruby>${w}<rt>${k}</rt></ruby>${tail}`;
}
function jp(it, roma = true) { return h('span', {}, h('span.jp', { lang: 'ja' }, raw(jpHTML(it))), roma && !it.kana ? h('span.roma', { style: 'display:block' }, Kana.toRomaji(it.k)) : null); }
const sentRoma = s => s.toks.map(t => Kana.tokenRomaji(t.k)).join(' ');
const sentJP = (s, hide) => h('span.jp', { lang: 'ja' }, s.toks.map(t => hide && t.gap ? h('span.blank', {}, '\u3000') : h('span.tok', {}, raw(t.html))), '。');

/* ---------- egzersizler ----------
   Her biri kutuya kendini çizer ve bitince cb(doğruMu, doğruCevapDüğümü) çağırır. */
const others = (it, pool, key) => { const seen = new Set([it[key], it.t, it.w]); return shuffle(pool).filter(o => o.id !== it.id && !seen.has(o[key]) && seen.add(o[key])).slice(0, 3); };
const answerOf = it => h('span', {}, h('span.jp', { lang: 'ja' }, raw(jpHTML(it))), it.kana ? ' = ' + it.t : ` ${Kana.toRomaji(it.k)} = ${it.t}`);
function options(list, right, draw, cb) {
  const box = h('.opts');
  list.forEach((o, i) => box.append(h('button.opt', { type: 'button', onclick: e => {
    const ok = o === right; [...box.children].forEach((b, j) => { b.disabled = true; if (list[j] === right) b.classList.add('ok'); }); if (!ok) e.currentTarget.classList.add('no'); cb(ok);
  } }, h('kbd', {}, String(i + 1)), draw(o))));
  return box;
}
const EX = {
  read(box, it, pool, cb) {
    box.append(h('.ask', {}, it.kana ? 'Bu nasıl okunur?' : 'Bu ne demek?'), h('.q', {}, it.kana ? null : spk(it.k), jp(it)));
    if (!it.kana) say(it.k);
    box.append(options(shuffle([it, ...others(it, pool, 't')]), it, o => o.t, ok => { if (it.kana) say(it.k); cb(ok, answerOf(it)); }));
  },
  pick(box, it, pool, cb) {
    box.append(h('.ask', {}, it.kana ? 'Hangisi bu ses?' : 'Japoncası hangisi?'), h('.q', {}, it.t),
      options(shuffle([it, ...others(it, pool, 'k')]), it, o => jp(o), ok => { say(it.k); cb(ok, answerOf(it)); }));
  },
  listen(box, it, pool, cb) {
    box.append(h('.ask', {}, 'Dinle ve seç'), h('.q', {}, spk(it.k, true))); setTimeout(() => say(it.k), 150);
    box.append(options(shuffle([it, ...others(it, pool, 'k')]), it, o => h('span.jp', { lang: 'ja' }, o.kana ? o.w : Kana.toHira(o.k)), ok => cb(ok, answerOf(it))));
  },
  type(box, it, pool, cb) {
    const inp = h('input.inp', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', lang: 'ja', 'aria-label': 'Cevabın' });
    const go = h('button.btn', { type: 'submit', disabled: true }, 'Kontrol et');
    const live = () => { if (!it.kana) { const v = Kana.romajiToHira(inp.value, true); if (v !== inp.value) inp.value = v; } go.disabled = !inp.value.trim(); };
    inp.addEventListener('input', e => { if (!e.isComposing) live(); }); inp.addEventListener('compositionend', live);
    box.append(h('.ask', {}, it.kana ? 'Okunuşunu Latin harfleriyle yaz' : 'Japoncasını yaz (romaji yazınca kana\'ya döner)'), it.kana ? h('.q', {}, jp(it)) : h('.q', {}, it.t),
      h('form', { onsubmit: e => { e.preventDefault(); if (inp.disabled || !inp.value.trim()) return; inp.disabled = true; go.remove();
        const ok = inp.value.trim() === it.w || Kana.same(inp.value, it.k); say(it.k); cb(ok, answerOf(it)); } }, inp, h('.row', { style: 'margin-top:16px' }, go)));
    inp.focus({ preventScroll: true });
  },
  gap(box, s, pool, cb) {
    const right = s.toks.find(t => t.gap), q = h('.q', {}, sentJP(s, true));
    box.append(h('.ask', {}, 'Boşluğa ne gelir?'), q, h('p', { style: 'margin:-10px 0 20px' }, s.tr),
      options(shuffle([right, ...s.wrong]), right, o => h('span.jp', { lang: 'ja' }, raw(o.html)), ok => { q.replaceChildren(spk(s.text) || '', sentJP(s)); say(s.text); cb(ok, h('span', {}, h('span.jp', { lang: 'ja' }, raw(right.html)), h('span.roma', { style: 'display:block' }, sentRoma(s)))); }));
  },
  build(box, s, pool, cb) {
    const extra = shuffle(s.wrong).slice(0, 2), tiles = shuffle([...s.toks, ...extra]), chosen = [];
    const tray = h('.tray'), bank = h('.bank'), go = h('button.btn', { type: 'button', disabled: true }, 'Kontrol et');
    const btns = tiles.map((t, i) => h('button.tile', { type: 'button', lang: 'ja', onclick: () => { chosen.push(i); draw(); } }, raw(t.html))); bank.append(...btns);
    const draw = () => { btns.forEach((b, i) => { const u = chosen.includes(i); b.classList.toggle('used', u); b.disabled = u; });
      tray.replaceChildren(...chosen.map((c, n) => h('button.tile', { type: 'button', lang: 'ja', onclick: () => { chosen.splice(n, 1); draw(); } }, raw(tiles[c].html)))); go.disabled = !chosen.length; };
    go.onclick = () => { go.remove(); [...tray.children, ...btns].forEach(b => b.disabled = true); say(s.text);
      cb(sameSentence(chosen.map(i => tiles[i].p), s), h('span', {}, sentJP(s), h('span.roma', { style: 'display:block' }, sentRoma(s)))); };
    box.append(h('.ask', {}, 'Cümleyi kur'), h('.q', {}, s.tr), tray, bank, h('.row', { style: 'margin-top:18px' }, go));
  },
  match(box, items, pool, cb) {
    const g = h('.opts.match'), L = shuffle(items), R = shuffle(items); let a = null, left = items.length, clean = true;
    const mk = (it, side) => { const b = h('button.opt', { type: 'button', onclick: () => {
      if (!a || a.side === side) { a && a.b.classList.remove('sel'); a = { b, it, side }; b.classList.add('sel'); if (side) say(it.k); return; }
      if (side) say(it.k); const o = a; a = null; o.b.classList.remove('sel');
      if (o.it === it) { [b, o.b].forEach(x => { x.classList.add('ok', 'gone'); x.disabled = true; }); pluck([660]); if (!--left) cb(clean, null); }
      else { clean = false; grade(it.id, false); [b, o.b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 450); }); pluck(SND.no); }
    } }, side ? jp(it) : it.t); return b; };
    L.forEach((it, i) => g.append(mk(it, 1), mk(R[i], 0)));
    box.append(h('.ask', {}, 'Eşleştir: bir soldan, bir sağdan'), g);
  },
  draw(box, it, pool, cb) {
    const ch = it.kana ? it.w : ([...it.w].find(hasKanji) || it.w[0]), N = 300, cv = h('canvas.draw', { width: N, height: N, 'aria-label': 'Çizim alanı' }), x = cv.getContext('2d');
    const strokes = []; let cur = null;
    const glyph = (c, col) => { c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${[...ch].length > 1 ? 130 : 230}px ${getComputedStyle(document.documentElement).getPropertyValue('--jp')}`; c.fillText(ch, N / 2, N / 2 + 6); };
    const lines = (c, w) => { c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; strokes.forEach(s => { c.beginPath(); c.moveTo(...s[0]); s.forEach(p => c.lineTo(...p)); c.lineTo(s[0].length && s.length === 1 ? s[0][0] + .1 : s[s.length - 1][0], s[s.length - 1][1]); c.stroke(); }); };
    const paint = () => { x.clearRect(0, 0, N, N); x.setLineDash([6, 6]); x.strokeStyle = '#C3CFCF'; x.lineWidth = 1; x.beginPath(); x.moveTo(N / 2, 0); x.lineTo(N / 2, N); x.moveTo(0, N / 2); x.lineTo(N, N / 2); x.stroke(); x.setLineDash([]); glyph(x, '#D5DEDE'); x.strokeStyle = '#1B2A41'; lines(x, 13); };
    const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * N / r.width, (e.clientY - r.top) * N / r.height]; };
    cv.onpointerdown = e => { if (go.disabled && strokes.length && !go.isConnected) return; cv.setPointerCapture(e.pointerId); cur = [pos(e)]; strokes.push(cur); go.disabled = false; paint(); };
    cv.onpointermove = e => { if (cur) { cur.push(pos(e)); paint(); } }; cv.onpointerup = cv.onpointercancel = () => cur = null;
    // Kaplama ölçümü: harfin ne kadarının üstünden geçtin, çizginin ne kadarı harfin içinde kaldı.
    const score = () => { const mask = f => { const c = document.createElement('canvas'); c.width = c.height = N; const k = c.getContext('2d', { willReadFrequently: true }); f(k); const d = k.getImageData(0, 0, N, N).data, o = []; for (let i = 0; i < N * N; i += 1) if ((i % N) % 3 === 0 && (i / N | 0) % 3 === 0) o.push(d[i * 4 + 3] > 100); return o; };
      const G = mask(c => glyph(c, '#000')), F = mask(c => { glyph(c, '#000'); c.lineWidth = 26; c.strokeStyle = '#000'; c.lineJoin = 'round'; c.strokeText(ch, N / 2, N / 2 + 6); }), U = mask(c => { c.strokeStyle = '#000'; lines(c, 34); }), T2 = mask(c => { c.strokeStyle = '#000'; lines(c, 6); });
      let g = 0, gh = 0, u = 0, uh = 0; G.forEach((v, i) => { if (v) { g++; if (U[i]) gh++; } if (T2[i]) { u++; if (F[i]) uh++; } }); return [gh / (g || 1), uh / (u || 1)]; };
    const go = h('button.btn', { type: 'button', disabled: true, onclick: () => { const [a, b] = score(); const ok = a > .72 && b > .68; go.remove(); clr.remove(); cv.style.pointerEvents = 'none'; cb(ok, ok ? null : h('span', {}, a <= .72 ? 'Harfin bir kısmı eksik kaldı.' : 'Çizgiler harfin dışına taştı.')); } }, 'Kontrol et');
    const clr = h('button.btn.alt', { type: 'button', onclick: () => { strokes.length = 0; go.disabled = true; paint(); } }, 'Temizle');
    box.append(h('.ask', {}, 'Fırçanı al, harfin üstünden geç'), h('.row', { style: 'align-items:flex-start;gap:26px' }, cv, h('div', {}, h('.q', { style: 'margin:0' }, spk(it.k), jp(it)), h('p', { style: 'margin-bottom:18px' }, it.t), h('.row', {}, go, clr))));
    paint(); if (document.fonts) document.fonts.load('600 40px "Klee One"', ch).then(paint, () => { });
  }
};
// Japoncada parçacıklı öbeklerin yeri esnektir; fiil sonda kaldığı sürece farklı sıralamayı da kabul et.
const PARTS = new Set('は が を に で と も へ から まで'.split(' ')), FREE = new Set('毎日 毎朝 今日 明日 昨日 一緒に もっと とても もう ついに'.split(' '));
function sameSentence(arr, s) {
  if (arr.join('') === s.text) return true; if (s.strict) return false;
  const chunks = a => { const o = ['']; a.forEach(t => { o[o.length - 1] += t; if (PARTS.has(t) || FREE.has(t)) o.push(''); }); return o; };
  const a = chunks(arr), b = chunks(s.toks.map(t => t.p)); return a.pop() === b.pop() && a.sort().join('|') === b.sort().join('|');
}

/* ---------- ekranlar ---------- */
const app = $('#app'); let busy = null, tick = null;
function show(...n) { clearInterval(tick); busy = null; app.replaceChildren(...n); window.scrollTo(0, 0); }
function theme() { const dark = S.set.theme ? S.set.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; document.documentElement.dataset.theme = dark ? 'dark' : 'light'; document.body.classList.toggle('noroma', !S.set.romaji); document.body.classList.toggle('nofuri', !S.set.furi); }
const pri = w => document.documentElement.style.setProperty('--pri', w ? (document.documentElement.dataset.theme === 'dark' ? w.colors[2] : w.colors[3]) : '');
const NAV = [['home', 'Harita'], ['alphabet', 'Alfabe'], ['origami', 'Origami'], ['review', 'Çalış', [['review', 'Tekrar'], ['sprint', 'Hızlı tur'], ['homework', 'Ödev'], ['grammar', 'Dilbilgisi'], ['test', 'Seviye denemesi']]], ['team', 'Takım'], ['settings', 'Ayarlar']];
const tabs = (list, cur, cb) => h('.tabs', { role: 'tablist' }, list.map(([id, n]) => h('button', { role: 'tab', 'aria-selected': String(id === cur), onclick: () => cb(id) }, n)));
let page = 'home', update = null;
function top_() {
  const d = due().length, t = S.days[day()] || 0, inside = sub => sub && sub.some(x => x[0] === page), open = NAV.find(x => inside(x[2]));
  $('#top').replaceChildren(h('button.logo', { onclick: () => go('home') }, h('img', { src: 'icon.svg', alt: '' }), 'Orihon'),
    h('nav', { 'aria-label': 'Bölümler' }, NAV.map(([id, n, sub]) => h('button', { 'aria-current': page === id || inside(sub) ? 'page' : null, onclick: () => go(id) }, n, id === 'review' && d ? h('b', {}, String(d)) : null, id === 'settings' && update ? h('b', {}, 'yeni') : null))),
    h('.stats', {}, h('div', {}, String(streak()), h('span', {}, ' gün seri')), h('div', {}, `${t}/${GOAL}`, h('span', {}, ' bugün'))), open ? h('.subnav', {}, tabs(open[2], page, go)) : '');
}
const PAGES = {};
PAGES.alphabet = () => PAGE_ALPHABET();
PAGES.origami = () => PAGE_ORIGAMI();
const photo = who => h('img.photo', { src: who + '.png', alt: who === 'aki' ? 'Aki' : 'Kaymak' });
const mascot = (who, text) => h('.mascot', {}, photo(who), h('.bubble', {}, h('b', {}, who === 'aki' ? 'Aki' : 'Kaymak'), h('span', {}, text)));
function greet() {
  const d = due().length, t = S.days[day()] || 0, who = new Date().getDate() % 2 ? 'aki' : 'kaymak';
  if (!Object.keys(S.it).length) return mascot('kaymak', 'Hoş geldin! Kana bilmiyorsan önce Alfabe sayfasına gel, harfleri sana ben anlatacağım.');
  if (d > 9) return mascot(who, `${d} kelime tekrar bekliyor. Önce onları hatırlayalım mı?`);
  if (t >= GOAL) return mascot('aki', 'Bugünkü hedef tamam! İstersen bir minigame oyna.');
  return mascot(who, t ? `Hedefe ${GOAL - t} puan kaldı, az daha!` : 'Bugün hangi oyunda çalışıyoruz?');
}
function go(id) { page = id; theme(); pri(null); top_(); PAGES[id](); }

PAGES.home = () => {
  const w = W[S.world], by = h('.byobu', { role: 'group', 'aria-label': 'Bölümler' }), box = h('.world');
  WORLDS.forEach(x => { const b = h('button.panel', { 'aria-pressed': String(x === w), 'aria-label': x.name, onclick: () => { S.world = x.id; save(); [...by.children].forEach(p => p.setAttribute('aria-pressed', String(p === b))); detail(x, box); } },
    raw(Art.scene(x, 200, 460)), raw(Art.creature(CREATURES[x.id][1][0], x.colors[4])), h('span.strip', { lang: 'ja' }, x.jp), h('span.nm', {}, x.name)); by.append(b); });
  show(by, greet(), box); detail(w, box); const sel = $('.panel[aria-pressed=true]', by); by.scrollLeft = sel.offsetLeft - 60;
};
let worldTab = 'path';
function detail(w, box) {
  pri(w); const done = S.done[w.id] || 0;
  const path = h('.path', {}, w.nodes.map((n, i) => {
    const l = n.kind === 'lesson', mg = n.kind === 'mini' && MINI[w.id][n.g], c = CREATURES[w.id][n.kind === 'boss' ? 1 : 0], m = MATES[w.id + (n.kind === 'boss' ? 1 : 0)];
    return h('button.node' + (i === done ? '.now' : ''), { disabled: i > done, title: l ? w.lessons[n.i].title : mg ? mg[1] : c[2], onclick: () => play(w, i) },
      l ? h('span.big', { lang: 'ja' }, kanjiNum(n.i + 1)) : mg ? h('span.big', { lang: 'ja' }, mg[0]) : raw(Art.creature(m.tpl, m.color)), h('span', {}, l ? (w.kana ? w.lessons[n.i].title.replace(/^.*: /, '') : 'Ders') : mg ? 'Minigame' : n.kind === 'boss' ? 'Boss' : 'Savaş'), i < done ? h('span.hanko', { lang: 'ja', 'aria-label': 'bitti' }, '済') : null);
  }));
  const dots = id => h('span.dots', { title: 'Hafızadaki gücü' }, [1, 3, 5].map(n => h('i' + ((S.it[id] || {}).b >= n ? '.on' : ''))));
  const words = w.kana ? h('.words', {}, [0, 1].map(k => h('.kchart', {}, w.items.filter(i => /[ァ-ヶ]/.test(i.w) === !!k).map(i => h('button', { onclick: () => say(i.k) }, h('span', { lang: 'ja' }, i.w), h('small', {}, i.t))))))
    : h('.words', {}, w.items.map(i => h('button.wrow', { onclick: () => say(i.k) }, jp(i), h('span', {}, i.t), dots(i.id))));
  const minis = MINI[w.id] ? h('.minis', {}, MINI[w.id].map(([gl, n], i) => h('button.mini', { onclick: () => mini(w, i) }, h('span.jp', { lang: 'ja' }, gl), h('span', {}, n, h('small', {}, S.mg[w.id + i] ? `Rekor ${S.mg[w.id + i]}` : 'Minigame'))))) : null;
  const tips = w.kana ? null : h('.gram', {}, w.tips.map(t => { const [a, b] = t.split('|'); return h('section', {}, h('h3', {}, a), h('p', {}, b)); }));
  const parts = { path, words, minis, tips }, list = [['path', 'Yol'], ['words', w.kana ? 'Harfler' : 'Kelimeler'], ['minis', 'Minigame\'ler'], ['tips', 'Dilbilgisi']].filter(([k]) => parts[k]), cur = parts[worldTab] ? worldTab : 'path';
  box.replaceChildren(h('.head', {}, h('h1', {}, w.name), h('p.soft', {}, w.sub)), tabs(list, cur, k => { worldTab = k; detail(w, box); }), parts[cur]);
}

const X = (msg) => h('button.x', { 'aria-label': 'Çık', onclick: () => go(msg || 'home') }, '✕');
const toggles = () => ['romaji', 'furi'].map(k => { const b = h('button.tog', { 'aria-pressed': String(S.set[k]), onclick: () => { S.set[k] = !S.set[k]; b.setAttribute('aria-pressed', String(S.set[k])); save(); theme(); } }, k === 'romaji' ? 'Romaji' : 'Furigana'); return b; });
// Japon öğretmeni gibi: doğru cevap 〇, yanlış cevap ✗.
const mark = ok => raw(`<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><path d="${ok ? 'M52 10C18 8 6 40 16 64S62 96 82 70 88 18 46 14' : 'M22 20L78 80M78 20L22 80'}"/></svg>`);
const GO = f => h('button.btn.go', { type: 'button', onclick: f }, 'Devam');

// Ortak soru akışı. q: [tür, veri, havuz]
function runner(queue, opt) {
  const bar = h('i'), total = () => queue.length; let i = 0, right = 0, asked = 0; const retried = new Set(), log = [];
  const box = h('.sheet'), foot = h('.foot'), wrap = h('.lesson', {}, h('.lbar', {}, X(opt.back), h('.prog', {}, bar), toggles()), box, foot);
  show(wrap);
  const next = () => {
    if (i >= queue.length) return opt.end({ right, asked, log });
    const [kind, data, pool] = queue[i]; bar.style.transform = `scaleX(${i / total()})`;
    box.replaceChildren(); foot.replaceChildren(); box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
    if (kind === 'intro') { data(box, () => { i++; next(); }); return; }
    EX[kind](box, data, pool, (ok, ans) => {
      asked++; if (ok) right++; log.push([kind, ok, data]);
      if (kind !== 'match') grade(data.id, ok); else if (ok) data.forEach(d => grade(d.id, true));
      pluck(ok ? SND.ok : SND.no); box.append(mark(ok));
      if (!ok && opt.retry && kind !== 'match' && !retried.has(data)) { retried.add(data); queue.push([kind, data, pool]); }
      const b = GO(() => { i++; next(); }); foot.replaceChildren(photo(ok ? 'aki' : 'kaymak'), h('.fb.' + (ok ? 'ok' : 'no'), { role: 'status' }, ok ? pick(['Doğru!', 'Harika!', 'Aynen öyle!']) : 'Olmadı. ', ok && kind !== 'gap' ? '' : ' ', ans && (!ok || kind === 'gap') ? ans : ''), b); b.focus({ preventScroll: true });
    });
  };
  next();
}
const canHear = it => voice && !'ぢづをヂヅヲ'.includes(it.w);
function intro(title, items, tip) { return ['intro', (box, ok) => { const b = GO(ok); b.textContent = 'Başla'; box.append(h('h1', {}, title), h('.cards', {}, items.map(i => h('button.card', { onclick: () => say(i.k) }, jp(i), h('span', {}, i.t)))), tip ? h('.tip', {}, h('h3', {}, tip[0]), h('p', {}, tip[1])) : '', h('.row', { style: 'margin-top:22px' }, b)); b.focus({ preventScroll: true }); }]; }

function lesson(w, node) {
  const l = w.lessons[w.nodes[node].i], q = [intro(l.title, l.items, l.tip)];
  if (w.kana) {
    const s = shuffle(l.items), pool = l.items;
    q.push(...s.slice(0, 4).map(i => ['read', i, pool]), ['match', s.slice(0, 5), pool], ...s.slice(4, 8).map(i => ['pick', i, pool]), ['draw', s[0], pool], ['match', s.slice(-5), pool]);
    s.filter(canHear).slice(0, 2).forEach(i => q.push(['listen', i, pool])); q.push(...shuffle(s).slice(0, 4).map(i => ['type', i, pool]), ['draw', s[4], pool]);
  } else {
    const [a, b, c, d] = shuffle(l.items), [s1, s2] = l.sents, p = w.items;
    q.push(['match', [a, b, c, d], p], ['read', a, p], ['pick', b, p], ['gap', s1, p], ['read', c, p], canHear(d) ? ['listen', d, p] : ['pick', d, p], ['build', s1, p], ['type', a, p], ['draw', d, p], ['gap', s2, p], ['type', c, p], ['build', s2, p]);
  }
  runner(q, { retry: true, end: r => { finish(w, node, 10 + r.right, `${r.asked} sorunun ${r.right} tanesini ilk elden bildin.`); } });
}
const NEXT = { lesson: 'Sonraki ders', mini: 'Minigame\'e geç', wild: 'Savaşa git', boss: 'Boss\'a git' };
const play = (w, i) => { const n = w.nodes[i]; n.kind === 'lesson' ? lesson(w, i) : n.kind === 'mini' ? mini(w, n.g, i) : battle(w, i); };
function advance(w, node) { const d = S.done[w.id] || 0; if (node === d) S.done[w.id] = d + 1; }
function finish(w, node, xp, text, extra) {
  advance(w, node); gain(xp); S.team[S.mate] = (S.team[S.mate] || 0) + xp; save(); pluck(SND.win); top_();
  const n = w.nodes[node + 1], b = n ? h('button.btn.go', { onclick: () => play(w, node + 1) }, NEXT[n.kind]) : null;
  show(h('.lesson', {}, h('.arena', {}, raw(Art.scene(w, 820, 340)), h('.ally.idle', { style: 'left:50%;translate:-50%' }, extra || mateArt(S.mate))), h('.sheet', {}, h('h1', {}, `+${xp} puan`), h('p', { style: 'margin:8px 0 20px' }, text), h('.row', {}, b, h('button.btn.alt', { onclick: () => go('home') }, 'Haritaya dön')))));
  $('.lesson .sheet').prepend(h('.cheer', {}, photo('kaymak'), photo('aki')));
  (b || app).focus({ preventScroll: true });
}
const mateArt = (id, back) => raw(Art.creature(MATES[id].tpl, MATES[id].color, '', back));

/* ---------- kelime savaşı ---------- */
const MOVES = { read: ['読む', 'Oku', 14, 4000], listen: ['聞く', 'Dinle', 18, 5000], gap: ['文', 'Cümle', 18, 7000], type: ['書く', 'Yaz', 24, 9000] };
function battle(w, node) {
  const n = w.nodes[node], boss = n.kind === 'boss', foeId = w.id + (boss ? 1 : 0), F = MATES[foeId], A = MATES[S.mate], lv = mateLv(S.mate);
  const from = w.kana && !boss ? n.upto - 4 : 0, ls = w.lessons.slice(from, n.upto), items = ls.flatMap(l => l.items), sents = ls.flatMap(l => l.sents);
  const f = { max: boss ? 170 : 90 }, a = { max: 95 + lv * 5 }; f.hp = f.max; a.hp = a.max;
  const usable = Object.keys(MOVES).filter(m => m === 'listen' ? voice : m === 'gap' ? sents.length : true), weak = pick(usable), decks = {}; let combo = 0, good = 0;
  const draw = m => { const src = m === 'gap' ? sents : m === 'listen' ? items.filter(canHear) : items; if (!(decks[m] || []).length) decks[m] = shuffle(src).sort((x, y) => (S.it[y.id] || { m: 0 }).m - (S.it[x.id] || { m: 0 }).m > 2 ? 1 : 0); return decks[m].shift(); };
  const foe = h('.foe' + (boss ? '.boss' : '') + '.idle', {}, mateArt(foeId)), ally = h('.ally.idle', {}, mateArt(S.mate, boss));
  const hp = () => { const i = h('i'), b = h('.hp', {}, i), t = h('span'); return { b, t, set(o) { i.style.transform = `scaleX(${o.hp / o.max})`; b.classList.toggle('low', o.hp / o.max < .3); t.textContent = `${o.hp}/${o.max}`; } }; }, hf = hp(), ha = hp(); hf.set(f); ha.set(a);
  const arena = h('.arena' + (boss ? '.persp' : ''), {}, raw(boss ? Art.field(w, 960, 420) : Art.scene(w, 960, 340)), ally, foe, h('.plate.a', {}, h('span', { lang: 'ja' }, A.name), h('small', {}, `Seviye ${lv}, can `, ha.t), ha.b), h('.plate.f', {}, h('span', { lang: 'ja' }, F.name), h('small', {}, F.tr + ', can ', hf.t), hf.b));
  const box = h('.sheet'); show(h('.lesson.battle', { style: 'max-width:960px' }, h('.lbar', {}, X(), h('h2', { style: 'flex:1' }, boss ? 'Boss savaşı' : 'Vahşi yaratık!'), toggles()), arena, box));
  const pop = (t, side) => { const p = h('.pop', { style: side === 'f' ? 'right:16%' : 'left:14%' }, t); arena.append(p); setTimeout(() => p.remove(), 950); };
  const anim = (e, c) => { e.classList.remove('idle', 'hit', 'lunge-l', 'lunge-r'); void e.offsetWidth; e.classList.add(c); setTimeout(() => { if (!e.classList.contains('fall')) { e.classList.remove(c); e.classList.add('idle'); } }, 560); };
  const turn = () => {
    box.replaceChildren(h('.ask', {}, `Hamleni seç. ${F.tr} "${MOVES[weak][1]}" hamlesine karşı zayıf.` + (combo > 1 ? ` Seri: ${combo}` : '')),
      h('.moves', {}, Object.keys(MOVES).map(m => { const v = MOVES[m], off = !usable.includes(m); return h('button.move.mv' + (m === weak ? '.weak' : ''), { disabled: off, onclick: () => attack(m) }, h('span.jp', { lang: 'ja' }, v[0]), v[1], h('small', {}, off ? (m === 'listen' ? 'Japonca ses yok' : 'Burada cümle yok') : `Güç ${v[2]}` + (m === weak ? ' ×1,5' : ''))); })));
  };
  const attack = m => {
    const it = draw(m), t0 = performance.now(), v = MOVES[m]; const c = h('.crit', { title: 'Şerit bitmeden bilirsen kritik vuruş' }, h('i', { style: `--t:${v[3]}ms;animation-duration:${v[3]}ms` })); box.replaceChildren(c);
    EX[m](box, it, m === 'gap' ? null : items.length > 3 ? items : w.items, (ok, ans) => {
      const crit = ok && performance.now() - t0 < v[3]; c.remove(); grade(it.id, ok); let msg;
      if (ok) { good++; combo++; const d = Math.round(v[2] * (m === weak ? 1.5 : 1) * (crit ? 1.5 : 1) * (1 + Math.min(5, combo - 1) * .1) * (1 + (lv - 1) * .06)); f.hp = Math.max(0, f.hp - d); anim(ally, 'lunge-r'); anim(foe, 'hit'); pop((crit ? 'Kritik! ' : '') + '-' + d, 'f'); pluck(crit ? SND.crit : SND.ok); msg = `${d} hasar vurdun.`; }
      else { combo = 0; const d = (boss ? 22 : 16) + (Math.random() * 5 | 0); a.hp = Math.max(0, a.hp - d); anim(foe, 'lunge-l'); anim(ally, 'hit'); pop('-' + d, 'a'); pluck(SND.no); msg = 'Iska! Doğrusu: '; }
      hf.set(f); ha.set(a); if (!f.hp) { foe.classList.remove('idle'); foe.classList.add('fall'); } if (!a.hp) { ally.classList.remove('idle'); ally.classList.add('fall'); }
      const b = GO(() => !f.hp ? win() : !a.hp ? lose() : turn()); box.append(h('.foot', {}, h('.fb.' + (ok ? 'ok' : 'no'), { role: 'status' }, msg, !ok && ans ? ans : ''), b)); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' });
    });
  };
  const win = () => { const first = !(foeId in S.team); if (first) S.team[foeId] = 0; finish(w, node, (boss ? 30 : 15) + good, first ? `${F.name} (${F.tr}) takımına katıldı! Takım sayfasından yanına alabilirsin.` : `${F.name} yine yenildi.`, mateArt(foeId)); };
  const lose = () => { oops(); gain(good); top_(); box.replaceChildren(h('h2', {}, `${A.name} yoruldu`), h('p', { style: 'margin:8px 0 18px' }, `${good} doğru yaptın. Kaçırdığın kelimeler Tekrar listene eklendi.`), h('.row', {}, h('button.btn.go', { onclick: () => battle(w, node) }, 'Tekrar dene'), h('button.btn.alt', { onclick: () => go('review') }, 'Önce tekrar yap'))); };
  turn();
}

/* ---------- tekrar, hızlı tur, deneme ---------- */
const pageBox = (title, text, ...k) => show(h('.page', {}, h('h1', {}, title), h('p.soft', {}, text), ...k));
const poolOf = it => it.kana ? W.kana.items.filter(x => /[ァ-ヶ]/.test(x.w) === /[ァ-ヶ]/.test(it.w)) : (WORLDS.find(w => w.items.includes(it)) || ORI).items;
const quiz = id => { if (SENTS[id]) return [pick(['gap', 'build']), SENTS[id], null]; const it = ITEMS[id], b = (S.it[id] || { b: 0 }).b, k = b < 2 ? pick(['read', 'pick']) : pick(['type', 'pick', canHear(it) ? 'listen' : 'type']); return [k, it, poolOf(it)]; };
PAGES.review = () => {
  const d = due();
  if (!d.length) return pageBox('Tekrar', Object.keys(S.it).length ? 'Bugünlük tekrar bitti. Kelimeler unutmaya başlayacağın gün burada yine belirir.' : 'Henüz çalışılmış kelime yok. İlk dersini bitirince kelimelerin burada birikir.', h('button.btn', { onclick: () => go('home') }, 'Haritaya git'));
  pageBox('Tekrar', `${d.length} parça tekrar zamanı geldi. En zayıf olanlardan başlıyoruz, bir tur en fazla 15 soru.`, h('button.btn.go', { onclick: () => runner(d.slice(0, 15).map(quiz), { retry: true, back: 'review', end: r => { gain(r.right); go('review'); } }) }, 'Tekrara başla'));
};
PAGES.sprint = () => pageBox('Hızlı tur', '60 saniye, olabildiğince çok kelime. 1-4 tuşlarıyla cevapla.' + (S.best ? ` Rekorun: ${S.best}` : ''), h('button.btn.go', { onclick: sprint }, 'Başla'));
function sprint() {
  let known = Object.keys(S.it).map(k => ITEMS[k]).filter(Boolean); if (known.length < 8) known = W.kana.items.slice(0, 46);
  const box = h('.sheet'), bar = h('i'), sc = h('h2', {}, '0'); let n = 0, deck = []; const end = Date.now() + 60000;
  show(h('.lesson', {}, h('.lbar', {}, X('sprint'), h('.prog', {}, bar), sc), box)); let over = false;
  tick = setInterval(() => { const l = end - Date.now(); bar.style.transform = `scaleX(${Math.max(0, l / 60000)})`; if (l <= 0) { clearInterval(tick); over = true; const rec = n > S.best; if (rec) S.best = n; gain(Math.min(30, n)); top_(); pageBox(`${n} doğru`, rec ? 'Yeni rekor!' : `Rekorun: ${S.best}`, h('button.btn.go', { onclick: sprint }, 'Bir tur daha')); } }, 200);
  const next = () => { if (over || !box.isConnected) return; if (!deck.length) deck = shuffle(known); const it = deck.pop(); box.replaceChildren(); EX[pick(['read', 'pick'])](box, it, poolOf(it), ok => { grade(it.id, ok); if (ok) sc.textContent = String(++n); pluck(ok ? [880] : SND.no); setTimeout(next, ok ? 220 : 1100); }); };
  next();
}
PAGES.test = () => pageBox('Seviye denemesi', '26 soru: kana, kelime ve dilbilgisi. ISI\'nin resmî sınavı değildir; hangi alana yükleneceğini görmen için.', h('button.btn.go', { onclick: () => {
  const kn = W.kana.items, P = 'read', words = WORLDS.filter(w => !w.kana), q = [...shuffle(kn.slice(0, 46)).slice(0, 5), ...shuffle(kn.slice(HALF, HALF + 46)).slice(0, 5)].map(i => ['read', i, poolOf(i)]);
  shuffle(words).slice(0, 8).forEach((w, i) => q.push([i % 2 ? 'pick' : P, pick(w.items), w.items])); shuffle(words).slice(0, 8).forEach((w, i) => q.push([i < 5 ? 'gap' : 'build', pick(w.S), null]));
  runner(q, { back: 'test', end: ({ log }) => { const pc = f => { const l = log.filter(f); return Math.round(100 * l.filter(x => x[1]).length / l.length); }, k = pc(x => x[2].kana), v = pc(x => x[2].t && !x[2].kana), g = pc(x => x[2].toks); gain(20); top_();
    const [msg, to] = k < 80 ? ['Önce kanayı sağlamlaştır. Derste okuma hızın buna bağlı.', 'kana'] : v < 65 ? ['Kana tamam. Şimdi kelime zamanı: okul bölümünden başla.', 'isi'] : g < 65 ? ['Kelimelerin iyi. Parçacıklar ve cümle kurma için bölümlerdeki derslere yüklen.', 'mhs'] : ['Bu uygulamadaki temel içeriğe hâkimsin. Boss\'ları romaji ve furigana kapalıyken dene.', 'zel'];
    pageBox('Sonucun', msg, h('.res', {}, [['Kana', k], ['Kelime', v], ['Dilbilgisi', g]].map(([n, p]) => h('div', {}, h('b', {}, `${n}: %${p}`), h('.prog', {}, h('i', { style: `transform:scaleX(${p / 100})` }))))), h('button.btn.go', { onclick: () => { S.world = to; save(); go('home'); } }, W[to].name + ' bölümüne git')); } });
} }, 'Denemeye başla'));

PAGES.team = () => pageBox('Takım', 'Savaşta yendiğin yaratıklar sana katılır. Yanına aldığın yaratık ders yaptıkça güçlenir.', h('.team', {}, Object.keys(MATES).map(id => { const m = MATES[id], has = id in S.team;
  return h('button.mate' + (has ? '' : '.un'), { disabled: !has, 'aria-pressed': String(S.mate === id), onclick: () => { S.mate = id; save(); PAGES.team(); } }, m.img ? photo(id) : mateArt(id), h('div', { lang: 'ja' }, has ? m.name : '？？？'), h('small', {}, has ? `${m.tr}, seviye ${mateLv(id)}` : WORLDS.find(w => id.startsWith(w.id)).name)); })));
PAGES.grammar = () => pageBox('Dilbilgisi', 'Türkçe bilmen büyük avantaj: fiil sonda, ekler ismin arkasında. Japonca parçacıklar bizim hal ekleri gibi çalışır.', h('.gram', {}, WORLDS.filter(w => !w.kana).map(w => h('section', {}, h('h2', {}, w.name), w.tips.map(t => { const [a, b] = t.split('|'); return h('div', {}, h('h3', {}, a), h('p', {}, b)); })))));

/* ---------- yazdırılabilir ödev ---------- */
const hwOpt = { src: 'hira', pages: '1', write: true };
function cells(ch, model) {   // 10 kare: 1 örnek, 3 soluk, 6 boş
  let s = '<svg viewBox="0 0 1800 172">';
  for (let i = 0; i < 10; i++) { const x = i * 180 + 4; s += `<rect x="${x}" y="4" width="164" height="164" fill="none" stroke="#333" stroke-width="3"/><path d="M${x + 82} 4V168M${x} 86H${x + 164}" stroke="#bbb" stroke-width="2" stroke-dasharray="7 7"/>`;
    if (model && i < 4) s += `<text x="${x + 82}" y="138" text-anchor="middle" font-size="${[...ch].length > 1 ? 82 : 140}" fill="${i ? '#c4c4c4' : '#111'}" style="font-family:var(--jp);font-weight:600">${ch}</text>`; }
  return s + '</svg>';
}
function hwList() {
  const o = hwOpt.src, k = W.kana.items; if (o === 'hira') return k.slice(0, HALF).map(i => [i.w, i.t]); if (o === 'kata') return k.slice(HALF).map(i => [i.w, i.t]);
  const its = o === 'weak' ? Object.keys(S.it).filter(x => ITEMS[x]).sort((a, b) => S.it[b].m - S.it[a].m || S.it[a].b - S.it[b].b).map(x => ITEMS[x]) : W[o].items, seen = new Set(), out = [];
  its.forEach(it => { if (it.kana) return out.push([it.w, it.t]); [...it.w].filter(hasKanji).forEach(c => { if (!seen.has(c)) { seen.add(c); out.push([c, `${it.w}（${Kana.toHira(it.k)}） ${it.t}`]); } }); }); return out;
}
PAGES.homework = () => {
  const out = h('.scroller'), sel = (key, opts) => h('select', { onchange: e => { hwOpt[key] = e.target.value; draw(); } }, opts.map(([v, t]) => h('option', { value: v, selected: hwOpt[key] === v }, t)));
  const sheet = (title, ...k) => h('.a4', {}, h('header', {}, h('h2', {}, title), h('.meta', { lang: 'ja' }, h('span', {}, '名前 ＿＿＿＿＿＿＿＿'), h('span', {}, '日付 ＿＿＿＿＿'))), k);
  const print = h('button.btn', { onclick: () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => window.print()) }, 'Yazdır / PDF kaydet');
  const draw = () => {
    const list = hwList(), per = 10, max = Math.min(+hwOpt.pages, Math.ceil(list.length / per)), used = list.slice(0, max * per), pages = []; print.disabled = !list.length;
    for (let p = 0; p < max; p++) pages.push(sheet('El yazısı ödevi ' + (p + 1), used.slice(p * per, p * per + per).map(([c, t]) => h('div', {}, h('.lab', {}, h('b', { lang: 'ja' }, c), '  ' + t), raw(cells(c, true))))));
    if (hwOpt.write && list.length) { const w = W[hwOpt.src] || W.isi, blank = () => raw(cells('', false)); pages.push(sheet('Cümle ve kompozisyon', shuffle(w.S).slice(0, 3).map(s => h('div', {}, h('.sen', {}, sentJP(s)), h('div', {}, s.tr), blank())), h('.sen', { style: 'margin-top:6mm;font-family:"Alegreya Sans","Segoe UI","Klee One","Yu Gothic",sans-serif' }, raw(tok(pick(ESSAYS)).html)), [1, 2, 3, 4, 5].map(blank))); }
    out.replaceChildren(...(pages.length ? pages : [h('p', {}, 'Bu listede henüz kelime yok. Birkaç ders bitirince zorlandıkların buraya gelir.')]));
  };
  const did = S.hw === day(), fin = h('button.btn.alt', { disabled: did, onclick: () => { S.hw = day(); gain(20); top_(); fin.disabled = true; fin.textContent = 'Bugünkü ödev damgalandı 済'; pluck(SND.win); } }, did ? 'Bugünkü ödev damgalandı 済' : 'Kâğıtta bitirdim (+20)');
  show(h('.page', {}, h('.noprint', {}, h('h1', {}, 'El yazısı ödevi'), h('p.soft', { style: 'margin-bottom:18px' }, 'Koyu harfe bak, soluk harflerin üstünden geç, boş kareleri kendin doldur.'),
    h('.form', {}, h('label', {}, 'Ne çalışılacak', sel('src', [['hira', 'Hiragana'], ['kata', 'Katakana'], ['weak', 'Zorlandıklarım'], ...WORLDS.filter(w => !w.kana).map(w => [w.id, 'Kanji: ' + w.name])])), h('label', {}, 'Harf sayfası', sel('pages', [['1', '1 sayfa'], ['2', '2 sayfa'], ['3', '3 sayfa'], ['9', 'Hepsi']])),
      h('label', {}, 'Cümle ve kompozisyon sayfası ekle', h('input', { type: 'checkbox', checked: hwOpt.write, onchange: e => { hwOpt.write = e.target.checked; draw(); } })), h('.row', {}, print, fin))), out)); draw();
};

/* ---------- ayarlar ve güncelleme ---------- */
const api = (p, body) => fetch('/api/' + p, body === undefined ? {} : { method: 'POST', body: JSON.stringify(body) }).then(r => r.json());
let info = null;
PAGES.settings = () => {
  const chk = (k, t) => h('label', {}, t, h('input', { type: 'checkbox', checked: S.set[k], onchange: e => { S.set[k] = e.target.checked; save(); theme(); } }));
  const th = h('select', { onchange: e => { S.set.theme = e.target.value; save(); theme(); } }, [['', 'Sistemle aynı'], ['light', 'Gündüz kâğıdı'], ['dark', 'Gece kâğıdı']].map(([v, t]) => h('option', { value: v, selected: S.set.theme === v }, t)));
  const file = h('input', { type: 'file', accept: '.json', hidden: true, onchange: async e => { const f = e.target.files[0]; if (!f) return; try { const o = JSON.parse(await f.text()); if (!o || !o.it) throw 0; if (confirm('Buradaki ilerlemenin yerine dosyadaki ilerleme gelecek. Devam edilsin mi?')) { S = clean(o); save(); go('settings'); } } catch { alert('Bu dosya bir Orihon yedeği değil.'); } } });
  const exp = () => { const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })), download: `orihon-yedek-${day()}.json` }); a.click(); };
  const up = h('.form');
  show(h('.page', {}, h('h1', { style: 'margin-bottom:18px' }, 'Ayarlar'), h('.form', {}, chk('romaji', 'Romaji göster'), chk('furi', 'Kanji üstünde furigana göster'), chk('sound', 'Efekt sesleri'), APP && chk('auto', 'Yeni sürümü kendiliğinden indir'), h('label', {}, 'Kâğıt', th),
    h('p.soft', {}, voice ? 'Japonca ses: ' + voice.name : 'Bu bilgisayarda Japonca ses bulunamadı, dinleme soruları kapalı. Windows Ayarlar > Zaman ve dil > Konuşma > Ses ekle bölümünden Japonca ekleyebilirsin.')), up,
    h('.form', {}, h('p', {}, 'İlerlemen bu cihazda durur. Exe ile web sürümü arasında taşımak için yedek dosyasını kullan.'), h('.row', {}, h('button.btn.alt', { onclick: exp }, 'Yedeği indir'), h('button.btn.alt', { onclick: () => file.click() }, 'Yedekten yükle'), file))));
  if (!APP) return up.append(h('p', {}, 'Web sürümündesin; her açılışta GitHub\'daki en son hâli yüklenir.'));
  const st = h('p', { role: 'status' }), act = h('.row');
  const drawUp = () => { act.replaceChildren(h('button.btn.alt', { onclick: check }, 'Güncelleme denetle')); if (update) { st.textContent = `Yeni sürüm hazır: ${update}`; act.replaceChildren(h('button.btn', { onclick: async e => { e.target.disabled = true; st.textContent = 'İndiriliyor…'; const r = await api('update', {}).catch(() => ({ error: 'Uygulamaya ulaşılamadı.' })); if (r.error) { st.textContent = r.error; e.target.disabled = false; return; } st.textContent = 'Güncellendi, yeniden açılıyor…'; api('restart', {}).catch(() => { }); } }, 'Güncelle ve yeniden aç')); } };
  const check = async () => { st.textContent = 'GitHub\'a bakılıyor…'; await checkUpdate(); if (!update) st.textContent = ready ? `Sürüm ${ready} indirildi, yeniden açınca devreye girecek.` : lastCheck; drawUp(); };
  const repo = h('input', { type: 'text', placeholder: 'kullanici/repo', value: (info && info.repo) || '', 'aria-label': 'GitHub deposu', onchange: async e => { const r = await api('repo', { repo: e.target.value.trim() }); if (r.error) st.textContent = r.error; else { info = r; update = null; check(); } } });
  up.append(h('label', {}, 'Sürüm', h('span', {}, info ? info.version : '…')), h('label', {}, 'GitHub deposu', repo), act, st); drawUp();
};
let lastCheck = '';
let ready = null;   // indirilmiş, yeniden açılınca devreye girecek sürüm
async function checkUpdate() {
  const r = await api('check').catch(() => ({ error: 'Uygulamaya ulaşılamadı.' })); ready = r.ready || null; update = r.newer && r.latest !== ready ? r.latest : null; lastCheck = r.error || 'En son sürümü kullanıyorsun.';
  if (update && S.set.auto) { const u = await api('update', {}).catch(() => ({ error: 1 })); if (!u.error) { ready = update; update = null; } }
  if (ready) toast(); top_();
}
function toast() {
  $('.toast')?.remove(); const t = h('.toast', { role: 'status' }, mascot('aki', `Yeni sürüm (${ready}) indirildi. Uygulamayı yeniden açınca hazır.`), h('.row', {}, h('button.btn', { onclick: () => api('restart', {}).catch(() => { }) }, 'Şimdi yeniden aç'), h('button.btn.alt', { onclick: () => t.remove() }, 'Sonra'))); document.body.append(t);
}

/* ---------- klavye ve açılış ---------- */
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input,select')) return;
  if (/^[1-9]$/.test(e.key)) { const b = document.querySelectorAll('.match').length ? null : document.querySelectorAll('.opts .opt, .mv')[e.key - 1]; if (b && !b.disabled) { b.click(); e.preventDefault(); } }
  else if (e.key === 'Enter' && e.target === document.body) { const b = $('.go'); if (b) { b.click(); e.preventDefault(); } }
});
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', theme);
// Monitöre göre oranla: büyük ekranda her şey birlikte büyür. Telefonda kendi düzeni kullanılır.
function fit() {
  const st = document.documentElement.style, big = innerWidth > 900, z = big ? clamp(Math.min(innerWidth / 1360, innerHeight / 840), .8, 2.6) : 1;
  st.setProperty('--z', z.toFixed(3)); if (big) { st.setProperty('--vh', innerHeight / 100 / z + 'px'); st.setProperty('--vw', innerWidth / 100 / z + 'px'); } else { st.removeProperty('--vh'); st.removeProperty('--vw'); }
}
addEventListener('resize', fit); fit();
go(Object.hasOwn(PAGES, location.hash.slice(1)) ? location.hash.slice(1) : 'home');
if (APP) {
  api('save').then(o => { if (o && o.ts > S.ts) { S = clean(o); if (page === 'home') go('home'); } }).catch(() => { });
  api('info').then(r => { info = r; if (r.repo) { setTimeout(checkUpdate, 1500); setInterval(checkUpdate, 3 * 3600e3); } }).catch(() => { });
  setInterval(() => fetch('/api/ping').catch(() => { }), 20000);
} else if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
