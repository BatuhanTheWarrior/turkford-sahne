'use strict';
// Sahne oynarken sağda söylenen kelime ve cümlenin anlamı görünür; video durunca cümle açılır: anlamı, yapısı, bütün kelimeleri.
// Videonun yanında bölümler, altında akış var: konuştukça kelimeler ve cümlenin anlamı dökülür. Bölümler başka videodan da olabilir.
// Veri: veri/<dizi>.js (yapim/sahne-yaz.mjs üretir) ve veri/sozluk.js (ortak küçük kelimeler)
// fragman: altyazısız video, kelimelerin zamanı yok, sağdaki kâğıt hep açık kalır
(() => {
const S = window.SAHNE, K = S.kelimeler, $ = i => document.getElementById(i), hepsi = s => document.querySelectorAll(s);
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, dar = matchMedia('(max-width: 940px)');
// küçük kelimelerin parçaları kısa yazılır: "gel=приходить;gelmek|+di=уже, точно;-di|*m=я"  (~ türetme eki, + ek, * kişi, . bağlayan harf)
const TUR = { '~': 'turet', '+': 'ek', '*': 'kisi', '.': 'bag' };
const parcala = (w, s) => !s ? [[w, 'kok', '', '']] : s.split('|').map(x => { const t = TUR[x[0]] || 'kok', y = t === 'kok' ? x : x.slice(1), n = y.indexOf('='), [anlam, not = ''] = y.slice(n + 1).split(';'); return [y.slice(0, n), t, anlam, not] });
// P: bölümler. C: cümleler, her birinin l listesinde bütün kelimeleri; m anlamı, yapi nasıl kurulduğu, p bölümü
// W: bütün kelimeler cümle sırasıyla; her cümlede ana kelimeler önce, küçükler alfabe sırasıyla
const P = S.parcalar.map((p, n) => ({ ...p, n }));
const C = S.cumleler.map(([b, s, kim, ana, az, m, yapi, p], c) => ({ b, s, c, m, yapi, kim, p, l: [
  ...ana.map(n => Object.assign(K[n], { c, ana: true })),
  ...(az ? az.split('|') : []).map(w => {
    const a = K.find(k => k.w === w); if (a) return { ...a, kim, c, ana: false }; // ana kelime başka cümlede yine geçiyor
    const [ru, p, not] = S.sozluk?.[w] || window.SOZLUK[w]; return { w, ru, p: parcala(w, p), not, kim, c, kucuk: true };
  })] }));
const W = C.flatMap(c => c.l); W.forEach((x, j) => { x.j = j });
const ekli = k => k.p.filter(x => x[1] !== 'kok').length; // kaç eki var
const acilis = c => c.l.find(x => x.ana) || [...c.l].sort((a, b) => ekli(b) - ekli(a) || b.w.length - a.w.length)[0]; // cümle açılınca ilk gösterilecek kelime
const bul = w => { const a = W.find(x => x.w === w && x.ana) || W.find(x => x.w === w); return a ? a.j : -1 };
const KAYIT = 'turkford-ayar', FR = !!S.fragman;
let ayar = { oto: false, yavas: false };
try { ayar = { ...ayar, ...JSON.parse(localStorage.getItem(KAYIT) || '{}') } } catch { }

let pl = null, hazir = false, basladi = false, izlendi = false, oynuyor = false, bitti = false;
let i = K[S.ilk].j;       // gösterilen kelime (W içindeki yeri); -1: henüz kelime söylenmedi
let bolum = C[W[i].c].p;  // izlenen bölüm
let yuklu = P[0].video;   // oynatıcıdaki video
let kaldi = P[bolum].bas; // bölümün kaldığı saniye; tek cümle dinlemek bunu değiştirmez
let dinleme = null;       // [başlangıç, bitiş]: yalnız bu aralık çalınıyor
let durdugu = null, durak = null; // "по фразам": en son hangi cümlede durduk, hangi cümleyi açacağız
let atla = false, saat = 0, disarida = false;
let gecis = false;        // başka videoya geçiliyor: yenisi çalmaya başlayana dek eskisinin olayları ve saati sayılmaz
bolum = 0; kaldi = P[0].bas;
const ss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), ara = p => ss(p.bas) + '–' + ss(p.son);
const TOPLAM = P.reduce((a, p) => a + p.son - p.bas, 0), ONCE = P.map((_, n) => P.slice(0, n).reduce((a, p) => a + p.son - p.bas, 0));
// t saniyesi oynatıcıdaki videonun hangi bölümünde? 0 reklam ya da yükleme demek, onu sayma
const neresi = t => P.find(p => p.video === yuklu && t >= p.bas - 2 && t <= p.son + 1.5);
const disi = t => !FR && t > 1 && !neresi(t);
const bitisik = (a, b) => b && a.video === b.video && b.bas - a.son < 1.6; // iki bölüm arasında boşluk yok
const simdiki = (n, t) => { let c = null; for (const x of C) if (x.p === n && x.b <= t) c = x; return c || C.find(x => x.p === n) };
// oynatıcıyı bölüm n, saniye t noktasına götür; cal: oradan çalmaya başla
function konumla(n, t, cal) {
  const v = P[n].video; bolum = n; bakis = t; durak = null;
  if (v !== yuklu) { yuklu = v; altyaziBakildi = false; gecis = cal; cal ? pl.loadVideoById({ videoId: v, startSeconds: t }) : pl.cueVideoById({ videoId: v, startSeconds: t }); return }
  pl.seekTo(t, true); if (cal) pl.playVideo();
}

const h = (ad, oz, ...c) => {
  const e = document.createElement(ad);
  for (const [k, v] of Object.entries(oz || {})) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : v != null && v !== false && e.setAttribute(k, v === true ? '' : v);
  // ekler (-muş, etraf-ı-n-da) satır sonunda bölünmesin
  e.append(...c.flat().filter(x => x != null && x !== false && x !== '').map(x => typeof x === 'string' ? x.replace(/-(?=[a-zçğıöşü])/g, '-\u2060') : x));
  return e;
};
const cizim = d => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return t.content.firstChild };
const SES = 'M4 9.500v5h3.500L12 19V5L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11', SOL = 'M14.500 5.500L8 12l6.500 6.500', SAG = 'M9.500 5.500L16 12l-6.500 6.500';

window.TF = { h, sakin, dar, cizim }; // ödev bölümü (odev.js) de kullanıyor

// ---- büyük kelime: sütuna tam sığan punto
const olcek = document.createElement('canvas').getContext('2d');
const YAZI = '800 100px "Inter Tight"';
function sigdir(metin, en, enBuyuk) { olcek.font = YAZI; return Math.max(24, Math.min(enBuyuk, en / (olcek.measureText(metin).width - metin.length * 4.5 + 3 + (metin.split(' ').length - 1) * 8) * 96)) }
function icEn(e) { const s = getComputedStyle(e); return e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) }
function buyuk(k, renkli, oran = 1) {
  const e = h('div', { class: 'kelime', lang: 'tr', role: 'heading', 'aria-level': 2, 'aria-label': k.w }, renkli ? k.p.map(([harf, tur]) => h('span', { class: tur, style: harf[0] === ' ' ? 'margin-left:.25em' : null }, harf.trim())) : k.w);
  e.style.fontSize = sigdir(k.w, icEn($('kagit')) * (renkli && k.p.length > 1 && dar.matches ? innerWidth < 350 ? .76 : .84 : 1), dar.matches ? 64 : innerWidth >= 1700 ? 96 : 80) * oran + 'px';
  return e;
}

function cizCanli() {
  $('canli').setAttribute('aria-hidden', String(!disarida));
  if (disarida) {
    $('canli').replaceChildren(h('p', { class: 'dinliyoruz' }, 'Здесь объяснений нет.'), h('p', { class: 'ceviri' }, 'Они есть для отрывков ' + P.filter(p => p.video === yuklu).map(ara).join(', ') + '.'), h('button', { class: 'tus', type: 'button', onclick: don }, 'Вернуться к отрывку'));
    return;
  }
  const durdur = h('p', { class: 'durdur' }, h('i', {}), 'Поставь на паузу, чтобы разобрать фразу');
  const ipucu = dar.matches ? '' : h('p', { class: 'ipucu' }, 'Пробел: пауза. Стрелки: другая фраза.');
  if (i < 0) { $('canli').replaceChildren(h('p', { class: 'dinliyoruz' }, 'Слушай. Слова сцены появятся здесь.'), durdur, ipucu); return }
  const k = W[i], c = C[k.c];
  $('canli').replaceChildren(h('div', { class: 'ust' }, h('p', { class: 'kim' }, k.kim)), buyuk(k, false), h('p', { class: 'ceviri' }, k.ru), h('p', { class: 'mana' }, c.m), durdur, ipucu);
}
function cizKagit(oynat, oran = 1) {
  const k = W[i], c = C[k.c], kelime = buyuk(k, true, oran), satirlar = h('div', { class: 'satirlar' }), o = S.kisi[k.kim], grup = c.l, geri = C[c.c - 1], ileri = C[c.c + 1];
  const odak = $('kagit').contains(document.activeElement) ? document.activeElement.dataset.od : null;
  const ust = h('div', { class: 'ust' }, h('p', { class: 'kim' }, k.kim),
    !FR && h('button', { class: 'dinle', type: 'button', 'data-od': 'dinle', onclick: dinle, disabled: !hazir }, cizim(SES), 'Послушать'),
    h('button', { class: 'yuv', type: 'button', 'data-od': 'geri', 'aria-label': 'Предыдущая фраза', onclick: () => cumleAc(geri), disabled: !geri }, cizim(SOL)),
    h('button', { class: 'yuv', type: 'button', 'data-od': 'ileri', 'aria-label': 'Следующая фраза', onclick: () => cumleAc(ileri), disabled: !ileri }, cizim(SAG)));
  const son = bitti && !FR && h('div', { class: 'bitti' }, h('p', {}, 'Сцена закончилась. Теперь собери её слова из частей.'), h('button', { class: 'tus', type: 'button', onclick: () => $('oyun').scrollIntoView({ behavior: sakin ? 'auto' : 'smooth' }) }, 'Собрать слова'));
  const fraz = h('div', { class: 'cumle' }, h('p', { class: 'mana' }, c.m), c.yapi && h('p', { class: 'yapi' }, h('b', {}, 'Как построена: '), c.yapi),
    grup.length > 1 && h('div', { class: 'fraz', role: 'group', 'aria-label': 'Все слова этой фразы' }, grup.map(x => h('button', { type: 'button', lang: 'tr', class: x.kucuk ? 'az' : null, 'data-od': 'f' + x.j, 'aria-pressed': String(x.j === i), onclick: () => sec(x.j) }, x.w))));
  const alt = [h('p', { class: 'toplam' }, k.ru),
    ...(k.kucuk ? [h('p', { class: 'neden' }, k.not)] : [
      h('h3', {}, o ? `Почему ${o} говорит именно так?` : 'Почему сказано именно так?'), h('p', { class: 'neden' }, k.neden),
      h('h3', {}, 'Если сказать иначе'), h('ul', { class: 'baska' }, k.baska.map(([w, a]) => h('li', {}, h('b', { lang: 'tr' }, w), h('span', {}, a)))),
      h('h3', {}, 'Звуки'), h('p', { class: 'ses' }, k.ses)]),
    ileri && h('button', { class: 'gec', type: 'button', onclick: () => cumleAc(ileri) }, 'Следующая фраза:', h('b', { lang: 'tr' }, acilis(ileri).w))].filter(Boolean);
  $('kagit').replaceChildren(...[ust, son, fraz, kelime, k.p.length > 1 && satirlar, ...alt].filter(Boolean));
  if (odak) $('kagit').querySelector(`[data-od="${odak}"]:not(:disabled)`)?.focus({ preventScroll: true });
  // Her parça, kelimedeki yerinin tam altına düşer
  const en = satirlar.clientWidth;
  satirlar.style.fontSize = kelime.style.fontSize;
  const parca = k.p.length < 2 ? [] : [...kelime.children].map((s, n) => {
    const x = s.offsetLeft, g = s.offsetWidth, [harf, tur, anlam, not] = k.p[n], sagda = en - x - g >= x;
    const harfEl = h('span', { class: 'harf ' + tur, lang: 'tr' }, harf.trim()), anlamEl = h('span', { class: 'anlam ' + (sagda ? 'sagda' : 'solda') }, anlam, not && h('small', {}, not));
    const r = h('div', { class: 'satir' }, harfEl, anlamEl);
    r.style.gridTemplateColumns = `${x}px ${g}px minmax(0,1fr)`;
    satirlar.append(r);
    return { r, harfEl, anlamEl };
  });
  // dar ekranda bir parçanın anlamı yanına sığmadıysa kelimeyi biraz küçült
  if (oran > .6 && parca.some(({ anlamEl }) => anlamEl.scrollWidth > anlamEl.clientWidth + 1)) return cizKagit(oynat, oran * .9);
  if (!oynat || sakin) return;
  parca.forEach(({ r, harfEl, anlamEl }, n) => {
    const gec = 200 + n * 110;
    harfEl.animate([{ transform: `translateY(${kelime.offsetTop - r.offsetTop}px)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: gec, easing: 'cubic-bezier(.22,.9,.24,1)', fill: 'backwards' });
    anlamEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: gec + 340, fill: 'backwards' });
  });
  const bekle = parca.length ? 340 + parca.length * 110 : 60;
  alt.forEach((e, n) => e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: bekle + n * 35, easing: 'ease-out', fill: 'backwards' }));
}
// Videonun altı: sahne konuştukça cümlenin kelimeleri buraya dökülür, sağdaki gibi renkli parçaları ve çevirisiyle;
// altına cümlenin anlamı gelir. Yeni cümlede öncekiler küçülüp yukarı kayar. Yeni bölümde baştan başlar.
// Kelimeler cümledeki sırasıyla değil, önce ana kelimeler sonra alfabe sırasıyla durur: cümlenin kendisini YouTube'un altyazısı gösterir
let dokundu = false;                        // kullanıcı daha hiçbir şeye basmadıysa alanda yalnız örnek cümle durur
let akisP = -1, akisC = -1, akisS = -1;     // gösterilen bölüm, en ileri cümle, seçili cümle
const bolumAd = n => { $('bolumAd').textContent = n < 0 ? 'Выбери часть сцены' : P[n].ad };
function cizBolumler() {
  if (FR) { // fragmanda cümlelerin zamanı yok: kelimeler akmaz, hepsi hazır durur
    $('nolar').remove(); $('akis').classList.add('sabit'); $('akis').replaceChildren(h('li', { class: 'bos' }, 'Слова из названия и описания:'), ...C.map(c => { const e = blok(c); e.className = 'simdi'; return e })); return
  }
  if (P.length > 1) { $('nolar').replaceChildren(...P.map(p => h('button', { type: 'button', 'data-p': p.n, title: p.ad, 'aria-label': `Часть ${p.n + 1}: ${p.ad}`, onclick: () => bolumdenOynat(p.n) }, h('i', {}, String(p.n + 1)), h('span', {}, p.ad))), h('p', { id: 'bolumAd' })); bolumAd(-1) } else $('nolar').remove();
  $('akis').replaceChildren(h('li', { class: 'bos' }, 'Включи сцену, и слова посыплются сюда. Вот так:'));
  $('akis').addEventListener('scroll', e => e.currentTarget.classList.toggle('kaymis', e.currentTarget.scrollTop > 4), { passive: true });
}
const blok = c => h('li', { 'data-c': c.c }, h('div', { class: 'dokum' }, c.l.map(k => h('button', { type: 'button', 'data-j': k.j, onclick: () => sec(k.j) }, h('b', { lang: 'tr' }, k.p.map(([harf, tur]) => h('span', { class: tur }, harf))), h('small', {}, k.ru)))), h('button', { class: 'akisM', type: 'button', onclick: () => cumleAc(c) }, c.m));
// sahne başlamadan: sağda açık duran cümle burada da görünür, alanın ne işe yaradığı belli olsun
function ornek() { if (FR || dokundu) return; const e = blok(C[W[i].c]); e.removeAttribute('data-c'); e.className = 'simdi'; $('akis').append(e); boyutla(e) }
// seçili cümlenin kelimeleri alana sığdığı kadar büyük: az kelime kocaman, uzun cümle küçük
function boyutla(e) {
  const a = $('akis'), yer = dar.matches ? Math.max(a.clientHeight - 40, 190) : a.clientHeight - 54 - (dokundu ? 0 : e.offsetTop);
  for (const k of [50, 44, 39, 34, 30, 26, 23, 20, 18]) { e.style.setProperty('--kb', k + 'px'); if (e.offsetHeight <= yer && [...e.querySelectorAll('b')].every(b => b.offsetHeight < k * 1.7)) break }
}
// cümlenin kelimeleri hep birlikte, hızlıca dökülür; en son anlamı belirir. Yavaş yavaş tek tek düşmesinler:
// kelimeler söylenme sırasında değil (bkz. blok), tek tek düşünce yanlış sıra duyuluyormuş gibi oluyor
function dok(e) {
  const t = [...e.querySelectorAll('[data-j]')], ara = Math.min(40, 260 / t.length);
  t.forEach((x, n) => x.animate([{ opacity: 0, transform: `translateY(-44px) rotate(${n % 2 ? 7 : -7}deg)` }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'translateY(5px)', offset: .74 }, { opacity: 1, transform: 'none' }], { duration: 480, delay: n * ara, easing: 'ease-out', fill: 'backwards' }));
  e.lastChild.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: t.length * ara + 180, easing: 'ease-out', fill: 'backwards' });
}
function cizAkis() {
  const a = $('akis');
  if (FR) { for (const x of a.querySelectorAll('[data-j]')) x.setAttribute('aria-current', +x.dataset.j === i); return }
  if (!dokundu) return;
  const c = i < 0 || disarida ? null : C[W[i].c], p = c ? c.p : bolum;
  $('ilk').classList.toggle('akiyor', !!c);
  if (p !== akisP) { akisP = p; akisC = akisS = -1; a.replaceChildren(); a.scrollTop = 0; if ($('bolumAd')) bolumAd(p) }
  for (const x of a.querySelectorAll('[data-j]')) x.setAttribute('aria-current', +x.dataset.j === i);
  if (!c || c.c === akisS) return;
  akisS = c.c; const once = sakin ? [] : [...a.children].map(e => [e, e.getBoundingClientRect().top]); let yeni = null;
  if (c.c > akisC) { const l = C.filter(x => x.p === p && x.c > akisC && x.c <= c.c).map(blok); akisC = c.c; a.append(...l); yeni = l.at(-1); yeni.querySelector(`[data-j="${i}"]`).setAttribute('aria-current', true) }
  for (const e of a.children) e.classList.toggle('simdi', +e.dataset.c === c.c);
  boyutla(a.querySelector('.simdi'));
  // seçili cümle hep görünsün; yalnız bu alanın içi kayar (telefonda durunca kaymaz, aşağı uzar)
  const e = a.querySelector('.simdi'), ust = e.offsetTop, alt = ust + e.offsetHeight, boy = a.clientHeight;
  if (a.scrollHeight > boy + 1) a.scrollTop = e === a.lastChild ? Math.min(ust, alt - boy) : Math.max(0, Math.min(ust - 46, alt - boy * .5));
  for (const [x, y] of once) { const f = y - x.getBoundingClientRect().top; if (Math.abs(f) > 1) x.animate([{ transform: `translateY(${f}px)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }) }
  if (yeni && !sakin) dok(yeni);
}
function isaretle() {
  for (const x of hepsi('#nolar [data-p]')) x.setAttribute('aria-current', dokundu && !disarida && +x.dataset.p === bolum);
  cizAkis();
  for (const x of hepsi('#sozluk [data-w]')) x.setAttribute('aria-current', i >= 0 && x.dataset.w === W[i].w);
}
function dugme() {
  const c = i < 0 ? 0 : W[i].c;
  for (const b of hepsi('[data-is=oynat]')) { b.disabled = !hazir; b.textContent = oynuyor && !dinleme ? 'Пауза' : bitti ? 'Смотреть ещё раз' : izlendi ? 'Дальше' : FR ? 'Смотреть трейлер' : 'Смотреть сцену' }
  for (const b of hepsi('[data-is=bastan]')) b.hidden = !izlendi;
  for (const b of hepsi('[data-is=geri]')) b.disabled = c < 1;
  for (const b of hepsi('[data-is=ileri]')) b.disabled = c >= C.length - 1;
  document.body.classList.toggle('dinliyor', !!dinleme);
}
const kaydir = (e, blok) => e.scrollIntoView({ behavior: sakin ? 'auto' : 'smooth', block: blok || 'start' });
// yeni kelime ekranın dışında kaldıysa başına git (telefonda: üstte sabit duran videonun hemen altına)
function kelimeyeGit(ne) {
  const r = $('kagit').querySelector(ne).getBoundingClientRect(), ust = dar.matches ? $('film').offsetHeight : 0;
  if (r.top >= ust && r.top < innerHeight - 140) return;
  scrollTo({ top: $('sag').getBoundingClientRect().top + scrollY - ust, behavior: sakin ? 'auto' : 'smooth' });
}

// ---- hareketler
function ac(oynat = true) { if (i < 0) i = acilis(C[0]).j; $('ilk').classList.add('durdu'); cizKagit(oynat); isaretle() }
function kapat() { if (FR) return; cizCanli(); $('ilk').classList.remove('durdu'); isaretle() }
const cumleAc = c => c && sec(acilis(c).j);
function sec(n) {
  if (!(n >= 0 && n < W.length)) return;
  const ayniCumle = FR || (!oynuyor && !disarida && i >= 0 && W[n].c === W[i].c);
  i = n; dokundu = true; if (!FR) { dinleme = null; bitti = false } disarida = false;
  if (!ayniCumle) { // başka cümle: video da o ana gitsin
    const c = C[W[n].c]; kaldi = c.b; durdugu = null;
    if (basladi || (hazir && P[c.p].video !== yuklu)) { if (oynuyor) { atla = true; pl.pauseVideo() } konumla(c.p, kaldi, false) } else bolum = c.p;
    ilerlet(kaldi);
  }
  ac(); dugme(); kelimeyeGit(ayniCumle ? '.kelime' : '.cumle');
}
function dinle() {
  if (!hazir) return;
  if (oynuyor && dinleme) { pl.pauseVideo(); return }
  const c = C[W[i].c]; dinleme = [c.b, c.s]; basladi = true;
  konumla(c.p, c.b, true); dugme();
}
function oynat() {
  if (!hazir) return;
  if (oynuyor && !dinleme) { gecis ? pl.playVideo() : pl.pauseVideo(); return }
  dinleme = null; disarida = false;
  if (bitti || (bolum === P.length - 1 && kaldi >= P[bolum].son - .3)) { bolum = 0; kaldi = P[0].bas; bitti = false; durdugu = null }
  if (!FR && bolum === 0 && kaldi <= P[0].bas) i = kaldi < C[0].b - .1 ? -1 : acilis(C[0]).j;
  const basla = !basladi; basladi = izlendi = dokundu = true;
  if (P[bolum].video !== yuklu || basla || Math.abs((pl.getCurrentTime?.() || 0) - kaldi) > .35) konumla(bolum, kaldi, true); else pl.playVideo();
  kapat(); dugme();
  if (dar.matches) kaydir($('film'));
}
// bölüm düğmesi: o bölümün başından oynat. YouTube açılmadıysa bölümün ilk cümlesini göster
function bolumdenOynat(n) {
  const ilk = C.find(c => c.p === n); if (!hazir) return cumleAc(ilk);
  dinleme = null; disarida = bitti = false; durdugu = durak = null; bolum = n; kaldi = P[n].bas; i = kaldi < ilk.b - .1 ? -1 : acilis(ilk).j;
  basladi = izlendi = dokundu = true; konumla(n, kaldi, true); ilerlet(kaldi); kapat(); dugme();
}
function bastan() { disarida = false; bitti = false; durdugu = null; dinleme = null; bolum = 0; kaldi = P[0].bas; if (!FR) i = -1; if (oynuyor) { konumla(0, kaldi, true); kapat() } else oynat() }
// sahnenin dışına kaçıldı: kaldığı cümleye dön
function don() { disarida = false; if (oynuyor) { konumla(bolum, kaldi, true); kapat() } else oynat() }
const ilerlet = t => { $('ilerleme').style.width = Math.max(0, Math.min(1, (ONCE[bolum] + Math.max(0, Math.min(t, P[bolum].son) - P[bolum].bas)) / TOPLAM)) * 100 + '%' };

let bakis = 0; // son bakılan an
function tik() {
  const t = pl.getCurrentTime?.() || 0;
  if (!oynuyor || gecis || (t <= 1 && P[bolum].bas > 1)) return; // reklam ya da yükleme
  const once = t - bakis < 1.6 ? bakis : t; bakis = t;
  if (dinleme) { if (t >= dinleme[1]) pl.pauseVideo(); return }
  if (FR) { kaldi = t; ilerlet(t); return }
  const d = disi(t);
  if (d !== disarida) { disarida = d; kapat() }
  if (disarida) return;
  if (P[bolum].video !== yuklu || t < P[bolum].bas - 2 || t > P[bolum].son + 1.5) bolum = neresi(t).n; // kullanıcı YouTube çubuğundan başka bölüme atladı
  const p = P[bolum], ileri = P[bolum + 1];
  kaldi = t; ilerlet(t);
  if (durak) { if (Math.abs(t - durak.s) < 1.5) return; durak = null } // durması istendi, YouTube daha durmadı: sıradaki cümle erken belirmesin
  if (ayar.oto) {
    // son bakıştan beri biten cümle: atlanan yerde bir önceki cümleye takılmaz, tarayıcı geç baksa da kaçmaz
    let c = C.find(x => x.p === bolum && x.s > once && x.s <= t && x !== durdugu) || null;
    const son = C.findLast(x => x.p === bolum); if (!c && t >= p.son && durdugu !== son) c = son; // yavaş cihazda son cümlenin sonu kaçarsa
    if (c && c !== durdugu) { durdugu = c; durak = c; if (c === C.at(-1)) bitti = true; pl.pauseVideo(); return }
  }
  if (t >= p.son) {
    if (!ileri) { if (!bitti) { bitti = true; pl.pauseVideo() } return }
    if (bitisik(p, ileri)) { bolum++; isaretle() } else { kaldi = ileri.bas; konumla(ileri.n, kaldi, true); isaretle(); return } // konuşmasız arayı atla
  }
  // o anda söylenen cümle; içinde ana kelimeler sırası geldikçe belirir
  const on = ayar.oto ? 0 : .1, c = simdiki(bolum, t + on); if (!(c.b <= t + on) && i < 0) return; // her cümlede durulurken sıradaki erken belirmesin
  const n = (c.l.filter(x => x.ana && x.t <= t + .1).at(-1) || acilis(c)).j;
  if (n !== i) { i = n; cizCanli(); isaretle(); dugme(); if (!sakin) $('canli').querySelector('.kelime')?.animate([{ opacity: 0, transform: 'translateY(.18em)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }) }
}
// durunca: o anda söylenen cümle açılsın, içinde en son söylenen ana kelime seçili olsun
function duruncaSec() {
  if (durak) { i = acilis(durak).j; durak = null; return }
  const t = pl.getCurrentTime?.() || kaldi, c = simdiki(bolum, t + .05);
  if (i >= 0 && W[i].c === c.c) return;
  i = (c.l.filter(x => x.ana && x.t <= t + .1).at(-1) || acilis(c)).j;
}
function durumDegisti({ data }) {
  if (data === 1) {
    gecis = false; oynuyor = true; kusur(); clearInterval(saat); saat = setInterval(tik, 80); altyaziAc();
    if (!dinleme) { basladi = izlendi = true; kapat() }
  }
  if (data === 2 || data === 0) {
    if (gecis) return;
    oynuyor = false; clearInterval(saat);
    if (!dinleme && !atla) disarida = disi(pl.getCurrentTime?.() || 0);
    if (dinleme) { dinleme = null; pl.seekTo(kaldi, true) } // tek cümle dinlendi: sahne kaldığı yere dönsün
    else if (atla) atla = false;
    else if (disarida) kapat();
    else if (!FR) { duruncaSec(); ac() }
  }
  dugme();
}
// Otomatik altyazılı videolarda YouTube altyazıyı kendiliğinden açmıyor: ilk oynatmada Türkçeyi biz seçelim.
// Yalnız ilk sefer: kullanıcı altyazıyı sonra kapatırsa yeniden açmayalım
let altyaziBakildi = false;
function altyaziAc() {
  if (altyaziBakildi || FR) return; altyaziBakildi = true; hiz(); // yeni videoda hız da sıfırlanıyor
  // cümlenin sırasını altyazı gösteriyor: rahat okunsun diye büyüt (küçük oynatıcıda en büyük boy)
  const boy = document.querySelector('.ekran').offsetWidth < 620 ? 3 : 2;
  for (const ms of [300, 1600, 3200]) setTimeout(() => { try { if (!pl.getOption?.('captions', 'track')?.languageCode) { pl.loadModule?.('captions'); pl.setOption?.('captions', 'track', { languageCode: 'tr' }) } pl.setOption?.('captions', 'fontSize', boy) } catch { } }, ms);
}
const hiz = () => { if (hazir) pl.setPlaybackRate?.(ayar.yavas ? .75 : 1) };

// YouTube açılmadıysa ya da hata verdiyse sayfa takılmasın: açıklamalar videosuz da okunur, düğme yeniden dener
const kusur = m => { $('kusur').textContent = m || ''; $('kusur').hidden = !m };
setTimeout(() => { if (!hazir) kusur('YouTube пока не открылся. Слова сцены можно разбирать и без видео.') }, 12000);
function hata() {
  kusur('YouTube сейчас не показывает это видео. Нажми ещё раз или разбирай слова без него.');
  yuklu = ''; gecis = oynuyor = atla = false; dinleme = null; clearInterval(saat); ac(); dugme();
}
window.onYouTubeIframeAPIReady = () => {
  pl = new YT.Player('video', { host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: P[0].video,
    playerVars: { start: Math.floor(P[0].bas), cc_load_policy: 1, cc_lang_pref: 'tr', hl: 'ru', rel: 0, playsinline: 1, fs: 0, iv_load_policy: 3, origin: location.origin },
    events: { onReady: () => { hazir = true; kusur(); hiz(); dugme(); if (P[bolum].video !== yuklu) konumla(bolum, kaldi, false); for (const b of hepsi('.dinle')) b.disabled = false }, onStateChange: durumDegisti,
      onError: hata } });
};

// telefonda uzun kelime listesi kapalı başlar
$('sozlukAc')?.addEventListener('click', e => { $('sozluk').classList.add('acik'); e.currentTarget.remove() });

// ---- собери слово
const Q = (l => { const n = Math.min(12, l.length); return l.filter((_, x) => Math.floor(x * n / l.length) !== Math.floor((x - 1) * n / l.length)) })(K.filter(k => k.y)); // en çok 12 kelime, sahneye yayılmış
let q = 0, taslar = [], secim = [];
const birlesik = () => secim.map(n => taslar[n].h).join('');
function kar(a) { for (let n = a.length - 1; n > 0; n--) { const m = Math.floor(Math.random() * (n + 1)); [a[n], a[m]] = [a[m], a[n]] } return a }
function yeniSoru() {
  secim = [];
  if (q < Q.length) do taslar = kar([...Q[q].p.map(p => ({ h: p[0] })), { h: Q[q].y, yanlis: true }]); while (taslar.map(t => t.h).join('').startsWith(Q[q].w));
  cizOyun();
}
function cizOyun(mesaj, titre) {
  const ic = $('oyunIc'), k = Q[q];
  if (!k) {
    ic.replaceChildren(h('p', { class: 'soru' }, `Готово: собрано слов: ${Q.length} из ${Q.length}.`), h('div', { class: 'oyunDugme' }, h('button', { type: 'button', onclick: () => kaydir($('odev')) }, 'К домашнему заданию'), h('button', { type: 'button', onclick: () => { q = 0; yeniSoru() } }, 'Собрать ещё раз')));
    return;
  }
  const tamam = birlesik() === k.w, boy = sigdir(k.w, Math.min(ic.clientWidth, 1100) * .88, dar.matches ? 64 : 96);
  const yuva = h('div', { class: 'yuva', lang: 'tr', style: `--boy:${boy}px` }, secim.length ? secim.map((n, s) => tamam ? h('span', {}, taslar[n].h) : h('button', { type: 'button', 'aria-label': 'Убрать ' + taslar[n].h, onclick: () => { secim.splice(s, 1); cizOyun() } }, taslar[n].h)) : h('span', { class: 'bos', lang: 'ru' }, 'Нажимай на части по порядку'));
  ic.replaceChildren(h('p', { class: 'sayi' }, `${q + 1} из ${Q.length}`), h('p', { class: 'soru' }, k.ru), yuva,
    h('div', { class: 'taslar', lang: 'tr' }, taslar.map((t, n) => h('button', { type: 'button', disabled: tamam || secim.includes(n), onclick: () => koy(n) }, t.h))),
    h('p', { class: 'geri', role: 'status' }, tamam ? 'Верно! ' + k.ses : mesaj || ''),
    h('div', { class: 'oyunDugme' }, tamam && [h('button', { type: 'button', onclick: () => { q++; yeniSoru() } }, q < Q.length - 1 ? 'Следующее слово' : 'Закончить'), h('button', { type: 'button', onclick: () => { sec(k.j); kaydir($('sahne')) } }, FR ? 'Открыть объяснение' : 'Посмотреть в сцене')]));
  if (sakin) return;
  if (tamam) yuva.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' });
  if (titre) yuva.animate([0, -9, 8, -5, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380 });
}
function koy(n) {
  const k = Q[q];
  secim.push(n);
  if (secim.length < k.p.length || birlesik() === k.w) { cizOyun(); return }
  const tuzak = secim.some(x => taslar[x].yanlis);
  cizOyun(tuzak ? 'Почти. ' + k.ses : 'Части верные, но порядок другой. Нажми на лишнюю, чтобы убрать.', true);
}

// ---- düğmeler, kısayollar, kaydırma
const yanCumle = n => cumleAc(C[(i < 0 ? 0 : W[i].c) + n]);
for (const b of hepsi('[data-is]')) b.onclick = { oynat, bastan, geri: () => yanCumle(-1), ileri: () => yanCumle(1) }[b.dataset.is];
for (const b of hepsi('.cubuk [data-is=geri]')) b.append(cizim(SOL));
for (const b of hepsi('.cubuk [data-is=ileri]')) b.append(cizim(SAG));
for (const [id, ad] of [['oto', 'oto'], ['yavas', 'yavas']]) { $(id).checked = ayar[ad]; $(id).onchange = e => { ayar[ad] = e.target.checked; durdugu = null; hiz(); try { localStorage.setItem(KAYIT, JSON.stringify(ayar)) } catch { } } }
for (const b of hepsi('[data-w]')) b.onclick = () => { sec(bul(b.dataset.w)); kaydir($('sahne')) };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  // yalnız sahne ekrandayken: aşağıda ödev yazarken ok tuşları sahneye gitmesin
  if (e.target.closest?.('input,textarea,select') || $('ilk').getBoundingClientRect().bottom < innerHeight * .4) return;
  if (e.key === ' ' && !e.target.closest?.('button,a,label')) { e.preventDefault(); oynat() }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') yanCumle(e.key === 'ArrowRight' ? 1 : -1);
});
let bx = 0, by = 0;
$('kagit').addEventListener('touchstart', e => { bx = e.touches[0].clientX; by = e.touches[0].clientY }, { passive: true });
$('kagit').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - bx, dy = e.changedTouches[0].clientY - by; if (Math.abs(dx) > 60 && Math.abs(dy) < 45) yanCumle(dx < 0 ? 1 : -1) }, { passive: true });
// YouTube kuralı: oynatıcı görünmüyorken çalmaya devam etmesin
new IntersectionObserver(([g]) => { if (oynuyor && g.intersectionRatio < .5) pl.pauseVideo() }, { threshold: [0, .25, .5, .75] }).observe($('film'));
// sol sütun ekrandan uzunsa, kaydırınca alt kısmı da görünsün
const salon = document.querySelector('.salon');
const yapistir = () => { salon.style.top = Math.min(0, innerHeight - salon.offsetHeight) + 'px' };
new ResizeObserver(yapistir).observe(salon); addEventListener('resize', yapistir);
if (FR) for (const a of hepsi('.anahtar')) a.hidden = true;
let gec = 0;
addEventListener('resize', () => { clearTimeout(gec); gec = setTimeout(() => { $('ilk').classList.contains('durdu') ? cizKagit(false) : cizCanli(); cizOyun() }, 120) });

cizBolumler();
// başka sayfadan gelen bağlantı: adresin sonundaki #kelime o kelimeyi açar
const adres = () => { let w = ''; try { w = decodeURIComponent(location.hash.slice(1)) } catch { } return bul(w) };
addEventListener('hashchange', () => { const n = adres(); if (n >= 0) { sec(n); kaydir($('sahne')) } });
document.fonts.load(YAZI, 'ığşçöüİâ' + K.map(k => k.w).join('')).finally(() => {
  const n = adres(); cizCanli(); ac(); ornek(); dugme(); yeniSoru();
  if (n < 0) return;
  sec(n);
  // yazı tipi ve resimler yüklenirken yer kayıyor: kullanıcı elini sürmedikçe sahneye yeniden hizala
  let dokundu = false; for (const o of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(o, () => { dokundu = true }, { once: true, passive: true });
  const hizala = () => { if (!dokundu) $('sahne').scrollIntoView({ behavior: 'auto' }) };
  setTimeout(hizala, 80); document.fonts.ready.then(() => setTimeout(hizala, 60));
  const g = new ResizeObserver(hizala); g.observe(document.querySelector('.kart0')); setTimeout(() => g.disconnect(), 6000); // üstteki kartın boyu değişirse
  if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(hizala, 60), { once: true });
});
// üstteki karttaki düğme: sahneye in ve başlat
document.querySelector('[data-git]')?.addEventListener('click', e => { e.preventDefault(); kaydir($('sahne')); if (hazir && !oynuyor) oynat() });
})();
