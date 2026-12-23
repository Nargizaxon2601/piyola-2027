import { CONFIG } from './config.js';
import { SYMBOLS, byId } from './symbols.js';
import { play, mute, unlock } from './sound.js';
import { kunlik, fol, moslik, norm, hash, VAZIFA } from './content.js';

const $ = id => document.getElementById(id), app = $('app');
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const wait = ms => new Promise(r => setTimeout(r, ms));
let tg = null, S = null, screen = 'home', cur = null, run = 0, chaq = null;

// ---- saqlash ----
const KEY = 'piyola2027', blank = { name: '', got: {}, done: {}, log: [], days: [], best: {}, jim: false, kun: '', ulash: '', qabul: {}, ish: [], ishT: 0 };
let st = { ...blank };
try { st = { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
function save() {
  st.log = st.log.slice(-400);
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { }
  try { if (tg?.isVersionAtLeast?.('6.9')) tg.CloudStorage.setItem(KEY, JSON.stringify({ name: st.name, got: st.got, days: st.days.slice(-60), best: st.best })); } catch { }
}
const add = (n, p) => { n = (n || st.name || '').trim(); if (n && p > 0) st.log.push({ n, p, t: Date.now() }); };
const buzz = k => { try { tg ? tg.HapticFeedback.impactOccurred(k || 'light') : navigator.vibrate?.(k === 'heavy' ? 40 : 12); } catch { } };
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); }

// ---- naqshlar ----
const fl = (x, y, r, c, m) => [0, 1, 2, 3, 4].map(i => `<ellipse cx="${x}" cy="${y - r * .58}" rx="${r * .4}" ry="${r * .56}" fill="${c}" stroke="#7a2f45" stroke-width=".8" transform="rotate(${i * 72} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .27}" fill="${m}"/>`;
const lf = (x, y, a, s = 1, c = '#3f8f9e') => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="M0 0C6-9 18-9 26 0C18 9 6 9 0 0Z" fill="${c}"/>`;
const TILE = `<rect width="120" height="120" fill="#10295c"/><g fill="none" stroke="#c99a40" stroke-width="2"><path d="M0 60C20 20 50 20 60 60S100 100 120 60"/><path d="M60 0C90 14 92 40 60 60S30 106 60 120"/></g>${lf(24, 32, -30, .8)}${lf(78, 90, 20, .8)}${lf(84, 28, 60, .8, '#5b9b6a')}${lf(38, 92, 150, .8, '#5b9b6a')}${lf(8, 74, 50, .7)}${lf(104, 48, -60, .7)}${fl(60, 60, 19, '#ef9fae', '#f4c84f')}${fl(0, 0, 17, '#e8745f', '#f4c84f')}${fl(120, 0, 17, '#e8745f', '#f4c84f')}${fl(0, 120, 17, '#e8745f', '#f4c84f')}${fl(120, 120, 17, '#e8745f', '#f4c84f')}${fl(98, 98, 9, '#fbe6d0', '#d8453d')}${fl(22, 100, 8, '#9cc9f0', '#f4c84f')}`;
document.querySelectorAll('.orn').forEach(o => o.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">${TILE}</svg>`)}")`);
const A = 'V178C382 140 372 116 346 104C330 97 316 98 300 84C280 66 250 70 232 48C218 34 206 26 200 8C194 26 182 34 168 48C150 70 120 66 100 84C84 98 70 97 54 104C28 116 18 140 18 178V';
$('arch').innerHTML = `<svg viewBox="0 0 400 330" aria-hidden="true"><defs><pattern id="t" width="96" height="96" patternUnits="userSpaceOnUse" viewBox="0 0 120 120">${TILE}</pattern></defs><path d="M0 0H400V330H382${A}330H0Z" fill="url(#t)"/><path d="M382 330${A}330" fill="none" stroke="#5a3a10" stroke-width="9"/><path d="M382 330${A}330" fill="none" stroke="#f0c25a" stroke-width="4.5"/><g transform="translate(200 74)">${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a})" d="M0-5C-8-14-6-22 0-30C6-22 8-14 0-5Z" fill="none" stroke="#f0c25a" stroke-width="2.4"/>`).join('')}<circle r="4" fill="#f0c25a"/></g></svg>`;

// ---- menyu ----
const NAV = [['home', 'O‘yin', 'M3 9h15a0 0 0 0 1 0 0c3 0 4 2 4 3.500S20 16 17 16c-1 2-3 4-5 4H9c-4 0-6-5-6-11zm14.500 2l-.3 3c2 0 2.800-.6 2.800-1.500S19 11 17.500 11zM7 2c2 2-1 3 0 5M12 2c2 2-1 3 0 5'], ['belgi', 'Belgilar', 'M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z'], ['friends', 'Do‘stlik', 'M8 4a3.800 3.800 0 1 0 0 7.600A3.800 3.800 0 0 0 8 4zm8.500 1.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM1 20c0-4.500 3-7 7-7s7 2.500 7 7zm15.500 0c0-2.800-.8-4.800-2.200-6.300 4.500-1.600 8.700.9 8.700 6.300z'], ['tasks', 'Vazifalar', 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm5.800 13.500L18 9.300 16.400 7.700l-5.600 5.600-2.900-2.900L6.300 12z'], ['rank', 'Reyting', 'M4 18L2 7l5.500 4L12 4l4.500 7L22 7l-2 11zM4 20h16v2H4z']];
$('nav').innerHTML = NAV.map(([k, n, d]) => `<button type="button" data-go="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>${n}</button>`).join('');
const TABS = NAV.map(n => n[0]), THREED = ['home', 'pour', 'stir', 'symbol', 'friends', 'catch', 'guess'];

function go(k) {
  run++; screen = k; app.dataset.s = k;
  document.querySelectorAll('.scr').forEach(s => { s.classList.toggle('on', s.dataset.n === k); s.inert = s.dataset.n !== k; });
  $('nav').classList.toggle('off', !TABS.includes(k));
  $('nav').querySelectorAll('button').forEach(b => b.dataset.go === k ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const back = !TABS.includes(k) && k !== 'pour'; $('back').classList.toggle('on', back); try { back ? tg?.BackButton.show() : tg?.BackButton.hide(); } catch { }
  if (S) { S.targets(false); if (THREED.includes(k)) { S.view(k); if (k === 'symbol' || k === 'guess') return; if (k !== 'stir') S.scatter(.6); } else S.stop(); }
  if (k === 'belgi') drawGrid(); if (k === 'tasks') drawTasks(); if (k === 'rank') drawRank();
  document.querySelector(`[data-n=${k}]`).scrollTop = 0;
}
document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { buzz(); play.tap(); go(b.dataset.go); if (b.dataset.go === 'catch') resetCatch(); if (b.dataset.go === 'guess') resetGuess(); } });
const goBack = () => { if (!$('modal').hidden) return void ($('modal').hidden = true); go(['catch', 'guess'].includes(screen) ? 'tasks' : 'home'); };
$('back').onclick = goBack;

// ---- asosiy o'yin ----
$('ism').value = st.name;
$('f').onsubmit = async e => {
  e.preventDefault(); const n = $('ism').value.trim();
  if (norm(n).length < 2) { $('err').textContent = 'Avval ismingizni yozing.'; $('ism').focus(); return; }
  $('err').textContent = ''; $('ism').blur(); st.name = n; save(); cur = fol(n);
  if (!S) { finish(); go('result'); return; }
  go('pour'); const id = run; S.setSymbol(cur.sym.id); play.pour(); await S.pour(); if (id !== run) return;
  prog = 0; last = null; $('bar').style.width = 0; document.querySelector('.hint').classList.remove('off'); go('stir');
};
let prog = 0, last = null, auto = 0; const NEED = 19;
function turn(d) {
  if (screen !== 'stir' || prog >= NEED) return; prog += Math.abs(d); S.stir(d); play.stir(Math.abs(d)); $('bar').style.width = Math.min(100, prog / NEED * 100) + '%';
  if (prog > 1.5) document.querySelector('.hint').classList.add('off'); if (prog >= NEED) reveal();
}
const ang = e => { const b = $('c').getBoundingClientRect(), [x, y] = S.center(); return Math.atan2(e.clientY - b.top - y, e.clientX - b.left - x); };
$('c').addEventListener('pointerdown', e => {
  if (!S) return; if (screen === 'stir') { last = ang(e); try { $('c').setPointerCapture(e.pointerId); } catch { } }
  if (screen === 'catch' && playing) { const b = $('c').getBoundingClientRect(), v = S.hit(e.clientX - b.left, e.clientY - b.top); if (v) { ball += v; $('cs').textContent = 'Ball: ' + ball; buzz(v > 1 ? 'heavy' : 'light'); play.pop(v > 1); } }
});
$('c').addEventListener('pointermove', e => { if (last === null || screen !== 'stir') return; const a = ang(e); let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; last = a; turn(d); });
for (const k of ['pointerup', 'pointercancel']) $('c').addEventListener(k, () => last = null);
$('auto').onclick = () => { clearInterval(auto); auto = setInterval(() => { if (screen !== 'stir') return clearInterval(auto); turn(.22); }, 30); };
async function reveal() {
  buzz('heavy'); const sec = document.querySelector('[data-n=symbol]'); sec.classList.remove('show'); $('plaque').textContent = cur.sym.nom; go('symbol'); const id = run;
  await S.reveal(); if (id !== run) return; buzz('heavy'); play.reveal(cur.sym.nodir); sec.classList.add('show'); const yangi = finish(); if (yangi) toast(cur.sym.nodir ? 'Nodir belgi: Oltin Toj!' : 'Kolleksiyangizga yangi belgi qo‘shildi!');
}
function finish() {
  const k = norm(cur.name), id = cur.sym.id, yangi = !st.got[id];
  if (!st.done[k]) { st.done[k] = 1; st.got[id] = (st.got[id] || 0) + 1; add(cur.name, cur.sym.nodir ? 50 : 20); } else st.got[id] = st.got[id] || 1;
  if (chaq && norm(chaq.n) !== k && !st.qabul[norm(chaq.n)]) { st.qabul[norm(chaq.n)] = 1; add(cur.name, 10); }
  save(); drawPaper(); return yangi;
}
$('read').onclick = () => go('result');
const IC = {
  dost: '<svg viewBox="0 0 34 34"><g fill="#a5672a"><circle cx="12" cy="11" r="6"/><path d="M1 30c0-8 4-12 11-12s11 4 11 12z"/></g><g fill="#d79a4c"><circle cx="24" cy="13" r="5"/><path d="M17 30c0-7 2-10 7-10s9 3 9 10z"/></g></svg>',
  oy: '<svg viewBox="0 0 34 34"><rect x="3" y="6" width="28" height="25" rx="4" fill="#fffaf0" stroke="#8b4a1c" stroke-width="2"/><path d="M3 14V10a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v4z" fill="#c4372f"/><path d="M10 3v6M24 3v6" stroke="#8b4a1c" stroke-width="3" stroke-linecap="round"/><path d="M9 19h4v3H9zM15 19h4v3h-4zM21 19h4v3h-4zM9 25h4v3H9zM15 25h4v3h-4z" fill="#8b4a1c"/></svg>',
  buyum: '<svg viewBox="0 0 34 34"><path d="M17 17c2 7 4 11 8 15" stroke="#2c7a35" stroke-width="3" fill="none"/>' + [0, 90, 180, 270].map(a => `<path transform="rotate(${a} 17 16)" d="M17 16C8 13 9 3 14 4c2 0 3 2 3 3 0-1 1-3 3-3 5-1 6 9-3 12z" fill="#3fa34a"/>`).join('') + '</svg>',
};
const ROWS = [['Pul', 'pul', '<img src="assets/hamyon.webp" alt="">'], ['O‘qish va ish', 'ish', '<img src="assets/kitob.webp" alt="">'], ['Do‘stlar', 'dost', IC.dost], ['Omadli oy', 'oy', IC.oy], ['Omadli buyum', 'buyum', IC.buyum]];
function drawPaper() {
  $('paper').innerHTML = `<h2><span>${esc(cur.name)} uchun</span>2027-yil bashorati</h2><img class="med" src="assets/${cur.sym.id}.webp" alt=""><div class="plaque">${cur.sym.nom}</div><p>${cur.text}</p>${vs()}<dl>${ROWS.map(([t, k, i]) => `<div>${i}<span><dt>${t}:</dt> <dd>${cur[k]}</dd></span></div>`).join('')}</dl><div class="btns"><button type="button" class="gold violet" id="send">Do‘stga yuborish</button><div class="two"><button type="button" class="plain" id="pic">Rasm qilib olish</button><button type="button" class="plain" id="again">Boshqa ism</button></div></div>`;
  $('send').onclick = send; $('pic').onclick = async () => { const u = URL.createObjectURL(await card()); $('card').src = u; $('dl').href = u; $('modal').hidden = false; };
  $('again').onclick = () => { $('ism').value = ''; go('home'); };
}
$('mx').onclick = () => $('modal').hidden = true;

// ---- ulashish ----
// Havola ichida chaqirgan odamning ismi va belgisi boradi
const kod = (n, id) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify([n, id])))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function ochKod(c) { try { const [n, id] = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0)))); return typeof n === 'string' && n.trim() && Object.hasOwn(byId, id) ? { n: n.trim().slice(0, 22), s: byId[id] } : null; } catch { return null; } }
function chaqiruv(c) { chaq = c && ochKod(c); if (!chaq) return; $('call').textContent = `${chaq.n}ga «${chaq.s.nom}» chiqdi. Sizga-chi? Sinab ko‘ring, +10 ball!`; $('call').hidden = false; }
function vs() { if (!chaq || norm(chaq.n) === norm(cur.name)) return ''; const [p] = moslik(chaq.n, cur.name); return `<div class="vs">${esc(chaq.n)}: ${chaq.s.nom}<br>${esc(cur.name)}: ${cur.sym.nom}<br>Do‘stlik mosligingiz: ${p}%</div>`; }
const appUrl = () => { const k = kod(cur.name, cur.sym.id); return CONFIG.ilova ? CONFIG.ilova.replace(/(\?startapp)?$/, '?startapp=' + k) : location.origin + location.pathname + '?d=' + k; };
async function send() {
  if (st.ulash !== day()) { st.ulash = day(); add(cur.name, 5); save(); toast('Ulashganingiz uchun +5 ball'); }
  const text = `Piyola 2027 menga «${cur.sym.nom}» belgisini chiqardi! Senga qaysi biri chiqadi?`, url = appUrl(), link = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
  if (tg) return tg.openTelegramLink(link);
  try { const f = new File([await card()], 'piyola-2027.jpg', { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f], text: text + ' ' + url }); if (navigator.share) return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.click();
}
const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function card() {
  await document.fonts.ready; const W = 1080, H = 1440, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const t = await img(`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">${TILE}</svg>`)}`);
  g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, W, H);
  const p = new Path2D(); p.roundRect(64, 64, W - 128, H - 128, [220, 220, 40, 40]); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#fff6dd'); gr.addColorStop(1, '#f1d8a6'); g.fillStyle = gr; g.fill(p); g.strokeStyle = '#b98228'; g.lineWidth = 12; g.stroke(p);
  g.textAlign = 'center'; g.fillStyle = '#2b1a0e'; const T = (s, y, f) => { g.font = f; g.fillText(s, W / 2, y, 860); };
  T(cur.name + ' uchun', 170, '700 54px Philosopher'); T('2027-yil bashorati', 246, '700 76px Philosopher');
  const m = g.createRadialGradient(W / 2, 450, 20, W / 2, 450, 165); m.addColorStop(0, '#a5651f'); m.addColorStop(1, '#331505'); g.fillStyle = m; g.beginPath(); g.arc(W / 2, 450, 162, 0, 7); g.fill(); g.strokeStyle = '#e2b04a'; g.lineWidth = 10; g.stroke();
  g.drawImage(await img(`assets/${cur.sym.id}.webp`), W / 2 - 122, 328, 244, 244);
  g.fillStyle = '#e9b949'; g.beginPath(); g.roundRect(W / 2 - 200, 590, 400, 88, 20); g.fill(); g.strokeStyle = '#a96f1c'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#2b1a0e'; T(cur.sym.nom, 654, '700 60px Philosopher');
  const wrap = (s, x, y, w, lh) => { let l = ''; for (const q of s.split(' ')) { if (g.measureText(l + q).width > w && l) { g.fillText(l.trim(), x, y); y += lh; l = ''; } l += q + ' '; } g.fillText(l.trim(), x, y); return y + lh; };
  g.font = '600 38px "Fira Sans"'; let y = wrap(cur.text, W / 2, 750, 800, 50) + 22;
  g.textAlign = 'left'; for (const [n, k] of ROWS) { g.strokeStyle = '#c79a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(140, y - 40); g.lineTo(W - 140, y - 40); g.stroke(); g.font = '600 34px "Fira Sans"'; g.fillText(n + ':', 140, y + 6); const w = g.measureText(n + ': ').width; g.font = '400 34px "Fira Sans"'; g.fillText(cur[k], 146 + w, y + 6, W - 290 - w); y += 66; }
  g.textAlign = 'center'; g.fillStyle = '#3c2180'; T((CONFIG.ilova || CONFIG.kanal).replace('https://', '').replace(/\?.*/, ''), H - 100, '600 34px "Fira Sans"');
  return new Promise(r => c.toBlob(r, 'image/jpeg', .92));
}

// ---- belgilar ----
function drawGrid() {
  $('cnt').textContent = Object.keys(st.got).length;
  $('grid').innerHTML = SYMBOLS.map(s => { const ok = st.got[s.id]; return `<button type="button" class="${ok ? '' : 'no'} ${s.nodir ? 'rare' : ''}" data-b="${s.id}"><img src="assets/${s.id}.webp" alt="">${ok ? s.nom : s.nodir ? 'Nodir' : 'Topilmagan'}</button>`; }).join('');
}
$('grid').onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; const s = byId[b.dataset.b]; toast(st.got[s.id] ? `${s.nom}: ${st.got[s.id]} marta chiqqan` : s.nodir ? 'Eng nodir belgi: 30 ismdan taxminan bittasiga chiqadi' : 'Bu belgi hali topilmagan. Boshqa ism sinang!'); };

// ---- do'stlik ----
$('ff').onsubmit = e => { e.preventDefault(); const a = $('d1').value.trim(), b = $('d2').value.trim(); if (!a || !b) { toast('Ikkala ismni ham yozing.'); return; } document.activeElement.blur(); const [p, t] = moslik(a, b); $('match').innerHTML = `<strong>Moslik: <em>${p}%</em></strong><p>${t}</p>`; buzz('heavy'); play.reveal(); S?.boom(80); };

// ---- kunlik vazifa ----
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function streak() { const d = new Date(); let n = 0; if (!st.days.includes(day(d))) d.setDate(d.getDate() - 1); while (st.days.includes(day(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
function drawKun() { const ok = st.kun === day(); $('kun').textContent = ok ? kunlik(st.name, day()) : ''; $('kunb').hidden = ok; }
$('kunb').onclick = () => { st.kun = day(); add('', 3); save(); drawKun(); buzz('heavy'); play.reveal(); toast(st.name ? '+3 ball. Ertaga yangisi chiqadi!' : 'Ertaga yangisi chiqadi!'); };
// ---- mening ishlarim ----
const ISH = 'piyola_ish', H = 36e5, pad = n => String(n).padStart(2, '0'), hm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
let bajar = false, eslat = null;
function saveIsh() {
  st.ishT = Date.now(); const done = st.ish.filter(x => x.d).sort((a, b) => b.d - a.d).slice(0, 50); st.ish = [...st.ish.filter(x => !x.d), ...done]; save(); drawIsh();
  try { if (tg?.isVersionAtLeast?.('6.9')) { let v = JSON.stringify({ t: st.ishT, a: st.ish }); if (v.length > 4000) v = JSON.stringify({ t: st.ishT, a: st.ish.filter(x => !x.d) }); if (v.length <= 4096) tg.CloudStorage.setItem(ISH, v); } } catch { }
}
function qachon(v) { const d = new Date(v), t = new Date(), e = new Date(); e.setDate(e.getDate() + 1); return (day(d) === day(t) ? 'Bugun' : day(d) === day(e) ? 'Ertaga' : `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`) + ' ' + hm(d); }
function drawIsh() {
  const now = Date.now(), qol = st.ish.filter(x => !x.d).sort((a, b) => (a.v || Infinity) - (b.v || Infinity) || a.i - b.i), bor = st.ish.filter(x => x.d).sort((a, b) => b.d - a.d), [p, q] = $('tseg').children;
  p.textContent = `Qilinmagan (${qol.length})`; q.textContent = `Qilingan (${bor.length})`; p.setAttribute('aria-pressed', !bajar); q.setAttribute('aria-pressed', bajar);
  $('tl').innerHTML = (bajar ? bor : qol).map(x => `<li data-i="${x.i}" class="${x.d ? 'ok' : x.v && x.v < now ? 'late' : ''}"><button type="button" class="ck" role="checkbox" aria-checked="${!!x.d}" aria-label="Bajarildi: ${esc(x.t)}"><i>${x.d ? '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round"><path d="M5 13l5 5L19 7"/></svg>' : ''}</i></button><div><p>${esc(x.t)}</p>${x.d ? `<small>Bajarildi: ${qachon(x.d)}</small>` : x.v ? `<small>${x.v < now ? 'Vaqti o‘tdi: ' : 'Eslatma: '}${qachon(x.v)}</small>` : ''}</div><button type="button" class="del" aria-label="O‘chirish: ${esc(x.t)}"><svg viewBox="0 0 24 24" fill="none" stroke="#7a2430" stroke-width="2.200" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${!x.d && x.v > now ? '<button type="button" class="cal">Google Taqvimga qo‘shish</button>' : ''}</li>`).join('') || `<li class="empty">${bajar ? 'Hali bajarilgan ish yo‘q.' : 'Ro‘yxat bo‘sh. Birinchi ishingizni yozing.'}</li>`;
  const b = $('nav').querySelector('[data-go=tasks]'); b.querySelector('em')?.remove(); if (qol.length) b.insertAdjacentHTML('beforeend', `<em>${qol.length > 99 ? '99+' : qol.length}</em>`);
}
$('tseg').onclick = e => { const b = e.target.closest('button'); if (b) { bajar = b === $('tseg').children[1]; drawIsh(); } };
$('chips').onclick = e => { const q = e.target.dataset.q; if (!q) return; let d = new Date(); if (q === 'soat') d = new Date(Date.now() + H); if (q === 'kech') { d.setHours(20, 0, 0, 0); if (d < Date.now()) return toast('Soat 20:00 o‘tib ketdi. Boshqa vaqt tanlang.'); } if (q === 'erta') { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } $('tv').value = day(d) + 'T' + hm(d); };
$('tf').onsubmit = e => {
  e.preventDefault(); const t = $('tt').value.trim(), v = $('tv').value ? new Date($('tv').value).getTime() : 0;
  if (!t) { toast('Avval ishni yozing.'); $('tt').focus(); return; } if (v && v <= Date.now()) return toast('Eslatma vaqti o‘tib ketgan. Keyingi vaqtni tanlang.');
  st.ish.push({ i: Math.max(Date.now(), ...st.ish.map(x => x.i + 1)), t, v, d: 0, e: 0 }); $('tt').value = $('tv').value = ''; $('tt').blur(); bajar = false; saveIsh(); play.tap(); toast(v ? 'Qo‘shildi. Eslatma: ' + qachon(v) : 'Ish qo‘shildi.');
};
$('tl').onclick = e => {
  const li = e.target.closest('[data-i]'), b = e.target.closest('button'), x = li && st.ish.find(x => x.i === +li.dataset.i); if (!x || !b) return;
  if (b.className === 'ck') { x.d = x.d ? 0 : Date.now(); buzz(); x.d ? play.pop(true) : play.tap(); saveIsh(); }
  if (b.className === 'del') { st.ish = st.ish.filter(y => y !== x); saveIsh(); toast('O‘chirildi.'); }
  if (b.className === 'cal') { const f = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), u = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(x.t)}&dates=${f(x.v)}/${f(x.v + H / 2)}`; if (tg) return tg.openLink(u); const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.click(); }
};
// Ilova ochiq paytda vaqti kelgan ishni eslatadi (yopiq bo'lsa, keyingi ochilganda)
function tekshir() {
  if (document.hidden || eslat || playing || ['pour', 'stir', 'symbol', 'guess'].includes(screen)) return; const x = st.ish.filter(x => !x.d && x.v && !x.e && x.v <= Date.now()).sort((a, b) => a.v - b.v)[0]; if (!x) return;
  eslat = x.i; $('remt').textContent = x.t; $('rem').hidden = false; $('remok').focus({ preventScroll: true }); play.reveal(); buzz('heavy'); if (screen === 'tasks') drawIsh();
}
function yop(f) { const x = st.ish.find(x => x.i === eslat); eslat = null; $('rem').hidden = true; if (x) { f(x); saveIsh(); } }
$('remok').onclick = () => yop(x => { x.d = Date.now(); }); $('remk').onclick = () => { yop(x => { x.v = Date.now() + 6e5; x.e = 0; }); toast('10 daqiqadan keyin eslataman.'); }; $('remx').onclick = () => yop(x => { x.e = 1; });
setInterval(tekshir, 3000); document.addEventListener('visibilitychange', () => setTimeout(tekshir, 400));

function drawTasks() { drawKun(); drawIsh();
  const n = streak(), ok = st.days.includes(day()), w = n ? (n - 1) % 7 + 1 : 0; $('task').textContent = VAZIFA[Math.floor(Date.parse(day()) / 864e5) % VAZIFA.length]; $('streak').textContent = n + ' kun';
  $('week').innerHTML = Array.from({ length: 7 }, (_, i) => `<i class="${i < w ? 'y' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="${i < w ? '#fff' : '#7f93c4'}" stroke-width="3" stroke-linecap="round">${i < w ? '<path d="M5 13l5 5L19 7"/>' : '<circle cx="12" cy="12" r="2"/>'}</svg></i>`).join('');
  $('done').disabled = ok; $('done').textContent = ok ? 'Bugun bajarildi!' : 'Vazifani bajardim'; $('bc').textContent = st.best.catch ? `Rekord: ${st.best.catch}` : '30 soniya'; $('bg').textContent = st.best.guess ? `Rekord: ${st.best.guess}` : '5 ta belgi';
}
$('done').onclick = () => { if (st.days.includes(day())) return; st.days.push(day()); add('', 10); save(); buzz('heavy'); drawTasks(); toast('Barakalla! +10 ball'); };

// ---- barg tutish ----
let playing = false, ball = 0;
function record(k) { const r = ball > (st.best[k] || 0); if (r) st.best[k] = ball; add('', ball); save(); toast(r && ball ? `Yangi rekord: ${ball} ball!` : `Natija: ${ball} ball`); }
function resetCatch() { playing = false; ball = 0; $('ct').textContent = '30s'; $('cs').textContent = 'Ball: 0'; $('cgo').hidden = false; $('cgo').textContent = 'Boshlash'; if (!S) toast('Bu telefonda 3D ishlamadi.'); }
$('cgo').onclick = async () => {
  if (!S) return; const id = run; ball = 0; playing = true; $('cs').textContent = 'Ball: 0'; $('cgo').hidden = true; S.targets(true); const end = performance.now() + 30000;
  while (id === run && performance.now() < end) { $('ct').textContent = Math.ceil((end - performance.now()) / 1000) + 's'; await wait(100); }
  playing = false; if (id !== run) return; S.targets(false); $('ct').textContent = '0s'; record('catch'); $('cgo').hidden = false; $('cgo').textContent = 'Yana o‘ynash';
};

// ---- topag'on ----
function resetGuess() { ball = 0; $('gs').textContent = 'Ball: 0'; $('opts').innerHTML = ''; $('ggo').hidden = false; $('ggo').textContent = 'Boshlash'; $('gi').textContent = 'Barglar sekin yig‘iladi. Belgini tezroq toping!'; S?.scatter(.4); if (!S) toast('Bu telefonda 3D ishlamadi.'); }
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
$('ggo').onclick = async () => {
  if (!S) return; const id = run; ball = 0; $('gs').textContent = 'Ball: 0'; $('ggo').hidden = true; const list = mix(SYMBOLS).slice(0, 5);
  for (let i = 0; i < 5; i++) {
    const s = list[i]; $('gi').textContent = `${i + 1}/5-belgi. Qancha tez topsangiz, shuncha ko‘p ball!`; S.setSymbol(s.id); S.gather = 0; S.goldTo = 0; S.gold = 0; S.gatherTo(1, 9); const t0 = performance.now();
    $('opts').innerHTML = mix([s, ...mix(SYMBOLS.filter(x => x !== s)).slice(0, 2)]).map(x => `<button type="button" class="gold" data-o="${x.id}">${x.nom}</button>`).join('');
    const pick = await new Promise(r => { $('opts').onclick = e => { const b = e.target.closest('[data-o]'); if (b) r(b); }; const w = setInterval(() => { if (id !== run) { clearInterval(w); r(null); } }, 200); });
    $('opts').onclick = null; if (id !== run) return; const ok = pick.dataset.o === s.id, p = ok ? Math.max(2, Math.round(10 - (performance.now() - t0) / 1000)) : 0; ball += p; $('gs').textContent = 'Ball: ' + ball;
    $('opts').querySelectorAll('button').forEach(b => b.classList.add(b.dataset.o === s.id ? 'ok' : 'bad')); buzz(ok ? 'heavy' : 'light'); ok ? play.pop(true) : play.wrong(); toast(ok ? `To‘g‘ri! +${p}` : `Bu ${s.nom} edi`);
    S.gatherTo(1, .5); S.goldTo = 1; await wait(1500); if (id !== run) return; S.scatter(.5); await wait(600); if (id !== run) return;
  }
  $('opts').innerHTML = ''; record('guess'); $('gi').textContent = 'O‘yin tugadi!'; $('ggo').hidden = false; $('ggo').textContent = 'Yana o‘ynash';
};

// ---- reyting ----
let all = false;
$('seg').onclick = e => { const b = e.target.closest('button'); if (!b) return; const bs = [...$('seg').children]; all = bs.indexOf(b) === 1; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); drawRank(); };
function drawRank() {
  const n = new Date(), from = all ? 0 : new Date(n.getFullYear(), n.getMonth(), 1).getTime(), m = {};
  for (const l of st.log) if (l.t >= from) { const k = norm(l.n); (m[k] ??= { n: l.n, p: 0 }).p += l.p; }
  $('rank').innerHTML = Object.values(m).sort((a, b) => b.p - a.p).slice(0, 20).map((r, i) => `<li><b>${i + 1}</b><span>${esc(r.n)}</span>${r.p} ball</li>`).join('') || '<li class="empty">Hali natija yo‘q. Choy quyib, birinchi ballni oling!</li>';
}
$('chan').href = CONFIG.kanal; $('chan').onclick = e => { if (tg) { e.preventDefault(); tg.openTelegramLink(CONFIG.kanal); } };

// ---- ovoz ----
function drawSnd() { mute(st.jim); $('snd').setAttribute('aria-label', st.jim ? 'Ovozni yoqish' : 'Ovozni o‘chirish'); $('snd').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${st.jim ? '<path d="M17 9.500l5 5M22 9.500l-5 5"/>' : '<path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'}</svg>`; }
$('snd').onclick = () => { st.jim = !st.jim; save(); drawSnd(); unlock(); play.tap(); }; drawSnd();
for (const k of ['pointerup', 'keydown', 'click']) document.addEventListener(k, unlock, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => mute(st.jim || document.hidden));

// ---- Yangi yil sanog'i ----
const YIL = new Date(2027, 0, 1).getTime(), kalm = matchMedia('(prefers-reduced-motion:reduce)').matches; let otish = 0;
function sanoq() {
  const now = Date.now(), d = Math.ceil((YIL - now) / 1000), two = n => String(n).padStart(2, '0'), e = $('count');
  if (d > 0) e.textContent = `2027-yilgacha ${Math.floor(d / 86400)} kun ${two(Math.floor(d / 3600) % 24)}:${two(Math.floor(d / 60) % 60)}:${two(d % 60)}`;
  else if (d > -7 * 86400) { e.textContent = 'Yangi 2027-yil muborak!'; if (S && screen === 'home' && !document.hidden && !kalm && now - otish > 1800) { otish = now; S.fire(); play.boom(); } }
  else e.hidden = true;
}
$('count').onclick = async () => { for (let i = 0; i < 3; i++) { S?.fire(); play.boom(); await wait(420); } }; sanoq(); setInterval(sanoq, 1000);

// ---- Telegram Mini App ----
async function telegram() {
  if (!/tgWebApp/.test(location.hash) && !window.TelegramWebviewProxy) return;
  await new Promise(r => { const s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js'; s.onload = s.onerror = r; document.head.append(s); });
  const w = window.Telegram?.WebApp; if (!w?.initData && !w?.platform) return; tg = w; const t = f => { try { f(); } catch { } };
  t(() => tg.ready()); t(() => tg.expand()); t(() => tg.disableVerticalSwipes()); t(() => tg.setHeaderColor('#0a1c44')); t(() => tg.setBackgroundColor('#06122e')); t(() => tg.BackButton.onClick(goBack));
  const fit = () => app.style.setProperty('--vh', tg.viewportStableHeight ? tg.viewportStableHeight + 'px' : '100dvh'); fit(); t(() => tg.onEvent('viewportChanged', fit));
  chaqiruv(tg.initDataUnsafe?.start_param);
  t(() => { if (tg.isVersionAtLeast('6.9')) tg.CloudStorage.getItem(ISH, (er, v) => { if (er || !v) return; try { const c = JSON.parse(v); if (c.t > st.ishT && Array.isArray(c.a)) { st.ish = c.a; st.ishT = c.t; save(); drawIsh(); } } catch { } }); });
  const u = tg.initDataUnsafe?.user?.first_name; if (u && !$('ism').value) $('ism').value = u.slice(0, 22);
  t(() => { if (tg.isVersionAtLeast('6.9')) tg.CloudStorage.getItem(KEY, (er, v) => { if (er || !v) return; try { const c = JSON.parse(v); st.got = { ...c.got, ...st.got }; st.days = [...new Set([...c.days, ...st.days])].sort(); for (const k in c.best) st.best[k] = Math.max(c.best[k], st.best[k] || 0); save(); if (screen === 'belgi') drawGrid(); if (screen === 'tasks') drawTasks(); } catch { } }); });
}
chaqiruv(new URLSearchParams(location.search).get('d')); if (window.claude) $('dl').hidden = true;
go('home'); drawIsh(); telegram();
try { const m = await import('./scene.js'); S = new m.Scene($('c')); if (THREED.includes(screen)) S.jump(screen); window.piyola = { S, go, st }; }
catch (e) { console.error(e); S = null; }
// Telegram eski nusxani ushlab qolsa, yangi versiyaga o'zi o'tadi
async function yangila() {
  if (window.claude || !['home', 'belgi', 'rank'].includes(screen) || $('ism') === document.activeElement) return;
  try {
    const { v } = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json(), u = new URL(location.href);
    if (v > window.VERSIYA && u.searchParams.get('v') !== String(v)) { u.searchParams.set('v', v); location.replace(u.href); }
  } catch { }
}
yangila(); document.addEventListener('visibilitychange', () => { if (!document.hidden) yangila(); });
document.addEventListener('visibilitychange', () => { if (!S) return; document.hidden ? S.stop() : THREED.includes(screen) && S.start(); });
