'use strict';
/* Alfabe sayfası: harf|akılda tutma ipucu|örnek kelime|Türkçesi */
const LETTERS = Object.fromEntries(`あ|Altta dolanan ip: bir Ağ düğümü.|あめ|yağmur
い|Yan yana İki çizgi.|いぬ|köpek
う|Yandan bir kulak, Uğultuyu dinliyor.|うみ|deniz
え|Eğilmiş koşan biri, Elini uzatmış.|えき|istasyon
お|Sağ üstte nokta: Oyunun topu dışarı kaçmış.|おちゃ|yeşil çay
か|Sağda ayrı duran çizgi: Kanadı kopmuş kuş.|かさ|şemsiye
き|Dişleri üstte bir anahtar: Kilit açar.|きっぷ|bilet
く|Kuşun açık gagası.|くるま|araba
け|Solda direk, sağda Kesen bir bıçak.|けしごむ|silgi
こ|Bir Kovanın üstü ve altı.|こども|çocuk
さ|き harfinin tek çizgilisi: Sade olanı.|さくら|kiraz çiçeği
し|Olta iğnesi. Şişşt, balık geliyor!|しお|tuz
す|Kıvrılıp damlayan Su.|すし|suşi
せ|Kucağında çocuk tutan biri: Sevgi.|せんせい|öğretmen
そ|Tek hamlelik zikzak: Soru işareti gibi kıvrılır.|そら|gökyüzü
た|Solda t, sağda küçük a: ta.|たまご|yumurta
ち|5 rakamına benzer: beş Çiçek.|ちず|harita
つ|Kabaran bir Tsunami dalgası.|つき|ay
て|Tek elle tutulan tepsi.|て|el
と|Topuğa batan diken.|とけい|saat
な|Sağ altta ilmek: Nazar boncuğunun ipi.|なつ|yaz
に|Direk ve yanında iki çizgi: Nişan tahtası.|にく|et
ぬ|Dolaşık, ucu ilmekli: Noodle (nudıl).|ぬいぐるみ|peluş oyuncak
ね|Ucu kıvrık kuyruk: Neko, yani kedi.|ねこ|kedi
の|Yasak tabelası gibi dönen çizgi: No!|のり|nori yosunu
は|Direğe bağlı ilmek: Halat.|はし|yemek çubuğu
ひ|Gülen kocaman bir ağız: Hi hi hi!|ひと|insan
ふ|Fuji Dağı ve yanlarında bulutlar.|ふね|gemi
へ|Alçak bir tepe. Hey, tırman!|へや|oda
ほ|は harfinin şapkalısı: Hoca.|ほん|kitap
ま|Altında ilmek olan Makara.|まど|pencere
み|21 sayısına benzer: Mini 21.|みず|su
む|Boynuzu olan bir inek: Muuu!|むし|böcek
め|ぬ harfinin ilmeksizi. め tek başına göz demek.|め|göz
も|Olta iğnesinde iki solucan: Motto, yani daha çok balık.|もも|şeftali
や|Boynuzlu bir Yak öküzü.|やま|dağ
ゆ|Yuvarlak bir balık.|ゆき|kar
よ|İpin ucundaki Yoyo.|よる|gece
ら|Üstünde ayrı nokta olan 5: Rafta duruyor.|らいねん|gelecek yıl
り|Yan yana iki çubuk: Ritim tutuyor.|りんご|elma
る|Sonu halka olan Rulo.|るす|evde olmama
れ|ね gibi başlar ama kuyruğu dışa savrulur: Rest çeker.|れいぞうこ|buzdolabı
ろ|る harfinin halkasızı: Rota açık kalmış.|ろうそく|mum
わ|ね gibi başlar, karnı yuvarlak ve ilmeksizdir: Vazo.|わたし|ben
を|"o" okunur. Yalnızca nesne eki olarak kullanılır, Türkçedeki -i gibi.|ほんをよむ|kitap okumak
ん|El yazısı n harfi. Tek başına kalabilen tek sessiz harf.|ごはん|pilav, yemek
ア|Balta ağzı: Ağaç keser.|アイス|dondurma
イ|İskele direği, yana dayanmış.|イタリア|İtalya
ウ|う harfinin köşelisi, üstünde çatı var.|ウール|yün
エ|Yan yatmış H: Elevatör kapısı.|エアコン|klima
オ|Kollarını açmış Opera şarkıcısı.|オレンジ|portakal
カ|か harfinin ayrı çizgisi olmayan hâli.|カメラ|kamera
キ|き harfinin üst yarısı: anahtarın dişleri.|キウイ|kivi
ク|Sivri başlık: Kukuleta.|クラス|sınıf
ケ|Yana yatmış bir K: ke.|ケーキ|pasta
コ|İki köşe: Koridor dönüşü.|コーヒー|kahve
サ|İki bacak, bir oturak: Sandalye.|サラダ|salata
シ|Çizgiler alt alta, süpürme aşağıdan yukarı: Şirin gülümseme.|シャツ|gömlek
ス|Elbise askısı: Süveter asılır.|スーパー|süpermarket
セ|せ harfinin köşelisi.|セーター|kazak
ソ|Tek nokta, çizgi yukarıdan aşağı: Sopa.|ソース|sos
タ|ク harfinin içine bir çizgi: Tamam.|タクシー|taksi
チ|Üstü eğik, altı çengel: Çivi.|チーズ|peynir
ツ|Çizgiler yan yana, süpürme yukarıdan aşağı: Tsunami.|ツアー|tur
テ|İki tel, bir direk: Telefon direği.|テレビ|televizyon
ト|Tek dallı Totem direği.|トマト|domates
ナ|な harfinin haç kısmı.|ナイフ|bıçak
ニ|İki çizgi. Japoncada iki de "ni" diye okunur.|ニュース|haber
ヌ|Çubuğa dolanan Noodle.|ヌードル|noodle
ネ|Şapkalı, Nezih bir beyefendi.|ネクタイ|kravat
ノ|Tek eğik çizgi. No, başka yok.|ノート|defter
ハ|İki yana açılan çizgi: Hava.|ハンバーガー|hamburger
ヒ|Yandan oturup gülen biri: Hi hi.|ヒーター|ısıtıcı
フ|Köşeden sarkan Fular.|フォーク|çatal
ヘ|Hiragana へ ile aynı.|ヘリコプター|helikopter
ホ|Haçın iki yanında ışık: Hoş bir parıltı.|ホテル|otel
マ|Sivri gagalı Martı.|マスク|maske
ミ|Üç çizgi: do, re, Mİ. Üçüncü nota.|ミルク|süt
ム|İneğin üçgen burnu: Muuu.|ゲーム|oyun
メ|Çarpı işareti: Metindeki hatayı çizer.|メニュー|menü
モ|も harfinin köşelisi.|モデル|model
ヤ|や harfinin sadesi.|タイヤ|lastik
ユ|Denizaltı kulesi: Yu-bot.|ユーロ|avro
ヨ|Ters dönmüş E: Yoğurt rafı.|ヨーグルト|yoğurt
ラ|フ harfinin üstünde bir Raf.|ラーメン|ramen
リ|り ile neredeyse aynı.|リモコン|kumanda
ル|Yürüyen iki bacak: Rüzgâra karşı.|ルール|kural
レ|Tik işareti: Resmen doğru!|レストラン|restoran
ロ|Kare kafa: Robot.|ロボット|robot
ワ|ウ harfinin noktasızı: ters duran Vazo.|ワニ|timsah
ヲ|を harfinin karşılığı. Çok nadir görürsün.||
ン|Tek nokta, süpürme aşağıdan yukarı. ソ ile karıştırma.|パン|ekmek`.split('\n').map(l => { const [c, tip, w, t] = l.split('|'); return [c, { tip, w, t }]; }));

// Tablo düzeni: boşluklar gerçek gojūon tablosundaki gibi.
const TABLE = [
  ['Temel sesler', 5, ['あいうえお', 'かきくけこ', 'さしすせそ', 'たちつてと', 'なにぬねの', 'はひふへほ', 'まみむめも', 'や　ゆ　よ', 'らりるれろ', 'わ　　　を', 'ん　　　　'].map(r => [...r])],
  ['Yumuşayan sesler (゛ ve ゜)', 5, ['がぎぐげご', 'ざじずぜぞ', 'だぢづでど', 'ばびぶべぼ', 'ぱぴぷぺぽ'].map(r => [...r])],
  ['Birleşik sesler', 3, [...'きしちにひみりぎじびぴ'].map(c => [...'ゃゅょ'].map(y => c + y))]
];
function letterInfo(it) {
  const h2 = Kana.toHira(it.w), kata = h2 !== it.w, own = LETTERS[it.w]; if (own) return own;
  const show = c => kata ? Kana.toKata(c) : c;
  if (h2.length === 2) return { tip: `${show(h2[0])} (${Kana.toRomaji(h2[0])}) ile küçük ${show(h2[1])} birleşir ve tek hece olur: ${it.t}. Küçük yazılması önemli.` };
  const base = h2.normalize('NFD')[0], pa = h2.normalize('NFD')[1] === '\u309A';
  return { tip: pa ? `${show(base)} harfine küçük bir halka (゜) eklenir, ses p olur: ${it.t}.` : `${show(base)} (${Kana.toRomaji(base)}) harfine iki çizgi (゛) eklenir, ses yumuşar: ${it.t}.${'ぢづ'.includes(h2) ? ' Nadir kullanılır, okunuşu ' + (h2 === 'ぢ' ? show('じ') : show('ず')) + ' ile aynıdır.' : ''}` };
}
const NOTES = [
  ['Küçük っ / ッ', 'Kendisi okunmaz, sonraki sessizi ikiler: きって = kitte (pul), がっこう = gakkou (okul). Türkçedeki "hissi" gibi bir an bekle.'],
  ['Uzun sesler', 'Katakanada çizgi sesi uzatır: ケーキ = kēki. Hiraganada ünlü eklenir: おかあさん (anne), せんせい (öğretmen), とうきょう (Tōkyō). Uzunluk anlamı değiştirir: おばさん teyze, おばあさん büyükanne.'],
  ['Ek olunca değişen okunuş', 'は "wa", へ "e", を "o" okunur: わたしは = watashi wa, がっこうへ = gakkō e.'],
  ['Yabancı kelime sesleri', 'Katakanada küçük ünlülerle yazılır: ファ fa, フィ fi, フェ fe, フォ fo, ティ ti, ディ di, ウィ wi, シェ she, チェ che, ジェ je. Örnek: パーティー (parti).'],
  ['Karıştırılanlar', 'シ ve ツ, ソ ve ン, ぬ ve め, ね ve れ ve わ, る ve ろ, は ve ほ, さ ve き. Bunları yan yana yazarak çalış.']
];

let abKata = false, abSel = 'あ';
const PAGE_ALPHABET = () => {
  const K = c => abKata ? Kana.toKata(c) : c, get = c => ITEMS[K(c)], box = h('.abcard'), lv = it => (S.it[it.id] || { b: 0 }).b;
  const known = W.kana.items.filter(i => /[ァ-ヶ]/.test(i.w) === abKata), n = known.filter(i => lv(i) >= 2).length;
  const flat = TABLE.flatMap(t => t[2].flat()).filter(c => c !== '　');
  const learnRow = row => learn(row.filter(c => c !== '　').map(get));
  const nextFive = () => { const un = flat.map(get).filter(i => !S.it[i.id]); learn((un.length ? un : [...known].sort((a, b) => lv(a) - lv(b))).slice(0, 5)); };
  const btns = {};
  const table = ([title, cols, rows]) => h('section', {}, h('h2', {}, title), rows.map(r => h('.abrow', { style: `grid-template-columns:repeat(${cols},minmax(0,1fr)) auto` }, r.map(c => { if (c === '　') return h('span'); const it = get(c); return btns[c] = h('button.ab', { class: 'ab lv' + Math.min(3, Math.ceil(lv(it) / 2)), 'aria-pressed': String(c === abSel), onclick: () => { pickL(c, true); } }, h('span', { lang: 'ja' }, it.w), h('small', {}, it.t)); }), h('button.go5', { title: 'Bu satırı öğren', onclick: () => learnRow(r) }, 'Çalış'))));
  const pickL = (c, user) => { btns[abSel] && btns[abSel].setAttribute('aria-pressed', 'false'); abSel = c; btns[c].setAttribute('aria-pressed', 'true'); const it = get(c), i = flat.indexOf(c);
    box.replaceChildren(...letterCard(it), h('.row', { style: 'margin-top:16px' }, h('button.btn', { onclick: () => { const d = h('div'); EX.draw(d, it, null, (ok, why) => { grade(it.id, ok); pluck(ok ? SND.ok : SND.no); d.append(h('.foot', {}, h('.fb.' + (ok ? 'ok' : 'no'), {}, ok ? 'Güzel yazdın!' : why || ''), h('button.btn.alt', { onclick: () => pickL(c) }, 'Bitir'))); }); box.replaceChildren(d); } }, 'Yazmayı dene'),
      h('button.btn.alt', { disabled: !i, onclick: () => pickL(flat[i - 1], true) }, 'Önceki'), h('button.btn.alt', { disabled: i === flat.length - 1, onclick: () => pickL(flat[i + 1], true) }, 'Sonraki'))); if (user) { say(it.k); if (innerWidth <= 900) box.scrollIntoView({ block: 'nearest' }); } };
  const tab = (k, t) => h('button.tog', { 'aria-pressed': String(abKata === k), onclick: () => { abKata = k; go('alphabet'); } }, t);
  show(h('.page', {}, h('h1', {}, 'Alfabe'), h('.row', { style: 'margin-bottom:16px' }, tab(false, 'Hiragana ひらがな'), tab(true, 'Katakana カタカナ'), h('span.soft', {}, `${n}/${known.length} harf oturdu`), h('button.btn.go', { onclick: nextFive }, 'Sıradaki 5 harfi öğren')),
    h('.abwrap', {}, h('div', {}, TABLE.map(table)), box), h('.gram', { style: 'margin-top:34px' }, NOTES.map(([a, b]) => h('section', {}, h('h3', {}, a), h('p', {}, b))))));
  if (!btns[abSel]) abSel = 'あ'; pickL(abSel);
};
function letterCard(it) {
  const f = letterInfo(it);
  return [h('.abbig', {}, h('span', { lang: 'ja' }, it.w), h('div', {}, h('h2', {}, it.t), spk(it.k))), mascot('kaymak', f.tip), f.w ? h('p.abex', {}, spk(f.w), h('span.jp', { lang: 'ja' }, f.w), ` ${Kana.toRomaji(f.w)}: ${f.t}`) : ''];
}
// Önce tanıt, sonra yazdır, sonra sor.
function learn(items) {
  const pool = W.kana.items.filter(x => /[ァ-ヶ]/.test(x.w) === /[ァ-ヶ]/.test(items[0].w)), near = [...items, ...shuffle(pool.filter(x => !items.includes(x) && S.it[x.id])).slice(0, 6)], P = near.length > 3 ? near : [...items, ...pool.slice(0, 6)];
  const q = items.flatMap(it => [['intro', (box, ok) => { const b = GO(ok); b.textContent = 'Yazmaya geç'; box.append(...letterCard(it), h('.row', { style: 'margin-top:18px' }, b)); say(it.k); b.focus({ preventScroll: true }); }], ['draw', it, P], ['read', it, P]]);
  shuffle(items).forEach(it => q.push(['pick', it, P])); shuffle(items).forEach(it => q.push(['type', it, P])); if (items.length > 3) q.push(['match', items.slice(0, 5), P]);
  runner(q, { back: 'alphabet', retry: true, end: r => { gain(8 + r.right); pluck(SND.win); go('alphabet'); } });
}
