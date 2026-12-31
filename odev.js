'use strict';
// Домашнее задание: okulun derslerindeki alıştırma türlerinden birer tane, sahnenin kelimeleriyle.
// Cevaplar yalnız bu sekmede durur. "Отправить куратору" şimdilik yalnız akışı gösterir: hiçbir yere veri gitmez.
(() => {
const { h, sakin, dar, cizim, SOL, SAG, SES } = window.TF, $ = i => document.getElementById(i);
const HAK = 3; // üçüncü yanlıştan sonra doğru cevap gösterilir

// k: maddeler. w: doğru cevap, ac: doğru olunca açıklama, ip: yanlış olunca ipucu. tek: tek deneme hakkı. kur: kuratör kontrol eder
const G = [
  { tur: 'resim', ad: 'Слова и картинки', is: 'Подпиши картинки', nasil: 'Нажми на слово, потом на картинку. Можно и перетащить.',
    banka: ['evlilik', 'gazete', 'adam', 'ev'], ip: 'Это слово к другой картинке.',
    k: [
      { c: 'gazete', alt: 'Картинка: газета', w: 'gazete', ac: 'Gazete значит «газета».' },
      { c: 'ev', alt: 'Картинка: дом', w: 'ev', ac: 'Ev значит «дом». Отсюда и evlenmek: жениться, выйти замуж.' },
      { c: 'adam', alt: 'Картинка: мужчина', w: 'adam', ac: 'Adam значит «мужчина».' },
      { c: 'evlilik', alt: 'Картинка: обручальные кольца', w: 'evlilik', ac: 'Evlilik значит «брак». В начале слова тот же ev.' }] },
  { tur: 'cift', ad: 'Пары', is: 'Найди перевод', nasil: 'Нажми на слово слева, потом на перевод справа.',
    sag: [2, 0, 3, 1], ip: 'Это перевод другого слова.',
    k: [
      { s: 'görüşürüz', w: 'увидимся', ac: '-üş значит «друг друга»: увидим друг друга.' },
      { s: 'görürüz', w: 'посмотрим', ac: 'Без -üş остаётся просто «мы увидим».' },
      { s: 'çoktan', w: 'давно уже', ac: 'Çok значит «много», а -tan показывает, с каких пор.' },
      { s: 'acelem var', w: 'я спешу', ac: 'Дословно «моя спешка есть».' }] },
  { tur: 'dogru', ad: 'Верно или неверно', is: 'Верно или неверно?', nasil: 'На каждый вопрос одна попытка.', tek: true,
    k: [
      { s: 'Бехлюль узнал о свадьбе от самой Пейкер.', d: 1, ac: 'Он прочитал о ней в газете.' },
      { s: 'Суффикс -miş может показать: я узнал это от других.', d: 0, ac: 'Поэтому evleniyormuşsun и значит «говорят, ты выходишь замуж».' },
      { s: 'Görüşürüz и görürüz значат одно и то же.', d: 1, ac: 'Görüşürüz значит «увидимся», а görürüz «посмотрим».' }] },
  { tur: 'bosluk', ad: 'Слово в пропуск', is: 'Вставь слова в пропуски', nasil: 'Нажми на слово, потом на пропуск. Два слова лишние.',
    banka: ['adama', 'istersen', 'gazetede', 'istedin', 'adamla'],
    k: [
      { on: 'Bu haberi ', w: 'gazetede', son: ' okudum.', ru: 'Эту новость я прочитал в газете.', ac: '-de отвечает на вопрос «где?».', ip: 'Где прочитал? Ищи слово с -de.' },
      { on: 'Dün o ', w: 'adamla', son: ' konuştum.', ru: 'Вчера я говорил с тем мужчиной.', ac: '-la отвечает на вопрос «с кем?».', ip: 'С кем говорил? Ищи слово с -la.' },
      { on: 'Sen ', w: 'istersen', son: ' ben de gelirim.', ru: 'Если захочешь, я тоже приду.', ac: '-se значит «если».', ip: 'Нужно «если». Ищи слово с -se.' }] },
  { tur: 'liste', ad: 'Выбор в тексте', is: 'Закончи сообщение подруге', nasil: 'Открой список в каждом пропуске и выбери вариант.',
    metin: ['Merhaba Elif! Dün Ayşe’yle konuştum, yeni bir iş ', 0, '. Tebrikler! Cumartesi kahve içelim mi? On ikide kafede ', 1, '. ', 2, '!'],
    ru: 'Привет, Элиф! Вчера мы болтали с Айше: оказывается, ты нашла новую работу. Поздравляю! Выпьем кофе в субботу? В двенадцать я буду в кафе. Увидимся!',
    k: [
      { l: ['bulmuşum', 'bulmuşsun', 'bulmuş'], w: 'bulmuşsun', ac: '-muş: рассказала Айше, -sun: ты.', ip: 'Мы пишем самой Элиф, значит «ты».' },
      { l: ['olacağım', 'olacaksın', 'olacak'], w: 'olacağım', ac: '-ım значит «я», а k между гласными стала ğ.', ip: 'В кафе буду я, а не ты и не он.' },
      { l: ['Görürüz', 'Görüşürüz'], w: 'Görüşürüz', ac: '-üş значит «друг друга»: увидимся.', ip: 'Нужно «увидимся», то есть увидим друг друга.' }] },
  { tur: 'yaz', ad: 'Пропущенное слово', is: 'Допиши частицу: mı, mi, mu или mü', nasil: 'Напиши её и нажми «Проверить».',
    k: [
      { on: 'Kahve hazır ', w: 'mı', ru: 'Кофе готов?', ac: 'После ı идёт mı.', ip: 'Какая гласная последняя в слове hazır?' },
      { on: 'Peyker evli ', w: 'mi', ru: 'Пейкер замужем?', ac: 'После i идёт mi.', ip: 'Какая гласная последняя в слове evli?' },
      { on: 'Bu doğru ', w: 'mu', ru: 'Это правда?', ac: 'После u идёт mu.', ip: 'Какая гласная последняя в слове doğru?' },
      { on: 'Haberi gördün ', w: 'mü', ru: 'Ты видел эту новость?', ac: 'После ü идёт mü.', ip: 'Какая гласная последняя в слове gördün?' }] },
  { tur: 'kolon', ad: 'Две колонки', is: 'Видел сам или узнал от других?', nasil: 'Нажми на слово, потом на колонку. На каждое слово одна попытка.', tek: true,
    kolon: [['-di', 'видел или сделал сам'], ['-miş', 'узнал от других']], banka: [3, 0, 5, 2, 4, 1],
    k: [
      { w: 'okudum', g: 0, ru: 'я прочитал' }, { w: 'gördüm', g: 0, ru: 'я увидел' }, { w: 'geldi', g: 0, ru: 'он пришёл' },
      { w: 'evlenmiş', g: 1, ru: 'говорят, он женился' }, { w: 'gitmiş', g: 1, ru: 'оказывается, он ушёл' }, { w: 'unutmuşsun', g: 1, ru: 'оказывается, ты забыл' }] },
  { tur: 'cumle', ad: 'Порядок слов', is: 'Составь предложение', nasil: 'Нажимай на слова по порядку. Чтобы убрать слово, нажми на него ещё раз.',
    k: [{ w: ['ben', 'o', 'adamla', 'çoktan', 'tanıştım'], da: ['o adamla ben çoktan tanıştım', 'ben çoktan o adamla tanıştım'], sira: [2, 4, 0, 3, 1],
      ru: 'Я уже давно познакомился с тем мужчиной.', ac: 'Глагол стоит в конце, как почти всегда в турецком.', ip: 'Глагол стоит последним, а o прямо перед adamla.' }] },
  { tur: 'metin', ad: 'Письменный ответ', is: 'Напиши другу', kur: true, nasil: 'Твой друг женится, но сам тебе об этом не сказал. Напиши ему одно или два предложения по-турецки. Используй -miş.' },
  { tur: 'konus', ad: 'Запись голоса', is: 'Прочитай вслух', kur: true, nasil: 'Запиши все три слова одной записью. Следи за ö и ü.', w: ['görüşürüz', 'görürüz', 'evleniyormuşsun'], sure: 30 }
];
const KONUS = G.length - 1, SON = G.length;
window.ODEV = G; // denetim betiği okusun

const RESIM = {
  gazete: '<g transform="rotate(-6 60 46)"><path fill="#c3caee" d="M27 13h75v63a7 7 0 0 1-7 7H27z"/><path fill="#fff" d="M19 9h74v67a7 7 0 0 1-7 7H26a7 7 0 0 1-7-7z"/><path fill="#4156b0" d="M27 17h58v10H27z"/><path fill="#fa5316" d="M27 33h27v22H27z"/><path fill="#fdde59" d="M27 55l10-11 7 6 4-4 6 9z"/><path stroke="#9aa5d8" stroke-width="3.200" stroke-linecap="round" d="M61 35h23M61 43h23M61 51h16M29 63h55M29 71h55"/></g>',
  ev: '<path fill="#333291" d="M82 14h11v26H82z"/><path fill="#fffbe2" d="M27 42h66v44H27z"/><path fill="#fa5316" stroke="#fa5316" stroke-width="6" stroke-linejoin="round" d="M60 10l45 34H15z"/><path fill="#4156b0" d="M51 58a9 9 0 0 1 18 0v28H51z"/><circle cx="65" cy="73" r="1.900" fill="#fdde59"/><path fill="#fdde59" stroke="#4156b0" stroke-width="2.200" d="M33 54h12v13H33zM75 54h12v13H75zM39 54v13M81 54v13"/>',
  adam: '<path fill="#4156b0" d="M12 92c0-20 17-30 48-30s48 10 48 30z"/><path fill="#fffbe2" d="M44 62l16 28 16-28z"/><path fill="#fa5316" d="M56 68h8l4 17-8 7-8-7z"/><path fill="#e2a878" d="M50 46h20v17c-3 7-17 7-20 0z"/><path fill="#f5cba2" d="M42 28c0-14 36-14 36 0v8c0 12-8 20-18 20s-18-8-18-20z"/><path fill="#333291" d="M39 34C35 14 47 4 61 4c15 0 24 10 20 30-2-5-3-9-6-12-10 3-20 2-29-2-4 4-6 8-7 14z"/><path stroke="#333291" stroke-width="3" stroke-linecap="round" fill="none" d="M52 34v2M68 34v2M54 46c3 3 9 3 12 0"/>',
  evlilik: '<circle cx="46" cy="56" r="25" fill="none" stroke="#fdde59" stroke-width="8"/><circle cx="76" cy="56" r="25" fill="none" stroke="#f3b53c" stroke-width="8"/><path fill="none" stroke="#fdde59" stroke-width="8" d="M63.500 38A25 25 0 0 1 71 56"/><path fill="#d9f0fb" d="M65 14h22l7 8-18 15-18-15z"/><path fill="#a9d8ee" d="M65 14l5 8h12l5-8zM70 22l6 15 6-15z"/>'
};
const resim = ad => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 120 92" aria-hidden="true">${RESIM[ad]}</svg>`; return t.content.firstChild };
const TIK = 'M5 12.500l4.500 4.500L19 7.500', MIK = 'M12 4a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V7a3 3 0 0 0-3-3M6 11.500a6 6 0 0 0 12 0M12 17.500V21', DUR = 'M8 8h8v8H8z', UCUR = 'M4 12L20 4.500 15.500 20l-4-6zM11.500 14L20 4.500';

// ---- kayıt: sayfa yenilenince cevaplar durur, sekme kapanınca silinir
const KAYIT = 'turkford-odev';
const bos = () => ({ n: 0, gitti: false, t: G.map(g => ({ iz: [], sec: g.sag ? [...g.sag] : [], v: '', sn: 0 })) });
let D = bos();
try { const s = JSON.parse(sessionStorage.getItem(KAYIT)); if (s?.t?.length === G.length) { D = s; D.t[KONUS].v = sessionStorage.getItem(KAYIT + '-ses') || '' } } catch { }
function kaydet() {
  try {
    sessionStorage.setItem(KAYIT, JSON.stringify({ ...D, t: D.t.map((t, n) => n === KONUS ? { ...t, v: '' } : t) }));
    sessionStorage.setItem(KAYIT + '-ses', D.t[KONUS].v);
  } catch { }
}

const yanlis = s => (s || '').split('e').length - 1;
const bitik = (n, i) => { const s = D.t[n].iz[i] || ''; return s.endsWith('r') || yanlis(s) >= (G[n].tek ? 1 : HAK) };
const tamam = n => { const g = G[n], t = D.t[n]; return g.tur === 'metin' ? t.v.trim().length > 7 : g.tur === 'konus' ? !!t.v : g.k.every((_, i) => bitik(n, i)) };
const buyukHarf = s => s[0].toLocaleUpperCase('tr') + s.slice(1);

// denemeler: öğretmenin kenara koyduğu işaretler gibi. Kırmızı yanlış, yeşil doğru
function iz(n, i) {
  const s = D.t[n].iz[i] || '', e = yanlis(s);
  return h('span', { class: 'iz', role: s ? 'img' : null, 'aria-label': s ? [e && `ошибок: ${e}`, s.endsWith('r') && 'верно'].filter(Boolean).join(', ') : null }, [...s].map(x => h('i', { class: x })));
}
const son = (n, i) => bitik(n, i) ? (D.t[n].iz[i].endsWith('r') ? ' iyi' : ' gosterildi') : '';

function say(ok, bas, metin) {
  const e = $('odevSoz'); if (!e) return;
  e.className = 'soz' + (ok == null ? '' : ok ? ' iyi' : ' kotu');
  e.replaceChildren(...[bas && h('b', {}, bas), metin && ' ' + metin].filter(Boolean).map(x => typeof x === 'string' ? h('span', {}, x) : x));
}
function sonuc(g, k, ok, bitti) {
  if (g.tur === 'kolon') return say(ok, ok ? 'Верно.' : 'Нет, это слово из другой колонки.', `${k.w}: ${k.ru}.`);
  if (g.tur === 'dogru') return say(ok, ok ? 'Правильно.' : `Правильный ответ: ${k.d ? 'неверно' : 'верно'}.`, k.ac);
  if (ok) return say(true, 'Верно.', k.ac);
  if (bitti) return say(false, 'Правильный ответ: ' + (Array.isArray(k.w) ? buyukHarf(k.w.join(' ')) : k.w) + '.', k.ac);
  say(false, 'Пока нет.', k.ip || g.ip);
}

// ---- kelime taşları: dokun ve yere dokun, ya da sürükle
let secili = null, hedef = null, surukledi = false;
const tas = (w, oz) => h('button', { class: 'tas', type: 'button', lang: 'tr', 'data-tas': w, 'data-od': 't' + w, 'aria-pressed': String(secili === w), disabled: D.gitti, onclick: () => tasSec(w), ...oz }, w);
const yerOz = i => ({ 'data-yer': i, 'data-od': 'y' + i, onclick: () => yerSec(i) });
const bekler = i => (hedef === i ? ' hedef' : secili != null ? ' bekler' : '');
function tasSec(w) { if (surukledi) return; if (hedef != null) return birak(w, hedef); secili = secili === w ? null : w; govde() }
function yerSec(i) { if (surukledi) return; if (secili != null) return birak(secili, i); hedef = hedef === i ? null : i; govde() }
function birak(w, i, yer) {
  const n = D.n, g = G[n], m = g.tur === 'kolon' ? g.k.findIndex(k => k.w === w) : i;
  secili = hedef = null;
  if (D.gitti || bitik(n, m)) return govde(yer && [w, yer]);
  const ok = g.tur === 'kolon' ? g.k[m].g === i : g.k[m].w === w;
  if (g.tur === 'cift' && (ok || yanlis(D.t[n].iz[m]) + 1 >= HAK)) { const s = D.t[n].sec, a = s.indexOf(m); [s[m], s[a]] = [s[a], s[m]] } // eş, kelimenin yanına gelsin
  dene(m, ok, yer && [w, yer]);
}
function dene(i, ok, once) {
  const n = D.n, t = D.t[n];
  t.iz[i] = (t.iz[i] || '') + (ok ? 'r' : 'e');
  kaydet(); govde(once); icindekiler(); ileriDugme(); sonuc(G[n], G[n].k[i], ok, bitik(n, i));
  if (!ok && !sakin) $('govde').querySelector(`[data-sars="${i}"]`)?.animate([0, -8, 7, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 360 });
}

// ---- alıştırma türleri
const CIZ = {
  resim: (g, t, n) => [
    h('div', { class: 'banka' }, g.banka.filter(w => !g.k.some((k, i) => k.w === w && bitik(n, i))).map(w => tas(w))),
    h('div', { class: 'resimler' }, g.k.map((k, i) => h('button', { class: 'resim' + son(n, i) + bekler(i), type: 'button', 'data-sars': i, disabled: bitik(n, i) || D.gitti, 'aria-label': k.alt, ...yerOz(i) },
      h('span', { class: 'tablo ' + k.c }, resim(k.c)), h('span', { class: 'yuvacik', lang: 'tr' }, bitik(n, i) && h('span', { 'data-tas': k.w }, k.w)), iz(n, i))))],
  cift: (g, t, n) => g.k.map((k, i) => { const e = g.k[t.sec[i]], b = bitik(n, i);
    return h('div', { class: 'cr' + son(n, i), 'data-sars': i }, iz(n, i),
      h('button', { class: 'sol2' + bekler(i), type: 'button', lang: 'tr', disabled: b || D.gitti, 'aria-pressed': String(hedef === i), ...yerOz(i) }, k.s), h('span', { class: 'bagla', 'aria-hidden': 'true' }),
      tas(e.w, { lang: 'ru', disabled: b || D.gitti })) }),
  dogru: (g, t, n) => g.k.map((k, i) => { const b = bitik(n, i);
    return h('div', { class: 'sira', 'data-sars': i }, iz(n, i), h('p', { class: 'soru2' }, k.s),
      h('div', { class: 'ikiDugme', role: 'group', 'aria-label': 'Ответ ' + (i + 1) }, ['Верно', 'Неверно'].map((a, d) => h('button', { type: 'button', 'data-od': `d${i}${d}`, disabled: b || D.gitti, class: b ? (d === k.d ? 'iyi' : d === t.sec[i] ? 'kotu' : '') : '', 'aria-pressed': String(t.sec[i] === d), onclick: () => { t.sec[i] = d; dene(i, d === k.d) } }, a)))) }),
  bosluk: (g, t, n) => [
    h('div', { class: 'banka' }, g.banka.filter(w => !g.k.some((k, i) => k.w === w && bitik(n, i))).map(w => tas(w))),
    ...g.k.map((k, i) => h('div', { class: 'sira', 'data-sars': i }, iz(n, i),
      h('p', { class: 'tr', lang: 'tr' }, k.on, h('button', { class: 'delik' + son(n, i) + bekler(i), type: 'button', disabled: bitik(n, i) || D.gitti, 'aria-label': `Пропуск ${i + 1}` + (bitik(n, i) ? ': ' + k.w : ''), ...yerOz(i) }, bitik(n, i) ? h('span', { 'data-tas': k.w }, k.w) : '\u00a0'), k.son), h('p', { class: 'ru' }, k.ru)))],
  liste: (g, t, n) => [
    h('p', { class: 'tr uzun', lang: 'tr' }, g.metin.map(x => { if (typeof x === 'string') return x; const k = g.k[x];
      return h('span', { class: 'secKutu', 'data-sars': x }, bitik(n, x) ? h('b', { class: 'delik' + son(n, x) }, k.w)
        : h('select', { id: 'odevSec' + x, 'data-od': 's' + x, class: D.t[n].iz[x] ? 'kotu' : '', disabled: D.gitti, 'aria-label': `Пропуск ${x + 1}`, onchange: e => { t.sec[x] = e.target.value; if (e.target.value) dene(x, e.target.value === k.w) } },
          h('option', { value: '' }, '…'), k.l.map(o => h('option', { value: o, selected: t.sec[x] === o }, o))), iz(n, x)) })),
    h('p', { class: 'ru' }, g.ru)],
  yaz: (g, t, n) => [...g.k.map((k, i) => yazSatir(n, i)),
    !tamam(n) && h('div', { class: 'altSira' }, harfler(), h('button', { class: 'ikinci', type: 'button', disabled: D.gitti, onclick: () => yazHepsi() }, 'Проверить'))],
  kolon: (g, t, n) => [
    h('div', { class: 'banka' }, g.banka.filter(i => !bitik(n, i)).map(i => tas(g.k[i].w, { 'data-sars': i }))),
    h('div', { class: 'kolonlar' }, g.kolon.map(([ek, ne], c) => h('button', { class: 'kolon' + (tamam(n) ? '' : bekler(c)), type: 'button', disabled: tamam(n) || D.gitti, 'aria-label': `Колонка ${ek}: ${ne}`, ...yerOz(c) },
      h('span', { class: 'ek2', lang: 'tr' }, ek), h('span', { class: 'ne2' }, ne),
      g.k.map((k, i) => k.g === c && bitik(n, i) && h('span', { class: 'konan' + son(n, i), 'data-tas': k.w, 'data-sars': i }, iz(n, i), h('span', { lang: 'tr' }, k.w), h('small', {}, k.ru))))))],
  cumle: (g, t, n) => { const k = g.k[0], b = bitik(n, 0);
    return [h('div', { class: 'sira ilkSira' }, iz(n, 0), h('p', { class: 'ru buyukRu' }, k.ru)),
      h('div', { class: 'dizi' + son(n, 0), lang: 'tr', 'data-sars': 0 }, b ? h('p', {}, buyukHarf(k.w.join(' ')) + '.') : t.sec.length ? t.sec.map(x => tas(k.w[x], { 'aria-pressed': null, 'aria-label': 'Убрать ' + k.w[x], onclick: () => { t.sec = t.sec.filter(y => y !== x); kaydet(); govde() } })) : h('span', { class: 'bos2', lang: 'ru' }, 'Здесь появится предложение')),
      !b && h('div', { class: 'banka' }, k.sira.filter(x => !t.sec.includes(x)).map(x => tas(k.w[x], { 'aria-pressed': null, onclick: () => cumleKoy(x) })))] },
  metin: (g, t, n) => [h('textarea', { id: 'odevMetin', 'data-od': 'm', lang: 'tr', rows: 5, maxlength: 600, readonly: D.gitti, placeholder: 'Пиши по-турецки', 'aria-label': 'Письменный ответ', spellcheck: 'false', autocapitalize: 'sentences',
      oninput: e => { t.v = e.target.value; kaydet(); icindekiler(); ileriDugme() } }), !D.gitti && h('div', { class: 'altSira' }, harfler())],
  konus: (g, t) => [h('ul', { class: 'sesler', lang: 'tr' }, g.w.map(w => h('li', {}, w))),
    h('div', { class: 'kayit' }, !D.gitti && h('button', { class: 'mik' + (kayit ? ' kayitta' : ''), type: 'button', 'data-od': 'k', onclick: kaydaBasla }, cizim(kayit ? DUR : MIK), h('span', {}, kayit ? 'Остановить' : t.v ? 'Записать заново' : 'Записать')),
      kayit ? h('span', { class: 'sure', id: 'odevSure', role: 'timer' }, `0:00 / ${sn(g.sure)}`) : t.v && h('button', { class: 'ikinci', type: 'button', 'data-od': 'p', id: 'odevCal', onclick: cal }, cizim(SES), calan ? 'Остановить' : `Послушать, ${sn(t.sn)}`))]
};

// ---- yazarak boşluk doldurma
const duz = v => v.trim().toLocaleLowerCase('tr').replace(/[?!.,\s]+$/, '');
function yazSatir(n, i) {
  const k = G[n].k[i], t = D.t[n], b = bitik(n, i);
  return h('div', { class: 'sira', 'data-satir': i, 'data-sars': i }, iz(n, i),
    h('p', { class: 'tr', lang: 'tr' }, k.on, b ? h('b', { class: 'delik kisa' + son(n, i) }, k.w)
      : h('input', { id: 'odevYaz' + i, class: t.iz[i] ? 'kotu' : '', value: t.sec[i] || '', disabled: D.gitti, size: 4, maxlength: 12, autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': `Частица, предложение ${i + 1}`,
        onfocus: e => { sonYazi = e.target }, onchange: () => yazDene(i), onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); yazDene(i, true) } } }), '?'), h('p', { class: 'ru' }, k.ru));
}
function yazDene(i, odakla) {
  const n = D.n, t = D.t[n], e = $('odevYaz' + i); if (!e || D.gitti) return;
  const v = duz(e.value); if (!v || (t.iz[i] && t.sec[i] === v)) return;
  if (/[а-яё]/i.test(v)) return say(false, 'Нужны латинские буквы.', 'Помогут клавиши внизу.');
  t.sec[i] = v; const ok = v === G[n].k[i].w;
  t.iz[i] = (t.iz[i] || '') + (ok ? 'r' : 'e'); kaydet();
  const y = yazSatir(n, i); $('govde').querySelector(`[data-satir="${i}"]`).replaceWith(y); // yalnız bu satır: öteki kutudaki imleç kaybolmasın
  if (tamam(n)) $('govde').querySelector('.altSira')?.remove();
  icindekiler(); ileriDugme(); sonuc(G[n], G[n].k[i], ok, bitik(n, i));
  if (!ok && !sakin) y.animate([0, -8, 7, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 360 });
  if (odakla) { const s = bitik(n, i) ? $('govde').querySelector('input') || $('odevIleri') : $('odevYaz' + i); s.focus({ preventScroll: true }); if (!bitik(n, i)) s.select() }
}
function yazHepsi() { const l = [...$('govde').querySelectorAll('input')]; if (!l.some(e => e.value.trim())) { say(null, '', 'Сначала напиши ответ.'); l[0]?.focus(); return } l.forEach(e => yazDene(+e.id.slice(7))); if (!dar.matches) $('govde').querySelector('input')?.focus({ preventScroll: true }) }
// Rusça klavyede olmayan harfler: imlecin olduğu yere yazar, klavye kapanmaz
let sonYazi = null;
function harfler() {
  return h('div', { class: 'harfler', role: 'group', 'aria-label': 'Турецкие буквы' }, [...'çğıöşü'].map(x => h('button', { type: 'button', lang: 'tr', onpointerdown: e => e.preventDefault(), onmousedown: e => e.preventDefault(), onclick: () => {
    const e = sonYazi?.isConnected ? sonYazi : $('govde').querySelector('input,textarea'); if (!e) return;
    e.focus({ preventScroll: true }); e.setRangeText(x, e.selectionStart, e.selectionEnd, 'end'); e.dispatchEvent(new Event('input', { bubbles: true })) } }, x)));
}

function cumleKoy(x) {
  const n = D.n, t = D.t[n], k = G[n].k[0]; if (D.gitti) return;
  t.sec.push(x);
  if (t.sec.length < k.w.length) { kaydet(); return govde() }
  const s = t.sec.map(y => k.w[y]).join(' ');
  dene(0, s === k.w.join(' ') || k.da.includes(s));
}

// ---- ses kaydı: yalnız bu cihazda kalır
let kayit = null, calan = null;
const sn = x => `${Math.floor(x / 60)}:${String(Math.round(x) % 60).padStart(2, '0')}`;
async function kaydaBasla() {
  if (kayit) { if (kayit.r.state === 'recording') kayit.r.stop(); return }
  sus();
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return say(false, 'Этот браузер не умеет записывать звук.', 'Открой страницу в Chrome или Safari.');
  let akis;
  try { akis = await navigator.mediaDevices.getUserMedia({ audio: true }) }
  catch (e) { return say(false, e.name === 'NotFoundError' ? 'Микрофон не найден.' : 'Нет доступа к микрофону.', e.name === 'NotFoundError' ? 'Подключи его и нажми ещё раз.' : 'Разреши его в настройках браузера и нажми ещё раз.') }
  if (D.n !== KONUS || D.gitti) { akis.getTracks().forEach(x => x.stop()); return }
  const r = new MediaRecorder(akis), parca = [], bas = Date.now(), t = D.t[KONUS];
  r.ondataavailable = e => { if (e.data.size) parca.push(e.data) };
  r.onstop = () => {
    clearInterval(kayit.s); kayit = null; akis.getTracks().forEach(x => x.stop());
    const uzun = (Date.now() - bas) / 1000, f = new FileReader();
    f.onload = () => { t.v = parca.length ? f.result : ''; t.sn = Math.max(1, Math.min(uzun, G[KONUS].sure)); kaydet(); icindekiler(); if (D.n === KONUS) { govde(); ileriDugme(); say(true, 'Записано.', 'Послушай себя. Если не нравится, запиши заново.') } };
    f.readAsDataURL(new Blob(parca, { type: r.mimeType }));
  };
  kayit = { r, s: setInterval(() => { const g = (Date.now() - bas) / 1000; if ($('odevSure')) $('odevSure').textContent = `${sn(Math.floor(g))} / ${sn(G[KONUS].sure)}`; if (g >= G[KONUS].sure && r.state === 'recording') r.stop() }, 200) };
  r.start(); say(); govde();
}
function sus() { if (calan) { calan.pause(); calan = null; if (D.n === KONUS) govde() } }
function cal() {
  if (calan) return sus();
  calan = new Audio(D.t[KONUS].v); calan.onended = sus; calan.play().catch(sus); govde();
}

// ---- yaprak
let gosterilen = -1;
function govde(once) {
  const ic = $('govde'), eski = new Map([...ic.querySelectorAll('[data-tas]')].map(e => [e.dataset.tas, e.getBoundingClientRect()]));
  if (once) eski.set(once[0], once[1]);
  const icinde = ic.contains(document.activeElement), od = icinde && document.activeElement.dataset.od;
  ic.replaceChildren(...(D.n === SON ? cizSon() : CIZ[G[D.n].tur](G[D.n], D.t[D.n], D.n)).flat().filter(Boolean));
  if (D.n < SON && G[D.n].tur === 'metin') $('odevMetin').value = D.t[D.n].v;
  if (icinde) ((od && ic.querySelector(`[data-od="${CSS.escape(od)}"]:not(:disabled)`)) || ic.querySelector('button:not(:disabled),select:not(:disabled)') || $('odevIleri'))?.focus({ preventScroll: true });
  if (sakin || gosterilen !== D.n) return;
  for (const e of ic.querySelectorAll('[data-tas]')) { // taş eski yerinden yeni yerine kaysın
    const a = eski.get(e.dataset.tas), b = e.getBoundingClientRect(); if (!a) continue;
    const x = a.left - b.left, y = a.top - b.top;
    if (Math.abs(x) + Math.abs(y) > 3) e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.22,.9,.24,1)' });
  }
}
function ciz() {
  const s = D.n === SON, g = G[D.n];
  icindekiler();
  $('yaprak').replaceChildren(...[
    h('b', { class: 'no', 'aria-hidden': 'true' }, s ? cizim(UCUR) : String(D.n + 1)),
    h('div', { class: 'bas2' }, h('h3', { id: 'odevBaslik', tabindex: -1 }, s ? (D.gitti ? 'Работа у куратора' : 'Проверь и отправь') : g.is), !s && g.kur && h('span', { class: 'rozet' }, 'Проверит куратор')),
    !s && h('p', { class: 'nasil' }, g.nasil),
    h('div', { id: 'govde', class: 'govde o-' + (s ? 'son' : g.tur) }),
    !s && h('div', { class: 'alt2' }, h('p', { class: 'soz', id: 'odevSoz', role: 'status' }), h('button', { class: 'yuv', type: 'button', 'aria-label': 'Предыдущее задание', disabled: D.n === 0, onclick: () => git(D.n - 1) }, cizim(SOL)), h('button', { id: 'odevIleri', type: 'button', onclick: () => git(D.n + 1) }, D.n === SON - 1 ? 'К отправке' : 'Дальше', cizim(SAG)))
  ].filter(Boolean));
  govde(); ileriDugme(); gosterilen = D.n;
}
const ileriDugme = () => { const e = $('odevIleri'); if (e) e.className = tamam(D.n) ? 'tus' : 'ikinci' };
function icindekiler() {
  const satir = (n, no, ad, bitti) => h('li', { class: n === SON ? 'sonda' : null }, h('button', { type: 'button', 'aria-current': n === D.n ? 'step' : null, class: bitti ? 'bitti2' : '', onclick: () => git(n) }, h('b', {}, no), h('span', { class: 'ad2' }, ad), bitti && h('span', { class: 'tik', role: 'img', 'aria-label': n === SON ? 'отправлено' : 'сделано' }, cizim(TIK))));
  const odak = $('icindekiler').contains(document.activeElement);
  $('icindekiler').replaceChildren(...G.map((g, n) => satir(n, String(n + 1), g.ad, tamam(n))), satir(SON, cizim(UCUR), 'Отправка', D.gitti));
  if (odak) $('icindekiler').querySelector('[aria-current]')?.focus({ preventScroll: true });
}
function git(n) {
  if (n < 0 || n > SON) return;
  const indeksten = $('icindekiler').contains(document.activeElement);
  if (kayit?.r.state === 'recording') kayit.r.stop(); sus();
  D.n = n; secili = hedef = null; kaydet(); ciz();
  if (!indeksten) $('odevBaslik').focus({ preventScroll: true });
  const ust = $('defter').getBoundingClientRect().top;
  if (ust < -40 || ust > innerHeight * .6) $('defter').scrollIntoView({ behavior: sakin ? 'auto' : 'smooth', block: 'start' });
}

// ---- gönderme sayfası
const DEMO = () => h('p', { class: 'demo' }, h('b', {}, 'Это демонстрация.'), D.gitti ? ' Сейчас работа никуда не ушла, ответы остались на этом устройстве.' : ' Работа никуда не отправляется, ответы остаются на этом устройстве.');
function cizSon() {
  const oto = G.map((g, n) => n).filter(n => G[n].k), toplam = oto.reduce((a, n) => a + G[n].k.length, 0), ilk = oto.reduce((a, n) => a + D.t[n].iz.filter(s => s === 'r').length, 0);
  const eksik = G.map((g, n) => n).filter(n => !tamam(n));
  const durum = n => { const e = D.t[n].iz.reduce((a, s) => a + yanlis(s), 0); return !tamam(n) ? ['eksik', D.t[n].iz.some(Boolean) ? 'не закончено' : 'не сделано'] : G[n].kur ? ['kur', 'проверит куратор'] : e ? ['hata', `ошибок: ${e}`] : ['iyi', 'без ошибок'] };
  return [
    D.gitti && h('div', { class: 'durum', role: 'status' }, h('p', { class: 'durumBas' }, 'Работа ждёт проверки'), h('p', {}, 'Куратор увидит ответы, запись голоса и все попытки. Когда он проверит работу, придёт уведомление.'), DEMO()),
    h('ol', { class: 'ozet' }, G.map((g, n) => { const [c, y] = durum(n); return h('li', { class: c }, h('button', { type: 'button', onclick: () => git(n) }, h('b', {}, String(n + 1)), h('span', { class: 'ozetAd' }, g.ad), h('span', { class: 'ozetDurum' }, y))) })),
    h('p', { class: 'ilkDeneme' }, 'С первой попытки: ', h('b', {}, `${ilk} из ${toplam}`)),
    !D.gitti && eksik.length > 0 && h('p', { class: 'eksikNot' }, eksik.length === G.length ? 'Пока ничего не сделано. Можно отправить и так, чтобы посмотреть, что будет дальше.' : 'Не все задания закончены. Можно вернуться к ним или отправить так.'),
    h('div', { class: 'gonder' }, D.gitti ? h('button', { class: 'ikinci', type: 'button', onclick: () => { D = bos(); kaydet(); git(0) } }, 'Начать заново')
      : h('button', { class: 'tus', type: 'button', id: 'odevGonder', onclick: () => { D.gitti = true; kaydet(); ciz(); $('odevBaslik').focus({ preventScroll: true }) } }, 'Отправить куратору'), !D.gitti && DEMO())];
}

// ---- sürükleme: fare ve parmak. 8 pikselden az oynarsa dokunma sayılır
let surus = null;
$('yaprak').addEventListener('pointerdown', e => {
  const t = e.target.closest('.tas');
  if (!t || t.disabled || e.button || !$('govde').querySelector('[data-yer]')) return;
  surus = { t, w: t.dataset.tas, x: e.clientX, y: e.clientY, id: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!surus || e.pointerId !== surus.id) return;
  const x = e.clientX - surus.x, y = e.clientY - surus.y;
  if (!surus.g) {
    if (Math.hypot(x, y) < 8) return;
    const r = surus.t.getBoundingClientRect(), g = surus.t.cloneNode(true);
    g.classList.add('hayalet'); g.removeAttribute('data-tas'); g.removeAttribute('data-od');
    Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    document.body.append(g); surus.g = g; surus.t.classList.add('bosaldi'); $('yaprak').classList.add('surukluyor');
  }
  surus.g.style.transform = `translate(${x}px,${y}px) rotate(-2deg)`;
  const yer = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-yer]:not(:disabled)');
  if (yer !== surus.yer) { surus.yer?.classList.remove('ustunde'); yer?.classList.add('ustunde'); surus.yer = yer }
});
function birakti(e, tamamla) {
  if (!surus || e.pointerId !== surus.id) return;
  const s = surus; surus = null; if (!s.g) return;
  const r = s.g.getBoundingClientRect(); s.g.remove(); $('yaprak').classList.remove('surukluyor');
  surukledi = true; setTimeout(() => { surukledi = false }); // sürüklemenin ardından gelen tıklama sayılmasın
  if (tamamla && s.yer) birak(s.w, +s.yer.dataset.yer, r); else govde([s.w, r]);
}
addEventListener('pointerup', e => birakti(e, true)); addEventListener('pointercancel', e => birakti(e, false));

ciz();
if (location.hash === '#odev') document.fonts.ready.then(() => setTimeout(() => $('odev').scrollIntoView(), 60));
})();
