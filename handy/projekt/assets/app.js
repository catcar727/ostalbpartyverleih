/* OstalbPartyverleih.de – Verwaltung für Ostalb Partyverleih. Aufbau wie FunkStille / WetterWerk */
'use strict';
const N = window.N || null;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const VER = N ? N.version() : (window.WEB_VER || '');
const WEB = !N;
const APP = 'OstalbPartyverleih.de';

const STORE = 'https://play.google.com/store/apps/details?id=de.hitzler.verleihwerk';
const SITE = 'https://ostalbpartyverleih.de/';
const WEB_ADMIN = SITE + 'verwaltung/';
const SB_URL = 'https://eubtpysapaeyiqvhmgqt.supabase.co';
const SB_KEY = 'sb_publishable_Wd1Bj7as1ohwrD_FZ5hkWA_kXBNqd4c';
const SB_IMG = SB_URL + '/storage/v1/object/public/pv-bilder/';
const ANTWORT_URL = SITE + 'antwort.php';
const KI_URL = SB_URL + '/functions/v1/pv-entwurf';
const LS = {
  get(k, d) { try { const v = localStorage.getItem('vw_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('vw_' + k, JSON.stringify(v)); } catch (e) {} }
};
const cfg = Object.assign({bubble: true, showHidden: true, lowAt: 5, savePrice: true}, LS.get('cfg', {}));
const saveCfg = () => LS.set('cfg', cfg);
let toastT;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2400); }
$$('.vlabel').forEach(e => e.textContent = VER);

const KATS = {kueche: 'Küche & Geräte', geschirr: 'Geschirr', glaeser: 'Gläser & Becher', besteck: 'Besteck', ausschank: 'Ausschank & Bar', deko: 'Deko', ausstattung: 'Ausstattung', verbrauch: 'Verbrauch'};
const ANG = {miete: 'Nur Miete', verkauf: 'Nur Verkauf', beides: 'Miete & Verkauf'};
const ROLE = {viewer: 'Ansehen', editor: 'Bearbeiten', admin: 'Admin'};
const collator = new Intl.Collator('de', {sensitivity: 'base'});
const imgUrl = p => typeof p !== 'string' ? '' : /^images\/[a-z0-9-]+\.jpg$/.test(p) ? SITE + p : p.startsWith(SB_IMG) ? p : '';
const eur = n => n == null || n === '' ? '' : (+n).toLocaleString('de-DE', {style: 'currency', currency: 'EUR'});

/* ---------- Supabase ---------- */
const SB = supabase.createClient(SB_URL, SB_KEY, {auth: {persistSession: true, autoRefreshToken: true, detectSessionInUrl: WEB}});
SB.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') setTimeout(() => authView('newpw'), 50); });
const unwrap = r => { if (r.error) throw r.error; return r.data; };
let me = null, items = new Map(), loaded = false, online = true;
const canEdit = () => me && (me.role === 'editor' || me.role === 'admin');
const isAdmin = () => me && me.role === 'admin';

async function loadItems() {
  try {
    const rows = unwrap(await SB.from('pv_artikel').select('id,data'));
    items = new Map(rows.map(r => [r.id, Object.assign({id: r.id}, r.data)]));
    loaded = true; online = true; LS.set('cache', rows);
  } catch (e) {
    online = false;
    if (!loaded) { const c = LS.get('cache', []); items = new Map(c.map(r => [r.id, Object.assign({id: r.id}, r.data)])); loaded = c.length > 0; }
  }
  renderList(); renderHero();
}
let liveCh = null;
function goLive() {
  if (liveCh) return;
  let t = null, t2 = null;
  liveCh = SB.channel('pv_artikel').on('postgres_changes', {event: '*', schema: 'public', table: 'pv_artikel'}, () => { clearTimeout(t); t = setTimeout(loadItems, 400); })
    .on('postgres_changes', {event: '*', schema: 'public', table: 'pv_anfragen'}, () => { clearTimeout(t2); t2 = setTimeout(loadAnf, 400); })
    .on('postgres_changes', {event: '*', schema: 'public', table: 'pv_galerie'}, () => { if (view === 'gal') { clearTimeout(t); t = setTimeout(loadGal, 400); } }).subscribe();
}

/* ---------- Anmeldung ---------- */
let amode = 'login';
function authView(m) {
  amode = m; $('#auth').hidden = false;
  const f = {
    login: `<h1>Anmelden</h1><p class="sub">Verwaltung von Ostalb Partyverleih.</p><form id="af"><div class="fld"><label for="ae">E-Mail</label><input id="ae" type="email" autocomplete="username" required></div><div class="fld"><label for="ap">Passwort</label><input id="ap" type="password" autocomplete="current-password" required></div><button class="btn solid wide">Anmelden</button></form><div class="links"><button data-m="reg">Neu registrieren</button><button data-m="forgot">Passwort vergessen?</button></div><div class="amsg"></div>`,
    reg: `<h1>Registrieren</h1><p class="sub">Danach schaltet dich der Inhaber frei.</p><form id="af"><div class="fld"><label for="an">Name</label><input id="an" autocomplete="name" required></div><div class="fld"><label for="ae">E-Mail</label><input id="ae" type="email" autocomplete="username" required></div><div class="fld"><label for="ap">Passwort (mind. 8 Zeichen)</label><input id="ap" type="password" autocomplete="new-password" minlength="8" required></div><div class="fld"><label for="ap2">Passwort wiederholen</label><input id="ap2" type="password" autocomplete="new-password" minlength="8" required></div><button class="btn solid wide">Registrieren</button></form><div class="links"><button data-m="login">Zurück zur Anmeldung</button><span></span></div><div class="amsg"></div>`,
    forgot: `<h1>Passwort vergessen</h1><p class="sub">Du bekommst eine E-Mail mit einem Link. Das neue Passwort legst du im Browser fest und meldest dich danach hier an.</p><form id="af"><div class="fld"><label for="ae">E-Mail</label><input id="ae" type="email" autocomplete="username" required></div><button class="btn solid wide">Link senden</button></form><div class="links"><button data-m="login">Zurück zur Anmeldung</button><span></span></div><div class="amsg"></div>`,
    newpw: `<h1>Neues Passwort</h1><p class="sub">Lege jetzt dein neues Passwort fest.</p><form id="af"><div class="fld"><label for="ap">Neues Passwort (mind. 8 Zeichen)</label><input id="ap" type="password" autocomplete="new-password" minlength="8" required></div><div class="fld"><label for="ap2">Wiederholen</label><input id="ap2" type="password" autocomplete="new-password" minlength="8" required></div><button class="btn solid wide">Passwort speichern</button></form><div class="amsg"></div>`,
    wait: `<h1>Fast geschafft</h1><p class="sub">Dein Zugang wartet auf Freischaltung durch den Inhaber. Sobald er dich freigeschaltet hat, geht es hier weiter.</p><button class="btn solid wide" id="again" type="button">Erneut prüfen</button><div class="links"><button data-out>Abmelden</button><span></span></div><div class="amsg"></div>`
  }[m];
  $('#aView').innerHTML = f;
}
function amsg(t, ok) { const m = $('#aView .amsg'); if (m) { m.textContent = t || ''; m.className = 'amsg ' + (ok ? 'ok' : 'err'); } }
function aerr(e) {
  const t = String(e && e.message || e || '');
  if (/Invalid login/i.test(t)) return 'E-Mail oder Passwort stimmt nicht.';
  if (/Email not confirmed/i.test(t)) return 'Bitte zuerst den Link in der Bestätigungs-E-Mail anklicken.';
  if (/already registered|already been registered/i.test(t)) return 'Diese E-Mail ist schon registriert – bitte anmelden.';
  if (/at least|Password should/i.test(t)) return 'Das Passwort braucht mindestens 8 Zeichen.';
  if (/rate limit|too many/i.test(t)) return 'Zu viele Versuche – bitte kurz warten.';
  if (/fetch|network/i.test(t)) return 'Keine Verbindung zum Server.';
  return 'Das hat nicht geklappt: ' + t;
}
$('#aView').addEventListener('click', e => {
  const a = e.target.closest('[data-m]'); if (a) authView(a.dataset.m);
  if (e.target.closest('[data-out]')) logout();
  if (e.target.closest('#again')) checkSession();
});
$('#aView').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('#aView .btn.solid'); b.disabled = true; amsg('');
  const v = id => ($(id) || {}).value || '';
  try {
    if (amode === 'login') { unwrap(await SB.auth.signInWithPassword({email: v('#ae').trim(), password: v('#ap')})); await checkSession(); }
    else if (amode === 'reg') {
      if (v('#ap') !== v('#ap2')) throw new Error('Die Passwörter sind nicht gleich.');
      if (v('#ap').length < 8) throw new Error('Password should be at least 8');
      const d = unwrap(await SB.auth.signUp({email: v('#ae').trim(), password: v('#ap'), options: {data: {name: v('#an').trim()}, emailRedirectTo: WEB_ADMIN}}));
      if (d.session) await checkSession(); else { authView('login'); amsg('Fast fertig: Bitte den Link in der E-Mail anklicken, dann hier anmelden.', true); }
    } else if (amode === 'newpw') {
      if (v('#ap') !== v('#ap2')) throw new Error('Die Passwörter sind nicht gleich.');
      if (v('#ap').length < 8) throw new Error('Password should be at least 8');
      unwrap(await SB.auth.updateUser({password: v('#ap')}));
      try { history.replaceState(null, '', location.pathname); } catch (e) {}
      toast('Passwort gespeichert'); await checkSession();
    } else if (amode === 'forgot') { unwrap(await SB.auth.resetPasswordForEmail(v('#ae').trim(), {redirectTo: WEB_ADMIN})); amsg('Wenn die E-Mail registriert ist, kommt gleich ein Link.', true); }
  } catch (x) { amsg(/Passwörter/.test(x.message) ? x.message : aerr(x)); } finally { if (b) b.disabled = false; }
});
async function checkSession() {
  let s = null;
  try { s = (await SB.auth.getSession()).data.session; } catch (e) {}
  if (!s) { me = null; return authView('login'); }
  let p = null;
  try { p = unwrap(await SB.from('pv_profiles').select('id,name,email,role,approved').eq('id', s.user.id).maybeSingle()); }
  catch (e) { p = LS.get('me', null); if (p && p.id !== s.user.id) p = null; if (!p) { toast('Keine Verbindung'); return authView('login'); } }
  if (!p || !p.approved) { me = null; return authView('wait'); }
  me = p; LS.set('me', p);
  $('#auth').hidden = true;
  $('#addBtn').hidden = !canEdit();
  renderKats(); renderFilters();
  await loadItems(); goLive(); loadAnf();
  if (view === 'set') renderSettings();
}
async function logout() { try { await SB.auth.signOut(); } catch (e) {} me = null; items = new Map(); loaded = false; LS.set('cache', []); LS.set('me', null); show('inv'); authView('login'); }

/* ---------- Zelti ---------- */
const TIPS = [
  'Tipp: Mit + und − änderst du den Bestand direkt in der Liste.',
  'Ausgeblendete Artikel sieht nur ihr – auf der Webseite tauchen sie nicht auf.',
  'Das erste Foto ist das Titelbild. Über × entfernst du ein Foto.',
  'Bilder unter „Galerie“ erscheinen direkt auf der Webseite.',
  'Unter „Anfragen“ antwortest du mit Vorlagen – im Design der Webseite.',
  'Änderungen anderer erscheinen bei dir automatisch.',
  'Unter Einstellungen findest du den Export als CSV.',
  'Neue Helfer registrieren sich selbst – du schaltest sie unter „Nutzer“ frei.'
];
let tipI = Math.floor(Math.random() * TIPS.length);
function renderHero() {
  const z = $('#zelti'); const all = [...items.values()];
  const vis = all.filter(a => a.sichtbar !== false).length, low = all.filter(a => a.sichtbar !== false && (+a.menge || 0) <= cfg.lowAt).length;
  z.classList.remove('happy', 'sleepy');
  let t, s;
  if (!online && !loaded) { z.classList.add('sleepy'); t = 'Offline'; s = 'Keine Verbindung zum Server.'; }
  else if (!loaded) { t = 'Lade …'; s = 'Zelti holt das Inventar.'; }
  else {
    if (online) z.classList.add('happy'); else z.classList.add('sleepy');
    const neu = anf.filter(a => a.status === 'neu').length;
    t = neu ? (neu === 1 ? '1 neue Anfrage' : neu + ' neue Anfragen') : all.length + ' Artikel';
    s = (neu ? all.length + ' Artikel · ' : '') + vis + ' auf der Webseite sichtbar' + (low ? ' · ' + low + ' mit wenig Bestand' : '') + (online ? '' : ' · offline, letzter Stand');
  }
  $('#sayT').textContent = t; $('#sayS').textContent = s;
}
$('#zelti').addEventListener('click', () => {
  const z = $('#zelti'); z.classList.remove('poke'); void z.offsetWidth; z.classList.add('poke');
  if (cfg.bubble) $('#bubble').textContent = TIPS[tipI++ % TIPS.length];
});

/* ---------- Inventar ---------- */
let kat = 'all', filt = 'all', query = '';
function renderKats() {
  const c = {}; items.forEach(a => c[a.kategorie] = (c[a.kategorie] || 0) + 1);
  $('#kats').innerHTML = `<button class="chip ${kat === 'all' ? 'on' : ''}" data-k="all">Alle</button>` + Object.keys(KATS).map(k => `<button class="chip ${kat === k ? 'on' : ''}" data-k="${k}">${KATS[k]}</button>`).join('');
}
const FILTERS = [['all', 'Alles'], ['on', 'Sichtbar'], ['off', 'Ausgeblendet'], ['sale', 'Verkauf'], ['low', 'Wenig Bestand'], ['nofoto', 'Ohne Foto']];
function renderFilters() { $('#filters').innerHTML = FILTERS.map(([k, l]) => `<button class="chip ${filt === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join(''); }
function visibleList() {
  const q = query.toLowerCase().trim();
  return [...items.values()].filter(a => {
    if (kat !== 'all' && a.kategorie !== kat) return false;
    const on = a.sichtbar !== false;
    if (filt === 'on' && !on) return false;
    if (filt === 'off' && on) return false;
    if (filt === 'sale' && !(a.angebot === 'verkauf' || a.angebot === 'beides')) return false;
    if (filt === 'low' && (+a.menge || 0) > cfg.lowAt) return false;
    if (filt === 'nofoto' && (a.bilder || []).length) return false;
    if (q && !(String(a.name) + ' ' + (a.beschreibung || '') + ' ' + (a.barcode || '') + ' ' + (a.notiz || '')).toLowerCase().includes(q)) return false;
    return true;
  }).sort((a, b) => collator.compare(a.name || '', b.name || ''));
}
const PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', MINUS = '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>';
function renderList() {
  renderKats();
  if (!loaded) { $('#list').innerHTML = `<div class="empty">${online ? 'Lade Inventar …' : 'Keine Verbindung.<br>Bitte später erneut öffnen.'}</div>`; $('#count').textContent = ''; return; }
  const l = visibleList();
  $('#count').textContent = l.length + ' von ' + items.size + ' Artikeln';
  if (!l.length) { $('#list').innerHTML = '<div class="empty">Nichts gefunden.</div>'; return; }
  const ed = canEdit();
  $('#list').innerHTML = l.map(a => {
    const im = imgUrl((a.bilder || [])[0]);
    const tags = [];
    if (a.angebot === 'verkauf' || a.angebot === 'beides') tags.push('<span class="tag-s w">Verkauf</span>');
    const low = (+a.menge || 0) <= cfg.lowAt;
    return `<div class="it ${a.sichtbar === false ? 'off' : ''}" data-id="${esc(a.id)}">
      <div class="ph" style="${im ? `background-image:url('${esc(im)}')` : ''}"></div>
      <div class="l"><div class="n">${esc(a.name)}${tags.length ? '<span class="tags">' + tags.join('') + '</span>' : ''}</div>
      <div class="p">${a.sichtbar === false ? 'Ausgeblendet · ' : ''}${esc(KATS[a.kategorie] || '–')}${a.preis != null ? ' · ' + eur(a.preis) + ' / Tag' : ''}${a.beschreibung ? ' · ' + esc(a.beschreibung) : ''}</div></div>
      <div class="qty">${ed ? `<button class="ring-btn" data-q="-1" aria-label="weniger">${MINUS}</button>` : ''}<b style="${low ? 'color:var(--warm)' : ''}">${+a.menge || 0}</b>${ed ? `<button class="ring-btn" data-q="1" aria-label="mehr">${PLUS}</button>` : ''}</div></div>`;
  }).join('');
}
$('#search').addEventListener('input', e => { query = e.target.value; renderList(); });
$('#kats').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { kat = b.dataset.k; renderList(); } });
$('#filters').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filt = b.dataset.f; renderFilters(); renderList(); } });
const qTimers = {};
$('#list').addEventListener('click', e => {
  const row = e.target.closest('[data-id]'); if (!row) return;
  const id = row.dataset.id, a = items.get(id); if (!a) return;
  const q = e.target.closest('[data-q]');
  if (q) {
    if (!canEdit()) return;
    a.menge = Math.max(0, (+a.menge || 0) + +q.dataset.q);
    row.querySelector('.qty b').textContent = a.menge;
    clearTimeout(qTimers[id]);
    qTimers[id] = setTimeout(async () => { try { unwrap(await SB.rpc('pv_artikel_patch', {p_id: id, p_patch: {menge: a.menge}})); } catch (x) { toast('Speichern fehlgeschlagen'); loadItems(); } }, 700);
    return;
  }
  openEdit(id);
});

/* ---------- Artikel bearbeiten ---------- */
let ed = null;
function openEdit(id) {
  const a = id ? items.get(id) : null;
  ed = a ? JSON.parse(JSON.stringify(a)) : {name: '', kategorie: kat !== 'all' ? kat : 'geschirr', menge: 1, beschreibung: '', barcode: '', preis: null, sichtbar: true, notiz: '', bilder: [], angebot: 'miete', vkPreis: null, vkMenge: null, zustand: ''};
  ed.isNew = !a; ed.removed = []; ed.bilder = ed.bilder || [];
  drawEdit();
}
function drawEdit() {
  const a = ed, ro = !canEdit(), dis = ro ? ' disabled' : '';
  const sale = a.angebot === 'verkauf' || a.angebot === 'beides';
  const opt = (o, v) => Object.entries(o).map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${l}</option>`).join('');
  const h = `
  <div class="pics">${a.bilder.map((p, i) => `<div class="pic" style="background-image:url('${esc(imgUrl(p))}')">${i === 0 ? '<span class="first">Titelbild</span>' : ''}${ro ? '' : `<button class="x" data-rm="${i}" aria-label="Foto entfernen">✕</button>`}</div>`).join('')}${ro ? '' : '<button class="pic add" id="addPic">+<br>Foto</button>'}</div>
  <div class="muted" id="upNote" style="font-size:12px;margin-top:6px"></div>
  <div class="fld"><label for="e-name">Name</label><input id="e-name" value="${esc(a.name)}"${dis}></div>
  <div class="row2"><div class="fld"><label for="e-kat">Kategorie</label><select id="e-kat"${dis}>${opt(KATS, a.kategorie)}</select></div>
  <div class="fld" style="flex:0 0 96px"><label for="e-menge">Bestand</label><input id="e-menge" type="number" inputmode="numeric" min="0" value="${+a.menge || 0}"${dis}></div></div>
  <div class="fld"><label for="e-desc">Beschreibung</label><input id="e-desc" value="${esc(a.beschreibung)}"${dis}></div>
  <div class="row2"><div class="fld"><label for="e-preis">Preis / Tag (€)</label><input id="e-preis" inputmode="decimal" value="${a.preis == null ? '' : String(a.preis).replace('.', ',')}"${dis}></div>
  <div class="fld"><label for="e-bar">Barcode</label><input id="e-bar" value="${esc(a.barcode)}"${dis}></div></div>
  <div class="fld"><label for="e-ang">Angebot</label><select id="e-ang"${dis}>${opt(ANG, a.angebot || 'miete')}</select></div>
  ${sale ? `<div class="row2"><div class="fld"><label for="e-vkp">Verkaufspreis (€)</label><input id="e-vkp" inputmode="decimal" value="${a.vkPreis == null ? '' : String(a.vkPreis).replace('.', ',')}"${dis}></div><div class="fld"><label for="e-vkm">Zu verkaufen</label><input id="e-vkm" type="number" inputmode="numeric" min="0" value="${a.vkMenge ?? ''}"${dis}></div></div>
  <div class="fld"><label for="e-zust">Zustand</label><input id="e-zust" value="${esc(a.zustand)}" placeholder="z. B. sehr gut, leichte Gebrauchsspuren"${dis}></div>` : ''}
  <div class="fld"><label for="e-notiz">Interne Notiz</label><textarea id="e-notiz" rows="2"${dis}>${esc(a.notiz)}</textarea></div>
  <label class="set" style="margin-top:12px"><div class="l">Auf der Webseite zeigen<small>Ausgeblendete Artikel sieht nur ihr</small></div><span class="sw"><input type="checkbox" id="e-vis" ${a.sichtbar !== false ? 'checked' : ''}${dis}><span></span></span></label>
  ${ro ? '<div class="muted" style="font-size:12.5px;margin-top:10px">Du kannst nur ansehen. Für Änderungen braucht es die Rolle „Bearbeiten“.</div>' : `<div class="acts">${a.isNew ? '' : `<button class="btn danger" id="e-del">${a.confirmDel ? 'Wirklich löschen?' : 'Löschen'}</button>`}<button class="btn solid" id="e-save">${a.isNew ? 'Anlegen' : 'Speichern'}</button></div>`}`;
  openSheet(a.isNew ? 'Neuer Artikel' : a.name, h);
}
function syncEd() {
  if (!ed || !$('#e-name')) return;
  const v = id => $(id) ? $(id).value : '';
  const num = s => s === '' ? null : Math.max(0, Math.round(parseFloat(String(s).replace(',', '.')) * 100) / 100);
  ed.name = v('#e-name'); ed.kategorie = v('#e-kat'); ed.menge = Math.max(0, parseInt(v('#e-menge')) || 0);
  ed.beschreibung = v('#e-desc'); ed.preis = num(v('#e-preis')); ed.barcode = v('#e-bar'); ed.angebot = v('#e-ang') || 'miete';
  if ($('#e-vkp')) { ed.vkPreis = num(v('#e-vkp')); const m = v('#e-vkm'); ed.vkMenge = m === '' ? null : Math.max(0, parseInt(m) || 0); ed.zustand = v('#e-zust'); }
  ed.notiz = v('#e-notiz'); ed.sichtbar = $('#e-vis') ? $('#e-vis').checked : true;
}
function slug(s) { return String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'artikel'; }
async function saveEd() {
  syncEd(); if (!ed.name.trim()) { toast('Bitte einen Namen eingeben'); return; }
  const body = {name: ed.name.trim(), kategorie: ed.kategorie, menge: ed.menge, beschreibung: ed.beschreibung.trim(), barcode: ed.barcode.trim(), preis: ed.preis, sichtbar: ed.sichtbar, notiz: ed.notiz.trim(), bilder: ed.bilder, angebot: ed.angebot, vkPreis: ed.vkPreis ?? null, vkMenge: ed.vkMenge ?? null, zustand: (ed.zustand || '').trim()};
  const b = $('#e-save'); b.disabled = true; b.textContent = 'Speichert …';
  try {
    if (ed.isNew) {
      let id = slug(body.name), n = 2; while (items.has(id)) id = slug(body.name) + '-' + n++;
      body.sort = Math.max(0, ...[...items.values()].map(a => a.sort || 0)) + 1;
      unwrap(await SB.from('pv_artikel').insert({id, data: body}));
    } else unwrap(await SB.rpc('pv_artikel_patch', {p_id: ed.id, p_patch: body}));
    for (const p of ed.removed) { if (p.startsWith(SB_IMG)) { try { await SB.storage.from('pv-bilder').remove([p.slice(SB_IMG.length)]); } catch (e) {} } }
    toast(ed.isNew ? 'Artikel angelegt' : 'Gespeichert'); closeSheet(); loadItems();
  } catch (e) { b.disabled = false; b.textContent = 'Speichern'; toast('Speichern fehlgeschlagen'); }
}
async function delEd() {
  if (!ed.confirmDel) { syncEd(); ed.confirmDel = true; return drawEdit(); }
  try {
    unwrap(await SB.from('pv_artikel').delete().eq('id', ed.id));
    for (const p of ed.bilder) if (p.startsWith(SB_IMG)) { try { await SB.storage.from('pv-bilder').remove([p.slice(SB_IMG.length)]); } catch (e) {} }
    toast('Artikel gelöscht'); closeSheet(); loadItems();
  } catch (e) { toast('Löschen fehlgeschlagen'); }
}
function shrink(file, max = 1200) {
  return new Promise(res => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => res(b || file), 'image/jpeg', .82); };
    img.onerror = () => { URL.revokeObjectURL(u); res(file); };
    img.src = u;
  });
}
$('#fileIn').addEventListener('change', async e => {
  const files = [...e.target.files]; e.target.value = '';
  if (galPick) { galPick = false; return galUpload(files); }
  if (!ed || !files.length) return;
  syncEd(); let n = 0;
  for (const f of files) {
    if (!/^image\//.test(f.type)) continue;
    const note = $('#upNote'); if (note) note.textContent = `Lade Foto ${++n} von ${files.length} hoch …`;
    try {
      const blob = await shrink(f), name = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
      unwrap(await SB.storage.from('pv-bilder').upload(name, blob, {contentType: 'image/jpeg', upsert: false}));
      ed.bilder.push(SB_IMG + name);
    } catch (x) { toast('Ein Foto konnte nicht hochgeladen werden'); }
  }
  drawEdit(); if (!ed.isNew) toast('Foto hinzugefügt – bitte speichern');
});
$('#sheetBody').addEventListener('click', e => {
  if (e.target.closest('#addPic')) return $('#fileIn').click();
  const rm = e.target.closest('[data-rm]'); if (rm && ed) { syncEd(); ed.removed.push(ed.bilder.splice(+rm.dataset.rm, 1)[0]); return drawEdit(); }
  if (e.target.closest('#e-save')) return saveEd();
  if (e.target.closest('#e-del')) return delEd();
});
$('#sheetBody').addEventListener('change', e => { if (e.target.id === 'e-ang' && ed) { syncEd(); drawEdit(); } });
$('#addBtn').addEventListener('click', () => { if (canEdit()) openEdit(null); });

/* ---------- Nutzer (Admin) ---------- */
async function renderUsers() {
  $('#users').innerHTML = '<div class="empty">Lade …</div>';
  try {
    const rows = unwrap(await SB.from('pv_profiles').select('id,name,email,role,approved,created_at').order('created_at'));
    $('#users').innerHTML = rows.map(u => {
      const self = u.id === me.id;
      return `<div class="usr ${u.approved ? '' : 'wait'}" data-u="${esc(u.id)}"><div class="top"><div><div class="n">${esc(u.name || '–')}${self ? ' <span class="muted" style="font-size:12px">· du</span>' : ''}</div><div class="e">${esc(u.email)}${u.approved ? '' : ' · wartet auf Freischaltung'}</div></div>
      ${self ? '' : `<label class="sw"><input type="checkbox" data-appr ${u.approved ? 'checked' : ''}><span></span></label>`}</div>
      ${self ? '' : `<div class="chips">${Object.entries(ROLE).map(([k, l]) => `<button class="chip ${u.role === k ? 'on' : ''}" data-role="${k}">${l}</button>`).join('')}<button class="chip" data-del style="border-color:var(--red);color:var(--red)">Entfernen</button></div>`}</div>`;
    }).join('') + '<div class="foot">Ansehen: nur lesen · Bearbeiten: Artikel und Fotos ändern · Admin: zusätzlich Nutzer verwalten</div>';
  } catch (e) { $('#users').innerHTML = '<div class="empty">Nutzerliste nicht ladbar.</div>'; }
}
async function updUser(id, patch, msg) { try { unwrap(await SB.from('pv_profiles').update(patch).eq('id', id)); toast(msg || 'Gespeichert'); } catch (e) { toast('Speichern fehlgeschlagen'); } renderUsers(); }
$('#users').addEventListener('change', e => { const r = e.target.closest('[data-u]'); if (r && e.target.matches('[data-appr]')) updUser(r.dataset.u, {approved: e.target.checked}, e.target.checked ? 'Freigeschaltet' : 'Zugang gesperrt'); });
$('#users').addEventListener('click', async e => {
  const r = e.target.closest('[data-u]'); if (!r) return;
  const ro = e.target.closest('[data-role]'); if (ro) return updUser(r.dataset.u, {role: ro.dataset.role}, 'Rolle: ' + ROLE[ro.dataset.role]);
  const d = e.target.closest('[data-del]');
  if (d) { if (!d.dataset.sure) { d.dataset.sure = 1; d.textContent = 'Wirklich entfernen?'; return; }
    try { unwrap(await SB.from('pv_profiles').delete().eq('id', r.dataset.u)); toast('Zugang entfernt'); } catch (x) { toast('Entfernen fehlgeschlagen'); } renderUsers(); }
});

/* ---------- Anfragen & Antworten im Design der Webseite ---------- */
let anf = [], anfLoaded = false, anfFilt = 'neu', aEd = null;
const ST = {neu: 'Neu', beantwortet: 'Beantwortet', erledigt: 'Erledigt'};
const datDe = d => d ? d.split('-').reverse().join('.') : '';
function wann(ts) {
  const d = new Date(ts), now = new Date(), m = Math.round((now - d) / 60000);
  if (m < 1) return 'gerade eben'; if (m < 60) return 'vor ' + m + ' Min.';
  if (d.toDateString() === now.toDateString()) return 'heute ' + d.toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'});
  const y = new Date(now); y.setDate(y.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'gestern';
  return d.toLocaleDateString('de-DE', {day: '2-digit', month: '2-digit', year: '2-digit'});
}
async function loadAnf() {
  if (!me) return;
  try { anf = unwrap(await SB.from('pv_anfragen').select('*').order('created_at', {ascending: false}).limit(500)); anfLoaded = true; }
  catch (e) { if (!anfLoaded) { $('#anfList').innerHTML = '<div class="empty">Anfragen nicht ladbar.</div>'; } return; }
  const neu = anf.filter(a => a.status === 'neu').length;
  $('#navAnf').innerHTML = 'Anfragen' + (neu ? '<sup class="nb">' + neu + '</sup>' : ''); renderHero();
  if (view === 'anf') renderAnf();
  if (aEd && aEd.detail && !$('#sheet').hidden) { const f = anf.find(x => x.id === aEd.a.id); if (f && (f.entwurf_status !== aEd.a.entwurf_status || f.status !== aEd.a.status)) openAnf(f.id); }
}
function renderAnf() {
  const c = {neu: 0, beantwortet: 0, erledigt: 0}; anf.forEach(a => c[a.status]++);
  $('#anfFilt').innerHTML = [['neu', 'Neu'], ['beantwortet', 'Beantwortet'], ['erledigt', 'Erledigt'], ['alle', 'Alle']].map(([k, l]) => `<button class="chip ${anfFilt === k ? 'on' : ''}" data-af="${k}">${l}${k !== 'alle' && c[k] ? ' · ' + c[k] : ''}</button>`).join('');
  $('#anfNew').hidden = !canEdit();
  if (!anfLoaded) { $('#anfList').innerHTML = '<div class="empty">Lade …</div>'; return; }
  const l = anf.filter(a => anfFilt === 'alle' || a.status === anfFilt);
  if (!l.length) { $('#anfList').innerHTML = `<div class="empty">${anfFilt === 'neu' ? 'Keine neuen Anfragen.<br>Neue Anfragen von der Webseite erscheinen hier automatisch.' : 'Nichts in dieser Liste.'}</div>`; return; }
  $('#anfList').innerHTML = l.map(a => {
    const info = [a.anlass, datDe(a.datum), a.gaeste ? a.gaeste + ' Gäste' : '', a.quelle === 'manuell' ? 'eigene Mail' : ''].filter(Boolean).join(' · ') || a.email;
    return `<div class="ai ${a.status}" data-a="${esc(a.id)}"><div class="l"><div class="n">${esc(a.name)}</div><div class="p">${esc(info)}</div></div><div class="r">${esc(wann(a.created_at))}<br><span>${a.status === 'neu' && a.entwurf_status === 'fertig' ? '<i class="ki">✦ Entwurf</i>' : a.status === 'neu' && a.entwurf_status === 'laeuft' ? 'KI schreibt …' : ST[a.status]}</span></div></div>`;
  }).join('');
}
function openAnf(id) {
  const a = anf.find(x => x.id === id); if (!a) return;
  aEd = {a, confirmDel: false, detail: true};
  const rowI = (k, v) => v ? `<tr><td>${k}</td><td>${v}</td></tr>` : '';
  const ant = (a.antworten || []).slice().reverse();
  const ed = canEdit();
  openSheet(a.name, `<table class="kv">${rowI('E-Mail', esc(a.email))}${rowI('Telefon', esc(a.telefon))}${rowI('Anlass', esc(a.anlass))}${rowI('Datum', datDe(a.datum))}${rowI('Gäste', a.gaeste ? String(a.gaeste) : '')}${rowI('Ort', esc(a.ort))}${rowI('Übergabe', esc(a.weg))}${rowI('Eingang', esc(new Date(a.created_at).toLocaleString('de-DE', {dateStyle: 'medium', timeStyle: 'short'})))}${rowI('Status', ST[a.status])}</table>
  ${a.nachricht ? `<div class="fb-l">Nachricht</div><div class="msgbox">${esc(a.nachricht)}</div>` : ''}
  ${ed && a.status !== 'erledigt' ? kiKarte(a) : ''}
  ${ant.length ? `<div class="fb-l">Antworten</div>` + ant.map(x => `<div class="antw"><b>${esc(x.betreff)}</b><small>${esc(new Date(x.zeit).toLocaleString('de-DE', {dateStyle: 'medium', timeStyle: 'short'}))} · ${esc(x.von || '')}</small><div>${esc(x.text)}</div></div>`).join('') : ''}
  ${ed ? `<div class="acts"><button class="btn solid" id="a-reply">Antworten</button></div>
  <div class="acts" style="margin-top:10px">${a.telefon ? `<button class="btn" id="a-tel">Anrufen</button>` : ''}<button class="btn" id="a-done">${a.status === 'erledigt' ? 'Wieder öffnen' : 'Erledigt'}</button><button class="btn danger" id="a-del">Löschen</button></div>` : ''}`);
}
const VORL = {
  angebot: {l: 'Angebot', b: a => 'Ihr Angebot' + (a.datum ? ' für den ' + datDe(a.datum) : ''), t: a => `${anrede(a)}\n\nvielen Dank für Ihre Anfrage${a.anlass ? ' für Ihre ' + a.anlass : ''}${a.datum ? ' am ' + datDe(a.datum) : ''}. Gerne machen wir Ihnen folgendes Angebot:\n\n[ANGEBOT]\n\nDas Angebot gilt 14 Tage. Geben Sie uns kurz Bescheid, dann reservieren wir alles für Sie.`},
  termin: {l: 'Termin bestätigen', b: a => 'Ihr Termin' + (a.datum ? ' am ' + datDe(a.datum) : '') + ' ist reserviert', t: a => `${anrede(a)}\n\nwir haben ${a.datum ? 'den ' + datDe(a.datum) : 'Ihren Wunschtermin'} für Sie fest eingeplant – vielen Dank für Ihr Vertrauen!\n\n${a.weg === 'Lieferung gewünscht' ? 'Wir liefern am Vortag und holen alles am Tag danach wieder ab. Die genaue Uhrzeit stimmen wir kurz vorher mit Ihnen ab.' : 'Abholung und Rückgabe stimmen wir kurz vorher mit Ihnen ab.'}\n\nBei Fragen sind wir jederzeit für Sie da.`},
  frage: {l: 'Rückfrage', b: a => 'Kurze Rückfrage zu Ihrer Anfrage', t: a => `${anrede(a)}\n\nvielen Dank für Ihre Anfrage! Damit wir Ihnen ein passendes Angebot machen können, brauchen wir noch ein paar Angaben:\n\n– ${a.datum ? '' : 'An welchem Datum findet Ihre Feier statt?\n– '}${a.gaeste ? '' : 'Mit wie vielen Gästen rechnen Sie?\n– '}Möchten Sie selbst abholen oder sollen wir liefern?\n\nAntworten Sie einfach auf diese E-Mail.`},
  voll: {l: 'Ausgebucht', b: a => 'Ihre Anfrage' + (a.datum ? ' für den ' + datDe(a.datum) : ''), t: a => `${anrede(a)}\n\nvielen Dank für Ihre Anfrage. Leider sind wir ${a.datum ? 'am ' + datDe(a.datum) : 'zu Ihrem Wunschtermin'} bereits ausgebucht.\n\nGerne prüfen wir für Sie einen anderen Termin oder einen Teil der Ausstattung. Antworten Sie einfach auf diese E-Mail.`},
  frei: {l: 'Freier Text', b: a => a.anlass ? 'Ihre Anfrage: ' + a.anlass : 'Ihre Anfrage bei Ostalb Partyverleih', t: a => `${anrede(a)}\n\n`}
};
function anrede(a) { const n = (a.name || '').trim(); return n ? 'Guten Tag ' + n + ',' : 'Guten Tag,'; }
function openReply(a, manual) {
  aEd = {a: a || {name: '', email: '', anlass: '', datum: null, gaeste: null, weg: ''}, manual: !!manual, vorl: manual ? 'frei' : (a.status === 'neu' ? 'angebot' : 'frei'), pos: [], tage: 1, lief: a && a.weg === 'Lieferung gewünscht' ? null : null};
  loadPakete();
  drawReply(true);
}
function drawReply(fill) {
  const a = aEd.a, v = VORL[aEd.vorl];
  const pf = fill && aEd.prefill ? aEd.prefill : null; aEd.prefill = null;
  const prev = pf ? {b: pf.b, t: pf.t, n: a.name, e: a.email} : fill ? null : {b: $('#r-betr').value, t: $('#r-text').value, n: $('#r-name') ? $('#r-name').value : a.name, e: $('#r-mail') ? $('#r-mail').value : a.email};
  openSheet(aEd.manual ? 'Neue Mail' : 'Antwort an ' + a.name, `
  <div class="chips">${Object.entries(VORL).map(([k, x]) => `<button class="chip ${aEd.vorl === k ? 'on' : ''}" data-vl="${k}">${x.l}</button>`).join('')}</div>
  ${aEd.manual ? `<div class="row2"><div class="fld"><label for="r-name">Name</label><input id="r-name" autocomplete="off" value="${esc(prev ? prev.n : '')}"></div><div class="fld"><label for="r-mail">E-Mail</label><input id="r-mail" type="email" autocomplete="off" value="${esc(prev ? prev.e : '')}"></div></div>` : `<div class="fld"><label>An</label><input value="${esc(a.email)}" disabled></div>`}
  <div class="fld"><label for="r-betr">Betreff</label><input id="r-betr" maxlength="150" value="${esc(prev ? prev.b : v.b(a))}"></div>
  <div class="fld"><label for="r-text">Text</label><textarea id="r-text" rows="13" maxlength="8000">${esc(prev ? prev.t : v.t(a))}</textarea></div>
  ${aEd.vorl === 'angebot' ? '<div id="posBox"></div>' : ''}
  <div class="muted" style="font-size:12px;margin-top:8px">„Viele Grüße, ${esc(me.name || 'Christian Hitzler')}, Ostalb Partyverleih“ wird automatisch angehängt. Die Mail geht im Design der Webseite raus, eine Kopie landet in anfrage@.</div>
  <div class="acts"><button class="btn" id="r-back">Zurück</button><button class="btn solid" id="r-send">Senden</button></div>`);
  if (aEd.vorl === 'angebot') renderPos();
}
async function sendReply() {
  const a = aEd.a, b = $('#r-send');
  const name = aEd.manual ? $('#r-name').value.trim() : a.name, mail = aEd.manual ? $('#r-mail').value.trim() : a.email;
  const betr = $('#r-betr').value.trim(), text = $('#r-text').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return toast('Bitte eine gültige E-Mail-Adresse eingeben');
  if (!betr || !text) return toast('Bitte Betreff und Text ausfüllen');
  const ang = aEd.vorl === 'angebot' && aEd.pos.length ? {tage: aEd.tage, lieferung: aEd.lief || 0, posten: aEd.pos.map(x => ({name: x.name, menge: x.menge, preis: x.preis || 0}))} : null;
  if (!b.dataset.sure) {
    let warn = '';
    if (aEd.vorl === 'angebot' && !ang) warn = 'Keine Positionen – trotzdem senden?';
    else if (ang && ang.posten.some(x => !x.preis)) warn = 'Positionen ohne Preis (= inklusive) – senden?';
    if (warn) { b.dataset.sure = 1; b.textContent = warn; return; }
  }
  b.disabled = true; b.textContent = 'Wird gesendet …';
  try {
    const s = (await SB.auth.getSession()).data.session; if (!s) throw new Error('Bitte neu anmelden.');
    const fd = new FormData(); fd.append('token', s.access_token); fd.append('an', mail); fd.append('kunde', name); fd.append('betreff', betr); fd.append('text', text); if (ang) fd.append('angebot', JSON.stringify(ang));
    const r = await fetch(ANTWORT_URL, {method: 'POST', body: fd}); const j = await r.json().catch(() => ({ok: false, msg: 'Server antwortet nicht.'}));
    if (!j.ok) throw new Error(j.msg || 'Senden fehlgeschlagen');
    const eintrag = {zeit: j.zeit || new Date().toISOString(), betreff: betr, text, von: me.name || me.email};
    if (ang) { eintrag.angebot = ang; eintrag.summe = j.summe; }
    if (ang && cfg.savePrice) for (const x of aEd.pos) { const it = x.id && items.get(x.id); if (it && x.preis > 0 && +it.preis !== x.preis) { try { await SB.rpc('pv_artikel_patch', {p_id: x.id, p_patch: {preis: x.preis}}); it.preis = x.preis; } catch (e) {} } }
    try {
      if (aEd.manual) unwrap(await SB.from('pv_anfragen').insert({name: name || mail, email: mail, quelle: 'manuell', status: 'beantwortet', antworten: [eintrag]}));
      else unwrap(await SB.from('pv_anfragen').update({antworten: (a.antworten || []).concat([eintrag]), status: a.status === 'erledigt' ? 'erledigt' : 'beantwortet'}).eq('id', a.id));
    } catch (e) { toast('Gesendet – aber nicht in der Liste gespeichert'); }
    toast('Gesendet an ' + mail); closeSheet(); loadAnf();
  } catch (e) { b.disabled = false; b.textContent = 'Senden'; delete b.dataset.sure; toast(e.message && e.message.length < 90 ? e.message : 'Senden fehlgeschlagen'); }
}
async function anfStatus(st) {
  const a = aEd.a;
  try { unwrap(await SB.from('pv_anfragen').update({status: st}).eq('id', a.id)); toast(st === 'erledigt' ? 'Als erledigt markiert' : 'Wieder geöffnet'); closeSheet(); loadAnf(); }
  catch (e) { toast('Speichern fehlgeschlagen'); }
}
async function anfDel() {
  if (!aEd.confirmDel) { aEd.confirmDel = true; $('#a-del').textContent = 'Wirklich löschen?'; return; }
  try { unwrap(await SB.from('pv_anfragen').delete().eq('id', aEd.a.id)); toast('Anfrage gelöscht'); closeSheet(); loadAnf(); }
  catch (e) { toast('Löschen fehlgeschlagen'); }
}
$('#anfFilt').addEventListener('click', e => { const b = e.target.closest('[data-af]'); if (b) { anfFilt = b.dataset.af; renderAnf(); } });
$('#anfList').addEventListener('click', e => { const r = e.target.closest('[data-a]'); if (r) openAnf(r.dataset.a); });
$('#anfNew').addEventListener('click', () => { if (canEdit()) openReply(null, true); });
$('#sheetBody').addEventListener('click', e => {
  if (!aEd) return;
  if (e.target.closest('#a-reply')) return openReply(aEd.a, false);
  if (e.target.closest('#k-use')) return kiUebernehmen(aEd.a);
  if (e.target.closest('#k-neu')) { const b = e.target.closest('#k-neu'); b.disabled = true; b.textContent = 'Startet …'; return kiStart(aEd.a); }
  if (e.target.closest('#a-tel')) { const t = 'tel:' + aEd.a.telefon.replace(/[^\d+]/g, ''); return N ? N.openUrl(t) : (location.href = t); }
  if (e.target.closest('#a-done')) return anfStatus(aEd.a.status === 'erledigt' ? (aEd.a.antworten || []).length ? 'beantwortet' : 'neu' : 'erledigt');
  if (e.target.closest('#a-del')) return anfDel();
  const vl = e.target.closest('[data-vl]');
  if (vl) { const changed = vl.dataset.vl !== aEd.vorl; aEd.vorl = vl.dataset.vl; if (changed) { const keepN = $('#r-name') ? [$('#r-name').value, $('#r-mail').value] : null; drawReply(true); if (keepN) { $('#r-name').value = keepN[0]; $('#r-mail').value = keepN[1]; } } return; }
  if (e.target.closest('#r-back')) return aEd.manual ? closeSheet() : openAnf(aEd.a.id);
  if (e.target.closest('#r-send')) return sendReply();
});

/* ---------- KI-Entwurf ---------- */
function kiKarte(a) {
  const e = a.entwurf, st = a.entwurf_status;
  if (st === 'laeuft') return `<div class="kik"><b>✦ KI schreibt einen Entwurf …</b><small>Dauert meist 10–20 Sekunden. Das Fenster aktualisiert sich von selbst.</small></div>`;
  if (st === 'fertig' && e) return `<div class="kik ok"><b>✦ KI-Entwurf bereit · ${e.art === 'angebot' ? 'Angebot mit ' + e.posten.length + ' Positionen' : 'Rückfrage'}</b>
    <small>${esc(e.betreff)}</small>${e.hinweis ? `<div class="kih">Bitte prüfen: ${esc(e.hinweis)}</div>` : ''}
    <div class="acts" style="margin-top:12px"><button class="btn" id="k-neu">Neu schreiben</button><button class="btn solid" id="k-use">Entwurf öffnen</button></div></div>`;
  if (st === 'fehler') return `<div class="kik err"><b>KI-Entwurf nicht möglich</b><small>${esc(a.entwurf_info || 'Unbekannter Fehler')}</small><div class="acts" style="margin-top:12px"><button class="btn" id="k-neu">Erneut versuchen</button></div></div>`;
  return `<div class="kik"><b>✦ KI-Entwurf</b><small>Die KI schlägt Artikel, Mengen und Text passend zur Anfrage vor. Du prüfst und sendest.</small><div class="acts" style="margin-top:12px"><button class="btn" id="k-neu">Entwurf erstellen</button></div></div>`;
}
async function kiStart(a) {
  try {
    const s = (await SB.auth.getSession()).data.session; if (!s) throw new Error('Bitte neu anmelden.');
    const r = await fetch(KI_URL, {method: 'POST', headers: {'Content-Type': 'application/json', apikey: SB_KEY, Authorization: 'Bearer ' + s.access_token}, body: JSON.stringify({id: a.id})});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.msg || 'KI nicht erreichbar');
    a.entwurf_status = 'laeuft'; openAnf(a.id); renderAnf();
    kiWarte(a.id, 0);
  } catch (e) { toast(e.message || 'KI nicht erreichbar'); }
}
function kiWarte(id, n) {
  // Falls Live-Aktualisierung nicht greift: alle 4 s nachsehen, höchstens 1 Minute
  setTimeout(async () => {
    const a = anf.find(x => x.id === id); if (!a || a.entwurf_status !== 'laeuft' || n > 15) return;
    await loadAnf(); kiWarte(id, n + 1);
  }, 4000);
}
function kiUebernehmen(a) {
  const e = a.entwurf; if (!e) return;
  openReply(a, false);
  aEd.vorl = e.art === 'angebot' ? 'angebot' : 'frage';
  aEd.tage = e.tage || 1;
  aEd.pos = (e.posten || []).filter(x => items.has(x.id)).map(x => { const it = items.get(x.id); return {id: x.id, name: it.name, menge: x.menge, preis: +it.preis || x.preis || 0}; });
  aEd.prefill = {b: e.betreff, t: e.text};
  drawReply(true);
  if (e.hinweis) toast('Bitte prüfen: ' + e.hinweis.slice(0, 80));
}

/* ---------- Angebots-Baukasten: Artikel und Pakete aus dem Inventar ---------- */
let pakete = [];
async function loadPakete() { try { pakete = unwrap(await SB.from('pv_pakete').select('*').order('sort').order('name')); if ($('#posBox')) renderPos(); } catch (e) {} }
const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const fmtEur = n => (+n || 0).toLocaleString('de-DE', {style: 'currency', currency: 'EUR'});
function posSumme() { return aEd.pos.reduce((s, x) => s + x.menge * (x.preis || 0) * aEd.tage, 0) + (aEd.lief || 0); }
function addPos(id, menge) {
  const it = items.get(id); if (!it || menge <= 0) return;
  const x = aEd.pos.find(p => p.id === id);
  if (x) x.menge += menge; else aEd.pos.push({id, name: it.name, menge, preis: +it.preis || 0});
}
function addPaket(pid) {
  const pk = pakete.find(p => p.id === pid); if (!pk) return;
  const f = aEd.a.gaeste && pk.gaeste ? aEd.a.gaeste / pk.gaeste : 1;
  let n = 0;
  for (const [id, q] of Object.entries(pk.inc || {})) { if (!items.has(id)) continue; addPos(id, q >= 10 ? Math.ceil(q * f) : q); n++; }
  toast(pk.name + ': ' + n + ' Artikel' + (f !== 1 ? ' für ' + aEd.a.gaeste + ' Gäste' : ''));
  renderPos();
}
function renderPos() {
  const box = $('#posBox'); if (!box) return;
  const P = aEd.pos;
  box.innerHTML = `<div class="fb-l">Angebot zusammenstellen</div>
  <div class="chips">${pakete.map(p => `<button class="chip" data-pk="${esc(p.id)}">+ ${esc(p.name)}</button>`).join('')}<button class="chip" id="pickOpen">+ Artikel</button></div>
  ${aEd.a.gaeste ? `<div class="muted" style="font-size:11.5px;margin:-2px 0 6px">Pakete werden auf ${aEd.a.gaeste} Gäste umgerechnet.</div>` : ''}
  <div id="posRows">${P.map((x, i) => { const it = items.get(x.id), zuviel = it && x.menge > (+it.menge || 0);
    return `<div class="pos" data-i="${i}"><div class="pn">${esc(x.name)}${zuviel ? `<small class="warn">nur ${+it.menge || 0} im Bestand</small>` : ''}</div>
    <input class="pq" type="number" inputmode="numeric" min="0" value="${x.menge}" aria-label="Menge"><span class="px">×</span>
    <input class="pp" inputmode="decimal" placeholder="€" value="${x.preis ? String(x.preis).replace('.', ',') : ''}" aria-label="Preis pro Tag">
    <button class="pr" data-rmp="${i}" aria-label="Entfernen">✕</button></div>`; }).join('') || '<div class="muted" style="font-size:13px;padding:8px 0">Noch keine Positionen. Paket oder Artikel antippen.</div>'}</div>
  <div class="row2"><div class="fld"><label for="p-tage">Miettage</label><input id="p-tage" type="number" inputmode="numeric" min="1" max="30" value="${aEd.tage}"></div>
  <div class="fld"><label for="p-lief">Lieferung & Aufbau (€)</label><input id="p-lief" inputmode="decimal" placeholder="keine" value="${aEd.lief ? String(aEd.lief).replace('.', ',') : ''}"></div></div>
  <div class="psum"><span>Gesamt</span><b id="pSum">${fmtEur(posSumme())}</b></div>
  <label class="set" style="margin-top:4px"><div class="l">Preise im Inventar merken<small>Beim nächsten Angebot sind sie schon eingetragen</small></div><span class="sw"><input type="checkbox" id="p-save" ${cfg.savePrice ? 'checked' : ''}><span></span></span></label>
  ${P.length ? `<div class="row2" style="align-items:flex-end"><div class="fld"><label for="p-pkname">Als Paket speichern</label><input id="p-pkname" maxlength="60" placeholder="z. B. Hochzeit 80 Gäste"></div><button class="btn" id="p-pksave" style="flex:none;margin-bottom:2px">Speichern</button></div>` : ''}`;
}
function updSum() { const e = $('#pSum'); if (e) e.textContent = fmtEur(posSumme()); }
$('#sheetBody').addEventListener('input', e => {
  if (!aEd || !aEd.pos) return;
  const row = e.target.closest('.pos');
  if (row) { const x = aEd.pos[+row.dataset.i]; if (e.target.classList.contains('pq')) x.menge = Math.max(0, parseInt(e.target.value) || 0); if (e.target.classList.contains('pp')) x.preis = Math.max(0, Math.round(num(e.target.value) * 100) / 100); updSum(); return; }
  if (e.target.id === 'p-tage') { aEd.tage = Math.max(1, Math.min(30, parseInt(e.target.value) || 1)); updSum(); }
  if (e.target.id === 'p-lief') { aEd.lief = Math.max(0, Math.round(num(e.target.value) * 100) / 100); updSum(); }
});
$('#sheetBody').addEventListener('change', e => { if (e.target.id === 'p-save') { cfg.savePrice = e.target.checked; saveCfg(); } if (e.target.classList && e.target.classList.contains('pq')) renderPos(); });
$('#sheetBody').addEventListener('click', async e => {
  if (!aEd || !aEd.pos) return;
  const pk = e.target.closest('[data-pk]'); if (pk) return addPaket(pk.dataset.pk);
  const rm = e.target.closest('[data-rmp]'); if (rm) { aEd.pos.splice(+rm.dataset.rmp, 1); return renderPos(); }
  if (e.target.closest('#pickOpen')) return openPicker();
  if (e.target.closest('#p-pksave')) {
    const name = $('#p-pkname').value.trim(); if (!name) return toast('Bitte einen Paketnamen eingeben');
    const inc = {}; aEd.pos.forEach(x => { if (x.id && x.menge) inc[x.id] = x.menge; });
    try { unwrap(await SB.from('pv_pakete').insert({name, gaeste: aEd.a.gaeste || 50, inc, sort: pakete.length + 1})); toast('Paket „' + name + '“ gespeichert'); loadPakete(); }
    catch (x) { toast('Paket nicht gespeichert'); }
  }
});
/* Artikel-Auswahl (Vollbild über dem Antwort-Fenster) */
let pickQ = '';
function openPicker() { pickQ = ''; $('#pickSearch').value = ''; renderPicker(); $('#picker').hidden = false; }
function renderPicker() {
  const q = pickQ.toLowerCase().trim();
  const l = [...items.values()].filter(a => !q || (a.name + ' ' + (a.beschreibung || '')).toLowerCase().includes(q)).sort((a, b) => collator.compare(a.name, b.name));
  $('#pickList').innerHTML = l.map(a => { const x = aEd.pos.find(p => p.id === a.id), im = imgUrl((a.bilder || [])[0]);
    return `<div class="pk-i" data-pid="${esc(a.id)}"><div class="ph" style="${im ? `background-image:url('${esc(im)}')` : ''}"></div><div class="l"><div class="n">${esc(a.name)}</div><div class="p">${+a.menge || 0} im Bestand${a.preis ? ' · ' + fmtEur(a.preis) : ''}</div></div><b class="cnt">${x ? x.menge : ''}</b><button class="ring-btn" aria-label="Hinzufügen">${PLUS}</button></div>`; }).join('') || '<div class="empty">Nichts gefunden.</div>';
}
$('#pickSearch').addEventListener('input', e => { pickQ = e.target.value; renderPicker(); });
$('#pickList').addEventListener('click', e => { const r = e.target.closest('[data-pid]'); if (!r) return; const id = r.dataset.pid, x = aEd.pos.find(p => p.id === id); addPos(id, x ? 1 : Math.max(1, aEd.a.gaeste && /geschirr|glaeser|besteck/.test(items.get(id).kategorie) ? aEd.a.gaeste : 1)); renderPicker(); });
$('#pickDone').addEventListener('click', () => { $('#picker').hidden = true; renderPos(); });

/* ---------- Galerie (erscheint auf ostalbpartyverleih.de) ---------- */
const GAL_IMG = SB_IMG + 'galerie/';
let gal = [], galLoaded = false, galPick = false, gEd = null, galFilt = 'alle';
let gkats = [];
const galKats = () => [...new Set(gkats.map(k => k.name).concat(gal.map(g => g.kategorie).filter(Boolean)))];
async function ensureKat(name) { if (!name || gkats.some(k => k.name === name)) return; try { unwrap(await SB.from('pv_galerie_kat').insert({name, sort: Math.max(0, ...gkats.map(k => k.sort || 0)) + 1})); } catch (e) {} }
const galVis = () => galFilt === 'alle' ? gal : gal.filter(g => (g.kategorie || '') === galFilt);
async function loadGal() {
  try {
    gal = unwrap(await SB.from('pv_galerie').select('id,url,titel,kategorie,sort,sichtbar,created_at').order('sort').order('created_at'));
    try { gkats = unwrap(await SB.from('pv_galerie_kat').select('name,sort').order('sort').order('name')); } catch (e) {}
    galLoaded = true;
  } catch (e) { if (!galLoaded) $('#galList').innerHTML = '<div class="empty">Galerie nicht ladbar.</div>'; return; }
  renderGal();
}
function renderGal() {
  const ed = canEdit(), on = gal.filter(g => g.sichtbar).length;
  $('#galAdd').hidden = !ed;
  $('#galCount').textContent = gal.length ? gal.length + ' Bilder · ' + on + ' auf der Webseite' : '';
  const kats = galKats(), ohne = gal.filter(g => !g.kategorie).length;
  if (galFilt !== 'alle' && galFilt !== '' && !kats.includes(galFilt)) galFilt = 'alle';
  $('#galFilt').innerHTML = `<button class="chip ${galFilt === 'alle' ? 'on' : ''}" data-gf="alle">Alle · ${gal.length}</button>` + kats.map(k => `<button class="chip ${galFilt === k ? 'on' : ''}" data-gf="${esc(k)}">${esc(k)} · ${gal.filter(g => g.kategorie === k).length}</button>`).join('') + (ohne ? `<button class="chip ${galFilt === '' ? 'on' : ''}" data-gf="">Ohne Kategorie · ${ohne}</button>` : '') + (ed ? `<button class="chip add" id="gkNew">+ Kategorie</button><button class="chip add" id="gkMan">Bearbeiten</button>` : '');
  $('#galAdd').textContent = galFilt && galFilt !== 'alle' ? 'Bilder zu „' + galFilt + '“ hinzufügen' : 'Bilder hinzufügen';
  const L = galVis();
  if (!gal.length) { $('#galList').innerHTML = '<div class="empty">Noch keine Bilder.' + (ed ? '<br>Tippe auf „Bilder hinzufügen“.' : '') + '</div>'; return; }
  if (!L.length) { $('#galList').innerHTML = '<div class="empty">Keine Bilder in dieser Kategorie.</div>'; return; }
  $('#galList').innerHTML = L.map((g, i) => `<div class="gi ${g.sichtbar ? '' : 'off'}" data-g="${esc(g.id)}">
    <div class="ph" style="background-image:url('${esc(g.url)}')"></div>
    <div class="l"><div class="n">${esc(g.titel) || '<span class="muted">Ohne Titel</span>'}</div><div class="p">${g.kategorie ? esc(g.kategorie) + ' · ' : ''}${g.sichtbar ? 'Auf der Webseite' : 'Ausgeblendet'} · Platz ${i + 1}</div></div>
    ${ed ? `<div class="qty"><button class="ring-btn" data-mv="-1" aria-label="Nach vorne" ${i ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg></button><button class="ring-btn" data-mv="1" aria-label="Nach hinten" ${i < L.length - 1 ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button></div>` : ''}</div>`).join('');
}
async function galUpload(files) {
  files = files.filter(f => /^image\//.test(f.type)); if (!files.length) return;
  let n = 0, sort = Math.max(0, ...gal.map(g => g.sort || 0));
  for (const f of files) {
    $('#galCount').textContent = `Lade Bild ${++n} von ${files.length} hoch …`;
    try {
      const blob = await shrink(f, 1600), name = 'galerie/' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
      unwrap(await SB.storage.from('pv-bilder').upload(name, blob, {contentType: 'image/jpeg', upsert: false}));
      unwrap(await SB.from('pv_galerie').insert({url: SB_IMG + name, titel: '', kategorie: galFilt !== 'alle' ? galFilt : '', sort: ++sort, sichtbar: true}));
    } catch (x) { toast('Ein Bild konnte nicht hochgeladen werden'); }
  }
  toast(n === 1 ? 'Bild hinzugefügt' : n + ' Bilder hinzugefügt'); loadGal();
}
async function galMove(id, d) {
  const L = galVis(), vi = L.findIndex(g => g.id === id), nb = L[vi + d]; if (vi < 0 || !nb) return;
  const i = gal.findIndex(g => g.id === id), j = gal.findIndex(g => g.id === nb.id);
  [gal[i], gal[j]] = [gal[j], gal[i]]; renderGal();
  try { await Promise.all(gal.map((g, k) => g.sort === k + 1 ? null : SB.from('pv_galerie').update({sort: k + 1}).eq('id', g.id).then(unwrap)).filter(Boolean)); gal.forEach((g, k) => g.sort = k + 1); }
  catch (e) { toast('Reihenfolge nicht gespeichert'); loadGal(); }
}
function openGalEdit(id) {
  const g = gal.find(x => x.id === id); if (!g) return;
  gEd = Object.assign({}, g); const ro = !canEdit(), dis = ro ? ' disabled' : '';
  openSheet('Galerie-Bild', `<div class="gbig" style="background-image:url('${esc(g.url)}')"></div>
  <div class="fld"><label for="g-kat">Kategorie</label><input id="g-kat" maxlength="40" value="${esc(g.kategorie || '')}" placeholder="Vorschlag antippen oder eigene eintippen"${dis}></div>
  ${ro ? '' : `<div class="chips" id="g-kats">${galKats().map(k => `<button class="chip ${k === g.kategorie ? 'on' : ''}" data-gk="${esc(k)}">${esc(k)}</button>`).join('')}</div><div class="muted" style="font-size:11.5px;margin-top:-4px">Neue Kategorie: einfach oben eintippen und speichern.</div>`}
  <div class="fld"><label for="g-titel">Bildunterschrift (optional)</label><input id="g-titel" maxlength="120" value="${esc(g.titel)}" placeholder="z. B. Hochzeit im Juni"${dis}></div>
  <label class="set" style="margin-top:12px"><div class="l">Auf der Webseite zeigen<small>Unter „Galerie“ auf ostalbpartyverleih.de</small></div><span class="sw"><input type="checkbox" id="g-vis" ${g.sichtbar ? 'checked' : ''}${dis}><span></span></span></label>
  ${ro ? '' : `<div class="acts"><button class="btn danger" id="g-del">${gEd.confirmDel ? 'Wirklich löschen?' : 'Löschen'}</button><button class="btn solid" id="g-save">Speichern</button></div>`}`);
}
async function galSave() {
  const t = $('#g-titel').value.trim().slice(0, 120), v = $('#g-vis').checked, k = $('#g-kat').value.trim().replace(/\s+/g, ' ').slice(0, 40);
  try { await ensureKat(k); unwrap(await SB.from('pv_galerie').update({titel: t, sichtbar: v, kategorie: k}).eq('id', gEd.id)); toast('Gespeichert'); closeSheet(); loadGal(); }
  catch (e) { toast('Speichern fehlgeschlagen'); }
}
async function galDel() {
  if (!gEd.confirmDel) { gEd.confirmDel = true; $('#g-del').textContent = 'Wirklich löschen?'; return; }
  try {
    unwrap(await SB.from('pv_galerie').delete().eq('id', gEd.id));
    if (gEd.url.startsWith(GAL_IMG)) { try { await SB.storage.from('pv-bilder').remove([gEd.url.slice(SB_IMG.length)]); } catch (e) {} }
    toast('Bild gelöscht'); closeSheet(); loadGal();
  } catch (e) { toast('Löschen fehlgeschlagen'); }
}
$('#galAdd').addEventListener('click', () => { if (!canEdit()) return; galPick = true; $('#fileIn').click(); });
$('#galList').addEventListener('click', e => {
  const row = e.target.closest('[data-g]'); if (!row) return;
  const mv = e.target.closest('[data-mv]'); if (mv) { if (canEdit()) galMove(row.dataset.g, +mv.dataset.mv); return; }
  openGalEdit(row.dataset.g);
});
$('#sheetBody').addEventListener('click', e => {
  if (e.target.closest('#g-save')) galSave(); if (e.target.closest('#g-del')) galDel();
  const gk = e.target.closest('[data-gk]'); if (gk && gEd) { const inp = $('#g-kat'); inp.value = inp.value === gk.dataset.gk ? '' : gk.dataset.gk; $$('#g-kats .chip').forEach(c => c.classList.toggle('on', c.dataset.gk === inp.value)); }
});
$('#sheetBody').addEventListener('input', e => { if (e.target.id === 'g-kat') $$('#g-kats .chip').forEach(c => c.classList.toggle('on', c.dataset.gk === e.target.value.trim())); });
$('#galFilt').addEventListener('click', e => { const b = e.target.closest('[data-gf]'); if (b) { galFilt = b.dataset.gf; renderGal(); } });
/* Galerie-Kategorien anlegen, umbenennen, löschen */
function openKatNew() {
  openSheet('Neue Kategorie', `<div class="fld"><label for="gk-name">Name der Kategorie</label><input id="gk-name" maxlength="40" placeholder="z. B. Taufe, Weihnachtsfeier"></div><div class="acts"><button class="btn solid" id="gk-create">Anlegen</button></div>`);
  setTimeout(() => { const i = $('#gk-name'); if (i) i.focus(); }, 80);
}
async function katCreate() {
  const n = $('#gk-name').value.trim().replace(/\s+/g, ' ').slice(0, 40); if (!n) return toast('Bitte einen Namen eingeben');
  if (galKats().includes(n)) { galFilt = n; closeSheet(); renderGal(); return toast('„' + n + '“ gibt es schon'); }
  try { unwrap(await SB.from('pv_galerie_kat').insert({name: n, sort: Math.max(0, ...gkats.map(k => k.sort || 0)) + 1})); galFilt = n; closeSheet(); toast('Kategorie „' + n + '“ angelegt'); loadGal(); }
  catch (e) { toast('Anlegen fehlgeschlagen'); }
}
function openKatMan() {
  const ks = galKats();
  openSheet('Kategorien bearbeiten', ks.map((k, i) => `<div class="kmr" data-km="${esc(k)}"><input value="${esc(k)}" maxlength="40" aria-label="Name"><span class="muted">${gal.filter(g => g.kategorie === k).length}</span><button class="btn" data-kmsave>Speichern</button><button class="btn danger" data-kmdel>Löschen</button></div>`).join('') + '<div class="muted" style="font-size:12px;margin-top:12px">Umbenennen ändert die Kategorie bei allen Bildern. Beim Löschen bleiben die Bilder erhalten und stehen danach unter „Ohne Kategorie“.</div>');
}
async function katRename(alt, neu) {
  neu = neu.trim().replace(/\s+/g, ' ').slice(0, 40); if (!neu || neu === alt) return;
  try {
    if (gkats.some(k => k.name === alt)) { if (gkats.some(k => k.name === neu)) unwrap(await SB.from('pv_galerie_kat').delete().eq('name', alt)); else unwrap(await SB.from('pv_galerie_kat').update({name: neu}).eq('name', alt)); }
    else await ensureKat(neu);
    unwrap(await SB.from('pv_galerie').update({kategorie: neu}).eq('kategorie', alt));
    if (galFilt === alt) galFilt = neu;
    toast('Umbenannt in „' + neu + '“'); await loadGal(); openKatMan();
  } catch (e) { toast('Umbenennen fehlgeschlagen'); }
}
async function katDelete(name) {
  try { unwrap(await SB.from('pv_galerie').update({kategorie: ''}).eq('kategorie', name)); await SB.from('pv_galerie_kat').delete().eq('name', name); if (galFilt === name) galFilt = 'alle'; toast('Kategorie gelöscht'); await loadGal(); openKatMan(); }
  catch (e) { toast('Löschen fehlgeschlagen'); }
}
$('#galFilt').addEventListener('click', e => { if (e.target.closest('#gkNew')) return openKatNew(); if (e.target.closest('#gkMan')) return openKatMan(); });
$('#sheetBody').addEventListener('click', e => {
  if (e.target.closest('#gk-create')) return katCreate();
  const r = e.target.closest('[data-km]'); if (!r) return;
  if (e.target.closest('[data-kmsave]')) return katRename(r.dataset.km, r.querySelector('input').value);
  const d = e.target.closest('[data-kmdel]'); if (d) { if (!d.dataset.sure) { d.dataset.sure = 1; d.textContent = 'Wirklich?'; return; } katDelete(r.dataset.km); }
});
$('#sheetBody').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'gk-name') { e.preventDefault(); katCreate(); } });

/* ---------- Navigation ---------- */
let view = 'inv';
function show(v) {
  if (v === 'fb') return openFeedback();
  if (v === 'usr' && !isAdmin()) v = 'inv';
  view = v;
  $$('.view').forEach(x => x.classList.toggle('active', x.id === 'v-' + v));
  $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  $('#addBtn').style.visibility = v === 'inv' && canEdit() ? 'visible' : 'hidden';
  if (v === 'set') renderSettings();
  if (v === 'usr') renderUsers();
  if (v === 'gal') loadGal();
  if (v === 'anf') renderAnf();
  if (v === 'inv') { renderList(); renderHero(); }
}
$('#nav').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) show(b.dataset.v); });

/* ---------- Einstellungen ---------- */
function sw(id, on) { return `<label class="sw"><input type="checkbox" data-set="${id}" ${on ? 'checked' : ''}><span></span></label>`; }
function row(l, s, right) { return `<div class="set"><div class="l">${l}${s ? '<small>' + s + '</small>' : ''}</div>${right}</div>`; }

async function openPakete() {
  await loadPakete();
  openSheet('Pakete', (pakete.map(p => `<div class="set"><div class="l">${esc(p.name)}<small>${Object.keys(p.inc || {}).length} Artikel · für ${p.gaeste} Gäste</small></div><button class="btn danger" data-pkdel="${esc(p.id)}">Löschen</button></div>`).join('') || '<div class="empty">Keine Pakete.</div>') + '<div class="muted" style="font-size:12.5px;margin-top:12px">Neue Pakete legst du beim Angebot an: Artikel zusammenstellen und „Als Paket speichern“.</div>');
}
$('#sheetBody').addEventListener('click', async e => { const d = e.target.closest('[data-pkdel]'); if (!d) return; if (!d.dataset.sure) { d.dataset.sure = 1; d.textContent = 'Wirklich?'; return; } try { unwrap(await SB.from('pv_pakete').delete().eq('id', d.dataset.pkdel)); toast('Paket gelöscht'); openPakete(); } catch (x) { toast('Löschen fehlgeschlagen'); } });
function renderSettings() {
  let h = '';
  h += '<div class="sec-t">Konto</div>';
  h += me ? row(esc(me.name || me.email), esc(me.email) + ' · ' + ROLE[me.role], '<button class="btn" data-act="logout">Abmelden</button>') : row('Nicht angemeldet', '', '<button class="btn" data-act="login">Anmelden</button>');
  if (me) h += row('Passwort ändern', 'Du bekommst eine E-Mail mit einem Link', '<button class="btn" data-act="pw">Link senden</button>');
  h += WEB ? row('Android-App', 'Dieselbe Verwaltung als App fürs Handy', '<button class="btn" data-act="store">Ansehen</button>') : row('Verwaltung im Browser', 'ostalbpartyverleih.de/verwaltung', '<button class="btn" data-act="web">Öffnen</button>');
  if (isAdmin()) h += row('Nutzer verwalten', 'Neue Personen freischalten und Rollen vergeben', '<button class="btn" data-act="users">Öffnen</button>');
  h += '<div class="sec-t">Inventar</div>';
  h += row('„Wenig Bestand“ ab', 'Artikel mit höchstens so vielen Stück werden markiert', `<div class="qty"><button class="ring-btn" data-low="-1">${MINUS}</button><b>${cfg.lowAt}</b><button class="ring-btn" data-low="1">${PLUS}</button></div>`);
  h += row('Tipps von Zelti', 'Hinweis beim Antippen der Figur', sw('bubble', cfg.bubble));
  if (canEdit()) h += row('Pakete', pakete.length ? pakete.map(p => esc(p.name)).join(' · ') : 'Für Angebote: Kaffeetafel, Grillfest …', '<button class="btn" data-act="pakete">Verwalten</button>');
  h += row('Bestandsliste exportieren', 'Als CSV teilen, z. B. für Excel', '<button class="btn" data-act="csv">Teilen</button>');
  if (!WEB) {
  h += '<div class="sec-t">Updates</div>';
  h += row('Über Google Play', 'Neue Versionen kommen automatisch', '<button class="btn" data-act="store">Ansehen</button>');
  }
  h += '<div class="sec-t">Info &amp; Hilfe</div>';
  h += row('Neuigkeiten', 'Was sich in den letzten Versionen getan hat', '<button class="btn" data-act="news">Ansehen</button>');
  h += row('Einführung', 'Was OstalbPartyverleih.de alles kann', '<button class="btn" data-act="intro">Ansehen</button>');
  h += row('Feedback', 'Lob, Fehler oder Wünsche teilen', '<button class="btn" data-act="fb">Senden</button>');
  h += row('Datenschutz', 'Was gespeichert wird und wo', '<button class="btn" data-act="priv">Lesen</button>');
  h += `<div class="foot">${APP} ${VER} · Ostalb Partyverleih<br>${N ? esc(N.deviceInfo()) : ''}</div>`;
  $('#settings').innerHTML = h;
}
$('#settings').addEventListener('change', e => { const k = e.target.dataset.set; if (!k) return; cfg[k] = e.target.checked; saveCfg(); if (k === 'bubble' && !cfg.bubble) $('#bubble').textContent = ''; });
$('#settings').addEventListener('click', async e => {
  const lo = e.target.closest('[data-low]'); if (lo) { cfg.lowAt = Math.max(0, Math.min(99, cfg.lowAt + +lo.dataset.low)); saveCfg(); renderSettings(); renderHero(); return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  switch (b.dataset.act) {
    case 'users': return show('usr');
    case 'pakete': return openPakete();
    case 'logout': return logout();
    case 'login': return authView('login');
    case 'pw': try { unwrap(await SB.auth.resetPasswordForEmail(me.email, {redirectTo: WEB_ADMIN})); toast('Link ist unterwegs an ' + me.email); } catch (x) { toast('Senden fehlgeschlagen'); } return;
    case 'web': return N ? N.openUrl(WEB_ADMIN) : window.open(WEB_ADMIN);
    case 'store': return N ? N.openUrl(STORE) : window.open(STORE);
    case 'csv': return exportCsv();
    case 'news': return openNews(NEWS.slice(0, 6), 'Neuigkeiten');
    case 'intro': return openNews(INTRO, 'Einführung');
    case 'fb': return openFeedback();
    case 'priv': return openSheet('Datenschutz', PRIVACY);
  }
});
function exportCsv() {
  const cell = v => { const s = String(v ?? ''); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const H = ['ID', 'Name', 'Kategorie', 'Bestand', 'Preis pro Tag', 'Sichtbar', 'Beschreibung', 'Barcode', 'Notiz', 'Angebot', 'Verkaufspreis', 'Zu verkaufen', 'Zustand'];
  const R = [...items.values()].sort((a, b) => collator.compare(a.name, b.name)).map(a => [a.id, a.name, KATS[a.kategorie] || '', a.menge, a.preis == null ? '' : String(a.preis).replace('.', ','), a.sichtbar === false ? 'nein' : 'ja', a.beschreibung, a.barcode, a.notiz, ANG[a.angebot] || 'Nur Miete', a.vkPreis == null ? '' : String(a.vkPreis).replace('.', ','), a.vkMenge ?? '', a.zustand || '']);
  const csv = [H, ...R].map(r => r.map(cell).join(';')).join('\r\n');
  const fn = 'bestand-' + new Date().toISOString().slice(0, 10) + '.csv';
  if (N) return N.shareFile(fn, '\ufeff' + csv);
  const u = URL.createObjectURL(new Blob(['\ufeff' + csv], {type: 'text/csv;charset=utf-8'}));
  const a = document.createElement('a'); a.href = u; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}
function openSheet(t, html) { $('#sheetTitle').textContent = t; $('#sheetBody').innerHTML = html; $('#sheet').hidden = false; }
function closeSheet() { $('#sheet').hidden = true; ed = null; gEd = null; aEd = null; }
$('#sheetClose').addEventListener('click', closeSheet);
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet') closeSheet(); });
const PRIVACY = '<div class="ds"><h4>Kurz gesagt</h4><ul><li>OstalbPartyverleih.de ist die interne Verwaltung von Ostalb Partyverleih. Keine Werbung, kein Tracking.</li><li>Inventar, Fotos und Nutzerkonten liegen bei Supabase in Frankfurt (EU).</li><li>Das Inventar sieht nur, wer angemeldet und freigeschaltet ist.</li></ul><h4>Was gespeichert wird</h4><ul><li>Dein Konto: Name, E-Mail und deine Rolle.</li><li>Auf dem Gerät: Anmeldung, Einstellungen und eine Kopie des Inventars für den Offline-Blick.</li></ul><h4>Was ins Internet geht</h4><ul><li>Inventar und Fotos zu Supabase und ostalbpartyverleih.de.</li><li>Updates kommen über Google Play, die App selbst sucht nicht danach.</li><li>Feedback nur, wenn du es selbst über das Teilen-Menü verschickst.</li><li>KI-Entwürfe: Anfragen werden mit dem Inventar an den KI-Dienst Claude (Anthropic) geschickt, um einen Antwort-Entwurf zu schreiben. Gesendet wird nur, was du selbst freigibst.</li></ul><h4>Berechtigungen</h4><ul><li>Internet: für Inventar und Fotos.</li></ul></div>';

/* ---------- Einführung & Neuigkeiten (Vollbild beim Öffnen) ---------- */
const ART = {
  tent: '<svg viewBox="0 0 120 120"><g class="float"><path d="M16 96L60 22L104 96Z" stroke-width="2"/><path class="m" d="M60 22V96M44 96L60 70L76 96"/><circle class="fa pulse" cx="60" cy="16" r="4.5"/></g></svg>',
  list: '<svg viewBox="0 0 200 200"><rect x="38" y="48" width="26" height="26" rx="7"/><rect x="38" y="88" width="26" height="26" rx="7"/><rect x="38" y="128" width="26" height="26" rx="7"/><path class="m" d="M76 56h56M76 66h34M76 96h56M76 106h30M76 136h56M76 146h40"/><circle class="m" cx="150" cy="61" r="9"/><circle class="m" cx="150" cy="101" r="9"/><circle class="m" cx="150" cy="141" r="9"/><path class="a" d="M146 101h8M150 97v8" stroke-width="1.6"/></svg>',
  edit: '<svg viewBox="0 0 200 200"><rect x="40" y="36" width="120" height="128" rx="14"/><rect x="56" y="52" width="40" height="40" rx="8" class="m"/><path class="m" d="M56 108h88M56 126h60M56 144h72"/><g class="float"><path class="a" d="M122 60l18-18 12 12-18 18h-12z" stroke-width="1.6"/></g></svg>',
  photo: '<svg viewBox="0 0 200 200"><rect x="40" y="52" width="120" height="96" rx="14"/><circle cx="100" cy="100" r="24"/><circle class="fa pulse" cx="140" cy="68" r="5"/><path class="m" d="M80 52l8-12h24l8 12"/></svg>',
  team: '<svg viewBox="0 0 200 200"><circle cx="76" cy="78" r="16"/><path d="M46 140q30-40 60 0"/><circle class="m" cx="128" cy="82" r="13"/><path class="m" d="M104 136q24-32 48 0"/><g class="float"><circle class="fa" cx="150" cy="56" r="6"/></g></svg>',
  sync: '<svg viewBox="0 0 200 200"><path d="M150 100a50 50 0 1 1-14.6-35.4"/><path d="M150 46v22h-22"/><g class="float"><circle class="fa pulse" cx="100" cy="100" r="6"/></g></svg>',
  web: '<svg viewBox="0 0 200 200"><rect x="30" y="44" width="140" height="100" rx="12"/><path class="m" d="M30 64h140"/><circle class="fm" cx="44" cy="54" r="3"/><circle class="fm" cx="54" cy="54" r="3"/><path d="M60 128L100 82L140 128Z" class="a"/><path class="m" d="M80 162h40M100 144v18"/></svg>',
  feedback: '<svg viewBox="0 0 200 200"><path d="M46 52h108a14 14 0 0 1 14 14v52a14 14 0 0 1-14 14H96l-30 24v-24H46a14 14 0 0 1-14-14V66a14 14 0 0 1 14-14z"/><path class="m" d="M60 80h80M60 98h52"/><circle class="fa pulse" cx="150" cy="58" r="6"/></svg>',
  update: '<svg viewBox="0 0 200 200"><path d="M150 100a50 50 0 1 1-14.6-35.4"/><path d="M150 46v22h-22"/><g class="float"><path class="a" d="M100 78v40M86 104l14 14 14-14" stroke-width="1.8"/></g></svg>'
};
const INTRO = [
  {art: 'tent', t: 'Willkommen', p: 'Die Verwaltung von Ostalb Partyverleih für die Hosentasche: Inventar, Fotos, Verkauf und Zugänge – überall dabei.'},
  {art: 'list', t: 'Das ganze Inventar', p: 'Alle Artikel mit Foto und Bestand. Suchen, nach Kategorie wählen oder filtern: ausgeblendet, Verkauf, wenig Bestand, ohne Foto.'},
  {art: 'edit', t: 'Schnell geändert', p: 'Mit + und − passt du den Bestand direkt in der Liste an. Ein Tipp auf den Artikel öffnet alle Angaben: Preis, Barcode, Verkauf, interne Notiz.'},
  {art: 'photo', t: 'Fotos vom Handy', p: 'Neue Fotos nimmst du direkt aus der Galerie oder Kamera auf. Sie werden verkleinert hochgeladen, das erste ist das Titelbild.'},
  {art: 'edit', t: 'KI schreibt vor', p: 'Zu jeder neuen Anfrage schreibt eine KI einen Entwurf: passende Artikel, Mengen und Text. Du prüfst, ergänzt Preise und tippst auf Senden.'},
  {art: 'feedback', t: 'Anfragen beantworten', p: 'Anfragen von der Webseite landen automatisch unter „Anfragen“. Mit Vorlagen für Angebot, Termin, Rückfrage oder Absage antwortest du im schwarz-goldenen Design der Seite.'},
  {art: 'photo', t: 'Galerie für die Webseite', p: 'Unter „Galerie“ lädst du Bilder hoch. Sie erscheinen sofort auf ostalbpartyverleih.de – Reihenfolge, Bildunterschrift und Sichtbarkeit legst du selbst fest.'},
  {art: 'team', t: 'Zugänge für dein Team', p: 'Helfer registrieren sich selbst. Als Admin schaltest du sie unter „Nutzer“ frei und wählst: Ansehen, Bearbeiten oder Admin.'},
  {art: 'sync', t: 'Immer auf dem gleichen Stand', p: 'App und Browser-Verwaltung teilen sich dieselben Daten. Ändert jemand etwas, siehst du es sofort.'},
  {art: 'tent', t: 'Das ist Zelti', p: 'Zelti zeigt, wie es ums Inventar steht – fröhlich, wenn alles da ist, verschlafen ohne Netz. Tipp ihn an für einen Hinweis.'},
  {art: 'feedback', t: 'Feedback & Updates', p: 'Unten in der Leiste: Feedback mit Vorauswahl und Einstellungen. Neue Versionen kommen automatisch über Google Play.'}
];
const NEWS = [
  {v: '1.9', art: 'update', t: 'Jetzt über Google Play', p: 'OstalbPartyverleih.de wird ab jetzt automatisch über Google Play aktualisiert. Inventar, Anfragen und Galerie bleiben unverändert.'},
  {v: '1.8', art: 'photo', t: 'Eigene Kategorien', p: 'In der Galerie legst du mit „+ Kategorie“ eigene Kategorien an. Unter „Kategorien bearbeiten“ benennst du sie um oder löschst sie – die Bilder bleiben erhalten.'},
  {v: '1.7', art: 'photo', t: 'Galerie mit Kategorien', p: 'Ordne Bilder Kategorien wie Hochzeit, Geburtstag oder Ausstattung zu. Auf der Webseite filtern Besucher die Galerie mit einem Tipp.'},
  {v: '1.7', art: 'list', t: 'Schneller einsortieren', p: 'Wähle oben eine Kategorie und lade Bilder hoch – sie landen direkt dort. Reihenfolge änderst du innerhalb der Kategorie.'},
  {v: '1.6', art: 'edit', t: 'Neu: KI-Entwurf', p: 'Zu jeder neuen Anfrage schreibt eine KI automatisch einen Antwort-Entwurf – mit passenden Artikeln aus deinem Inventar, Mengen für die Gästezahl und Text.'},
  {v: '1.6', art: 'feedback', t: 'Du behältst das letzte Wort', p: 'Nichts geht automatisch raus. Unter „Anfragen“ öffnest du den Entwurf, prüfst den Hinweis der KI, trägst Preise ein und sendest.'},
  {v: '1.5', art: 'list', t: 'Angebote per Baukasten', p: 'Beim Antworten mit „Angebot“ wählst du Artikel aus dem Inventar oder ganze Pakete wie Kaffeetafel, Grillfest oder Empfang & Bar. Mengen passen sich der Gästezahl an.'},
  {v: '1.5', art: 'edit', t: 'Preise und Summe automatisch', p: 'Preis pro Tag, Miettage und Lieferung eintragen – die Summe rechnet die App. Der Kunde bekommt eine Angebotstabelle im schwarz-goldenen Design.'},
  {v: '1.5', art: 'feedback', t: 'Eigene Pakete', p: 'Speichere jede Zusammenstellung als Paket für das nächste Angebot. Verwalten unter Einstellungen → Pakete.'},
  {v: '1.4', art: 'feedback', t: 'Neu: Anfragen', p: 'Alle Anfragen von der Webseite an einem Ort – mit Status Neu, Beantwortet und Erledigt.'},
  {v: '1.4', art: 'edit', t: 'Antworten im Design der Seite', p: 'Vorlagen für Angebot, Terminbestätigung, Rückfrage und Absage. Die Mail geht schwarz-gold mit Logo raus, eine Kopie landet in anfrage@.'},
  {v: '1.4', art: 'team', t: 'Nutzer unter Einstellungen', p: 'Die Nutzerverwaltung findest du jetzt in den Einstellungen – so bleibt unten Platz für Anfragen.'},
  {v: '1.3', art: 'photo', t: 'Neu: Galerie', p: 'Lade Bilder für die Webseite direkt vom Handy hoch. Sie erscheinen auf ostalbpartyverleih.de unter „Galerie“.'},
  {v: '1.3', art: 'list', t: 'Galerie sortieren', p: 'Mit den Pfeilen änderst du die Reihenfolge. Ein Tipp aufs Bild: Bildunterschrift, ausblenden oder löschen.'},
  {v: '1.2', art: 'update', t: 'Updates aus dem eigenen Repo', p: 'Neue Versionen kommen jetzt aus catcar727/ostalbpartyverleih – die App sucht bei jedem Start danach.'},
  {v: '1.1', art: 'tent', t: 'Neuer Name', p: 'Die App heißt jetzt OstalbPartyverleih.de – passend zur Webseite. Alles andere bleibt gleich.'},
  {v: '1.0', art: 'tent', t: 'OstalbPartyverleih.de ist da', p: 'Die Verwaltung des Partyverleihs als App – mit Anmeldung für mehrere Personen.'},
  {v: '1.0', art: 'list', t: 'Inventar unterwegs', p: '130 Artikel mit Fotos, Suche, Kategorien und Filtern. Bestand direkt mit + und − ändern.'},
  {v: '1.0', art: 'team', t: 'Nutzer freischalten', p: 'Neue Helfer meldest du als Admin mit einem Schalter frei und gibst ihnen die passende Rolle.'}
];
const vNum = v => String(v || '0').split('.').reduce((a, x, i) => a + (+x || 0) / Math.pow(100, i), 0);
let newsIdx = 0, newsList = [], afterNews = null;
function maybeShowNews(done) {
  afterNews = done;
  const seen = LS.get('newsSeen', null);
  LS.set('newsSeen', VER);
  if (!seen) {
    const neu = NEWS.filter(n => n.v === VER);
    return openNews(INTRO.concat(neu.length ? [{art: 'update', t: 'Neu in ' + VER, p: neu.map(n => n.t).join(' · ')}] : []), 'Willkommen · Version ' + VER);
  }
  const list = seen === VER ? [] : NEWS.filter(n => vNum(n.v) > vNum(seen) && vNum(n.v) <= vNum(VER));
  if (list.length) return openNews(list, 'Neu seit Version ' + seen);
  closeNews();
}
function openNews(list, kicker) {
  newsList = list; newsIdx = 0;
  $('#newsKicker').textContent = kicker || 'Neuigkeiten';
  $('#newsTrack').innerHTML = list.map(n => `<div class="slide"><div class="art">${ART[n.art] || ''}</div><div class="tag">${n.v ? 'Version ' + n.v : APP}</div><h3>${n.t}</h3><p>${n.p}</p></div>`).join('');
  $('#newsDots').innerHTML = list.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
  $('#news').hidden = false; $('#newsTrack').scrollLeft = 0; newsMark(0);
}
function newsMark(i) {
  newsIdx = i;
  $$('#newsDots i').forEach((d, k) => d.classList.toggle('on', k === i));
  $$('#newsTrack .slide').forEach((d, k) => d.classList.toggle('vis', k === i));
  $('#newsNext').textContent = i === newsList.length - 1 ? 'Los geht’s' : 'Weiter';
}
function closeNews() { $('#news').hidden = true; if (afterNews) { const f = afterNews; afterNews = null; f(); } }
$('#newsTrack').addEventListener('scroll', e => { const t = e.target, i = Math.round(t.scrollLeft / t.clientWidth); if (i !== newsIdx) newsMark(i); });
$('#newsNext').addEventListener('click', () => {
  if (newsIdx >= newsList.length - 1) return closeNews();
  const t = $('#newsTrack'); t.scrollTo({left: (newsIdx + 1) * t.clientWidth, behavior: 'smooth'}); newsMark(newsIdx + 1);
});
$('#newsClose').addEventListener('click', closeNews);

/* ---------- Feedback ---------- */
const FB = {
  type: ['Lob', 'Fehler', 'Idee / Wunsch', 'Frage'],
  area: ['Anmeldung', 'Anfragen', 'Antworten', 'Inventar', 'Galerie', 'Bearbeiten', 'Fotos', 'Bestand', 'Nutzer', 'Zelti', 'Updates', 'Design', 'Sonstiges'],
  quick: ['Anmeldung klappt nicht', 'Keine Bestätigungs-Mail', 'Artikel lädt nicht', 'KI-Entwurf passt nicht', 'Antwort kommt nicht an', 'Angebot rechnet falsch', 'Paket fehlt', 'Anfrage fehlt in der Liste', 'Foto-Upload klappt nicht', 'Galerie-Bild fehlt auf der Webseite', 'Speichern klappt nicht', 'Änderung kommt nicht an', 'Nutzer lässt sich nicht freischalten', 'Update klappt nicht', 'Gefällt mir sehr']
};
const fbSel = {type: 'Lob', area: new Set(), quick: new Set(), rate: 0};
function fbRender() {
  $('#fbType').innerHTML = FB.type.map(t => `<button class="chip ${fbSel.type === t ? 'on' : ''}" data-fbt="${t}">${t}</button>`).join('');
  $('#fbArea').innerHTML = FB.area.map(t => `<button class="chip ${fbSel.area.has(t) ? 'on' : ''}" data-fba="${t}">${t}</button>`).join('');
  $('#fbQuick').innerHTML = FB.quick.map(t => `<button class="chip ${fbSel.quick.has(t) ? 'on' : ''}" data-fbq="${t}">${t}</button>`).join('');
  const words = ['', 'geht so', 'okay', 'gut', 'sehr gut', 'großartig'];
  $('#fbRate').innerHTML = [1, 2, 3, 4, 5].map(i => `<button class="${i <= fbSel.rate ? 'on' : ''}" data-fbr="${i}" aria-label="${i} von 5"></button>`).join('') + `<span>${fbSel.rate ? fbSel.rate + ' / 5 · ' + words[fbSel.rate] : 'antippen'}</span>`;
}
const devInfo = () => { try { return N ? N.deviceInfo() : navigator.userAgent; } catch (e) { return ''; } };
function openFeedback() { fbRender(); $('#fbDevInfo').textContent = APP + ' ' + VER + ' · ' + devInfo(); $('#fb').hidden = false; }
function closeFeedback() { $('#fb').hidden = true; }
function fbCompose() {
  const L = [APP + ' ' + VER + ' – Feedback', '', 'Art: ' + fbSel.type];
  if (fbSel.area.size) L.push('Bereich: ' + [...fbSel.area].join(', '));
  if (fbSel.rate) L.push('Bewertung: ' + '●'.repeat(fbSel.rate) + '○'.repeat(5 - fbSel.rate) + ' (' + fbSel.rate + '/5)');
  if (fbSel.quick.size) L.push('', ...[...fbSel.quick].map(q => '• ' + q));
  const txt = $('#fbText').value.trim(); if (txt) L.push('', txt);
  if ($('#fbDev').checked) L.push('', '—', 'App: ' + APP + ' ' + VER, 'Gerät: ' + devInfo(), 'Rolle: ' + (me ? ROLE[me.role] : 'nicht angemeldet') + ' · ' + items.size + ' Artikel · ' + (online ? 'online' : 'offline'));
  return L.join('\n');
}
$('#fb').addEventListener('click', e => {
  if (e.target.id === 'fb') return closeFeedback();
  const b = e.target.closest('[data-fbt],[data-fba],[data-fbq],[data-fbr]'); if (!b) return;
  if (b.dataset.fbt) fbSel.type = b.dataset.fbt;
  const tog = (set, v) => set.has(v) ? set.delete(v) : set.add(v);
  if (b.dataset.fba) tog(fbSel.area, b.dataset.fba);
  if (b.dataset.fbq) tog(fbSel.quick, b.dataset.fbq);
  if (b.dataset.fbr) fbSel.rate = +b.dataset.fbr === fbSel.rate ? 0 : +b.dataset.fbr;
  fbRender();
});
$('#fbClose').addEventListener('click', closeFeedback);
$('#fbSend').addEventListener('click', () => {
  const text = fbCompose();
  if (N) N.share(APP + ' ' + VER + ' – Feedback', text);
  else { try { navigator.clipboard.writeText(text); toast('In die Zwischenablage kopiert'); } catch (e) {} }
  closeFeedback(); $('#fbText').value = ''; fbSel.area.clear(); fbSel.quick.clear(); fbSel.rate = 0;
});

/* ---------- Zurück-Taste ---------- */
window.onBack = () => {
  if (!$('#picker').hidden) { $('#picker').hidden = true; renderPos(); return true; }
  for (const id of ['#fb', '#sheet', '#news']) if (!$(id).hidden) { if (id === '#sheet') closeSheet(); else if (id === '#news') closeNews(); else $(id).hidden = true; return true; }
  if (!$('#auth').hidden && amode !== 'login' && amode !== 'wait') { authView('login'); return true; }
  if (view === 'usr') { show('set'); return true; }
  if (view !== 'inv') { show('inv'); return true; }
  return false;
};
window.onResume = () => {
  if (me) { loadItems(); loadAnf(); if (view === 'gal') loadGal(); }
  if (view === 'set') renderSettings();
};

/* ---------- Start ---------- */
show('inv'); renderHero();
(() => {
  const sp = $('#splash');
  const hide = () => { if (!sp.isConnected) return; sp.classList.add('out'); setTimeout(() => { sp.remove(); maybeShowNews(() => { checkSession(); }); }, 300); };
  setTimeout(hide, 1200);
  sp.addEventListener('click', hide, {once: true});
})();
