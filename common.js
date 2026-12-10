/* Shared helpers: session, users, profile/avatar, header, storage, CSV */
// NOTE: client-side demo login only (credentials are visible in this file). Not secure for real exams.
const USERS = {
  candidate: { pw: 'Mock@2026', name: 'Default Candidate', role: 'user' },
  admin:     { pw: 'Admin@2026', name: 'Administrator',    role: 'admin' }
};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---- session ---- */
function getMe() { try { return JSON.parse(sessionStorage.getItem('mockMe') || 'null'); } catch (e) { return null; } }
function setMe(m) { sessionStorage.setItem('mockMe', JSON.stringify({ id: m.id, name: m.name, role: m.role })); }
let me = getMe();
window.inTest = false;
function requireLogin(role) {
  if (!me || !USERS[me.id] || (role && me.role !== role)) {
    location.replace(role === 'admin' ? 'admin-login.html' : 'login.html');
    return false;
  }
  return true;
}
function logout() {
  if (window.inTest && !confirm('Leave the test? Your progress will be lost.')) return;
  const adm = me && me.role === 'admin';
  window.inTest = false;
  sessionStorage.removeItem('mockMe');
  location.href = adm ? 'admin-login.html' : 'login.html';
}
function goProfile() {
  if (window.inTest) { alert('Finish or submit the test before opening your profile.'); return; }
  location.href = 'profile.html';
}

/* ---- attempts storage ---- */
function loadAtt() { try { return JSON.parse(localStorage.getItem('mockAttempts') || '[]'); } catch (e) { return []; } }
function saveAtt(a) { const l = loadAtt(); l.push(a); try { localStorage.setItem('mockAttempts', JSON.stringify(l)); } catch (e) {} }

/* ---- profile / avatar ---- */
const COLORS = ['#01411C', '#0b6b36', '#1f6feb', '#7b3fe4', '#c2410c', '#b8860b', '#be123c', '#0f766e'];
function pkey() { return me.id + ':' + me.name.toLowerCase(); }
function loadProfiles() { try { return JSON.parse(localStorage.getItem('mockProfiles') || '{}'); } catch (e) { return {}; } }
function applyProfile() {
  if (!me) return;
  const p = loadProfiles()[pkey()] || {};
  me.color = p.color || COLORS[(me.name.length + me.id.length) % COLORS.length];
  me.photo = p.photo || '';
}
function saveProf() {
  const all = loadProfiles(); all[pkey()] = { color: me.color, photo: me.photo };
  try { localStorage.setItem('mockProfiles', JSON.stringify(all)); } catch (e) {}
}
function avatar(sz, m) {
  m = m || me;
  const ini = esc((m.name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2) || '?').toUpperCase());
  return m.photo
    ? `<img class="av" src="${m.photo}" width="${sz}" height="${sz}" alt="avatar">`
    : `<span class="av" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz * .4)}px;background:${m.color}">${ini}</span>`;
}

/* ---- Flag of Pakistan ---- */
function flagSVG(w) {
  const cx = 67, cy = 21, R = 7.2, r = 2.9, rot = -90 + 22, pts = [];
  for (let i = 0; i < 10; i++) { const a = (rot + i * 36) * Math.PI / 180, rad = i % 2 ? r : R; pts.push((cx + rad * Math.cos(a)).toFixed(2) + ',' + (cy + rad * Math.sin(a)).toFixed(2)); }
  return `<svg width="${w}" height="${Math.round(w * 2 / 3)}" viewBox="0 0 90 60" role="img" aria-label="Flag of Pakistan" style="border-radius:3px;box-shadow:0 0 0 1px #ffffff88,0 2px 6px #0006"><rect width="90" height="60" fill="#01411C"/><rect width="22.5" height="60" fill="#fff"/><circle cx="56" cy="30" r="17" fill="#fff"/><circle cx="61.5" cy="26.5" r="14.2" fill="#01411C"/><polygon points="${pts.join(' ')}" fill="#fff"/></svg>`;
}

/* ---- fixed header (inserted on every page) ---- */
function renderHeader() {
  if (me) applyProfile();
  const right = me
    ? `<span id="userchip"><span class="chipbtn" onclick="goProfile()" title="My profile">${avatar(32)}<span>${esc(me.name)}</span></span><button onclick="logout()">Logout</button></span>`
    : `<a class="btn sm" href="login.html">Login</a>`;
  document.body.insertAdjacentHTML('afterbegin',
    `<div class="flagbar"></div><header>
      <a class="brand" href="index.html">${flagSVG(72)}<div><h1>Public Sector Recruitment · Mock Test Portal</h1>
      <div class="sub">Assistant Manager (Administration) · SPS-08 · Unofficial practice test</div></div></a>
      <div class="hright">${right}<div id="timer" hidden>00:00</div></div></header>`);
}

/* ---- CSV ---- */
function csv(rows) { return rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n'); }
function dl(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv' })); a.download = name; a.click(); }
const DISCLAIMER = '<div class="disc">Unofficial practice portal. Not affiliated with, or endorsed by, the Government of Pakistan or any recruiting organisation.</div>';
