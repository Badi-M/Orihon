'use strict';
/* Minigame'ler. Her oyun g nesnesini alır:
   g.stage sahne, g.box alt kâğıt, g.ask(cb) kelime sorusu, g.loop(f) kare döngüsü, g.end(puan, yazı) bitiş. */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
const moraSplit = k => Kana.toHira(k).match(/.[ゃゅょ]?/g);

const MINI = {
  mhs: [['卵', 'Yumurta baskını', 'Yuvadaki yumurtaları çevir, Japoncası ile Türkçesini eşleştir. Her yanlış ses çıkarır; anne uyanmadan hepsini topla.', eggs],
    ['拳', 'Üçlü kapışma', 'Güç tekniği, teknik hızı, hız gücü yener. Rakibin ne yapacağını Japonca ipucundan oku ve doğru karşılığı ver.', trio]],
  pkm: [['草', 'Uzun çimen', 'Ok tuşlarıyla ya da dokunarak yürü, istenen kelimenin üstüne bas. Yanlış çimenden vahşi yaratık fırlar.', grass],
    ['球', 'Yakalama atışı', 'Kelimeyi bilirsen yakalama halkası genişler. Halka daralınca topu at.', ball]],
  sdv: [['釣', 'Balık tutma', 'Kelimeyi bilirsen oltan güçlenir. Düğmeyi (ya da boşluğu) basılı tutup yeşil çubuğu balığın üstünde tut.', fish],
    ['畑', 'Tarla günü', 'Susayan ekine tıkla, kelimeyi bil, sula. Üç kez sulanan ekin hasat edilir. 75 saniyen var.', farm]],
  rsd: [['鍛', 'Demirci ocağı', 'Metal soğumadan kelimeyi hece hece döv. Yanlış darbe metali soğutur.', forge],
    ['斧', 'Odun kesme', 'Kelimeyi bilirsen baltan keskinleşir. İşaret ortadayken vur.', wood]],
  ens: [['炎', 'Alevi koru', 'Sis alevine yaklaşıyor. Üstündeki kelimenin okunuşunu yaz, sis dağılsın.', flame],
    ['家', 'Ev kur', 'Cümlenin parçalarını doğru sırayla koy; her parça evin bir taşı olur.', house]],
  zel: [['橋', 'Parça birleştirme', 'İki kelime parçasını birleştirip köprüye tahta yap. Beş yanlışta köprü çöker.', fuse],
    ['登', 'Tırmanış', 'Dayanıklılığın sürekli azalır. Doğru cevap yukarı taşır, yanlışta kayarsın.', climb]],
  spo: [['投', 'Bowling', 'Kelimeyi bilirsen nişan yavaşlar. Ortadayken bırak, lobutları devir.', bowling],
    ['打', 'Tenis rallisi', 'Top sana ulaşmadan doğru anlamı seç. Ralli uzadıkça top hızlanır.', tennis]],
  pal: [['働', 'İş dağıtımı', 'Yaratıklar elinde bir kelimeyle geliyor. En öndekini doğru iş yerine yolla. 60 saniye.', work],
    ['運', 'Küre şansı', 'Her doğru yakalama şansını artırır, iki yanlışta kaçar. Ne zaman atacağına sen karar ver.', sphere]]
};

function mini(w, i, node = -1) {   // node: bölüm yolundaki durak; -1 ise serbest oyun
  const [, name, how, fn] = MINI[w.id][i], key = w.id + i; pri(w);
  const count = k => w.nodes.slice(0, k).filter(x => x.kind === 'lesson').length, n = node < 0 ? Math.max(2, count(S.done[w.id] || 0)) : count(node), ls = w.lessons.slice(0, n);
  const stage = h('.arena.stage', {}, raw(Art.scene(w, 960, 340))), box = h('.sheet'), sc = h('h2', {}, '');
  show(h('.lesson.battle', { style: 'max-width:960px' }, h('.lbar', {}, X(), h('h2', { style: 'flex:1' }, name), sc, toggles()), stage, box));
  let deck = [];
  const g = { w, stage, box, items: ls.flatMap(l => l.items), sents: ls.flatMap(l => l.sents), over: false,
    alive: () => stage.isConnected && !g.over,
    score: t => { sc.textContent = t; },
    after: (ms, f) => setTimeout(() => g.alive() && f(), ms),
    loop(f) { let p = performance.now(); const r = t => { if (!g.alive()) return; const dt = Math.min(.05, Math.max(0, (t - p) / 1000)); p = t; if (f(dt) !== false) requestAnimationFrame(r); }; requestAnimationFrame(r); },
    keys(down, up) { const d = e => g.alive() ? down(e) : off(), u = e => g.alive() ? up && up(e) : off(), off = () => { removeEventListener('keydown', d); removeEventListener('keyup', u); }; addEventListener('keydown', d); addEventListener('keyup', u); },
    next() { if (!deck.length) deck = shuffle(g.items); return deck.pop(); },
    act(cls, style, ...kids) { const e = h('.act' + cls, { style }, ...kids); stage.append(e); return e; },
    pop(t, left = 45) { const p = h('.pop', { style: `left:${left}%` }, t); stage.append(p); setTimeout(() => p.remove(), 950); },
    ask(cb, kind) { const it = g.next(); box.replaceChildren(); EX[kind || pick(['read', 'pick'])](box, it, g.items, ok => { grade(it.id, ok); pluck(ok ? SND.ok : SND.no); g.after(ok ? 450 : 1400, () => cb(ok, it)); }); },
    // Sağa sola giden işaret; basınca merkeze uzaklığı (0 = tam orta, 1 = kenar) verir.
    aim(label, speed, zone, cb) {
      const m = h('i.mk'), b = h('button.btn.go', { type: 'button' }, label); let t = rnd(0, 6), x = 0, done = false;
      box.replaceChildren(h('.meter', {}, h('i.zn', { style: `left:${50 - zone * 50}%;width:${zone * 100}%` }), m), h('.row', { style: 'justify-content:center' }, b)); b.focus({ preventScroll: true });
      g.loop(dt => { if (done) return false; t += dt * speed; x = Math.sin(t); m.style.left = 50 + x * 50 + '%'; });
      b.onclick = () => { if (done) return; done = true; b.disabled = true; cb(Math.abs(x), x); };
    },
    end(pts, text) {
      if (g.over || !stage.isConnected) return; g.over = true; const best = S.mg[key] || 0, xp = Math.min(25, 5 + Math.round(pts)); if (pts > best) S.mg[key] = pts; if (node >= 0) advance(w, node);
      S.team[S.mate] = (S.team[S.mate] || 0) + xp; gain(xp); top_(); pluck(pts ? SND.win : SND.no);
      const again = h('button.btn' + (node < 0 ? '.go' : '.alt'), { onclick: () => mini(w, i, node) }, 'Tekrar oyna'), b = node < 0 ? again : h('button.btn.go', { onclick: () => play(w, node + 1) }, NEXT[w.nodes[node + 1].kind]);
      box.replaceChildren(h('h2', {}, text), h('p', { style: 'margin:8px 0 18px' }, `${pts} puan. ${pts > best ? 'Yeni rekor!' : 'Rekorun ' + best + '.'} Deneyim +${xp}`), h('.row', {}, b, node < 0 ? null : again, h('button.btn.alt', { onclick: () => go('home') }, 'Haritaya dön'))); b.focus({ preventScroll: true });
    } };
  const b = h('button.btn.go', { onclick: () => { box.replaceChildren(); fn(g); } }, 'Başla');
  box.append(h('p', { style: 'font-size:20px;margin-bottom:18px' }, how), b); b.focus({ preventScroll: true });
}
const beast = (w, i = 1) => mateArt(w.id + i);
const hearts = n => '●'.repeat(Math.max(0, n));

/* ---------- Monster Hunter Stories ---------- */
function eggs(g) {
  const its = shuffle(g.items).slice(0, 6), cards = shuffle(its.flatMap(it => [[it, 1], [it, 0]])), mom = g.act('.sleep', 'right:12%;bottom:4%;width:calc(var(--vh)*26)', beast(g.w)); let open = null, noise = 0, left = its.length, lock = false;
  const bar = h('i'), up = () => { bar.style.transform = `scaleX(${noise / 8})`; g.score(`${its.length - left}/${its.length} yumurta`); }; up();
  const grid = h('.eggs', {}, cards.map(([it, j]) => { const b = h('button.egg', { 'aria-label': 'Yumurta', onclick: () => {
    if (lock || b === (open && open.b) || b.disabled) return; b.classList.add('open'); if (j) say(it.k); if (!open) { open = { b, it }; return; }
    const o = open; open = null;
    if (o.it === it) { [b, o.b].forEach(x => { x.disabled = true; x.classList.add('got'); }); grade(it.id, true); pluck(SND.ok); left--; up(); if (!left) { mom.remove(); g.end(6 + 8 - noise, 'Yumurtaları kaptın!'); } }
    else { lock = true; noise++; up(); pluck(SND.no); mom.classList.remove('hit'); void mom.offsetWidth; mom.classList.add('hit'); if (noise >= 8) { mom.classList.remove('sleep'); return g.after(700, () => g.end(its.length - left, 'Anne uyandı!')); } g.after(950, () => { [b, o.b].forEach(x => x.classList.remove('open')); lock = false; }); }
  } }, h('span', {}, j ? jp(it) : it.t)); return b; }));
  g.box.append(h('.row', { style: 'margin-bottom:14px' }, 'Gürültü', h('.prog', {}, bar)), grid);
}
function trio(g) {
  const T = { 力: ['力{ちから}', 'Güç'], 技: ['技{わざ}', 'Teknik'], 速: ['速{はや}さ', 'Hız'] }, BEAT = { 力: '速', 技: '力', 速: '技' };   // anahtar neye yenilir
  const H = [['力', '大{おお}きい 石{いし} を 投{な}げます', 'Büyük bir taş fırlatacak.'], ['力', '強{つよ}く 押{お}します', 'Kuvvetle itecek.'], ['力', '木{き} を 倒{たお}します', 'Ağacı devirecek.'], ['速', '速{はや}く 走{はし}ります', 'Hızla koşacak.'], ['速', 'すぐ 来{き}ます', 'Hemen gelecek.'], ['速', '急{いそ}いで 飛{と}びます', 'Acele ile uçacak.'],
    ['技', '静{しず}かに 待{ま}ちます', 'Sessizce bekleyecek.'], ['技', 'あなた を よく 見{み}て います', 'Seni dikkatle izliyor.'], ['技', '上手{じょうず}に 逃{に}げます', 'Ustaca kaçınacak.']];
  const me = g.act('.idle.flip', 'left:9%;bottom:4%;width:calc(var(--vh)*21)', mateArt(S.mate)), foe = g.act('.idle', 'right:8%;bottom:4%;width:calc(var(--vh)*26)', beast(g.w)); let a = 3, f = 5, pts = 0, deck = [];
  const turn = () => {
    g.score(`Sen ${hearts(a)}   Rakip ${hearts(f)}`); if (!f) { foe.classList.add('fall'); return g.end(pts + a * 2, 'Kapışmayı kazandın!'); } if (!a) { me.classList.add('fall'); return g.end(pts, 'Bu sefer olmadı.'); }
    if (!deck.length) deck = shuffle(H); const [k, s, tr] = deck.pop();
    g.box.replaceChildren(h('.ask', {}, 'Rakibin niyeti:'), h('.q.jp', { lang: 'ja' }, s.split(' ').map(x => h('span.tok', {}, raw(tok(x).html))), '。'), h('.moves', { style: 'grid-template-columns:repeat(3,1fr)' }, Object.keys(T).map(m => h('button.move.mv', { onclick: () => {
      [...g.box.querySelectorAll('.mv')].forEach(b => b.disabled = true); const win = BEAT[k] === m, draw = k === m; if (win) { f--; pts += 2; foe.classList.add('hit'); } else if (!draw) { a--; me.classList.add('hit'); } pluck(win ? SND.crit : draw ? [440] : SND.no); g.pop(win ? 'Üstün geldin!' : draw ? 'Berabere' : 'Yenildin', 38);
      g.after(500, () => { foe.classList.remove('hit'); me.classList.remove('hit'); }); const b = GO(turn); g.box.append(h('.foot', {}, h('.fb.' + (win ? 'ok' : 'no'), {}, `${tr} Bu bir ${T[k][1]} hamlesi; onu ${T[BEAT[k]][1]} yener.`), b)); b.focus({ preventScroll: true });
    } }, h('span.jp', { lang: 'ja' }, raw(tok(T[m][0]).html)), T[m][1]))));
  }; turn();
}

/* ---------- Pokémon ---------- */
function grass(g) {
  g.stage.classList.add('slim');
  const C = 7, R = 4; let x = 3, y = 2, target, slots, life = 3, pts = 0, busyT = false; const grid = h('.field'), ask = h('.q', { style: 'font-size:26px' });
  const cells = Array.from({ length: C * R }, (_, i) => { const b = h('button.tuft', { onclick: () => { const cx = i % C, cy = i / C | 0, dx = Math.sign(cx - x), dy = Math.sign(cy - y); const walk = () => { if (!g.alive() || busyT) return; if (x !== cx) move(dx, 0); else if (y !== cy) move(0, dy); else return; if (x !== cx || y !== cy) g.after(90, walk); }; walk(); } }); grid.append(b); return b; });
  const draw = () => { cells.forEach((c, i) => { const s = slots.get(i); c.replaceChildren(...(i === y * C + x ? [mateArt(S.mate)] : s ? [h('span.jp', { lang: 'ja' }, raw(jpHTML(s)))] : [])); }); g.score(`${pts}/8   ${hearts(life)}`); };
  const deal = () => { if (pts >= 8) return g.end(pts + life * 3, 'Çimeni baştan sona taradın!'); target = g.next(); const w4 = shuffle([target, ...others(target, g.items, 'k')]), free = shuffle([...cells.keys()].filter(i => Math.abs(i % C - x) + Math.abs((i / C | 0) - y) > 1)); slots = new Map(w4.map((s, i) => [free[i], s])); ask.textContent = 'Bul: ' + target.t; busyT = false; draw(); };
  const move = (dx, dy) => { if (busyT) return; const nx = clamp(x + dx, 0, C - 1), ny = clamp(y + dy, 0, R - 1), s = slots.get(ny * C + nx); x = nx; y = ny; draw(); if (!s) return; busyT = true; const ok = s === target; grade(target.id, ok); pluck(ok ? SND.ok : SND.no); say(s.k);
    if (ok) { pts++; ask.textContent = `${target.w} = ${target.t}`; g.after(500, deal); } else { life--; const f = g.act('.idle', 'right:20%;bottom:4%;width:calc(var(--vh)*22)', beast(g.w, 0)); ask.textContent = `O ${s.t} idi. Doğrusu: ${target.w} (${Kana.toHira(target.k)})`; setTimeout(() => f.remove(), 1500); draw(); g.after(1600, () => life ? deal() : g.end(pts, 'Vahşi yaratıklar seni kaçırdı.')); } };
  g.keys(e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); move(...d); } });
  g.box.append(ask, grid); deal();
}
function ball(g) {
  let n = 0, got = 0; const foe = g.act('.idle', 'left:50%;translate:-50%;bottom:6%;width:calc(var(--vh)*24)', beast(g.w, 0)), ring = g.act('.ring', 'left:50%;bottom:calc(6% + calc(var(--vh)*2));width:calc(var(--vh)*20);height:calc(var(--vh)*20);translate:-50%');
  const round = () => { g.score(`${got} yakalama, ${5 - n} top`); ring.style.opacity = 0; foe.style.opacity = 1; if (n === 5) return g.end(got * 4, got > 2 ? 'Usta işi atışlar!' : 'Yaratıkların çoğu kaçtı.');
    g.ask(ok => { const lim = ok ? .5 : .26; let s = 1, done = false; ring.style.opacity = 1; ring.style.setProperty('--lim', lim * 100 + '%'); const b = h('button.btn.go', {}, 'Topu at'); g.box.replaceChildren(h('p', { style: 'margin-bottom:14px' }, ok ? 'Doğru! Halka genişledi. Dış halka içtekinin içine girince at.' : 'Yanlış, halka küçük kaldı. Dış halka içtekine girince at.'), b); b.focus({ preventScroll: true });
      g.loop(dt => { if (done) return false; s -= dt * .75; if (s < .06) s = 1; ring.style.setProperty('--s', s * 100 + '%'); });
      b.onclick = () => { if (done) return; done = true; n++; const hit = s <= lim; b.disabled = true; const p = g.act('.orb.throw', 'left:50%'); g.after(520, () => { p.remove(); if (hit) { got++; foe.style.opacity = 0; } g.pop(hit ? 'Yakaladın!' : 'Kaçırdın', 42); pluck(hit ? SND.crit : SND.no); g.after(900, round); }); }; }); };
  round();
}

/* ---------- Stardew Valley ---------- */
function fish(g) {
  let n = 0, got = 0; const round = () => { g.score(`${got} balık, ${4 - n} deneme`); if (n === 4) return g.end(got * 5, got ? 'Kova doldu!' : 'Bugün balık yok.');
    g.ask(ok => { n++; const size = ok ? 34 : 20, tr = g.act('.track', '', h('i.bar', { style: `height:${size}%` }), h('i.fs', {}, raw(Art.creature('fish', g.w.colors[4])))), [bar, fs] = tr.children, fill = h('i'); let by = 0, v = 0, fy = 30, ty = 60, tm = 0, m = .35, hold = false;
      const b = h('button.btn', { style: 'touch-action:none' }, 'Basılı tut: makara'); g.box.replaceChildren(h('p', { style: 'margin-bottom:12px' }, ok ? 'Doğru! Çubuğun uzun.' : 'Yanlış, çubuğun kısa kaldı.'), h('.prog', { style: 'margin-bottom:16px' }, fill), b); b.focus({ preventScroll: true });
      b.onpointerdown = () => hold = true; b.onpointerup = b.onpointerleave = b.onpointercancel = () => hold = false; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { hold = true; e.preventDefault(); } }; b.onkeyup = () => hold = false;
      g.loop(dt => { v += (hold ? 190 : -170) * dt; by += v * dt; if (by < 0) { by = 0; v = 0; } if (by > 100 - size) { by = 100 - size; v = 0; } tm -= dt; if (tm < 0) { ty = rnd(4, 86); tm = rnd(.7, 1.7); } fy += clamp(ty - fy, -34 * dt, 34 * dt);
        const on = fy + 5 > by && fy + 5 < by + size; m = clamp(m + (on ? .24 : -.17) * dt, 0, 1); bar.style.bottom = by + '%'; fs.style.bottom = fy + '%'; bar.classList.toggle('on', on); fill.style.transform = `scaleX(${m})`;
        if (m === 0 || m === 1) { if (m) got++; tr.remove(); g.pop(m ? 'Balık!' : 'Kaçtı'); pluck(m ? SND.crit : SND.no); g.after(800, round); return false; } }); }); }; round();
}
const PLANT = [`<path d="M50 88V70" stroke="#6b4a2b" stroke-width="5"/>`, `<polygon points="50,88 34,58 50,68" fill="#5fa04a"/><polygon points="50,88 66,54 50,66" fill="#3f7f38"/>`, `<polygon points="50,90 22,52 48,62" fill="#5fa04a"/><polygon points="50,90 78,48 52,60" fill="#3f7f38"/><polygon points="50,90 42,34 60,36" fill="#74b85c"/>`];
function farm(g) {
  g.stage.classList.add('slim');
  const plots = Array.from({ length: 6 }, () => ({ s: 0, dry: 0, need: false, wait: rnd(0, 4) })), q = h('div', { style: 'min-height:250px' }), beds = h('.beds'); let time = 75, pts = 0, cur = null; g.box.append(beds, q); const idle = () => q.replaceChildren(h('p.soft', {}, 'Susayan bir ekine tıkla.'));
  plots.forEach(p => { p.b = h('button.bed', { onclick: () => { if (!p.need || cur) return; cur = p; const it = g.next(); q.replaceChildren(); EX[pick(['read', 'pick'])](q, it, g.items, ok => { grade(it.id, ok); pluck(ok ? SND.ok : SND.no); g.after(ok ? 350 : 1300, () => { cur = null; idle(); if (ok) { p.need = false; p.wait = rnd(2, 6); if (++p.s === 3) { p.s = 0; pts++; g.pop('Hasat!', 20 + 60 * Math.random()); } } draw(p); }); }); } }); beds.append(p.b); });
  const draw = p => { const k = p.s + (p.need ? 'd' : ''); if (p.k === k) return; p.k = k; p.b.classList.toggle('dry', p.need); p.b.disabled = !p.need; p.b.replaceChildren(raw(`<svg viewBox="0 0 100 100"><polygon points="6,90 18,76 82,76 94,90" fill="${p.need ? '#a9794a' : '#5d3d25'}"/>${PLANT[p.s]}</svg>`), h('span', {}, p.need ? 'Su!' : 'Büyüyor')); };
  idle(); g.loop(dt => { time -= dt; g.score(`${pts} hasat, ${Math.ceil(time)} sn`); if (time <= 0) { g.end(pts * 3, `Günün sonu: ${pts} hasat.`); return false; } plots.forEach(p => { if (p.need) { if (p !== cur && (p.dry += dt) > 16) { p.dry = 0; p.s = Math.max(0, p.s - 1); } } else if ((p.wait -= dt) < 0) { p.need = true; p.dry = 0; } draw(p); }); });
}

/* ---------- RuneScape: Dragonwilds ---------- */
function forge(g) {
  let n = 0, pts = 0; const all = [...'あかさたなはまやらきしちにみりうくすつぬむゆる']; g.act('.flamebig', 'left:50%;translate:-50%;bottom:4%', raw(FLAME));
  const round = () => { if (n === 6) return g.end(pts, 'Kılıcın hazır!'); n++; const it = g.next(), m = moraSplit(it.k); let heat = 1, at = 0, done = false; const fill = h('i'), out = h('.tray', {}), tiles = shuffle([...m, ...shuffle(all.filter(c => !m.includes(c))).slice(0, 3)]); g.score(`${n}/6 parça, ${pts} puan`);
    const fin = ok => { done = true; grade(it.id, ok); say(it.k); if (ok) pts += 1 + Math.round(heat * 3); pluck(ok ? SND.crit : SND.no); out.replaceChildren(answerOf(it)); g.after(ok ? 900 : 1800, round); };
    const bank = h('.bank', {}, tiles.map(t => h('button.tile', { lang: 'ja', onclick: e => { if (done) return; if (t === m[at]) { e.currentTarget.classList.add('used'); e.currentTarget.disabled = true; at++; out.append(h('span.tile', { lang: 'ja' }, t)); pluck([330 + at * 60]); g.pop('カン！', 40 + Math.random() * 12); if (at === m.length) fin(true); } else { heat -= .16; pluck(SND.no); } } }, t)));
    g.box.replaceChildren(h('.ask', {}, 'Hece hece döv'), h('.q', {}, it.t), h('.prog.heat', { style: 'margin-bottom:14px' }, fill), out, bank);
    g.loop(dt => { if (done) return false; heat -= dt / 15; fill.style.transform = `scaleX(${Math.max(0, heat)})`; if (heat <= 0) { fin(false); return false; } }); }; round();
}
const TREE = '<svg viewBox="0 0 100 130"><polygon points="44,128 56,128 54,84 46,84" fill="#6b4a2b"/><polygon points="50,2 82,46 50,50" fill="#3f7f58"/><polygon points="50,2 18,46 50,50" fill="#5aa074"/><polygon points="50,28 92,90 50,94" fill="#2f6a48"/><polygon points="50,28 8,90 50,94" fill="#4a8d64"/></svg>';
function wood(g) {
  let n = 0, logs = 0, hp = 6, tree; const plant = () => { hp = 6; tree = g.act('', 'left:50%;translate:-50%;bottom:4%;width:calc(var(--vh)*24)', raw(TREE)); }; plant();
  const round = () => { g.score(`${logs} odun, ${8 - n} vuruş`); if (n === 8) return g.end(logs * 2, 'Sırt çantan odunla doldu.'); n++;
    g.ask(ok => g.aim('Vur', ok ? 2.6 : 4, ok ? .34 : .18, d => { const z = ok ? .34 : .18, dmg = (ok ? 3 : 1) + (d < z ? 3 : 0); hp -= dmg; tree.classList.remove('hit'); void tree.offsetWidth; tree.classList.add('hit'); g.pop((d < z ? 'Tam isabet! ' : '') + '-' + dmg); pluck(d < z ? SND.crit : [160]); const t = tree; if (hp <= 0) { logs += 3; g.after(300, () => { t.classList.add('fall'); g.after(700, () => { t.remove(); plant(); }); }); } g.after(1100, round); })); }; round();
}

/* ---------- Enshrouded ---------- */
const FLAME = '<svg viewBox="0 0 100 120"><polygon points="50,4 76,52 84,84 50,116" fill="#f26b2e"/><polygon points="50,4 28,46 16,82 50,116" fill="#ff9a3c"/><polygon points="50,44 66,82 50,112 34,82" fill="#ffe08a"/></svg>';
function flame(g) {
  const fire = g.act('.idle', 'left:5%;bottom:6%;width:calc(var(--vh)*15)', raw(FLAME)), inp = h('input.inp', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Okunuşu yaz' }), note = h('p.soft', { style: 'margin-top:12px' }, 'Romaji yaz, kana\'ya döner. Kelime tamamlanınca sis kendiliğinden dağılır.'); let life = 3, pts = 0, wait = 0, lane = 0, spawned = 0; const fogs = [];
  const check = () => { const v = Kana.romajiToHira(inp.value, true); if (v !== inp.value) inp.value = v; const f = fogs.find(f => inp.value.trim() === f.it.w || Kana.same(inp.value, f.it.k)); if (!f) return; inp.value = ''; fogs.splice(fogs.indexOf(f), 1); f.e.classList.add('gone'); setTimeout(() => f.e.remove(), 350); pts++; grade(f.it.id, true); pluck(SND.ok); say(f.it.k); };
  inp.addEventListener('input', e => e.isComposing || check()); inp.addEventListener('compositionend', check); g.box.append(inp, note); inp.focus({ preventScroll: true });
  g.loop(dt => { wait -= dt; if (wait < 0 && fogs.length < 3 && spawned < 12) { const it = g.items.filter(i => !fogs.some(f => f.it === i))[Math.random() * (g.items.length - fogs.length) | 0]; spawned++; lane = (lane + 1) % 3; const e = g.act('.fog', `top:${8 + lane * 29}%`, h('span', {}, h('b', { lang: 'ja' }, it.w), ' ', it.t)); fogs.push({ it, e, x: 84 }); wait = Math.max(3, 6 - spawned * .25); }
    for (const f of [...fogs]) { f.x -= dt * (3.6 + spawned * .16); f.e.style.left = f.x + '%'; if (f.x < 16) { fogs.splice(fogs.indexOf(f), 1); f.e.remove(); life--; grade(f.it.id, false); pluck(SND.no); fire.style.scale = .55 + life * .15; note.textContent = `Kaçan: ${f.it.w}（${Kana.toHira(f.it.k)}） ${f.it.t}`; } }
    g.score(`${pts} sis, alev ${hearts(life)}`); if (!life) { g.end(pts, 'Alev söndü.'); return false; } if (spawned === 12 && !fogs.length) { g.end(pts + life * 2, 'Alev hâlâ yanıyor!'); return false; } });
}
function orders(s) {   // cümlenin kabul edilen bütün parça sıraları
  const t = s.toks.map(x => x.p); if (s.strict) return [t]; const ch = [[]]; t.forEach(p => { ch[ch.length - 1].push(p); if (PARTS.has(p) || FREE.has(p)) ch.push([]); }); const last = ch.pop();
  const perm = a => a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r])); return perm(ch).map(p => [...p.flat(), ...last]);
}
function house(g) {
  const list = shuffle(g.sents).slice(0, 3), total = list.reduce((n, s) => n + s.toks.length, 0), wallN = total - 4; let n = 0, bad = 0, i = 0; const cols = Math.ceil(wallN / 3);
  const brick = txt => { const roof = n >= wallN, r = n - wallN, st = roof ? `left:calc(50% - ${(4 - r) * 5}% )!important;width:${(4 - r) * 10}%;bottom:${6 + 48 + r * 9}%` : `left:${50 - cols * 5 + (n % cols) * 10}%;width:10%;bottom:${6 + (n / cols | 0) * 16}%`; const e = g.act('.brick' + (roof ? '.roof' : ''), st.replace('!important', ''), h('span', { lang: 'ja' }, txt)); n++; return e; };
  const round = () => { if (i === list.length) return g.end(Math.max(1, 15 - bad * 2), 'Evin çatısı kapandı!'); const s = list[i++], ords = orders(s), done = [], out = h('.tray'); g.score(`Cümle ${i}/3, hata ${bad}`); let miss = 0;
    const tiles = shuffle(s.toks).map(t => h('button.tile', { lang: 'ja', onclick: e => { const tr = [...done, t.p], ok = ords.some(o => tr.every((p, j) => o[j] === p)); if (!ok) { bad++; miss++; g.score(`Cümle ${i}/3, hata ${bad}`); pluck(SND.no); g.pop('Taş kaydı!'); return; } done.push(t.p); e.currentTarget.classList.add('used'); e.currentTarget.disabled = true; out.append(h('span.tile', { lang: 'ja' }, raw(t.html))); brick(t.p); pluck([300 + done.length * 50]); if (done.length === s.toks.length) { grade(s.id, !miss); say(s.text); g.after(1100, round); } } }, raw(t.html)));
    g.box.replaceChildren(h('.ask', {}, 'Sıradaki parçayı koy'), h('.q', { style: 'font-size:28px' }, s.tr), out, h('.bank', {}, tiles)); }; round();
}

/* ---------- Zelda: Tears of the Kingdom ---------- */
function fuse(g) {
  const pool = shuffle(g.items.filter(i => moraSplit(i.k).length > 1)), words = [...pool, ...shuffle(pool)].slice(0, 8);   // az kelime varsa ikinci turda tekrar et
   let round = 0, bad = 0, n = 0; g.act('.cliff', 'left:0'); g.act('.cliff', 'right:0');
  const deal = () => { const its = words.slice(round * 4, round * 4 + 4); round++; if (!its.length) return g.end(8 + (5 - bad) * 2, 'Köprü tamam, karşıya geçtin!'); let a = null, left = its.length; const ps = shuffle(its.flatMap(it => { const m = moraSplit(it.k), c = Math.ceil(m.length / 2); return [[m.slice(0, c).join(''), 0], [m.slice(c).join(''), 1]]; })), list = h('p', { style: 'margin-bottom:14px;font-weight:700' }, 'Lazım olan: ' + its.map(i => i.t).join(' · ')), info = h('p.soft', { style: 'margin-top:14px;min-height:1.5em' }, 'Önce kelimenin başını, sonra sonunu seç.');
    const bs = ps.map(([t, end]) => h('button.tile.piece' + (end ? '.tail' : ''), { lang: 'ja', onclick: e => { const b = e.currentTarget; if (!a) { if (end) { info.textContent = 'Bu bir son parça. Önce mavi kenarlı baş parçayı seç.'; return; } a = { b, t }; b.classList.add('sel'); return; } if (a.b === b || !end) { a.b.classList.remove('sel'); a = a.b === b ? null : { b, t }; a && b.classList.add('sel'); return; }
      const it = its.find(i => Kana.toHira(i.k) === a.t + t && !i.used), o = a; a = null; o.b.classList.remove('sel');
      if (it) { [b, o.b].forEach(x => { x.disabled = true; x.classList.add('used'); }); grade(it.id, true); say(it.k); pluck(SND.ok); info.replaceChildren(answerOf(it)); g.act('.plank', `left:${14 + n * 9}%`, h('span', { lang: 'ja' }, it.w)); n++; g.score(`${n}/8 tahta, hata ${bad}/5`); if (!--left) g.after(1000, deal); }
      else { bad++; pluck(SND.no); info.textContent = `「${o.t + t}」 aranan bir kelime değil.`; g.score(`${n}/8 tahta, hata ${bad}/5`); if (bad >= 5) g.after(900, () => g.end(n, 'Köprü çöktü.')); } } }, t));
    g.box.replaceChildren(list, h('.bank', {}, bs), info); }; g.score('0/8 tahta, hata 0/5'); deal();
}
function climb(g) {
  g.act('.wall', ''); const me = g.act('.flip', 'left:44%;bottom:0;width:calc(var(--vh)*15)', mateArt(S.mate)), wheel = g.act('.wheel', 'left:64%;top:12%'); let m = 0, st = 100, streakN = 0;
  g.loop(dt => { st -= dt * 5.5; wheel.style.setProperty('--p', clamp(st, 0, 100) + '%'); me.style.bottom = m * .62 + '%'; g.score(`${m} m / 100 m`); if (st <= 0) { me.classList.add('fall'); g.end(Math.floor(m / 10), `${m} metrede dayanıklılığın bitti.`); return false; } if (m >= 100) { g.end(10 + Math.round(st / 10), 'Zirvedesin!'); return false; } });
  const nx = () => g.ask(ok => { if (ok) { streakN++; m = Math.min(100, m + 9 + (streakN > 2 ? 4 : 0)); st = Math.min(100, st + 17); g.pop('+' + (streakN > 2 ? 13 : 9) + ' m', 50); } else { streakN = 0; m = Math.max(0, m - 6); st -= 8; g.pop('Kaydın', 50); } nx(); }); nx();
}

/* ---------- Switch Sports ---------- */
function bowling(g) {
  let fr = 0, pts = 0, pins = []; g.act('.alley', ''); const rack = () => { pins.forEach(p => p.remove()); pins = []; for (let r = 3; r >= 0; r--) for (let c = 0; c <= r; c++) { const e = g.act('.pin', `left:${50 + (c - r / 2) * 5}%;bottom:${50 + r * 6}%`, raw('<svg viewBox="0 0 40 90"><polygon points="20,2 30,18 25,36 34,62 27,88 20,88" fill="#dfe5e8"/><polygon points="20,2 10,18 15,36 6,62 13,88 20,88" fill="#fff"/><path d="M14 30H26" stroke="#c9304b" stroke-width="5"/></svg>')); e.px = (c - r / 2) / 1.5; pins.push(e); } };
  const round = () => { rack(); g.score(`${pts} puan, ${5 - fr} atış`); if (fr === 5) return g.end(Math.round(pts / 3), `Toplam ${pts} lobut puanı.`); fr++;
    g.ask(ok => g.aim('Bırak', ok ? 1.9 : 3.6, ok ? .3 : .16, (d, x) => { const b = g.act('.bowl', `--x:${x * 14}%`); g.after(620, () => { b.remove(); const down = d < (ok ? .15 : .08) ? pins : shuffle(pins).filter(p => Math.abs(p.px - x) < .75 * (1 - d * .5) && Math.random() < .95 - d * .5); down.forEach(p => p.classList.add('down')); const k = down.length; pts += k === 10 ? 15 : k; g.pop(k === 10 ? 'Strike!' : k ? `${k} lobut` : 'Oluk', 42); pluck(k > 6 ? SND.crit : k ? SND.ok : SND.no); g.after(1200, round); }); })); }; round();
}
function tennis(g) {
  g.act('.net', ''); g.act('.idle.flip', 'left:5%;bottom:4%;width:calc(var(--vh)*19)', mateArt(S.mate)); g.act('.idle', 'right:5%;bottom:4%;width:calc(var(--vh)*19)', beast(g.w, 0)); const b = g.act('.tball', ''); let life = 3, r = 0, best = 0, T = 7, id = 0;
  const pos = (x, y) => { b.style.left = x + '%'; b.style.bottom = y + '%'; };
  const serve = () => { const me = ++id, it = g.next(); let t = 0, back = false; g.score(`Ralli ${r}, ${hearts(life)}`); g.box.replaceChildren();
    const miss = () => { id++; best = Math.max(best, r); r = 0; T = 7; life--; grade(it.id, false); pluck(SND.no); g.pop('Sayı rakibin', 20); [...g.box.querySelectorAll('.opt')].forEach(o => o.disabled = true); g.box.append(h('.foot', {}, h('.fb.no', {}, answerOf(it)))); g.after(1700, () => life ? serve() : g.end(best * 2, `En uzun rallin ${best} vuruş.`)); };
    EX.read(g.box, it, g.items, ok => { if (id !== me) return; if (!ok) return miss(); id++; back = true; r++; T = Math.max(2.6, T - .4); grade(it.id, true); pluck([700, 1000]); g.score(`Ralli ${r}, ${hearts(life)}`); let u = 0; const x0 = 82 - 66 * Math.min(1, t / T0); g.loop(dt => { u += dt / .55; pos(x0 + (82 - x0) * Math.min(1, u), 34 + Math.sin(Math.min(1, u) * Math.PI) * 32); if (u >= 1) { if (r >= 25) g.end(50, 'Rakip pes etti, 25 vuruş!'); else serve(); return false; } }); });
    const T0 = T; g.loop(dt => { if (id !== me) return false; t += dt; const u = t / T0; pos(82 - 66 * u, 34 + Math.sin(u * Math.PI) * 38); if (u >= 1) { miss(); return false; } }); }; serve();
}

/* ---------- Palworld ---------- */
function work(g) {
  let time = 60, pts = 0, wait = 0, bad = 0; const q = [], st = [], row = h('.moves'); const colors = g.w.colors;
  const label = i => { const used = st.filter((_, j) => j !== i).map(s => s.it).concat(q.map(p => p.it)); st[i].it = pick(g.items.filter(x => !used.includes(x))) || g.next(); st[i].b.lastChild.textContent = st[i].it.t; };
  for (let i = 0; i < 4; i++) { const s = { b: h('button.move.mv', { onclick: () => { const p = q[0]; if (!p) return; const ok = s.it === p.it; grade(p.it.id, ok); pluck(ok ? SND.ok : SND.no); if (ok) { pts++; q.shift(); p.e.classList.add('gone'); setTimeout(() => p.e.remove(), 350); label(i); } else { bad++; time -= 3; g.pop('-3 sn', 45); } } }, h('small', {}, 'İş yeri ' + (i + 1)), h('span', {}, '')) }; st.push(s); row.append(s.b); }
  st.forEach((_, i) => label(i)); g.box.append(h('.ask', {}, 'En öndeki (sağdaki) yaratığın elindeki iş hangisi?'), row); g.act('.belt', '');
  const tpl = ['rabbit', 'fox', 'frog', 'turtle'];
  g.loop(dt => { time -= dt; wait -= dt; if (q.length < 4 && (wait < 0 || !q.length)) { const c = st.map(s => s.it).filter(x => !q.some(p => p.it === x)); if (c.length) { const it = pick(c), e = g.act('.worker', 'left:-14%', h('span.jp', { lang: 'ja' }, raw(jpHTML(it))), raw(Art.creature(pick(tpl), Art.shade(pick(colors), .3)))); q.push({ it, e, x: -14 }); wait = 2.2; } }
    q.forEach((p, i) => { p.x += clamp(76 - i * 21 - p.x, -60 * dt, 34 * dt); p.e.style.left = p.x + '%'; }); g.score(`${pts} iş, ${Math.max(0, Math.ceil(time))} sn`); if (time <= 0) { g.end(pts, `Vardiya bitti: ${pts} iş dağıtıldı.`); return false; } });
}
function sphere(g) {
  let n = 0, got = 0; const round = () => { g.score(`${got} yakalama, ${3 - n} kaldı`); if (n === 3) return g.end(got * 6, got === 3 ? 'Üs kalabalıklaştı!' : `${got} yeni işçi.`); n++; let ch = 10, wrong = 0; const foe = g.act('.idle', 'left:50%;translate:-50%;bottom:5%;width:calc(var(--vh)*24)', raw(Art.creature(pick(['fox', 'rabbit', 'dragon', 'frog', 'turtle']), Art.shade(pick(g.w.colors), .25))));
    const toss = () => { g.box.replaceChildren(h('p', {}, 'Küre sallanıyor…')); const o = g.act('.orb.throw', 'left:50%'); g.after(560, () => { foe.style.opacity = 0; o.classList.replace('throw', 'wob'); g.after(1300, () => { const ok = Math.random() * 100 < ch; o.remove(); if (ok) got++; else foe.style.opacity = 1; g.pop(ok ? 'Yakaladın!' : 'Kaçtı!', 42); pluck(ok ? SND.crit : SND.no); g.after(900, () => { foe.remove(); round(); }); }); }); };
    const choose = () => { g.box.replaceChildren(h('.ask', {}, 'Yakalama şansı'), h('.row', { style: 'margin-bottom:18px' }, h('.q', { style: 'margin:0' }, '%' + ch), h('.prog', {}, h('i', { style: `transform:scaleX(${ch / 100})` }))), h('.row', {}, h('button.btn.go', { onclick: more }, ch < 95 ? 'Şansı artır' : 'Hazır, at'), h('button.btn.alt', { onclick: toss }, 'Küreyi şimdi at'), h('span.soft', {}, wrong ? 'Dikkat: bir yanlış daha yaparsan kaçar.' : 'İki yanlışta kaçar.'))); $('.go', g.box).focus({ preventScroll: true }); };
    const more = () => ch >= 95 ? toss() : g.ask(ok => { if (ok) ch = Math.min(95, ch + 20); else if (++wrong === 2) { g.pop('Kaçtı!', 42); foe.classList.add('fall'); return g.after(900, () => { foe.remove(); round(); }); } choose(); }); choose(); }; round();
}
