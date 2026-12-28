// Kesme kağıt manzaralar ve origami yaratıklar. Hepsi kodla çizilir, resim dosyası yok.
(function () {
  const shade = (hex, a) => { const t = a > 0 ? 255 : 0, k = Math.abs(a), n = parseInt(hex.slice(1), 16);
    return '#' + [n >> 16, n >> 8 & 255, n & 255].map(c => Math.round(c + (t - c) * k).toString(16).padStart(2, '0')).join(''); };
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function ridge(type, w, h, y, amp, r) {
    let d = `M0 ${h}V${y}`;
    if (type === 0) { const step = w / Math.max(2, Math.round(w / 110)); for (let x = 0; x < w; x += step) d += `q${step / 4} ${-amp * (.5 + r())} ${step / 2} 0t${step / 2} 0`; }
    else if (type === 1) { let x = 0; while (x < w) { const s = 26 + r() * 40; d += `L${x + s / 2} ${y - amp * (.4 + r())}L${x + s} ${y + amp * .3 * r()}`; x += s; } }
    else { let x = 0; while (x < w) { const s = 18 + r() * 26, t = y - amp * 1.3 * r(); d += `L${x} ${t}` + (r() > .6 ? `L${x + s / 2} ${t - 12}` : '') + `L${x + s} ${t}`; x += s; } }
    return d + `L${w} ${y}V${h}Z`;
  }
  // Her katman bir gölge kopyası + ince ışıklı kenarla çizilir: üst üste konmuş kağıt hissi.
  function scene(world, w, h, opt = {}) {
    const c = world.colors, r = rng(world.id.charCodeAt(0) * 977 + world.id.charCodeAt(2) * 31 + 7), sx = w * (.3 + r() * .4), sr = Math.min(w, h) * (opt.sun || .24);
    let s = `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="${w}" height="${h}" fill="${c[0]}"/>`;
    for (let i = 3; i > 0; i--) s += `<circle cx="${sx}" cy="${h * .3}" r="${sr * (1 + i * .38)}" fill="${shade(c[0], .16 * (4 - i))}"/>`;
    s += `<circle cx="${sx}" cy="${h * .3}" r="${sr}" fill="${shade(c[0], .82)}"/>`;
    [[1, .56, .13], [2, .7, .1], [3, .85, .07]].forEach(([i, y, a]) => {
      const d = ridge(world.hill, w, h, h * y, h * a, r);
      s += `<path d="${d}" fill="#000" opacity=".2" transform="translate(0 -6)"/><path d="${d}" fill="${c[i]}" stroke="${shade(c[i], .35)}" stroke-width="1.2"/>`;
    });
    return s + '</svg>';
  }

  // Boss sahnesi: ufka doğru daralan zemin, uzakta ve yakında birer kâğıt platform.
  function field(world, w, h) {
    const c = world.colors, r = rng(world.id.charCodeAt(1) * 131 + 5), hz = h * .46; let s = `<svg class="scene" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="${w}" height="${h}" fill="${c[0]}"/>`;
    for (let i = 3; i >= 0; i--) s += `<circle cx="${w * .7}" cy="${hz * .62}" r="${70 * (1 + i * .5)}" fill="${shade(c[0], .2 * (4 - i))}"/>`;
    [[1, .82, .3], [2, .98, .16]].forEach(([i, y, a]) => { s += `<path d="${ridge(world.hill, w, h, hz * y, hz * a, r)}" fill="${c[i]}" stroke="${shade(c[i], .35)}" stroke-width="1.2"/>`; });
    s += `<rect y="${hz}" width="${w}" height="${h}" fill="${shade(c[2], -.18)}"/>`;
    for (let i = -9; i <= 9; i++) if (i % 2) s += `<polygon points="${w / 2 + i * 26},${hz} ${w / 2 + (i + 1) * 26},${hz} ${w / 2 + (i + 1) * 170},${h} ${w / 2 + i * 170},${h}" fill="${shade(c[2], -.05)}"/>`;
    const pl = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y + ry * .28}" rx="${rx}" ry="${ry}" fill="#000" opacity=".28"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c[3]}"/><ellipse cx="${x}" cy="${y - ry * .1}" rx="${rx * .86}" ry="${ry * .78}" fill="${shade(c[3], .16)}"/>`;
    return s + pl(w * .74, h * .6, 165, 28) + pl(w * .22, h * .97, 260, 50) + '</svg>';
  }

  const T = {
    crane:{ eye:[11,34], p:[['92,24 60,58 66,70',-.22],['44,60 40,10 60,56',-.18],['8,30 40,58 34,68',.1],['8,30 4,40 16,38',-.4],['48,62 66,6 70,60',.18],['34,66 50,56 50,86',.05],['50,56 70,66 50,86',-.15]] },
    dragon:{ eye:[23,35], p:[['50,50 58,10 76,34 66,56',-.32],['74,62 97,74 62,82',-.15],['97,74 99,60 88,70',.35],['42,78 54,78 46,95',-.38],['56,79 68,76 63,95',-.32],['26,30 46,48 36,68 26,46',-.1],['34,58 56,46 74,62 62,82 40,80',.06],['34,58 40,80 62,82 52,66',-.2],['26,24 42,8 34,34',.4],['6,38 26,24 36,42',.12],['6,38 36,42 24,51',-.22],['48,54 78,6 94,36 70,60',.24],['48,54 78,6 74,48',.06]] },
    fox:{ eye:[36,42], eye2:[50,42], p:[['62,80 92,50 96,78 76,90',.12],['92,50 99,38 96,78',.6],['38,52 62,52 74,92 32,92',-.08],['50,56 62,52 74,92 54,92',-.25],['22,12 38,28 24,38',.12],['64,12 64,38 48,28',-.15],['24,30 43,26 43,64',.2],['43,26 64,30 43,64',0],['34,50 43,46 52,50 43,64',.65]] },
    turtle:{ eye:[13,58], p:[['28,64 44,64 34,84',-.3],['66,64 82,64 78,84',-.36],['88,64 99,71 84,71',.2],['24,58 4,50 7,65 26,70',.38],['22,62 88,64 76,73 34,73',-.4],['36,36 62,30 54,62 22,62',.18],['62,30 82,46 88,64 54,62',-.12],['36,36 62,30 50,46',.36]] },
    fish:{ eye:[20,46], p:[['32,30 54,10 56,42',-.28],['36,70 54,88 54,60',-.38],['62,50 95,24 82,50',.05],['62,50 82,50 95,76',-.24],['6,50 36,26 70,50',.18],['6,50 70,50 36,76',-.12],['30,31 40,50 30,69 34,50',.5]] },
    frog:{ eye:[37,34], eye2:[63,34], p:[['8,88 26,56 42,88',-.3],['92,88 74,56 58,88',-.36],['28,44 36,22 48,38',.28],['72,44 64,22 52,38',.1],['26,58 50,32 50,88',.12],['50,32 74,58 50,88',-.08],['36,68 64,68 50,88',.6]] },
    parrot:{ eye:[42,30], p:[['58,78 80,99 60,92',-.3],['44,86 50,86 46,95',-.2,'#E3A79B'],['54,86 60,86 57,95',-.3,'#E3A79B'],['34,46 62,44 68,72 58,90 40,88 30,66',.06],['50,58 62,44 68,72 58,90 46,89',-.12],['56,48 76,60 72,88 58,74',-.26],['26,28 42,12 62,24 64,46 48,54 32,48',.16],['42,12 62,24 64,46 46,34',-.02],['27,28 38,32 33,48 21,40',0,'#EFC0B4'],['27,28 21,40 33,48 27,38',-.16,'#EFC0B4']] },
    rabbit:{ eye:[39,43], p:[['76,72 92,68 82,86',.6],['34,36 28,2 45,30',.22],['46,30 56,2 57,38',-.05],['34,56 56,54 80,74 72,93 32,93',.05],['56,54 80,74 72,93 54,93',-.2],['28,44 44,28 60,40 54,60 34,60',.25],['44,28 60,40 54,60 45,60',.02]] }
  };
  const NOFACE = { fox: 1, frog: 1 };   // arkadan bakınca burun ve karın görünmez
  function creature(tpl, color, cls = '', back = false) {
    const t = T[tpl], eye = e => e ? `<circle cx="${e[0]}" cy="${e[1]}" r="2.6" fill="#16202f"/><circle cx="${e[0] - .8}" cy="${e[1] - .9}" r=".9" fill="#fff"/>` : '';
    return `<svg class="cr ${cls}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="93" rx="36" ry="4" fill="#000" opacity=".22"/>` +
      (back && NOFACE[tpl] ? t.p.slice(0, -1) : t.p).map(([pts, s, own]) => { const f = shade(own || color, s); return `<polygon points="${pts}" fill="${f}" stroke="${shade(f, -.14)}" stroke-width=".5" stroke-linejoin="round"/>`; }).join('') + (back ? '' : eye(t.eye) + eye(t.eye2)) + '</svg>';
  }
  window.Art = { scene, field, creature, shade };
})();
