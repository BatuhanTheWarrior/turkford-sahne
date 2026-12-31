'use strict';
// Домашнее задание: okulun derslerindeki 15 alıştırma türünden birer tane, sahnenin kelimeleriyle.
// Görünüş ve davranış Edvibe'deki ders sayfası gibidir (ölçüler odev.css'te). Kod, çizimler ve sorular bize ait.
// Cevaplar yalnız bu sekmede durur. "Отправить на проверку" şimdilik yalnız akışı gösterir: hiçbir yere veri gitmez.
(() => {
const { h, sakin } = window.TF, $ = i => document.getElementById(i);
const HAK = 3; // üçüncü yanlıştan sonra doğru cevap açılır

// bas: kırmızı|siyah başlık. k: maddeler (w: doğru cevap, ac: açıklama, ip: yanlışta ipucu). tek: tek deneme hakkı. kur: kuratör bakar
const RES = {
  gazete: { c: 'gazete', alt: 'газета', w: 'gazete', ac: 'Gazete значит «газета».' },
  ev: { c: 'ev', alt: 'дом', w: 'ev', ac: 'Ev значит «дом». Отсюда и evlenmek: жениться, выйти замуж.' },
  adam: { c: 'adam', alt: 'мужчина', w: 'adam', ac: 'Adam значит «мужчина».' },
  evlilik: { c: 'evlilik', alt: 'обручальные кольца', w: 'evlilik', ac: 'Evlilik значит «брак». В начале слова тот же ev.' }
};
const BOL = [
  { ad: '💡 Лексика', al: [
    { tur: 'resim', bas: 'Соединить| слова с картинками', banka: ['evlilik', 'gazete', 'adam', 'ev'], ip: 'Это слово к другой картинке.', k: [RES.gazete, RES.ev, RES.adam, RES.evlilik] },
    { tur: 'yazResim', bas: 'Подписать| картинки по памяти', ip: 'Посмотри, как это слово написано в первом задании.', k: [RES.ev, RES.evlilik, RES.gazete, RES.adam] },
    { tur: 'secResim', bas: 'Выбрать| глагол к каждой картинке', l: ['evlenmek', 'okumak', 'tanışmak', 'unutmak'], ip: 'Это глагол к другой картинке.', k: [
      { c: 'okumak', alt: 'человек читает газету', w: 'okumak', ac: 'Okumak значит «читать». Отсюда okudum: я прочитал.' },
      { c: 'tanismak', alt: 'двое пожимают друг другу руки', w: 'tanışmak', ac: 'Tanımak значит «знать», а -ş добавляет «друг друга»: знакомиться.' },
      { c: 'evlenmek', alt: 'жених и невеста', w: 'evlenmek', ac: 'Ev «дом» и -len: обзавестись домом, то есть жениться или выйти замуж.' },
      { c: 'unutmak', alt: 'человек не может вспомнить', w: 'unutmak', ac: 'Unutmak значит «забыть». Отсюда unutmuşsun: оказывается, ты забыл.' }] },
    { tur: 'cift', bas: 'Соединить| слова с переводом', sag: [2, 0, 3, 1], ip: 'Это перевод другого слова.', k: [
      { s: 'görüşürüz', w: 'увидимся', ac: '-üş значит «друг друга»: увидим друг друга.' },
      { s: 'görürüz', w: 'посмотрим', ac: 'Без -üş остаётся просто «мы увидим».' },
      { s: 'çoktan', w: 'давно уже', ac: 'Çok значит «много», а -tan показывает, с каких пор.' },
      { s: 'acelem var', w: 'я спешу', ac: 'Дословно «моя спешка есть».' }] },
    { tur: 'harf', bas: 'Составить| слова из букв', k: [
      { ru: 'давно уже', w: 'çoktan', s: [3, 0, 5, 2, 4, 1], ac: 'Çok значит «много», а -tan показывает, с каких пор.', ip: 'Слово начинается с çok, «много».' },
      { ru: 'посмотрим', w: 'görürüz', s: [4, 6, 1, 0, 5, 2, 3], ac: 'Gör «видеть», -ür «когда-нибудь», -üz «мы».', ip: 'Слово начинается с gör, «видеть».' },
      { ru: 'если захочешь', w: 'istersen', s: [7, 2, 0, 5, 3, 4, 6, 1], ac: 'İste «хотеть», -r, -se «если», -n «ты».', ip: 'Слово начинается с iste, «хотеть».' }] }] },
  { ad: '📝 Грамматика', al: [
    { tur: 'bosluk', bas: 'Заполнить| пропуски словами из рамочки', banka: ['adama', 'istersen', 'gazetede', 'istedin', 'adamla'], k: [
      { on: 'Bu haberi ', w: 'gazetede', son: ' okudum.', ru: 'Эту новость я прочитал в газете.', ac: '-de отвечает на вопрос «где?».', ip: 'Где прочитал? Нужно слово с -de.' },
      { on: 'Dün o ', w: 'adamla', son: ' konuştum.', ru: 'Вчера я говорил с тем мужчиной.', ac: '-la отвечает на вопрос «с кем?».', ip: 'С кем говорил? Нужно слово с -la.' },
      { on: 'Sen ', w: 'istersen', son: ' ben de gelirim.', ru: 'Если захочешь, я тоже приду.', ac: '-se значит «если».', ip: 'Нужно «если», это слово с -se.' }] },
    { tur: 'yaz', bas: 'Дописать| частицу mı, mi, mu или mü', k: [
      { on: 'Kahve hazır ', w: 'mı', ru: 'Кофе готов?', ac: 'После ı идёт mı.', ip: 'Какая гласная последняя в слове hazır?' },
      { on: 'Peyker evli ', w: 'mi', ru: 'Пейкер замужем?', ac: 'После i идёт mi.', ip: 'Какая гласная последняя в слове evli?' },
      { on: 'Bu doğru ', w: 'mu', ru: 'Это правда?', ac: 'После u идёт mu.', ip: 'Какая гласная последняя в слове doğru?' },
      { on: 'Haberi gördün ', w: 'mü', ru: 'Ты видел эту новость?', ac: 'После ü идёт mü.', ip: 'Какая гласная последняя в слове gördün?' }] },
    { tur: 'liste', bas: 'Выбрать| подходящую форму', metin: [['Merhaba Elif! Dün Ayşe’yle konuştum, yeni bir iş ', 0, '.'], ['Tebrikler! Cumartesi kahve içelim mi?'], ['On ikide kafede ', 1, '. ', 2, '!']],
      ru: 'Привет, Элиф! Вчера мы болтали с Айше: оказывается, ты нашла новую работу. Поздравляю! Выпьем кофе в субботу? В двенадцать я буду в кафе. Увидимся!', k: [
      { l: ['bulmuşum', 'bulmuşsun', 'bulmuş'], w: 'bulmuşsun', ac: '-muş: рассказала Айше, -sun: ты.', ip: 'Мы пишем самой Элиф, значит «ты».' },
      { l: ['olacağım', 'olacaksın', 'olacak'], w: 'olacağım', ac: '-ım значит «я», а k между гласными стала ğ.', ip: 'В кафе буду я, а не ты и не он.' },
      { l: ['Görürüz', 'Görüşürüz'], w: 'Görüşürüz', ac: '-üş значит «друг друга»: увидимся.', ip: 'Нужно «увидимся», то есть увидим друг друга.' }] },
    { tur: 'kolon', bas: 'Распределить| глаголы по колонкам', tek: true, kolon: ['-di: видел сам', '-miş: узнал от других'], banka: [3, 0, 5, 2, 4, 1], k: [
      { w: 'okudum', g: 0, ac: 'Я прочитал: сам держал газету в руках.' }, { w: 'gördüm', g: 0, ac: 'Я увидел: видел своими глазами.' }, { w: 'geldi', g: 0, ac: 'Он пришёл: я это видел.' },
      { w: 'evlenmiş', g: 1, ac: 'Говорят, он женился: мне рассказали.' }, { w: 'gitmiş', g: 1, ac: 'Оказывается, он ушёл: я узнал об этом позже.' }, { w: 'unutmuşsun', g: 1, ac: 'Оказывается, ты забыл: я это только что понял.' }] },
    { tur: 'cumle', bas: 'Составить| предложения из слов', k: [
      { w: ['ben', 'o', 'adamla', 'çoktan', 'tanıştım'], da: ['o adamla ben çoktan tanıştım', 'ben çoktan o adamla tanıştım'], s: [2, 4, 0, 3, 1], ru: 'Я уже давно познакомился с тем мужчиной.', ac: 'Глагол стоит в конце, как почти всегда в турецком.', ip: 'Глагол стоит последним, а o прямо перед adamla.' },
      { w: ['istersen', 'akşam', 'seni', 'ararım'], da: ['akşam istersen seni ararım', 'istersen seni akşam ararım'], s: [1, 3, 0, 2], ru: 'Если захочешь, вечером я тебе позвоню.', ac: '-se значит «если», глагол снова в конце.', ip: 'Начни с «если захочешь», а глагол поставь в конец.' }] }] },
  { ad: '💬 Сцена и речь', al: [
    { tur: 'dogru', bas: 'Отметить,| верно или неверно', tek: true, k: [
      { s: 'Бехлюль узнал о свадьбе от самой Пейкер.', d: 1, ac: 'Он прочитал о ней в газете.' },
      { s: 'Суффикс -miş может показать: я узнал это от других.', d: 0, ac: 'Поэтому evleniyormuşsun и значит «говорят, ты выходишь замуж».' },
      { s: 'Görüşürüz и görürüz значат одно и то же.', d: 1, ac: 'Görüşürüz значит «увидимся», а görürüz «посмотрим».' }] },
    { tur: 'test', bas: 'Ответить| на вопросы по сцене', k: [
      { s: 'Behlül haberi nereden öğrendi?', l: ['Peyker’den', 'Gazeteden', 'Televizyondan'], d: 1 },
      { s: 'Behlül ve Peyker nerede konuşuyor?', l: ['Sokakta', 'Evde', 'Kafede'], d: 0 },
      { s: 'Peyker neden gitmek istiyor?', l: ['Hasta', 'Üşüyor', 'Acelesi var'], d: 2 }] },
    { tur: 'sira', bas: 'Расположить| события сцены по порядку', dizi: [2, 4, 0, 3, 1], k: [{ l: ['Бехлюль узнаёт о свадьбе из газеты', 'Он встречает Пейкер и спрашивает, правда ли это', 'Пейкер говорит, что спешит', 'Она отвечает, что он давно в прошлом', 'Бехлюль обещает быть рядом'] }] },
    { tur: 'metin', bas: 'Написать| сообщение другу', kur: true, ne: 'Твой друг женится, но сам тебе об этом не сказал. Напиши ему одно или два предложения по-турецки. Используй -miş.' },
    { tur: 'konus', bas: 'Прочитать| вслух и записать голос', kur: true, w: ['görüşürüz', 'görürüz', 'evleniyormuşsun'], sure: 30 }] }
];
const A = BOL.flatMap((b, s) => b.al.map((g, n) => ({ ...g, s, no: `1.${n + 1}` }))), SON = BOL.length, KONUS = A.length - 1;
window.ODEV = A; // denetim betiği okusun

// ---- çizimler: hepsi bizim
const ERKEK = (ceket, ic) => `<path fill="${ceket}" d="M12 92c0-20 17-30 48-30s48 10 48 30z"/><path fill="#fffbe2" d="M44 62l16 28 16-28z"/>${ic}<path fill="#e2a878" d="M50 46h20v17c-3 7-17 7-20 0z"/><path fill="#f5cba2" d="M42 28c0-14 36-14 36 0v8c0 12-8 20-18 20s-18-8-18-20z"/><path fill="#333291" d="M39 34C35 14 47 4 61 4c15 0 24 10 20 30-2-5-3-9-6-12-10 3-20 2-29-2-4 4-6 8-7 14z"/><path stroke="#333291" stroke-width="3" stroke-linecap="round" fill="none" d="M52 34v2M68 34v2M54 46c3 3 9 3 12 0"/>`;
const KRAVAT = '<path fill="#fa5316" d="M56 68h8l4 17-8 7-8-7z"/>', PAPYON = '<path fill="#23235f" d="M60 70l-9-5v10zM60 70l9-5v10z"/>';
const KADIN = (elbise, sac, arka = '') => `${arka}<path fill="${sac}" d="M36 66C28 30 34 2 60 2s32 28 24 64c-10 8-38 8-48 0z"/><path fill="${elbise}" d="M12 92c0-20 17-30 48-30s48 10 48 30z"/><path fill="#e2a878" d="M50 46h20v17c-3 9-17 9-20 0z"/><path fill="#f7d0a8" d="M43 28c0-14 34-14 34 0v8c0 12-7 20-17 20s-17-8-17-20z"/><path fill="${sac}" d="M41 34C39 14 48 7 61 7c14 0 21 9 18 28-2-9-6-14-12-17-6 7-17 7-26 16z"/><path stroke="#23235f" stroke-width="3" stroke-linecap="round" fill="none" d="M53 35v2M67 35v2"/><path stroke="#c2301c" stroke-width="3" stroke-linecap="round" fill="none" d="M55 46c3 3 7 3 10 0"/>`;
const GAZETE = '<path fill="#c3caee" d="M27 13h75v63a7 7 0 0 1-7 7H27z"/><path fill="#fff" d="M19 9h74v67a7 7 0 0 1-7 7H26a7 7 0 0 1-7-7z"/><path fill="#4156b0" d="M27 17h58v10H27z"/><path fill="#fa5316" d="M27 33h27v22H27z"/><path fill="#fdde59" d="M27 55l10-11 7 6 4-4 6 9z"/><path stroke="#9aa5d8" stroke-width="3.200" stroke-linecap="round" d="M61 35h23M61 43h23M61 51h16M29 63h55M29 71h55"/>';
const RESIM = { // [zemin, görünen alan, çizim]
  gazete: ['#fdde59', '-10 -24 140 140', `<g transform="rotate(-6 60 46)">${GAZETE}</g>`],
  ev: ['#cbd4f7', '-10 -20 140 140', '<path fill="#333291" d="M82 14h11v26H82z"/><path fill="#fffbe2" d="M27 42h66v44H27z"/><path fill="#fa5316" stroke="#fa5316" stroke-width="6" stroke-linejoin="round" d="M60 10l45 34H15z"/><path fill="#4156b0" d="M51 58a9 9 0 0 1 18 0v28H51z"/><circle cx="65" cy="73" r="1.900" fill="#fdde59"/><path fill="#fdde59" stroke="#4156b0" stroke-width="2.200" d="M33 54h12v13H33zM75 54h12v13H75zM39 54v13M81 54v13"/>'],
  adam: ['#ffcfb6', '0 -28 120 120', ERKEK('#4156b0', KRAVAT)],
  evlilik: ['#4156b0', '-10 -18 140 140', '<circle cx="46" cy="56" r="25" fill="none" stroke="#fdde59" stroke-width="8"/><circle cx="76" cy="56" r="25" fill="none" stroke="#f3b53c" stroke-width="8"/><path fill="none" stroke="#fdde59" stroke-width="8" d="M63.500 38A25 25 0 0 1 71 56"/><path fill="#d9f0fb" d="M65 14h22l7 8-18 15-18-15z"/><path fill="#a9d8ee" d="M65 14l5 8h12l5-8zM70 22l6 15 6-15z"/>'],
  okumak: ['#ffcfb6', '0 0 120 120', `<g transform="translate(6 12) scale(.9)">${ERKEK('#333291', '')}</g><path fill="#dfe4f7" d="M60 64l44-8v60l-44 8z"/><path fill="#fff" d="M60 64l-44-8v60l44 8z"/><path fill="#4156b0" d="M22 64l32 6v7l-32-6z"/><path fill="#fa5316" d="M66 80l16-3v17l-16 3z"/><path stroke="#9aa5d8" stroke-width="3" stroke-linecap="round" d="M23 80l30 5M23 89l30 5M23 98l30 5M88 76l10-2M88 84l10-2M88 92l10-2M67 105l31-6"/><path stroke="#9aa5d8" stroke-width="2" d="M60 64v60"/><circle cx="16" cy="88" r="7" fill="#f5cba2"/><circle cx="104" cy="88" r="7" fill="#f5cba2"/>`],
  tanismak: ['#fdde59', '0 0 120 120', `<g transform="translate(-16 34) scale(.74)">${ERKEK('#4156b0', '')}</g><g transform="translate(47 34) scale(.74)">${KADIN('#fa5316', '#8f4120')}</g><path fill="#4156b0" d="M-4 99h66v21H-4z"/><path fill="#fa5316" d="M62 99h62v21H62z"/><path stroke="#36479a" stroke-width="13" stroke-linecap="round" d="M27 106l24-5"/><path stroke="#d9430d" stroke-width="13" stroke-linecap="round" d="M95 106l-24-5"/><path stroke="#f5cba2" stroke-width="12" stroke-linecap="round" d="M54 100l7-1"/><path stroke="#f7d0a8" stroke-width="12" stroke-linecap="round" d="M67 100l-4 1"/><path stroke="#d39560" stroke-width="2" stroke-linecap="round" d="M59 97l6 3M58 102l6 2"/>`],
  evlenmek: ['#cbd4f7', '0 0 120 120', `<path fill="#fa5316" d="M60 34C46 24 42 18 42 12c0-9 13-11 18-2 5-9 18-7 18 2 0 6-4 12-18 22z"/><g transform="translate(34 40) scale(.87)">${KADIN('#fffbe2', '#8f4120', '<path fill="#fff" d="M22 92C22 34 30-4 60-4s38 38 38 96z"/>')}</g><g transform="translate(-18 40) scale(.87)">${ERKEK('#23235f', PAPYON)}</g>`],
  unutmak: ['#4156b0', '0 0 120 120', `<g transform="translate(-14 30) scale(.98)">${ERKEK('#fa5316', '')}</g><path fill="none" stroke="#fdde59" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="M80 28c0-10 7-15 15-15s15 5 15 14c0 11-14 11-14 22"/><circle cx="96" cy="64" r="5.500" fill="#fdde59"/>`]
};
const sablon = m => { const t = document.createElement('template'); t.innerHTML = m; return t.content.firstChild };
const resim = k => { const [z, v, c] = RESIM[k.c]; return sablon(`<svg class="cizim" viewBox="${v}" style="background:${z}" role="img" aria-label="${k.alt}">${c}</svg>`) };
const IKON = {
  asagi: ['12 12', '<path d="M2.500 4.500L6 8l3.500-3.500"/>'], yukari: ['12 12', '<path d="M2.500 7.500L6 4l3.500 3.500"/>'],
  mik: ['24 24', '<path class="dolu" d="M12 2.500a3.500 3.500 0 0 0-3.500 3.500v5.500a3.500 3.500 0 0 0 7 0V6A3.500 3.500 0 0 0 12 2.500z"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3.500"/>'], kare: ['24 24', '<rect class="dolu" x="6" y="6" width="12" height="12" rx="2"/>'],
  indir: ['24 24', '<path class="dolu" d="M9.500 3.500h5V10H19l-7 7-7-7h4.500zM5 19h14v2H5z"/>'], bayrak: ['24 24', '<path class="dolu" d="M5 3h9l.6 2.400H20v10h-7l-.6-2.400H7.400V21H5z"/>'],
  cal: ['24 24', '<path class="dolu" d="M7 4.500l13 7.500-13 7.500z"/>'], dur: ['24 24', '<path class="dolu" d="M7 5h4v14H7zM13.500 5h4v14h-4z"/>'], sol: ['24 24', '<path d="M19 12H5M11 6l-6 6 6 6"/>'], sag: ['24 24', '<path d="M5 12h14M13 6l6 6-6 6"/>'],
  hop: ['24 24', '<path class="dolu" d="M3 9.500v5h3.500L12 19V5L6.500 9.500z"/><path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>']
};
const ikon = ad => sablon(`<svg class="ik" viewBox="0 0 ${IKON[ad][0]}" aria-hidden="true">${IKON[ad][1]}</svg>`);

// ---- kayıt: sayfa yenilenince cevaplar durur, sekme kapanınca silinir
const KAYIT = 'turkford-odev2';
const bos = () => ({ s: 0, gitti: false, t: A.map(g => ({ iz: [], sec: g.sag ? [...g.sag] : g.tur === 'sira' ? [...g.dizi] : [], son: [], v: '', sn: 0 })) });
let D = bos();
try { const s = JSON.parse(sessionStorage.getItem(KAYIT)); if (s?.t?.length === A.length) { D = s; D.t[KONUS].v = sessionStorage.getItem(KAYIT + '-ses') || '' } } catch { }
function kaydet() {
  try { sessionStorage.setItem(KAYIT, JSON.stringify({ ...D, t: D.t.map((t, a) => a === KONUS ? { ...t, v: '' } : t) })); sessionStorage.setItem(KAYIT + '-ses', D.t[KONUS].v) } catch { }
}
const yanlis = s => (s || '').split('e').length - 1;
const dogru = (a, i) => (D.t[a].iz[i] || '').endsWith('r');
const bitik = (a, i) => dogru(a, i) || (A[a].tek ? yanlis(D.t[a].iz[i]) > 0 : !['harf', 'test', 'sira'].includes(A[a].tur) && yanlis(D.t[a].iz[i]) >= HAK);
const tamam = a => { const g = A[a], t = D.t[a]; return g.tur === 'metin' ? t.v.trim().length > 7 : g.tur === 'konus' ? !!t.v : g.k.every((_, i) => bitik(a, i)) };
const yesil = (a, i) => bitik(a, i) ? ' yesil' : '';
const duz = v => v.trim().toLocaleLowerCase('tr').replace(/[?!.,\s]+$/, '');
const soyle = m => { $('odevSes').textContent = ''; $('odevSes').textContent = m };

// Cevabın yanındaki üç nokta: son üç deneme, alttan yukarı. Altındaki küçük işaret mavi olunca basılır: ipucu ya da açıklama
function iz(a, i, noktasiz) {
  const s = D.t[a].iz[i] || '', k = A[a].k[i], b = bitik(a, i), not = s && (b ? k.ac : k.ip || A[a].ip);
  if (!not && noktasiz) return null;
  const ic = [...(noktasiz ? [] : [...[...s].slice(-3), '', '', ''].slice(0, 3).reverse().map(x => h('i', { class: x }))), h('b', { class: not ? 'var' : '' })];
  if (!not) return h('span', { class: 'iz' }, ic);
  const et = [yanlis(s) && `ошибок: ${yanlis(s)}`, dogru(a, i) && 'верно'].filter(Boolean).join(', ');
  return h('button', { class: 'iz', type: 'button', 'data-od': 'iz' + i, 'aria-label': `${et}. ${b ? 'Почему так?' : 'Подсказка'}`, onclick: e => balon(e.currentTarget, b ? 'Почему так' : 'Подсказка', not) }, ic);
}
let acik = null; // açık balon ya da liste: {el, dugme}
function kapat(odakla) { if (!acik) return; const x = acik; acik = null; x.el.remove(); x.dugme.removeAttribute('aria-expanded'); x.dugme.classList.remove('acikta'); if (odakla) x.dugme.focus({ preventScroll: true }) }
function goster(dugme, el) { // düğmenin altına yerleştir, ekrandan taşırma
  kapat(); acik = { el, dugme }; dugme.setAttribute('aria-expanded', 'true'); dugme.classList.add('acikta');
  $('odev').append(el); const o = $('odev').getBoundingClientRect(), r = dugme.getBoundingClientRect(), en = el.offsetWidth, orta = r.left + r.width / 2;
  const x = Math.max(10, Math.min(document.documentElement.clientWidth - en - 10, orta - en / 2)), ust = r.bottom + el.offsetHeight + 24 > innerHeight && r.top > el.offsetHeight + 24;
  el.style.left = x - o.left + 'px'; el.style.top = (ust ? r.top - el.offsetHeight - 12 : r.bottom + 12) - o.top + 'px'; el.style.setProperty('--uc', orta - x + 'px'); el.classList.toggle('yukarida', ust);
}
function balon(dugme, bas, metin) { if (acik?.dugme === dugme) return kapat(); goster(dugme, h('div', { class: 'balon', role: 'status' }, h('b', {}, bas), h('p', {}, metin))) }
function liste(dugme, l, secince) {
  if (acik?.dugme === dugme) return kapat();
  const el = h('div', { class: 'acilir', role: 'listbox', lang: 'tr' }, l.map(o => h('button', { type: 'button', role: 'option', onclick: () => { kapat(true); secince(o) } }, o)));
  el.addEventListener('keydown', e => { const d = [...el.children], n = d.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); d[(n + (e.key === 'ArrowDown' ? 1 : d.length - 1)) % d.length].focus() } if (e.key === 'Tab') kapat(true) });
  goster(dugme, el); el.firstChild.focus({ preventScroll: true });
}
document.addEventListener('pointerdown', e => { if (acik && !acik.el.contains(e.target) && !acik.dugme.contains(e.target)) kapat() });
document.addEventListener('keydown', e => { if (e.key === 'Escape') kapat(true) });
let en = innerWidth; addEventListener('resize', () => { if (innerWidth !== en) { en = innerWidth; kapat() } }); // telefonda adres çubuğu gizlenince kapanmasın

// ---- kelime taşları: sürükle, ya da dokun ve yerine dokun
let secili = null, hedef = null, surukledi = false; // {a, w} ve {a, i}
const tasSec = (a, w) => secili?.a === a && secili.w === w;
const tas = (a, w, oz) => h('button', { class: 'tas' + (tasSec(a, w) ? ' secili' : ''), type: 'button', lang: 'tr', 'data-tas': w, 'data-od': 't' + w, disabled: D.gitti, 'aria-pressed': String(tasSec(a, w)), onclick: () => tasDokun(a, w), ...oz }, w);
const yer = (a, i) => ({ 'data-yer': i, onclick: () => yerDokun(a, i) });
const isaret = (a, i) => hedef?.a === a && hedef.i === i ? ' hedef' : '';
function tasDokun(a, w) { if (surukledi) return; if (hedef?.a === a) return birak(a, w, hedef.i); const eski = secili || hedef; secili = tasSec(a, w) ? null : { a, w }; hedef = null; if (eski && eski.a !== a) govde(eski.a); govde(a) }
function yerDokun(a, i) { if (surukledi || D.gitti) return; if (secili?.a === a) return birak(a, secili.w, i); const eski = secili || hedef; hedef = hedef?.a === a && hedef.i === i ? null : { a, i }; secili = null; if (eski && eski.a !== a) govde(eski.a); govde(a) }
function birak(a, w, i, kare) {
  const g = A[a], t = D.t[a], once = kare && [w, kare]; secili = hedef = null;
  if (g.tur === 'sira') { const n = t.sec.indexOf(+w), [x] = t.sec.splice(n, 1); t.sec.splice(i, 0, x); t.son = []; kaydet(); return govde(a, once) }
  if (g.tur === 'cumle' || g.tur === 'harf') { const [m, x] = String(w).split(':').map(Number); if (m === i && !t.sec[m]?.includes(x)) (t.sec[m] ||= []).push(x); kaydet(); return govde(a, once) }
  const m = g.tur === 'kolon' ? g.k.findIndex(k => k.w === w) : i;
  if (D.gitti || bitik(a, m)) return govde(a, once);
  const ok = g.tur === 'kolon' ? g.k[m].g === i : g.k[m].w === w;
  if (g.tur === 'cift' && (ok || yanlis(t.iz[m]) + 1 >= HAK)) { const x = t.sec.indexOf(m); [t.sec[m], t.sec[x]] = [t.sec[x], t.sec[m]] } // eş, kelimenin karşısına gelsin
  dene(a, m, ok, once);
}
function dene(a, i, ok, once) {
  D.t[a].iz[i] = (D.t[a].iz[i] || '') + (ok ? 'r' : 'e'); kaydet(); govde(a, once);
  soyle(ok ? 'Верно' : bitik(a, i) ? 'Неверно, показан правильный ответ' : 'Неверно');
}

// ---- alıştırma türleri
const banka = l => h('div', { class: 'banka' }, l);
const sayac = (i, n) => h('span', { class: 'sayac' }, `${i + 1} / ${n}`);
const dugme = (ad, oz) => h('button', { class: 'dg', type: 'button', ...oz }, ad);
const kart4 = (a, k, i, kutu, uste) => h('div', { class: 'rk' }, h('div', { class: 'rz', ...uste }, resim(k)), h('div', { class: 'ralt' }, kutu, iz(a, i)));
const genislik = v => Math.max(70, v.length * 10.5 + 18) + 'px';
function girdi(a, i, etiket, tam) {
  const b = bitik(a, i), v = b ? A[a].k[i].w : D.t[a].sec[i] || '';
  return h('input', { id: `y${a}-${i}`, class: 'yz' + yesil(a, i), value: v, disabled: b || D.gitti, lang: 'tr', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', maxlength: 30, 'aria-label': etiket, style: tam ? null : 'width:' + genislik(v),
    onchange: () => yazDene(a, i), oninput: e => { if (!tam) e.target.style.width = genislik(e.target.value) }, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); yazDene(a, i, true) } } });
}
function yazDene(a, i, odakla) {
  const t = D.t[a], e = $(`y${a}-${i}`); if (!e || D.gitti || bitik(a, i)) return;
  const v = duz(e.value); if (!v || (t.iz[i] && duz(t.sec[i] || '') === v)) return;
  if (/[а-яё]/i.test(v)) { if (e.dataset.uyari !== v) { e.dataset.uyari = v; kapat(); balon(e, 'Нужны латинские буквы', 'Переключи клавиатуру на турецкую.') } return } // Kiril klavye açık kalmış: yanlış sayma, aynı yazı için bir kez uyar
  t.sec[i] = e.value.trim(); const ok = v === A[a].k[i].w;
  t.iz[i] = (t.iz[i] || '') + (ok ? 'r' : 'e'); kaydet(); kapat();
  e.closest('[data-madde]').replaceWith(CIZ[A[a].tur + 'Madde'](a, i)); // yalnız bu madde yenilenir: öteki kutudaki imleç kaybolmasın
  soyle(ok ? 'Верно' : bitik(a, i) ? 'Неверно, показан правильный ответ' : 'Неверно');
  if (odakla) { const x = bitik(a, i) ? [...$('al' + a).querySelectorAll('.yz:not(:disabled)')].find(z => +z.id.split('-')[1] > i) : $(`y${a}-${i}`); x?.focus({ preventScroll: true }) }
}
function secKutu(a, i, l, etiket, tam) {
  const t = D.t[a], b = bitik(a, i), v = b ? A[a].k[i].w : t.sec[i] || '';
  return h('button', { class: 'sk' + yesil(a, i) + (tam ? ' genis' : ''), type: 'button', 'data-od': 's' + i, lang: 'tr', disabled: b || D.gitti, 'aria-haspopup': 'listbox', 'aria-label': etiket + (v ? ': ' + v : ''),
    onclick: e => liste(e.currentTarget, l, o => { if (o === t.sec[i]) return; t.sec[i] = o; dene(a, i, o === A[a].k[i].w) }) }, v && h('span', {}, v), !b && ikon('asagi'));
}
const CIZ = {
  resim: (g, t, a) => [banka(g.banka.filter(w => !g.k.some((k, i) => k.w === w && bitik(a, i))).map(w => tas(a, w))),
    h('div', { class: 'res' }, g.k.map((k, i) => { const b = bitik(a, i), y = b ? {} : yer(a, i);
      return kart4(a, k, i, h('button', { class: 'kutu' + yesil(a, i) + isaret(a, i), type: 'button', lang: 'tr', 'data-od': 'y' + i, disabled: b || D.gitti, 'aria-label': `Подпись к картинке «${k.alt}»` + (b ? ': ' + k.w : ''), ...y }, b && h('span', { 'data-tas': k.w }, k.w)), y) }))],
  yazResim: (g, t, a) => h('div', { class: 'res' }, g.k.map((k, i) => CIZ.yazResimMadde(a, i))),
  yazResimMadde: (a, i) => { const k = A[a].k[i], e = kart4(a, k, i, girdi(a, i, `Подпись к картинке «${k.alt}»`, true), {}); e.dataset.madde = i; return e },
  secResim: (g, t, a) => h('div', { class: 'res' }, g.k.map((k, i) => kart4(a, k, i, secKutu(a, i, g.l, `Картинка «${k.alt}»`, true), {}))),
  cift: (g, t, a) => h('div', { class: 'pari' }, g.k.map((k, i) => { const e = g.k[t.sec[i]], b = bitik(a, i);
    const r = [...(t.iz[i] || '')].slice(-3).indexOf('r');
    return h('div', { class: 'cr' + yesil(a, i), style: b && r >= 0 ? `--dy:${1.5 - 7 * r}px` : null }, h('button', { class: 'pk' + isaret(a, i), type: 'button', lang: 'tr', 'data-od': 'y' + i, disabled: b || D.gitti, ...yer(a, i) }, k.s), iz(a, i),
      h('button', { class: 'pk' + (tasSec(a, e.w) ? ' hedef' : ''), type: 'button', 'data-tas': e.w, 'data-od': 't' + e.w, disabled: b || D.gitti, onclick: () => tasDokun(a, e.w) }, e.w)) })),
  harf: (g, t, a) => g.k.map((k, i) => { const b = bitik(a, i), s = t.sec[i] || [], H = [...k.w];
    return h('div', { class: 'hk gri' }, sayac(i, g.k.length), h('p', { class: 'soru' }, k.ru),
      h('div', { class: 'hs', 'data-yer': b ? null : i, lang: 'tr' }, H.map((_, n) => s[n] == null ? h('span', { class: 'hb' + (n === s.length ? ' simdi' : '') }) : h('button', { class: 'hb' + yesil(a, i), type: 'button', disabled: b || D.gitti, 'data-tas': `${i}:${s[n]}`, 'data-od': `b${i}${n}`, 'aria-label': 'Убрать букву ' + H[s[n]], onclick: () => { if (surukledi) return; s.splice(n, 1); kaydet(); govde(a) } }, H[s[n]]))),
      h('div', { class: 'hs alt', lang: 'tr' }, k.s.map(x => h('button', { class: 'hb', type: 'button', disabled: b || D.gitti || s.includes(x), 'data-tas': s.includes(x) ? null : `${i}:${x}`, 'data-od': `h${i}${x}`, onclick: () => { if (!surukledi) birak(a, `${i}:${x}`, i) } }, H[x]))),
      h('div', { class: 'kontrol' }, dugme('Проверить', { 'data-od': 'k' + i, disabled: b || D.gitti || s.length < H.length || t.son[i] === s.join(), onclick: () => { t.son[i] = s.join(); dene(a, i, s.map(x => H[x]).join('') === k.w) } }), iz(a, i))) }),
  bosluk: (g, t, a) => [banka(g.banka.map(w => tas(a, w, g.k.some((k, i) => k.w === w && bitik(a, i)) || tamam(a) ? { disabled: true, 'data-tas': null } : {}))),
    ...g.k.map((k, i) => { const b = bitik(a, i); return h('p', { class: 'sat' }, h('span', { lang: 'tr' }, k.on, h('span', { class: 'bag' }, h('button', { class: 'kutu' + yesil(a, i) + isaret(a, i), type: 'button', 'data-od': 'y' + i, disabled: b || D.gitti, 'aria-label': `Пропуск ${i + 1}` + (b ? ': ' + k.w : ''), ...yer(a, i) }, b && h('span', { 'data-tas': k.w }, k.w)), iz(a, i)), k.son), h('i', { class: 'cev' }, `(${k.ru})`)) })],
  yaz: (g, t, a) => g.k.map((k, i) => CIZ.yazMadde(a, i)),
  yazMadde: (a, i) => { const k = A[a].k[i]; return h('p', { class: 'sat', 'data-madde': i }, h('span', { lang: 'tr' }, k.on, h('span', { class: 'bag' }, girdi(a, i, `Частица, предложение ${i + 1}`), iz(a, i)), '?'), h('i', { class: 'cev' }, `(${k.ru})`)) },
  liste: (g, t, a) => [...g.metin.map(s => h('p', { class: 'sat', lang: 'tr' }, s.map(x => typeof x === 'string' ? x : h('span', { class: 'bag' }, secKutu(a, x, g.k[x].l, `Пропуск ${x + 1}`), iz(a, x))))), h('p', { class: 'sat' }, h('i', { class: 'cev tam' }, g.ru))],
  kolon: (g, t, a) => [banka(g.banka.map(i => tas(a, g.k[i].w, bitik(a, i) ? { disabled: true, 'data-tas': null } : {}))),
    h('div', { class: 'kolonlar' }, g.kolon.map((ad, c) => { const b = g.k.map((k, i) => i).filter(i => g.k[i].g === c && bitik(a, i));
      return h('div', { class: 'kolon' + isaret(a, c), ...(tamam(a) ? {} : yer(a, c)) }, h('button', { type: 'button', class: 'kbas', 'data-od': 'y' + c, disabled: tamam(a) || D.gitti }, ad),
        b.length ? h('div', { class: 'kic' }, b.map(i => h('span', { class: 'tas yesil sabit', lang: 'tr', 'data-tas': g.k[i].w }, g.k[i].w, h('button', { class: 'iz tekli', type: 'button', 'aria-label': (dogru(a, i) ? 'верно' : 'ошибка') + '. Почему так?', onclick: e => { e.stopPropagation(); balon(e.currentTarget, 'Почему так', g.k[i].ac) } }, h('i', { class: dogru(a, i) ? 'r' : 'e' }))))) : h('div', { class: 'kbos' }, ikon('indir'), h('span', {}, 'Перетащите слова сюда'))) }))],
  cumle: (g, t, a) => g.k.map((k, i) => { const b = bitik(a, i), s = b ? k.w.map((_, n) => n) : t.sec[i] || [];
    return h('div', { class: 'cum gri' }, sayac(i, g.k.length), h('p', { class: 'cev' }, k.ru), h('div', { class: 'cw' }, k.s.map(x => h('button', { class: 'tas', type: 'button', lang: 'tr', disabled: b || D.gitti || s.includes(x), 'data-tas': b || s.includes(x) ? null : `${i}:${x}`, 'data-od': `w${i}${x}`, onclick: () => { if (!surukledi) birak(a, `${i}:${x}`, i) } }, k.w[x]))),
      h('div', { class: 'cw cyuva', lang: 'tr', 'data-yer': b ? null : i }, s.map((x, n) => h('button', { class: 'tas koyulan' + yesil(a, i), type: 'button', disabled: b || D.gitti, 'data-tas': `${i}:${x}`, 'data-od': `c${i}${n}`, 'aria-label': b ? null : 'Убрать ' + k.w[x], onclick: () => { if (surukledi) return; s.splice(n, 1); kaydet(); govde(a) } }, k.w[x])), k.w.slice(s.length).map(() => h('span', { class: 'bosyer' }))),
      h('div', { class: 'kontrol' }, dugme('Готово', { class: 'dg beyaz', 'data-od': 'k' + i, disabled: b || D.gitti || s.length < k.w.length || t.son[i] === s.join(), onclick: () => { t.son[i] = s.join(); const m = s.map(x => k.w[x]).join(' '); dene(a, i, m === k.w.join(' ') || k.da.includes(m)) } }), iz(a, i))) }),
  dogru: (g, t, a) => g.k.map((k, i) => { const b = bitik(a, i);
    return h('div', { class: 'tf gri' }, sayac(i, g.k.length), h('p', { class: 'soru' }, k.s), h('div', { class: 'tfd', role: 'group', 'aria-label': `Ответ ${i + 1}` }, ['Верно', 'Неверно'].map((x, d) => h('button', { type: 'button', 'data-od': `d${i}${d}`, disabled: b || D.gitti, class: b ? (d === k.d ? 'yesil' : d === t.sec[i] ? 'kirmizi' : '') : '', 'aria-pressed': String(t.sec[i] === d), onclick: () => { t.sec[i] = d; dene(a, i, d === k.d) } }, x))), iz(a, i, true)) }),
  test: (g, t, a) => [h('div', { class: 'test' }, g.k.map((k, i) => { const kon = t.son[i] === t.sec[i] && t.sec[i] != null;
    return h('div', { class: 'tb', role: 'radiogroup', 'aria-label': k.s }, h('p', { class: 'soru', lang: 'tr' }, k.s), k.l.map((x, d) => h('button', { type: 'button', role: 'radio', 'data-od': `r${i}${d}`, 'aria-checked': String(t.sec[i] === d), disabled: bitik(a, i) || D.gitti, class: 'rd' + (t.sec[i] === d ? kon ? d === k.d ? ' yesil' : ' kirmizi' : ' secili' : ''), lang: 'tr', onclick: () => { t.sec[i] = d; kaydet(); govde(a) } }, h('i', {}), x))) })),
    !tamam(a) && h('div', { class: 'kontrol basta' }, dugme('Проверить', { 'data-od': 'k', disabled: D.gitti || !g.k.some((_, i) => t.sec[i] != null && t.sec[i] !== t.son[i]), onclick: () => { let y = 0; g.k.forEach((k, i) => { if (t.sec[i] == null || t.sec[i] === t.son[i]) return; t.son[i] = t.sec[i]; const ok = t.sec[i] === k.d; if (!ok) y++; t.iz[i] = (t.iz[i] || '') + (ok ? 'r' : 'e') }); kaydet(); govde(a); soyle(y ? `Ошибок: ${y}` : 'Верно') } }))],
  sira: (g, t, a) => { const l = g.k[0].l, b = bitik(a, 0), oynat = (i, y) => { [t.sec[i], t.sec[i + y]] = [t.sec[i + y], t.sec[i]]; t.son = []; kaydet(); govde(a) };
    return h('div', { class: 'sr gri' }, h('ol', {}, t.sec.map((x, i) => h('li', { class: 'ss' + (t.son.length ? x === i ? ' yesil' : ' kirmizi' : ''), 'data-tas': b || D.gitti ? null : x, 'data-yer': i }, h('span', { class: 'okl' }, [[-1, 'yukari', 'Выше'], [1, 'asagi', 'Ниже']].map(([y, ad, et]) => h('button', { type: 'button', 'data-od': `o${x}${y}`, 'aria-label': `${et}: ${l[x]}`, disabled: b || D.gitti || i + y < 0 || i + y >= l.length, onclick: () => oynat(i, y) }, ikon(ad)))), h('span', { class: 'ssn' }, String(i + 1)), h('span', { class: 'sst' }, l[x])))),
      dugme('Проверить', { 'data-od': 'k', disabled: b || D.gitti || t.son.length > 0, onclick: () => { t.son = [...t.sec]; dene(a, 0, t.sec.every((x, i) => x === i)) } })) },
  metin: (g, t) => { const sayi = v => [String(v.length), String(v.trim() ? v.trim().split(/\s+/).length : 0)], [c, k] = sayi(t.v), n1 = h('b', {}, c), n2 = h('b', {}, k);
    const y = h('textarea', { id: 'odevMetin', lang: 'tr', class: D.gitti && t.v ? 'bekler2' : '', readonly: D.gitti, maxlength: 1000, placeholder: 'Напишите что-нибудь...', 'aria-label': 'Письменный ответ', spellcheck: 'false', oninput: e => { t.v = e.target.value; kaydet(); [n1.textContent, n2.textContent] = sayi(t.v) } });
    y.value = t.v; return [h('p', { class: 'ne' }, g.ne), h('div', { class: 'harfSay' }, 'Символов: ', n1, h('span', { class: 'ayr' }), 'Слов: ', n2), y] },
  konus: (g, t) => [h('p', { class: 'ne', lang: 'tr' }, g.w.join(', ')),
    t.v && !kayit && h('div', { class: 'calar' + (D.gitti ? ' bekler2' : '') }, h('span', { class: 'cs', id: 'calSure' }, `0:00 / ${sn(t.sn)}`), h('button', { type: 'button', id: 'odevCal', 'data-od': 'p', 'aria-label': calan ? 'Пауза' : 'Послушать запись', onclick: cal }, ikon(calan ? 'dur' : 'cal')), ikon('hop'), h('span', { class: 'cb' }, h('i', { id: 'calCubuk' }))),
    !D.gitti && h('button', { class: 'mik' + (kayit ? ' kayitta' : ''), type: 'button', 'data-od': 'k', onclick: kaydaBasla }, ikon(kayit ? 'kare' : 'mik'), h('span', {}, kayit ? 'Остановить запись' : t.v ? 'Записать заново' : 'Начать запись'), h('small', { id: 'odevSure' }, kayit ? '0:00' : sn(g.sure))),
    h('p', { class: 'hata', id: 'odevHata', role: 'alert', hidden: true })]
};

// ---- ses kaydı: yalnız bu cihazda kalır
let kayit = null, calan = null, calSaat = 0;
const sn = x => `${Math.floor(x / 60)}:${String(Math.round(x) % 60).padStart(2, '0')}`;
const hata = m => { const e = $('odevHata'); if (e) { e.textContent = m; e.hidden = false } };
async function kaydaBasla() {
  if (kayit) { if (kayit.r.state === 'recording') kayit.r.stop(); return }
  sus();
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return hata('Этот браузер не умеет записывать звук. Откройте страницу в Chrome или Safari.');
  let akis;
  try { akis = await navigator.mediaDevices.getUserMedia({ audio: true }) } catch (e) { return hata(e.name === 'NotFoundError' ? 'Микрофон не найден. Подключите его и попробуйте ещё раз.' : 'Нет доступа к микрофону. Разрешите его в настройках браузера и попробуйте ещё раз.') }
  if (D.s !== A[KONUS].s || D.gitti) { akis.getTracks().forEach(x => x.stop()); return }
  const r = new MediaRecorder(akis), parca = [], bas = Date.now(), t = D.t[KONUS], sure = A[KONUS].sure;
  r.ondataavailable = e => { if (e.data.size) parca.push(e.data) };
  r.onstop = () => {
    clearInterval(kayit.s); kayit = null; akis.getTracks().forEach(x => x.stop());
    const uzun = (Date.now() - bas) / 1000, f = new FileReader();
    f.onload = () => { t.v = parca.length ? f.result : ''; t.sn = Math.max(1, Math.min(uzun, sure)); kaydet(); if (D.s === A[KONUS].s) govde(KONUS); soyle('Запись готова') };
    f.readAsDataURL(new Blob(parca, { type: r.mimeType }));
  };
  kayit = { r, s: setInterval(() => { const g = (Date.now() - bas) / 1000; if ($('odevSure')) $('odevSure').textContent = sn(Math.floor(g)); if (g >= sure && r.state === 'recording') r.stop() }, 200) };
  r.start(); govde(KONUS);
}
function sus() { if (!calan) return; calan.pause(); calan = null; clearInterval(calSaat); if (D.s === A[KONUS].s) govde(KONUS) }
function cal() {
  if (calan) return sus();
  const t = D.t[KONUS]; calan = new Audio(t.v); calan.onended = sus; calan.play().catch(sus); govde(KONUS);
  calSaat = setInterval(() => { if (!calan || !$('calCubuk')) return; $('calCubuk').style.width = Math.min(100, calan.currentTime / t.sn * 100) + '%'; $('calSure').textContent = `${sn(Math.floor(calan.currentTime))} / ${sn(t.sn)}` }, 100);
}

// ---- sayfa
function govde(a, once) {
  const ic = $('al' + a)?.querySelector('.ic'); if (!ic) return;
  kapat(); const eski = new Map([...ic.querySelectorAll('[data-tas]')].map(e => [e.dataset.tas, e.getBoundingClientRect()])); if (once) eski.set(String(once[0]), once[1]);
  const icinde = ic.contains(document.activeElement), od = icinde && document.activeElement.dataset.od;
  ic.replaceChildren(...[CIZ[A[a].tur](A[a], D.t[a], a)].flat().filter(Boolean));
  if (icinde) ((od && ic.querySelector(`[data-od="${CSS.escape(od)}"]:not(:disabled)`)) || ic.querySelector('button:not(:disabled):not(.iz),input:not(:disabled)'))?.focus({ preventScroll: true });
  if (sakin || !eski.size) return;
  for (const e of ic.querySelectorAll('[data-tas]')) { // taş eski yerinden yeni yerine kaysın
    const p = eski.get(e.dataset.tas), b = e.getBoundingClientRect(); if (!p) continue;
    const x = p.left - b.left, y = p.top - b.top; if (Math.abs(x) + Math.abs(y) > 3) e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }
}
function ciz() {
  kapat(); const son = D.s === SON, burada = A.map((g, a) => a).filter(a => A[a].s === D.s);
  $('kart').replaceChildren(h('h3', { id: 'odevBaslik', tabindex: -1 }, son ? 'Завершить урок' : BOL[D.s].ad), ...(son ? bitir() : burada.map(a => { const [k, s] = A[a].bas.split('|');
    return h('article', { class: 'al', id: 'al' + a }, h('header', {}, h('span', { class: 'no2' }, A[a].no), h('h4', {}, h('b', {}, k), s)), h('div', { class: 'ic o-' + A[a].tur })) })));
  burada.forEach(a => govde(a)); bolumler();
}
function bolumler() {
  const sat = (n, ad, ik) => h('li', { class: ik ? 'bitir' : null }, h('button', { type: 'button', 'aria-current': n === D.s ? 'step' : null, onclick: () => git(n) }, ik ? ikon(ik) : h('i', {}), h('span', {}, ad)));
  $('bol').replaceChildren(h('p', {}, 'Разделы'), h('ul', {}, BOL.map((b, n) => sat(n, b.ad)), sat(SON, 'Завершить урок', 'bayrak')));
  $('sayfaNo').replaceChildren(h('button', { type: 'button', 'aria-label': 'Предыдущий раздел', disabled: D.s === 0, onclick: () => git(D.s - 1) }, ikon('sol')), h('span', {}, D.s === SON ? 'Завершить урок' : `${D.s + 1} из ${SON}`), h('button', { type: 'button', 'aria-label': D.s === SON - 1 ? 'Завершить урок' : 'Следующий раздел', disabled: D.s === SON, onclick: () => git(D.s + 1) }, ikon('sag')));
}
function git(s) {
  if (kayit?.r.state === 'recording') kayit.r.stop(); sus(); secili = hedef = null; D.s = s; kaydet(); ciz(); $('odevBaslik').focus({ preventScroll: true });
  const y = $('ders').getBoundingClientRect().top; if (y < 0 || y > innerHeight * .7) $('ders').scrollIntoView({ behavior: sakin ? 'auto' : 'smooth', block: 'start' });
}
function bitir() {
  const oto = A.map((g, a) => a).filter(a => A[a].k), top = oto.reduce((x, a) => x + A[a].k.length, 0), puan = oto.reduce((x, a) => x + A[a].k.filter((_, i) => dogru(a, i)).length, 0), eksik = A.map((g, a) => a).filter(a => !tamam(a));
  const demo = h('p', { class: 'demo' }, h('b', {}, 'Это демонстрация.'), D.gitti ? ' Урок никуда не ушёл, ответы остались на этом устройстве.' : ' Урок никуда не отправляется, ответы остаются на этом устройстве.');
  return [h('div', { class: 'bt' }, h('p', { class: 'dersAd', lang: 'tr' }, 'Aşk-ı Memnu'),
    h('div', { class: 'durum2' + (D.gitti ? ' bekliyor' : ''), role: 'status' }, h('p', { class: 'db' }, D.gitti ? 'Урок ожидает проверки' : 'Урок не завершён'), h('p', {}, D.gitti ? 'Урок отправлен куратору. Когда он закончит проверку, придёт уведомление.' : 'Завершить урок и отправить его куратору на проверку?'),
      !D.gitti && dugme('Отправить на проверку', { id: 'odevGonder', class: 'dg buyuk', onclick: () => { D.gitti = true; kaydet(); ciz(); $('odevBaslik').focus({ preventScroll: true }) } }), demo),
    h('div', { class: 'ist' }, h('p', { class: 'ib' }, 'Статистика ученика'), h('div', { class: 'ip' }, h('span', { 'aria-hidden': 'true' }, '💪'), h('div', {}, h('p', {}, 'Общий балл'), h('p', { class: 'puan' }, String(puan), h('small', {}, ` / ${top}`)))), h('div', { class: 'cub' }, h('i', { style: `width:${puan / top * 100}%` })), h('p', { class: 'kr' }, 'Письменный ответ и запись голоса оценит куратор.')),
    !D.gitti && eksik.length > 0 && h('p', { class: 'eks' }, 'Не закончено: ', eksik.flatMap((a, n) => [n ? ', ' : '', h('button', { type: 'button', onclick: () => { git(A[a].s); $('al' + a).scrollIntoView({ block: 'center' }) } }, `${BOL[A[a].s].ad.replace(/^\S+ /, '')} ${A[a].no}`)])),
    D.gitti && dugme('Начать заново', { class: 'dg gri2', onclick: () => { D = bos(); git(0) } }))];
}

// ---- sürükleme: fare ve parmak. 8 pikselden az oynarsa dokunma sayılır
let surus = null;
$('odev').addEventListener('pointerdown', e => {
  const t = e.target.closest('[data-tas]'), satir = t?.classList.contains('ss');
  if (!t || t.disabled || e.button || D.gitti || t.classList.contains('sabit') || (!satir && t.closest('.yesil')) || e.target.closest('.okl') || !t.closest('.ic').querySelector('[data-yer]')) return;
  if (satir && e.pointerType === 'touch') return; // telefonda satırlar oklarla taşınır, sayfa kaydırılabilsin
  surus = { t, w: t.dataset.tas, ic: t.closest('.ic'), a: +t.closest('.al').id.slice(2), x: e.clientX, y: e.clientY, id: e.pointerId };
});
addEventListener('pointermove', e => {
  if (!surus || e.pointerId !== surus.id) return; const x = e.clientX - surus.x, y = e.clientY - surus.y;
  if (!surus.g) {
    if (Math.hypot(x, y) < 8) return; const r = surus.t.getBoundingClientRect(), g = surus.t.cloneNode(true); g.classList.add('hayalet'); for (const k of ['data-tas', 'data-od', 'data-yer']) g.removeAttribute(k);
    Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); $('odev').append(g); surus.g = g; surus.t.classList.add('bosaldi'); getSelection()?.removeAllRanges();
  }
  surus.g.style.transform = `translate(${x}px,${y}px)`;
  let yr = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-yer]:not(:disabled)'); if (yr && !surus.ic.contains(yr)) yr = null;
  if (yr !== surus.yer) { surus.yer?.classList.remove('ustunde'); yr?.classList.add('ustunde'); surus.yer = yr }
});
function birakti(e, tamamla) {
  if (!surus || e.pointerId !== surus.id) return; const s = surus; surus = null; if (!s.g) return;
  const r = s.g.getBoundingClientRect(); s.g.remove(); surukledi = true; setTimeout(() => { surukledi = false }); // ardından gelen tıklama sayılmasın
  if (tamamla && s.yer) birak(s.a, s.w, +s.yer.dataset.yer, r); else govde(s.a, [s.w, r]);
}
addEventListener('pointerup', e => birakti(e, true)); addEventListener('pointercancel', e => birakti(e, false));

ciz();
if (location.hash === '#odev') document.fonts.ready.then(() => setTimeout(() => $('odev').scrollIntoView(), 60));
})();
