// Romaji <-> kana dönüştürücü. Japonca klavye kurmadan yazabilmek için.
(function () {
  const R = {};
  const add = (cons, kana) => 'aiueo'.split('').forEach((v, i) => { if (kana[i] && kana[i] !== '-') R[cons + v] = kana[i]; });
  add('', 'あいうえお'); add('k', 'かきくけこ'); add('g', 'がぎぐげご'); add('s', 'さしすせそ'); add('z', 'ざじずぜぞ');
  add('t', 'たちつてと'); add('d', 'だぢづでど'); add('n', 'なにぬねの'); add('h', 'はひふへほ'); add('b', 'ばびぶべぼ');
  add('p', 'ぱぴぷぺぽ'); add('m', 'まみむめも'); add('y', 'や-ゆ-よ'); add('r', 'らりるれろ'); add('w', 'わ---を');
  const yo = { ky:'き', gy:'ぎ', ny:'に', hy:'ひ', by:'び', py:'ぴ', my:'み', ry:'り', sy:'し', zy:'じ', ty:'ち', jy:'じ', cy:'ち' };
  for (const c in yo) { R[c+'a'] = yo[c]+'ゃ'; R[c+'u'] = yo[c]+'ゅ'; R[c+'o'] = yo[c]+'ょ'; }
  Object.assign(R, { shi:'し', chi:'ち', tsu:'つ', fu:'ふ', ji:'じ', sha:'しゃ', shu:'しゅ', sho:'しょ', she:'しぇ', cha:'ちゃ', chu:'ちゅ', cho:'ちょ', che:'ちぇ',
    ja:'じゃ', ju:'じゅ', jo:'じょ', je:'じぇ', fa:'ふぁ', fi:'ふぃ', fe:'ふぇ', fo:'ふぉ', thi:'てぃ', dhi:'でぃ', wi:'うぃ', we:'うぇ', '-':'ー', "n'":'ん' });
  // Kanadan romajiye: Hepburn yazımı önce gelir.
  const K = {};
  for (const r in R) K[R[r]] = r;
  Object.assign(K, { し:'shi', ち:'chi', つ:'tsu', ふ:'fu', じ:'ji', ぢ:'ji', づ:'zu', ん:'n', を:'o', しゃ:'sha', しゅ:'shu', しょ:'sho', ちゃ:'cha', ちゅ:'chu', ちょ:'cho', じゃ:'ja', じゅ:'ju', じょ:'jo' });

  const toHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
  const toKata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));

  // live=true iken yarım kalan harfler (ör. "k", "n") olduğu gibi bekler.
  function romajiToHira(input, live) {
    let s = input.toLowerCase().replace(/ı/g, 'i').replace(/i̇/g, 'i').replace(/んnn/g, 'んn'), out = '', i = 0;
    while (i < s.length) {
      const c = s[i], n = s[i + 1];
      if (/[bcdfghjkmprstwyz]/.test(c) && (c === n || (c === 't' && n === 'c'))) { out += 'っ'; i++; continue; }
      let hit = 0;
      for (let len = 3; len > 0; len--) { const k = R[s.substr(i, len)]; if (k) { out += k; i += len; hit = 1; break; } }
      if (hit) continue;
      if (c === 'n') {
        if (n === undefined) { out += live ? 'n' : (out.endsWith('ん') && /んn$/.test(s) ? '' : 'ん'); i++; continue; }
        if (n === 'y') { out += live && s.length === i + 2 ? 'n' : 'ん'; i++; continue; }
        out += 'ん'; i++; continue;
      }
      out += c; i++;
    }
    return out;
  }

  function toRomaji(kana) {
    const s = toHira(kana); let out = '', i = 0;
    while (i < s.length) {
      if (s[i] === 'っ') { const nx = K[s.substr(i + 1, 2)] || K[s[i + 1]] || ''; out += nx.startsWith('ch') ? 't' : (nx[0] || ''); i++; continue; }
      const two = K[s.substr(i, 2)];
      if (s.length > i + 1 && two) { out += two; i += 2; continue; }
      if (s[i] === 'ん' && /[あいうえおやゆよ]/.test(s[i + 1] || '')) { out += "n'"; i++; continue; }
      out += K[s[i]] || s[i]; i++;
    }
    return out;
  }

  const PART = { は:'wa', へ:'e', を:'o' };
  window.Kana = { toHira, toKata, romajiToHira, toRomaji, tokenRomaji: t => PART[t] || toRomaji(t),
    same: (a, b) => { const f = x => toRomaji(romajiToHira(toHira(x.replace(/[\s。、.!?]/g, '')), false)).replace(/'/g, ''); return f(a) === f(b); } };
})();
