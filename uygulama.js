'use strict';
// Sahne oynarken sağda söylenen kelime görünür; video durunca kelime parçalarına ayrılır, cümlenin bütün kelimeleri üstte durur.
// Veri: veri/<dizi>.js (ana kelimeler, cümleler, sahnenin küçük kelimeleri) ve veri/sozluk.js (ortak küçük kelimeler)
// fragman: altyazısız video, kelimelerin zamanı yok, sağdaki kâğıt hep açık kalır
(() => {
const S = window.SAHNE, K = S.kelimeler, $ = i => document.getElementById(i), hepsi = s => document.querySelectorAll(s);
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches, dar = matchMedia('(max-width: 940px)');
// küçük kelimelerin parçaları kısa yazılır: "gel=приходить;gelmek|+di=уже, точно;-di|*m=я"  (~ türetme eki, + ek, * kişi, . bağlayan harf)
const TUR = { '~': 'turet', '+': 'ek', '*': 'kisi', '.': 'bag' };
const parcala = (w, s) => !s ? [[w, 'kok', '', '']] : s.split('|').map(x => { const t = TUR[x[0]] || 'kok', y = t === 'kok' ? x : x.slice(1), n = y.indexOf('='), [anlam, not = ''] = y.slice(n + 1).split(';'); return [y.slice(0, n), t, anlam, not] });
// C: cümleler, her birinin l listesinde bütün kelimeleri. W: hepsi sırayla; ana kelimeler önce, küçükler alfabe sırasıyla
const C = S.cumleler.map(([b, s, kim, ana, az], c) => ({ b, s, c, l: [
  ...ana.map(n => Object.assign(K[n], { c, ana: true })),
  ...(az ? az.split('|') : []).map(w => {
    const a = K.find(k => k.w === w); if (a) return { ...a, kim, c, ana: false, dinle: [b, s] }; // ana kelime başka cümlede yine geçiyor
    const [ru, p, not] = S.sozluk?.[w] || window.SOZLUK[w]; return { w, ru, p: parcala(w, p), not, kim, c, kucuk: true, dinle: [b, s] };
  })] }));
const W = C.flatMap(c => c.l); W.forEach((x, j) => { x.j = j });
const ekli = k => k.p.filter(x => x[1] !== 'kok').length; // kaç eki var
const acilis = c => c.l.find(x => x.ana) || [...c.l].sort((a, b) => ekli(b) - ekli(a) || b.w.length - a.w.length)[0]; // cümle açılınca ilk gösterilecek kelime
const onceki = j => { for (let x = j - 1; x >= 0; x--) if (W[x].ana) return x; return -1 }, sonraki = j => W.findIndex((x, n) => n > j && x.ana);
const bul = w => { const a = W.find(x => x.w === w && x.ana) || W.find(x => x.w === w); return a ? a.j : -1 };
const KAYIT = 'turkford-ayar', FR = !!S.fragman;
// oynarken hangi saniyede hangi kelime belirir; ana kelimesi olmayan cümlede küçük kelimelerden biri
const Z = FR ? [] : [...K.map(k => ({ t: k.t, j: k.j })), ...C.filter(c => !c.l.some(x => x.ana)).map(c => ({ t: c.b + .15, j: acilis(c).j }))].sort((a, b) => a.t - b.t);
let ayar = { oto: false, yavas: false };
try { ayar = { ...ayar, ...JSON.parse(localStorage.getItem(KAYIT) || '{}') } } catch { }

let pl = null, hazir = false, basladi = false, izlendi = false, oynuyor = false, bitti = false;
let i = K[S.ilk].j;       // gösterilen kelime (W içindeki yeri); -1: henüz kelime söylenmedi
let kaldi = S.bas;        // sahnenin kaldığı saniye; tek kelime dinlemek bunu değiştirmez
let dinleme = null;       // [başlangıç, bitiş]: yalnız bu aralık çalınıyor
let durdugu = null, durak = null; // "по фразам": en son hangi cümlede durduk, hangi cümleyi açacağız
let atla = false, saat = 0, disarida = false;
const ss = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'), ARALIK = ss(S.bas) + '–' + ss(S.son);
// sahnenin dışı: 0 reklam ya da yükleme demek, onu sayma
const disi = t => !FR && t > 1 && (t < S.bas - 2 || t > S.son + 1.5);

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
function sigdir(metin, en, enBuyuk) { olcek.font = YAZI; return Math.max(24, Math.min(enBuyuk, en / (olcek.measureText(metin).width - metin.length * 4.5 + 3) * 96)) }
function icEn(e) { const s = getComputedStyle(e); return e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) }
function buyuk(k, renkli) {
  const e = h('div', { class: 'kelime', lang: 'tr', role: 'heading', 'aria-level': 2, 'aria-label': k.w }, renkli ? k.p.map(([harf, tur]) => h('span', { class: tur, style: harf[0] === ' ' ? 'margin-left:.25em' : null }, harf.trim())) : k.w);
  e.style.fontSize = sigdir(k.w, icEn($('kagit')) * (renkli && k.p.length > 1 && dar.matches ? innerWidth < 350 ? .76 : .84 : 1), dar.matches ? 64 : innerWidth >= 1700 ? 96 : 80) + 'px';
  return e;
}

function cizCanli() {
  $('canli').setAttribute('aria-hidden', String(!disarida));
  if (disarida) {
    $('canli').replaceChildren(h('p', { class: 'dinliyoruz' }, 'Здесь объяснений нет.'), h('p', { class: 'ceviri' }, `Они есть только для отрывка ${ARALIK}.`), h('button', { class: 'tus', type: 'button', onclick: bastan }, 'Вернуться к отрывку'));
    return;
  }
  const durdur = h('p', { class: 'durdur' }, h('i', {}), 'Поставь на паузу, чтобы разобрать каждое слово');
  const ipucu = dar.matches ? '' : h('p', { class: 'ipucu' }, 'Пробел: пауза. Стрелки: другое слово.');
  if (i < 0) { $('canli').replaceChildren(h('p', { class: 'dinliyoruz' }, 'Слушай. Слова сцены появятся здесь.'), durdur, ipucu); return }
  const k = W[i];
  $('canli').replaceChildren(h('div', { class: 'ust' }, h('p', { class: 'kim' }, k.kim)), buyuk(k, false), h('p', { class: 'ceviri' }, k.ru), durdur, ipucu);
}
function cizKagit(oynat) {
  const k = W[i], kelime = buyuk(k, true), satirlar = h('div', { class: 'satirlar' }), o = S.kisi[k.kim], grup = C[k.c].l, geri = onceki(i), ileri = sonraki(i);
  const odak = $('kagit').contains(document.activeElement) ? document.activeElement.dataset.od : null;
  const ust = h('div', { class: 'ust' }, h('p', { class: 'kim' }, k.kim),
    !FR && h('button', { class: 'dinle', type: 'button', 'data-od': 'dinle', onclick: dinle, disabled: !hazir }, cizim(SES), 'Послушать'),
    h('button', { class: 'yuv', type: 'button', 'data-od': 'geri', 'aria-label': 'Предыдущее слово', onclick: () => sec(geri), disabled: geri < 0 }, cizim(SOL)),
    h('button', { class: 'yuv', type: 'button', 'data-od': 'ileri', 'aria-label': 'Следующее слово', onclick: () => sec(ileri), disabled: ileri < 0 }, cizim(SAG)));
  const son = bitti && !FR && h('div', { class: 'bitti' }, h('p', {}, 'Сцена закончилась. Теперь собери её слова из частей.'), h('button', { class: 'tus', type: 'button', onclick: () => $('oyun').scrollIntoView({ behavior: sakin ? 'auto' : 'smooth' }) }, 'Собрать слова'));
  const fraz = grup.length > 1 && h('div', { class: 'fraz', role: 'group', 'aria-label': 'Все слова этой фразы' }, h('small', {}, FR ? 'Слова:' : 'Слова фразы:'), grup.map(x => h('button', { type: 'button', lang: 'tr', class: x.kucuk ? 'az' : null, 'data-od': 'f' + x.j, 'aria-pressed': String(x.j === i), onclick: () => sec(x.j) }, x.w)));
  const alt = [h('p', { class: 'toplam' }, k.ru),
    ...(k.kucuk ? [h('p', { class: 'neden' }, k.not)] : [
      h('h3', {}, o ? `Почему ${o} говорит именно так?` : 'Почему сказано именно так?'), h('p', { class: 'neden' }, k.neden),
      h('h3', {}, 'Если сказать иначе'), h('ul', { class: 'baska' }, k.baska.map(([w, a]) => h('li', {}, h('b', { lang: 'tr' }, w), h('span', {}, a)))),
      h('h3', {}, 'Звуки'), h('p', { class: 'ses' }, k.ses)]),
    ileri >= 0 && h('button', { class: 'gec', type: 'button', onclick: () => sec(ileri) }, 'Дальше:', h('b', { lang: 'tr' }, W[ileri].w))].filter(Boolean);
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
  if (!oynat || sakin) return;
  parca.forEach(({ r, harfEl, anlamEl }, n) => {
    const gec = 200 + n * 110;
    harfEl.animate([{ transform: `translateY(${kelime.offsetTop - r.offsetTop}px)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: gec, easing: 'cubic-bezier(.22,.9,.24,1)', fill: 'backwards' });
    anlamEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: gec + 340, fill: 'backwards' });
  });
  const bekle = parca.length ? 340 + parca.length * 110 : 60;
  alt.forEach((e, n) => e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: bekle + n * 35, easing: 'ease-out', fill: 'backwards' }));
}
function cizSerit() {
  // senaryo gibi: her konuşma kendi satırında, solda konuşanın adı. Burada yalnız ana kelimeler; hepsi aşağıdaki listede
  const turlar = [];
  for (const k of K) { if (turlar.at(-1)?.kim !== k.kim) turlar.push({ kim: k.kim, k: [] }); turlar.at(-1).k.push(k) }
  $('serit').replaceChildren(...turlar.map(t => h('div', { class: 'tur' }, h('small', {}, t.kim), h('div', {}, t.k.map(k => h('button', { type: 'button', lang: 'tr', 'data-j': k.j, onclick: () => sec(k.j) }, k.w))))),
    h('button', { class: 'tumu', type: 'button', onclick: () => kaydir($('sozluk')) }, `Все слова ${FR ? 'на этой странице' : 'сцены'}: ${new Set(W.map(x => x.w)).size}`));
}
const isaretle = () => { const j = i < 0 ? -1 : W[i].kucuk ? -1 : bul(W[i].w); for (const x of hepsi('#serit [data-j]')) x.setAttribute('aria-current', +x.dataset.j === j); for (const x of hepsi('#sozluk [data-w]')) x.setAttribute('aria-current', i >= 0 && x.dataset.w === W[i].w) };
function dugme() {
  for (const b of hepsi('[data-is=oynat]')) { b.disabled = !hazir; b.textContent = oynuyor && !dinleme ? 'Пауза' : bitti ? 'Смотреть ещё раз' : izlendi ? 'Дальше' : FR ? 'Смотреть трейлер' : 'Смотреть сцену' }
  for (const b of hepsi('[data-is=bastan]')) b.hidden = !izlendi;
  for (const b of hepsi('[data-is=geri]')) b.disabled = onceki(i) < 0;
  for (const b of hepsi('[data-is=ileri]')) b.disabled = sonraki(i) < 0;
  document.body.classList.toggle('dinliyor', !!dinleme);
}
const kaydir = (e, blok) => e.scrollIntoView({ behavior: sakin ? 'auto' : 'smooth', block: blok || 'start' });
// yeni kelime ekranın dışında kaldıysa başına git (telefonda: üstte sabit duran videonun hemen altına)
function kelimeyeGit() {
  const r = $('kagit').querySelector('.kelime').getBoundingClientRect(), ust = dar.matches ? $('film').offsetHeight : 0;
  if (r.top >= ust && r.top < innerHeight - 140) return;
  scrollTo({ top: $('sag').getBoundingClientRect().top + scrollY - ust, behavior: sakin ? 'auto' : 'smooth' });
}

// ---- hareketler
function ac(oynat = true) { if (i < 0) i = acilis(C[0]).j; cizKagit(oynat); $('ilk').classList.add('durdu'); isaretle() }
function kapat() { if (FR) return; cizCanli(); $('ilk').classList.remove('durdu'); isaretle() }
function sec(n) {
  if (!(n >= 0 && n < W.length)) return;
  const ayniCumle = FR || (!oynuyor && i >= 0 && W[n].c === W[i].c);
  i = n; if (!FR) { dinleme = null; bitti = false } disarida = false;
  if (!ayniCumle) { // başka cümle: video da o ana gitsin
    kaldi = C[W[n].c].b; durdugu = null; ilerlet(kaldi);
    if (basladi) { if (oynuyor) { atla = true; pl.pauseVideo() } pl.seekTo(kaldi, true) }
  }
  ac(); dugme(); kelimeyeGit();
}
function dinle() {
  if (!hazir) return;
  if (oynuyor && dinleme) { pl.pauseVideo(); return }
  dinleme = W[i].dinle; basladi = true;
  pl.seekTo(dinleme[0], true); pl.playVideo(); dugme();
}
function oynat() {
  if (!hazir) return;
  if (oynuyor && !dinleme) { pl.pauseVideo(); return }
  dinleme = null; disarida = false;
  if (bitti || kaldi >= S.son - .4) { kaldi = S.bas; bitti = false; durdugu = null }
  if (!FR && kaldi < Z[0].t) i = -1;
  if (!basladi || Math.abs((pl.getCurrentTime?.() || 0) - kaldi) > .35) pl.seekTo(kaldi, true);
  basladi = izlendi = true;
  pl.playVideo(); kapat(); dugme();
  if (dar.matches) kaydir($('film'));
}
function bastan() { disarida = false; kaldi = S.bas; bitti = false; durdugu = null; dinleme = null; if (oynuyor) { pl.seekTo(kaldi, true); if (!FR) i = -1; kapat() } else oynat() }
const ilerlet = t => { $('ilerleme').style.width = Math.max(0, Math.min(1, (t - S.bas) / (S.son - S.bas))) * 100 + '%' };

function tik() {
  const t = pl.getCurrentTime?.() || 0;
  if (!oynuyor || (t <= 1 && S.bas > 1)) return; // reklam ya da yükleme
  if (dinleme) { if (t >= dinleme[1]) pl.pauseVideo(); return }
  const d = disi(t);
  if (d !== disarida) { disarida = d; kapat() }
  if (disarida) return;
  kaldi = t; ilerlet(t);
  if (t >= S.son && !bitti) { bitti = true; if (ayar.oto && durdugu !== C.at(-1)) durak = durdugu = C.at(-1); pl.pauseVideo(); return } // yavaş cihazda son cümlenin sonu kaçarsa
  if (ayar.oto && !FR) {
    let c = null; for (const x of C) if (t >= x.s && t < x.s + .9) c = x;
    if (c && c !== durdugu) { durdugu = c; durak = c; if (c === C.at(-1)) bitti = true; pl.pauseVideo(); return }
  }
  let n = -1;
  for (const z of Z) if (z.t <= t + .1) n = z.j;
  if (n >= 0 && n !== i) { i = n; cizCanli(); isaretle(); dugme(); if (!sakin) $('canli').querySelector('.kelime')?.animate([{ opacity: 0, transform: 'translateY(.18em)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' }) }
}
// durunca: o anda söylenen cümle açılsın, içinde en son söylenen ana kelime seçili olsun
function duruncaSec() {
  if (durak) { i = acilis(durak).j; durak = null; return }
  const t = pl.getCurrentTime?.() || kaldi; let c = C[0]; for (const x of C) if (x.b <= t + .05) c = x;
  if (i >= 0 && W[i].c === c.c) return;
  const soylenen = c.l.filter(x => x.ana && x.t <= t + .1).at(-1); i = (soylenen || acilis(c)).j;
}
function durumDegisti({ data }) {
  if (data === 1) {
    oynuyor = true; clearInterval(saat); saat = setInterval(tik, 80); altyaziAc();
    if (!dinleme) { basladi = izlendi = true; if (!FR && (pl.getCurrentTime?.() || 0) < Z[0].t) i = -1; kapat() }
  }
  if (data === 2 || data === 0) {
    oynuyor = false; clearInterval(saat);
    if (!dinleme && !atla) disarida = disi(pl.getCurrentTime?.() || 0);
    if (dinleme) { dinleme = null; pl.seekTo(kaldi, true) } // tek kelime dinlendi: sahne kaldığı yere dönsün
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
  if (altyaziBakildi || FR) return; altyaziBakildi = true;
  for (const ms of [300, 1600]) setTimeout(() => { try { if (pl.getOption?.('captions', 'track')?.languageCode) return; pl.loadModule?.('captions'); pl.setOption?.('captions', 'track', { languageCode: 'tr' }) } catch { } }, ms);
}
const hiz = () => { if (hazir) pl.setPlaybackRate?.(ayar.yavas ? .75 : 1) };

window.onYouTubeIframeAPIReady = () => {
  pl = new YT.Player('video', { host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%', videoId: S.video,
    playerVars: { start: S.bas, cc_load_policy: 1, cc_lang_pref: 'tr', hl: 'ru', rel: 0, playsinline: 1, fs: 0, iv_load_policy: 3, origin: location.origin },
    events: { onReady: () => { hazir = true; hiz(); dugme(); for (const b of hepsi('.dinle')) b.disabled = false }, onStateChange: durumDegisti,
      onError: () => { $('kusur').textContent = 'YouTube сейчас не показывает это видео. Слова сцены можно открыть и без него.'; $('kusur').hidden = false } } });
};

// telefonda uzun kelime listesi kapalı başlar
$('sozlukAc')?.addEventListener('click', e => { $('sozluk').classList.add('acik'); e.currentTarget.remove() });

// ---- собери слово
const Q = K.filter(k => k.y);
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
for (const b of hepsi('[data-is]')) b.onclick = { oynat, bastan, geri: () => sec(onceki(i)), ileri: () => sec(sonraki(i)) }[b.dataset.is];
for (const b of hepsi('.cubuk [data-is=geri]')) b.append(cizim(SOL));
for (const b of hepsi('.cubuk [data-is=ileri]')) b.append(cizim(SAG));
for (const [id, ad] of [['oto', 'oto'], ['yavas', 'yavas']]) { $(id).checked = ayar[ad]; $(id).onchange = e => { ayar[ad] = e.target.checked; durdugu = null; hiz(); try { localStorage.setItem(KAYIT, JSON.stringify(ayar)) } catch { } } }
for (const b of hepsi('[data-w]')) b.onclick = () => { sec(bul(b.dataset.w)); kaydir($('sahne')) };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  // yalnız sahne ekrandayken: aşağıda ödev yazarken ok tuşları sahneye gitmesin
  if (e.target.closest?.('input,textarea,select') || $('ilk').getBoundingClientRect().bottom < innerHeight * .4) return;
  if (e.key === ' ' && !e.target.closest?.('button,a,label')) { e.preventDefault(); oynat() }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') sec(e.key === 'ArrowRight' ? sonraki(i) : onceki(i));
});
let bx = 0, by = 0;
$('kagit').addEventListener('touchstart', e => { bx = e.touches[0].clientX; by = e.touches[0].clientY }, { passive: true });
$('kagit').addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - bx, dy = e.changedTouches[0].clientY - by; if (Math.abs(dx) > 60 && Math.abs(dy) < 45) sec(dx < 0 ? sonraki(i) : onceki(i)) }, { passive: true });
// YouTube kuralı: oynatıcı görünmüyorken çalmaya devam etmesin
new IntersectionObserver(([g]) => { if (oynuyor && g.intersectionRatio < .5) pl.pauseVideo() }, { threshold: [0, .25, .5, .75] }).observe($('film'));
// sol sütun ekrandan uzunsa, kaydırınca alt kısmı da görünsün
const salon = document.querySelector('.salon');
const yapistir = () => { salon.style.top = Math.min(0, innerHeight - salon.offsetHeight) + 'px' };
new ResizeObserver(yapistir).observe(salon); addEventListener('resize', yapistir);
if (FR) for (const a of hepsi('.anahtar')) a.hidden = true;
let gec = 0;
addEventListener('resize', () => { clearTimeout(gec); gec = setTimeout(() => { $('ilk').classList.contains('durdu') ? cizKagit(false) : cizCanli(); cizOyun() }, 120) });

cizSerit();
// başka sayfadan gelen bağlantı: adresin sonundaki #kelime o kelimeyi açar
const adres = () => { let w = ''; try { w = decodeURIComponent(location.hash.slice(1)) } catch { } return bul(w) };
addEventListener('hashchange', () => { const n = adres(); if (n >= 0) { sec(n); kaydir($('sahne')) } });
document.fonts.load(YAZI, 'ığşçöüİâ' + K.map(k => k.w).join('')).finally(() => {
  const n = adres(); cizCanli(); ac(); dugme(); yeniSoru();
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
