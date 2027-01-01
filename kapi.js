'use strict';
// Şifre kapısı. Sayfanın içeriği (kelimeler, açıklamalar, ödev) şifrelenmiş durur; doğru şifre girilince bu cihazda çözülür.
// Şifre hiçbir yere gönderilmez. Bir kez girilince cihaz hatırlar. Şifreyi değiştirmek: yapim/sifrele.mjs
(() => {
const P = window.KILIT, $ = i => document.getElementById(i), AD = 'turkford-anahtar';
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), yaz64 = b => btoa(String.fromCharCode(...b));
const depo = f => { for (const d of ['localStorage', 'sessionStorage']) try { const v = f(window[d]); if (v !== null) return v } catch { } return null };
async function ac(ham) {
  const k = await crypto.subtle.importKey('raw', ham, 'AES-GCM', false, ['decrypt']);
  const html = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(P.iv) }, k, b64(P.veri)));
  // tarayıcı bu sayfayı okumayı bitirmeden yazılırsa içerik şifre sayfasının İÇİNE eklenir; önce bitmesini bekle
  if (document.readyState === 'loading') await new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true }));
  await new Promise(r => setTimeout(r));
  document.open();
  if (document.documentElement) { // yine de temizlenmediyse tam yüklenince bir daha
    if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true }));
    await new Promise(r => setTimeout(r)); document.open();
  }
  document.write(html); document.close();
}
const duzelt = s => s.trim().toLowerCase().replace(/[\s_–—-]+/g, '-'); // büyük harf ya da boşlukla yazılsa da olsun
async function anahtar(s) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(duzelt(s)), 'PBKDF2', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(P.tuz), iterations: P.tur }, k, 256));
}
const goster = m => { $('kapiForm').hidden = false; $('kapiHata').textContent = m || ''; $('kapiSifre').focus({ preventScroll: true }) };
(async () => {
  if (!window.crypto?.subtle) return goster('Этот браузер не может открыть страницу. Открой её в Chrome или Safari.');
  const k = depo(d => d.getItem(AD));
  if (!k) return goster();
  try { await ac(b64(k)) } catch { depo(d => d.removeItem(AD)); goster() } // şifre değişmiş
})();
$('kapiForm').addEventListener('submit', async e => {
  e.preventDefault(); const s = $('kapiSifre').value, b = $('kapiGir'); if (!s.trim() || b.disabled) return;
  if (/[а-яё]/i.test(s)) return goster('Пароль пишется латинскими буквами. Переключи клавиатуру.');
  b.disabled = true; b.textContent = 'Открываю…';
  const k = await anahtar(s);
  try { depo(d => { d.setItem(AD, yaz64(k)); return 1 }); await ac(k) }
  catch { depo(d => d.removeItem(AD)); b.disabled = false; b.textContent = 'Войти'; goster('Пароль не подошёл. Проверь и попробуй ещё раз.'); $('kapiSifre').select() }
});
})();
