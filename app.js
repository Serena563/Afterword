/* Afterword — nieuwsbriefplanner voor Serena Nova
   Versie 2026-12-09c */
'use strict';

const VERSION = '2026-12-09c';
const DATA_KEY = 'afterword-data-v1';
const LOCAL_KEY = 'afterword-local-v1';
const DBX_FILE = '/afterword.json';

const STATUSES = [
  { id: 'idee', label: 'Idee' },
  { id: 'concept', label: 'Concept' },
  { id: 'klaar', label: 'Klaar' },
  { id: 'verstuurd', label: 'Verstuurd' }
];

const CONTENT_TYPES = [
  'Achter de schermen', 'Stukje uit je boek', 'Vraag aan je lezers', 'Nieuws over je huisdieren',
  'Wat ik nu lees', 'Boeknieuws', 'Cover reveal', 'Personage uitgelicht',
  'Antwoord op een lezersvraag', 'Schrijfupdate', 'Aanbieding of actie', 'Iets persoonlijks'
];

/* ---------- Hulpjes ---------- */
const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const now = () => Date.now();
const pad = (n) => String(n).padStart(2, '0');
const toStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromStr = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const todayStr = () => toStr(new Date());
const addDays = (s, n) => { const d = fromStr(s); d.setDate(d.getDate() + n); return toStr(d); };
const diffDays = (a, b) => Math.round((fromStr(b) - fromStr(a)) / 86400000);
const fmtDate = (s, opts = { day: 'numeric', month: 'long' }) => s ? fromStr(s).toLocaleDateString('nl-NL', opts) : '';
const fmtLong = (s) => fmtDate(s, { weekday: 'short', day: 'numeric', month: 'long' });
const statusLabel = (id) => (STATUSES.find((s) => s.id === id) || STATUSES[0]).label;
const statusIndex = (id) => Math.max(0, STATUSES.findIndex((s) => s.id === id));

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('show'), 2400);
}

const ICON = {
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg>',
  sync: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/></svg>'
};

/* ---------- Opslag ---------- */
function defaultStyle() {
  return {
    header: 'Serena Nova', greeting: '', signoff: '', footer: '',
    accent: '#8a6a2a', bg: '#f6f0e4', text: '#1f2236', headFont: 'serif', updatedAt: 0
  };
}

function loadData() {
  try {
    const d = JSON.parse(localStorage.getItem(DATA_KEY));
    if (d && Array.isArray(d.newsletters)) {
      d.ideas = d.ideas || [];
      d.style = Object.assign(defaultStyle(), d.style || {});
      return d;
    }
  } catch (e) { /* leeg */ }
  return { newsletters: [], ideas: [], style: defaultStyle() };
}
function loadLocal() {
  try { return Object.assign({}, JSON.parse(localStorage.getItem(LOCAL_KEY)) || {}); } catch (e) { return {}; }
}

let data = loadData();
let local = loadLocal();

function saveLocal() { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(local)); } catch (e) { /* vol */ } }
function save() {
  try { localStorage.setItem(DATA_KEY, JSON.stringify(data)); } catch (e) { toast('Opslaan lukte niet'); }
  scheduleSync();
  schedulePushSync();
}
let saveTimer;
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 500); }

const letters = () => data.newsletters.filter((n) => !n.deleted);
const ideas = () => data.ideas.filter((i) => !i.deleted);
const findNl = (id) => data.newsletters.find((n) => n.id === id && !n.deleted);
const findIdea = (id) => data.ideas.find((i) => i.id === id && !i.deleted);
const touch = (o) => { o.updatedAt = now(); };

function upcoming() {
  return letters().filter((n) => n.status !== 'verstuurd').sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999'));
}
function sent() {
  return letters().filter((n) => n.status === 'verstuurd').sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}
const prepStart = (n) => n.date ? addDays(n.date, -(Number(n.prepDays) || 0)) : null;

/* ---------- Weergave-status ---------- */
const view = {
  tab: 'planning', detail: null, from: 'planning', month: todayStr().slice(0, 7),
  ideaType: null, newIdeaType: null, editIdea: null, surprise: null,
  previewId: null, push: null, confirm: null, newIdeaText: '', pickIdeas: false, sync: { state: 'idle', msg: '' }, dbxCode: false
};

function go(tab) { view.tab = tab; view.detail = null; view.confirm = null; view.editIdea = null; render(); window.scrollTo(0, 0); }
function openNl(id) { view.from = view.tab; view.detail = id; view.confirm = null; view.pickIdeas = false; render(); window.scrollTo(0, 0); }

/* ---------- Schermen ---------- */
function render() {
  const app = $('#app');
  let html;
  if (view.detail && findNl(view.detail)) html = detailScreen(findNl(view.detail));
  else {
    view.detail = null;
    html = ({ planning: planningScreen, ideeen: ideasScreen, stijl: styleScreen, archief: archiveScreen, instellingen: settingsScreen }[view.tab] || planningScreen)();
    html += navHtml();
  }
  app.innerHTML = html;
  autoGrowAll();
}

function navHtml() {
  const items = [['planning', 'Planning', ICON.cal], ['ideeen', 'Ideeën', ICON.bulb], ['stijl', 'Stijl', ICON.pen], ['archief', 'Archief', ICON.box]];
  return `<nav class="nav" aria-label="Hoofdmenu"><div class="nav-inner">${items.map(([id, label, ic]) =>
    `<button data-action="tab" data-tab="${id}" class="${view.tab === id ? 'on' : ''}" ${view.tab === id ? 'aria-current="page"' : ''}>${ic}${label}</button>`).join('')}</div></nav>`;
}

function topHtml(title, extra = '') {
  return `<header class="top"><div><p class="kicker">Serena Nova</p><h1>${esc(title)}</h1></div><div class="top-actions">${extra}</div></header>`;
}

function barHtml(status) {
  const idx = statusIndex(status);
  return `<div class="bar">${STATUSES.map((s, i) => `<span class="${i <= idx ? 'on' : ''}"></span>`).join('')}</div>
    <div class="bar-labels">${STATUSES.map((s, i) => `<span class="${i === idx ? 'cur' : ''}">${s.label}</span>`).join('')}</div>`;
}

function remindersHtml() {
  const t = todayStr();
  const out = [];
  upcoming().forEach((n) => {
    if (!n.date) return;
    const left = diffDays(t, n.date);
    const title = esc(n.title || 'Naamloze nieuwsbrief');
    if (left < 0) {
      out.push(`<button class="note soft" data-action="open" data-id="${n.id}">${ICON.bell}<span><b>${title}</b> stond gepland voor ${fmtDate(n.date)}. Verstuurd? Zet hem dan op verstuurd, of kies een nieuwe datum.</span></button>`);
    } else if (n.status !== 'klaar' && t >= prepStart(n)) {
      const when = left === 0 ? 'vandaag' : left === 1 ? 'morgen' : `over ${left} dagen`;
      out.push(`<button class="note" data-action="open" data-id="${n.id}">${ICON.bell}<span>Tijd om te beginnen aan <b>${title}</b>. Verzenden is ${when}.</span></button>`);
    }
  });
  return out.join('');
}

function planningScreen() {
  const list = upcoming();
  const next = list[0];
  const rest = list.slice(1);
  const top = topHtml('Afterword',
    `<button class="iconbtn" data-action="tab" data-tab="instellingen" aria-label="Instellingen">${ICON.gear}</button>
     <button class="iconbtn dark" data-action="new-nl" aria-label="Nieuwe nieuwsbrief">${ICON.plus}</button>`);

  let hero;
  if (next) {
    const left = next.date ? diffDays(todayStr(), next.date) : null;
    const kick = next.date ? `Volgende nieuwsbrief · ${fmtDate(next.date, { day: 'numeric', month: 'short' })}${left >= 0 ? (left === 0 ? ' · vandaag' : ` · nog ${left} ${left === 1 ? 'dag' : 'dagen'}`) : ''}` : 'Volgende nieuwsbrief · nog geen datum';
    hero = `<button class="hero" data-action="open" data-id="${next.id}"><p class="kicker">${kick}</p><h2>${esc(next.title || 'Naamloze nieuwsbrief')}</h2>${barHtml(next.status)}</button>`;
  } else {
    hero = `<div class="empty"><span>Er staat nog geen nieuwsbrief gepland.</span><button class="btn" data-action="new-nl">${ICON.plus}Plan een nieuwsbrief</button></div>`;
  }

  const restHtml = rest.length ? `<section class="section"><div class="section-head"><h3>Hierna</h3></div>${rest.map(rowHtml).join('')}</section>` : '';

  const ids = ideas().filter((i) => !i.newsletterId);
  const pick = ids.length ? ids[Math.floor((now() / 60000) % ids.length)] : null;
  const ideaHtml = `<section class="section"><div class="section-head"><h3>Ideeënbakje</h3><button class="linkbtn" data-action="tab" data-tab="ideeen">${ids.length ? `Alle ${ids.length}` : 'Idee toevoegen'}</button></div>
    ${pick ? `<p class="quote">“${esc(pick.text)}”</p>` : '<p class="help">Nog leeg. Gooi er iets in zodra het in je opkomt.</p>'}</section>`;

  return `<div class="screen">${top}<main class="content">${hero}${remindersHtml()}${restHtml}${calendarHtml()}${ideaHtml}</main></div>`;
}

function rowHtml(n) {
  const sub = n.date ? fmtLong(n.date) : 'Nog geen datum';
  return `<button class="row" data-action="open" data-id="${n.id}"><span class="row-main"><span class="row-title">${esc(n.title || 'Naamloze nieuwsbrief')}</span><span class="row-sub">${sub}</span></span><span class="chip">${statusLabel(n.status)}</span></button>`;
}

function calendarHtml() {
  const [y, m] = view.month.split('-').map(Number);
  const first = new Date(y, m - 1, 1);
  const startOffset = (first.getDay() + 6) % 7; // maandag eerst
  const start = new Date(y, m - 1, 1 - startOffset);
  const sendMap = {}; const prepMap = {};
  letters().forEach((n) => {
    if (!n.date) return;
    (sendMap[n.date] = sendMap[n.date] || []).push(n);
    if (n.status !== 'verstuurd' && n.prepDays > 0) {
      for (let i = 1; i <= n.prepDays; i++) prepMap[addDays(n.date, -i)] = true;
    }
  });
  const t = todayStr();
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const s = toStr(d);
    if (i >= 35 && d.getMonth() !== m - 1) break;
    const cls = ['cal-day'];
    if (d.getMonth() !== m - 1) cls.push('other');
    if (s === t) cls.push('today');
    const sends = sendMap[s];
    if (sends) cls.push('send'); else if (prepMap[s]) cls.push('prep');
    const label = sends ? `${fmtDate(s)}: ${sends.map((n) => n.title || 'nieuwsbrief').join(', ')}` : fmtDate(s);
    cells += sends
      ? `<button class="${cls.join(' ')}" data-action="open" data-id="${sends[0].id}" aria-label="${esc(label)}">${d.getDate()}<span class="dot"></span></button>`
      : `<button class="${cls.join(' ')}" data-action="new-nl" data-date="${s}" aria-label="Nieuwsbrief plannen op ${esc(label)}">${d.getDate()}</button>`;
  }
  const monthName = first.toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' });
  return `<section class="cal" aria-label="Kalender">
    <div class="cal-head"><button class="iconbtn" data-action="month" data-dir="-1" aria-label="Vorige maand">${ICON.left}</button><h3>${monthName}</h3><button class="iconbtn" data-action="month" data-dir="1" aria-label="Volgende maand">${ICON.right}</button></div>
    <div class="cal-grid">${['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((d) => `<span class="cal-dow">${d}</span>`).join('')}${cells}</div>
    <div class="cal-legend"><span><i class="sw" style="background:var(--ink)"></i>Verzenden</span><span><i class="sw" style="background:var(--chip)"></i>Voorbereiden</span><span>Tik op een lege dag om te plannen</span></div>
  </section>`;
}

function detailScreen(n) {
  const linked = ideas().filter((i) => i.newsletterId === n.id);
  const free = ideas().filter((i) => !i.newsletterId);
  const ps = prepStart(n);
  const pickHtml = view.pickIdeas ? `<div class="sub-list">${free.length ? free.map((i) =>
    `<div class="mini"><p>${esc(i.text)}</p><button class="linkbtn" data-action="link-idea" data-id="${i.id}">Toevoegen</button></div>`).join('')
    : '<p class="help">Je ideeënbakje is leeg.</p>'}<button class="linkbtn" data-action="toggle-pick">Klaar met kiezen</button></div>` : '';

  return `<div class="screen">
    <div class="detail-top"><button class="iconbtn" data-action="back" aria-label="Terug">${ICON.back}</button><span class="chip ${n.status === 'verstuurd' ? 'gold' : ''}">${statusLabel(n.status)}</span></div>
    <main class="content" style="padding-bottom: calc(40px + var(--safe-b))">
      <div class="field"><label for="f-title" class="sr">Titel</label><input id="f-title" class="title-input" data-bind="nl:${n.id}:title" value="${esc(n.title)}" placeholder="Naam van deze nieuwsbrief" autocomplete="off"></div>

      <div class="field"><span class="label">Hoe ver is hij?</span><div class="status-pick">${STATUSES.map((s) =>
        `<button data-action="status" data-id="${n.id}" data-status="${s.id}" class="${n.status === s.id ? 'on' : ''}" aria-pressed="${n.status === s.id}">${s.label}</button>`).join('')}</div></div>

      <div class="twocol">
        <div class="field"><label for="f-date">Verzenddatum</label><input id="f-date" type="date" class="input" data-change="nl:${n.id}:date" value="${esc(n.date)}"></div>
        <div class="field"><span class="label">Voorbereiden</span><div class="stepper"><button class="iconbtn" data-action="prep" data-dir="-1" data-id="${n.id}" aria-label="Een dag minder">−</button><span class="val">${n.prepDays} ${Number(n.prepDays) === 1 ? 'dag' : 'dagen'}</span><button class="iconbtn" data-action="prep" data-dir="1" data-id="${n.id}" aria-label="Een dag meer">+</button></div></div>
      </div>
      ${n.date ? `<p class="help">Beginnen op ${fmtLong(ps)}, verzenden op ${fmtLong(n.date)}.</p>
        ${notifyHelp(n)}` : '<p class="help">Kies een datum, dan krijg je op tijd een seintje.</p>'}

      <hr class="sep">
      <div class="field"><label for="f-subject">Onderwerpregel</label><input id="f-subject" class="input" data-bind="nl:${n.id}:subject" value="${esc(n.subject)}" autocomplete="off"></div>
      <div class="field"><label for="f-content">Inhoud</label><textarea id="f-content" class="textarea big" data-bind="nl:${n.id}:content" data-grow>${esc(n.content)}</textarea></div>

      <section class="section"><div class="section-head"><h3>Ideeën hierbij</h3>${view.pickIdeas ? '' : `<button class="linkbtn" data-action="toggle-pick">Uit ideeënbakje</button>`}</div>
        <div class="sub-list">${linked.length ? linked.map((i) => `<div class="mini"><p>${esc(i.text)}</p><button class="linkbtn" data-action="unlink-idea" data-id="${i.id}">Terug in bakje</button></div>`).join('') : (view.pickIdeas ? '' : '<p class="help">Nog geen ideeën gekoppeld.</p>')}</div>
        ${pickHtml}
      </section>

      <div class="field"><label for="f-notes">Notities voor jezelf</label><textarea id="f-notes" class="textarea" data-bind="nl:${n.id}:notes" data-grow>${esc(n.notes)}</textarea></div>

      <div class="btns"><button class="btn ghost" data-action="preview" data-id="${n.id}">${ICON.pen}Bekijk in je stijl</button></div>
      <hr class="sep">
      ${view.confirm === 'nl:' + n.id
        ? `<div class="btns"><button class="btn danger" data-action="delete-nl" data-id="${n.id}">Ja, verwijder deze nieuwsbrief</button><button class="btn ghost" data-action="cancel-confirm">Toch niet</button></div>`
        : `<div><button class="linkbtn" style="color:var(--danger)" data-action="confirm" data-key="nl:${n.id}">Nieuwsbrief verwijderen</button></div>`}
    </main></div>`;
}

function ideasScreen() {
  const all = ideas().sort((a, b) => b.createdAt - a.createdAt);
  const shown = view.ideaType ? all.filter((i) => i.type === view.ideaType) : all;
  const surprise = view.surprise ? `<div class="card surprise"><span class="label">Verras me</span><p class="card-text">${esc(view.surprise)}</p></div>` : '';
  const items = shown.map((i) => {
    const nl = i.newsletterId ? findNl(i.newsletterId) : null;
    if (view.editIdea === i.id) {
      return `<div class="card"><label class="sr" for="e-${i.id}">Idee bewerken</label><textarea id="e-${i.id}" class="textarea" data-bind="idea:${i.id}:text" data-grow>${esc(i.text)}</textarea><div class="btns"><button class="btn small" data-action="edit-idea" data-id="">Klaar</button></div></div>`;
    }
    const targets = upcoming().filter((n) => n.id !== i.newsletterId);
    return `<div class="card"><p class="card-text">${esc(i.text)}</p>
      <div class="card-meta">${i.type ? `<span class="chip">${esc(i.type)}</span>` : '<span></span>'}${nl ? `<button class="linkbtn" data-action="open" data-id="${nl.id}">In: ${esc(nl.title || 'naamloos')}</button>` : ''}</div>
      <div class="card-actions">
        <button class="linkbtn" data-action="edit-idea" data-id="${i.id}">Bewerken</button>
        ${targets.length ? `<label class="sr" for="mv-${i.id}">Naar nieuwsbrief</label><select id="mv-${i.id}" class="select" style="width:auto;min-height:38px;padding:6px 10px;font-size:14px" data-change="idea:${i.id}:newsletterId"><option value="">Naar nieuwsbrief…</option>${targets.map((n) => `<option value="${n.id}">${esc(n.title || 'Naamloos')}${n.date ? ' · ' + fmtDate(n.date, { day: 'numeric', month: 'short' }) : ''}</option>`).join('')}</select>` : ''}
        ${nl ? `<button class="linkbtn" data-action="unlink-idea" data-id="${i.id}">Terug in bakje</button>` : ''}
        ${view.confirm === 'idea:' + i.id ? `<button class="linkbtn" style="color:var(--danger)" data-action="delete-idea" data-id="${i.id}">Echt weg</button><button class="linkbtn" data-action="cancel-confirm">Toch niet</button>` : `<button class="linkbtn" style="color:var(--danger)" data-action="confirm" data-key="idea:${i.id}">Weg</button>`}
      </div></div>`;
  }).join('');

  return `<div class="screen">${topHtml('Ideeën')}<main class="content">
    <div class="field"><label for="new-idea">Nieuw idee</label><textarea id="new-idea" class="textarea" style="min-height:90px" data-grow data-bind="view:newIdeaText" placeholder="Gewoon even neerzetten…">${esc(view.newIdeaText)}</textarea></div>
    <div class="field"><span class="label">Soort (mag je overslaan)</span><div class="chips">${CONTENT_TYPES.map((t) =>
      `<button class="chip ${view.newIdeaType === t ? 'on' : ''}" data-action="new-type" data-type="${esc(t)}" aria-pressed="${view.newIdeaType === t}">${esc(t)}</button>`).join('')}</div></div>
    <div class="btns"><button class="btn" data-action="add-idea">${ICON.plus}Bewaar idee</button><button class="btn ghost" data-action="surprise">${ICON.spark}Verras me</button></div>
    ${surprise}
    <hr class="sep">
    <section class="section"><div class="section-head"><h3>In het bakje</h3>${view.ideaType ? `<button class="linkbtn" data-action="filter" data-type="">Alles tonen</button>` : ''}</div>
      ${all.length ? `<div class="chips" style="margin-bottom:10px">${[...new Set(all.map((i) => i.type).filter(Boolean))].map((t) =>
        `<button class="chip ${view.ideaType === t ? 'on' : ''}" data-action="filter" data-type="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : ''}
      <div class="sub-list" style="gap:10px">${items || '<p class="help">Hier komen je ideeën.</p>'}</div>
    </section>
  </main></div>`;
}

/* --- Stijl --- */
function emailHtml(n) {
  const st = data.style;
  const head = st.headFont === 'sans' ? "Helvetica, Arial, sans-serif" : "Georgia, 'Times New Roman', serif";
  const body = "Georgia, 'Times New Roman', serif";
  const paras = (txt) => String(txt || '').split(/\n{2,}/).filter((p) => p.trim()).map((p) =>
    `<p style="margin:0 0 16px;font-family:${body};font-size:16px;line-height:1.6;color:${st.text}">${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const content = n && n.content ? paras(n.content) : `<p style="margin:0 0 16px;font-family:${body};font-size:16px;line-height:1.6;color:${st.text};opacity:.6">[Hier komt de inhoud van je nieuwsbrief]</p>`;
  return `<div style="background:${st.bg};padding:32px 20px">
<div style="max-width:600px;margin:0 auto">
${st.header ? `<h1 style="margin:0 0 8px;font-family:${head};font-weight:600;font-size:32px;text-align:center;color:${st.accent}">${esc(st.header)}</h1>` : ''}
<div style="height:2px;width:60px;background:${st.accent};margin:0 auto 28px"></div>
${n && n.title ? `<h2 style="margin:0 0 20px;font-family:${head};font-size:24px;color:${st.text}">${esc(n.title)}</h2>` : ''}
${st.greeting ? `<p style="margin:0 0 16px;font-family:${body};font-size:16px;line-height:1.6;color:${st.text}">${esc(st.greeting)}</p>` : ''}
${content}
${st.signoff ? `<p style="margin:24px 0 0;font-family:${body};font-style:italic;font-size:16px;line-height:1.6;color:${st.text};white-space:pre-line">${esc(st.signoff)}</p>` : ''}
${st.footer ? `<p style="margin:32px 0 0;padding-top:16px;border-top:1px solid ${st.accent}33;font-family:${body};font-size:12px;line-height:1.5;color:${st.text};opacity:.7;text-align:center;white-space:pre-line">${esc(st.footer)}</p>` : ''}
</div></div>`;
}

function emailText(n) {
  const st = data.style;
  return [st.header, n && n.title, st.greeting, n && n.content, st.signoff, st.footer].filter(Boolean).join('\n\n');
}

function styleScreen() {
  const st = data.style;
  const opts = letters().slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  if (!view.previewId || !findNl(view.previewId)) view.previewId = upcoming()[0]?.id || opts[0]?.id || null;
  const n = view.previewId ? findNl(view.previewId) : null;
  return `<div class="screen">${topHtml('Stijl')}<main class="content">
    <p class="help">Je vaste kop, begroeting, afsluiting en kleuren. Zo ziet elke nieuwsbrief er hetzelfde uit.</p>
    <div class="field"><label for="s-header">Naam bovenaan</label><input id="s-header" class="input" data-bind="style:header" value="${esc(st.header)}"></div>
    <div class="field"><label for="s-greeting">Begroeting</label><input id="s-greeting" class="input" data-bind="style:greeting" value="${esc(st.greeting)}"></div>
    <div class="field"><label for="s-signoff">Afsluiting</label><textarea id="s-signoff" class="textarea" style="min-height:80px" data-bind="style:signoff" data-grow>${esc(st.signoff)}</textarea></div>
    <div class="field"><label for="s-footer">Voettekst</label><textarea id="s-footer" class="textarea" style="min-height:80px" data-bind="style:footer" data-grow>${esc(st.footer)}</textarea></div>
    <div class="colors">
      <label class="color-field">Accent<input type="color" data-bind="style:accent" value="${esc(st.accent)}"></label>
      <label class="color-field">Achtergrond<input type="color" data-bind="style:bg" value="${esc(st.bg)}"></label>
      <label class="color-field">Tekst<input type="color" data-bind="style:text" value="${esc(st.text)}"></label>
    </div>
    <div class="field"><label for="s-font">Lettertype van de kop</label><select id="s-font" class="select" data-change="style:headFont"><option value="serif" ${st.headFont !== 'sans' ? 'selected' : ''}>Klassiek (schreef)</option><option value="sans" ${st.headFont === 'sans' ? 'selected' : ''}>Strak (schreefloos)</option></select></div>
    <hr class="sep">
    <div class="field"><label for="s-prev">Voorbeeld met</label><select id="s-prev" class="select" data-change="view:previewId">${opts.length ? opts.map((o) => `<option value="${o.id}" ${o.id === view.previewId ? 'selected' : ''}>${esc(o.title || 'Naamloos')}${o.date ? ' · ' + fmtDate(o.date, { day: 'numeric', month: 'short' }) : ''}</option>`).join('') : '<option value="">Nog geen nieuwsbrieven</option>'}</select></div>
    <div class="preview-wrap"><div class="preview-cap">Voorbeeld</div><div id="preview">${emailHtml(n)}</div></div>
    <div class="btns"><button class="btn" data-action="copy-html">Kopieer opgemaakt</button><button class="btn ghost" data-action="copy-text">Kopieer als tekst</button></div>
    <p class="help">Plak het opgemaakte resultaat in je nieuwsbriefdienst. Werkt plakken daar niet goed, gebruik dan de tekstversie.</p>
  </main></div>`;
}

function archiveScreen() {
  const list = sent();
  let year = null; let html = '';
  list.forEach((n) => {
    const y = n.date ? n.date.slice(0, 4) : 'Zonder datum';
    if (y !== year) { year = y; html += `<h3 style="margin-top:10px">${esc(y)}</h3>`; }
    const used = ideas().filter((i) => i.newsletterId === n.id).length;
    html += `<button class="row" data-action="open" data-id="${n.id}"><span class="row-main"><span class="row-title">${esc(n.title || 'Naamloos')}</span><span class="row-sub">${n.date ? fmtLong(n.date) : ''}${n.subject ? ' · ' + esc(n.subject) : ''}</span></span>${used ? `<span class="chip">${used} ${used === 1 ? 'idee' : 'ideeën'}</span>` : ''}</button>`;
  });
  return `<div class="screen">${topHtml('Archief')}<main class="content">
    ${list.length ? `<p class="help">${list.length} ${list.length === 1 ? 'nieuwsbrief' : 'nieuwsbrieven'} verstuurd. Tik er een aan om terug te lezen wat je erin had gezet.</p><section class="section">${html}</section>` : '<div class="empty">Zodra je een nieuwsbrief op verstuurd zet, komt hij hier te staan.</div>'}
  </main></div>`;
}

function settingsScreen() {
  const connected = !!local.dbxRefresh;
  const s = view.sync;
  const last = local.lastSync ? new Date(local.lastSync).toLocaleString('nl-NL', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : null;
  const dbx = connected
    ? `<p class="status-line ok">Gekoppeld met Dropbox.${last ? ' Laatst gesynchroniseerd: ' + last + '.' : ''}</p>
       ${s.state === 'error' ? `<p class="status-line err">${esc(s.msg)}</p>` : ''}
       <div class="btns"><button class="btn" data-action="sync-now">${ICON.sync}${s.state === 'busy' ? 'Bezig…' : 'Nu synchroniseren'}</button><button class="btn ghost" data-action="dbx-disconnect">Ontkoppelen</button></div>`
    : `<p class="help">Zo staan je nieuwsbrieven en ideeën ook op je Mac en zijn ze veilig als je telefoon iets kwijtraakt.</p>
       <div class="field"><label for="dbx-key">Dropbox app key</label><input id="dbx-key" class="input" data-bind="local:dbxKey" value="${esc(local.dbxKey || '')}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
       ${view.dbxCode
         ? `<p class="help">Log in bij Dropbox in het venster dat net openging, tik op <b>Toestaan</b> en kopieer de code die je krijgt. Plak die hieronder.</p>
            <div class="field"><label for="dbx-code">Code van Dropbox</label><input id="dbx-code" class="input" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
            <div class="btns"><button class="btn" data-action="dbx-finish">Koppelen</button><button class="btn ghost" data-action="dbx-start">Venster opnieuw openen</button></div>`
         : `<div class="btns"><button class="btn" data-action="dbx-start">Koppel Dropbox</button></div>`}
       ${s.state === 'error' ? `<p class="status-line err">${esc(s.msg)}</p>` : ''}`;
  return `<div class="screen"><div class="detail-top"><button class="iconbtn" data-action="tab" data-tab="planning" aria-label="Terug">${ICON.back}</button><span></span></div>
    ${topHtml('Instellingen')}<main class="content">
    <section class="card"><h3>Dropbox</h3>${dbx}</section>
    ${pushCardHtml()}
    <section class="card"><h3>Back-up</h3><p class="help">Een los bestand met alles erin. Handig als extra zekerheid.</p>
      <div class="btns"><button class="btn ghost" data-action="export">Download back-up</button><label class="btn ghost" for="import-file">Zet back-up terug</label><input id="import-file" type="file" accept="application/json,.json" class="sr"></div></section>
    <p class="help" style="text-align:center">Afterword · versie ${VERSION}</p>
  </main></div>`;
}

/* ---------- Acties ---------- */
function newNewsletter(date) {
  const n = { id: uid(), title: '', date: date || '', status: 'idee', prepDays: 3, subject: '', content: '', notes: '', createdAt: now(), updatedAt: now(), deleted: false };
  data.newsletters.push(n);
  save();
  openNl(n.id);
  setTimeout(() => { const el = $('#f-title'); if (el) el.focus(); }, 50);
}

function surprise() {
  const free = ideas().filter((i) => !i.newsletterId);
  const pool = free.map((i) => i.text).concat(CONTENT_TYPES.map((t) => `Soort: ${t}`));
  let pick = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1) while (pick === view.surprise) pick = pool[Math.floor(Math.random() * pool.length)];
  view.surprise = pick;
  render();
}

async function copyHtml() {
  const n = view.previewId ? findNl(view.previewId) : null;
  const html = emailHtml(n); const text = emailText(n);
  try {
    if (window.ClipboardItem && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([text], { type: 'text/plain' }) })]);
    } else {
      await navigator.clipboard.writeText(html);
    }
    toast('Gekopieerd');
  } catch (e) { toast('Kopiëren lukte niet'); }
}
async function copyText() {
  try { await navigator.clipboard.writeText(emailText(view.previewId ? findNl(view.previewId) : null)); toast('Tekst gekopieerd'); }
  catch (e) { toast('Kopiëren lukte niet'); }
}

function exportBackup() {
  const blob = new Blob([JSON.stringify({ app: 'Afterword', version: VERSION, exportedAt: new Date().toISOString(), data }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `afterword-backup-${todayStr()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function importBackup(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const parsed = JSON.parse(r.result);
      const d = parsed.data || parsed;
      if (!Array.isArray(d.newsletters)) throw new Error('geen Afterword-bestand');
      data = mergeData(data, d);
      save(); render(); toast('Back-up teruggezet');
    } catch (e) { toast('Dit bestand kan ik niet lezen'); }
  };
  r.readAsText(file);
}

/* ---------- Samenvoegen (sync en back-up) ---------- */
function mergeArr(a = [], b = []) {
  const map = new Map();
  [...a, ...b].forEach((x) => {
    if (!x || !x.id) return;
    const cur = map.get(x.id);
    if (!cur || (x.updatedAt || 0) > (cur.updatedAt || 0)) map.set(x.id, x);
  });
  return [...map.values()];
}
function mergeData(a, b) {
  const sa = a.style || defaultStyle(); const sb = b.style || defaultStyle();
  return {
    newsletters: mergeArr(a.newsletters, b.newsletters),
    ideas: mergeArr(a.ideas, b.ideas),
    style: Object.assign(defaultStyle(), (sb.updatedAt || 0) > (sa.updatedAt || 0) ? sb : sa)
  };
}

/* ---------- Dropbox ---------- */
function b64url(bytes) { return btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function randomVerifier() { const a = new Uint8Array(48); crypto.getRandomValues(a); return b64url(a); }

async function dbxStart() {
  const key = (local.dbxKey || '').trim();
  if (!key) { view.sync = { state: 'error', msg: 'Vul eerst je Dropbox app key in.' }; render(); return; }
  const verifier = randomVerifier();
  local.dbxVerifier = verifier; saveLocal();
  const challenge = b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  const url = `https://www.dropbox.com/oauth2/authorize?client_id=${encodeURIComponent(key)}&response_type=code&code_challenge=${challenge}&code_challenge_method=S256&token_access_type=offline`;
  view.dbxCode = true; view.sync = { state: 'idle', msg: '' };
  render();
  window.open(url, '_blank');
}

async function dbxFinish() {
  const code = ($('#dbx-code')?.value || '').trim();
  if (!code) { toast('Plak eerst de code'); return; }
  try {
    const body = new URLSearchParams({ code, grant_type: 'authorization_code', code_verifier: local.dbxVerifier || '', client_id: (local.dbxKey || '').trim() });
    const res = await fetch('https://api.dropboxapi.com/oauth2/token', { method: 'POST', body });
    const j = await res.json();
    if (!res.ok || !j.refresh_token) throw new Error(j.error_description || 'De code werd niet geaccepteerd.');
    local.dbxRefresh = j.refresh_token; local.dbxAccess = j.access_token; local.dbxExpires = now() + (j.expires_in - 60) * 1000;
    delete local.dbxVerifier; saveLocal();
    view.dbxCode = false; view.sync = { state: 'idle', msg: '' };
    toast('Dropbox gekoppeld');
    await syncNow();
  } catch (e) {
    view.sync = { state: 'error', msg: 'Koppelen lukte niet: ' + e.message + ' Probeer het venster opnieuw te openen; een code werkt maar één keer.' };
    render();
  }
}

async function dbxToken() {
  if (local.dbxAccess && local.dbxExpires > now()) return local.dbxAccess;
  const body = new URLSearchParams({ grant_type: 'refresh_token', refresh_token: local.dbxRefresh, client_id: (local.dbxKey || '').trim() });
  const res = await fetch('https://api.dropboxapi.com/oauth2/token', { method: 'POST', body });
  const j = await res.json();
  if (!res.ok) throw new Error(j.error_description || 'Dropbox gaf geen toegang meer. Ontkoppel en koppel opnieuw.');
  local.dbxAccess = j.access_token; local.dbxExpires = now() + (j.expires_in - 60) * 1000; saveLocal();
  return j.access_token;
}

let syncing = false; let syncAgain = false; let syncTimer;
function scheduleSync() { if (!local.dbxRefresh) return; clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 2500); }

async function syncNow() {
  if (!local.dbxRefresh || !navigator.onLine) return;
  if (syncing) { syncAgain = true; return; }
  syncing = true;
  view.sync = { state: 'busy', msg: '' };
  if (view.tab === 'instellingen' && !view.detail) render();
  try {
    const token = await dbxToken();
    let remote = null;
    const dl = await fetch('https://content.dropboxapi.com/2/files/download', {
      method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Dropbox-API-Arg': JSON.stringify({ path: DBX_FILE }) }
    });
    if (dl.ok) remote = JSON.parse(await dl.text());
    else if (dl.status !== 409) throw new Error('Downloaden lukte niet (' + dl.status + ').');
    const merged = remote ? mergeData(data, remote) : data;
    const changedLocal = JSON.stringify(merged) !== JSON.stringify(data);
    data = merged;
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
    {
      const up = await fetch('https://content.dropboxapi.com/2/files/upload', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/octet-stream', 'Dropbox-API-Arg': JSON.stringify({ path: DBX_FILE, mode: 'overwrite', mute: true }) },
        body: JSON.stringify(data)
      });
      if (!up.ok) throw new Error('Uploaden lukte niet (' + up.status + ').');
    }
    local.lastSync = now(); saveLocal();
    if (changedLocal) schedulePushSync();
    view.sync = { state: 'ok', msg: '' };
    if (changedLocal && !isTyping()) render();
    else if (view.tab === 'instellingen' && !view.detail) render();
  } catch (e) {
    view.sync = { state: 'error', msg: e.message || 'Synchroniseren lukte niet.' };
    if (view.tab === 'instellingen' && !view.detail) render();
  } finally {
    syncing = false;
    if (syncAgain) { syncAgain = false; scheduleSync(); }
  }
}
function isTyping() { const a = document.activeElement; return a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type !== 'button')); }


/* ---------- Meldingen (eigen Afterword-Worker) ---------- */
const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const pushBase = () => (local.pushUrl || '').trim().replace(/\/+$/, '');

function notifyHelp(n) {
  const ps = prepStart(n);
  const when = ps !== n.date && n.status !== 'klaar'
    ? `Je krijgt om 9:00 een seintje op ${fmtLong(ps)} om te beginnen, en op de verzenddag.`
    : 'Je krijgt om 9:00 een seintje op de verzenddag.';
  return local.pushOn
    ? `<p class="help">${ICON.bell.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px;margin-right:4px"')}${when}</p>`
    : `<p class="help">Wil je hier een seintje voor krijgen? <button class="linkbtn" style="padding:0;min-height:0" data-action="tab" data-tab="instellingen">Zet meldingen aan</button></p>`;
}

function pushCardHtml() {
  const s = view.push || {};
  let inner;
  if (!pushSupported()) {
    inner = `<p class="help">Meldingen werken alleen als je Afterword opent vanaf je beginscherm, niet in een gewoon browservenster.</p>`;
  } else if (local.pushOn) {
    inner = `<p class="status-line ok">Meldingen staan aan. Je krijgt om 9:00 een seintje op je begindag en op de verzenddag.</p>
      <div class="btns"><button class="btn" data-action="push-test">${s.busy ? 'Bezig…' : 'Stuur testmelding'}</button><button class="btn ghost" data-action="push-off">Meldingen uit</button></div>`;
  } else {
    inner = `<p class="help">Afterword stuurt je dan zelf een seintje, ook als de app dicht is.</p>
      <div class="field"><label for="push-url">Adres van je Afterword-Worker</label><input id="push-url" class="input" data-bind="local:pushUrl" value="${esc(local.pushUrl || '')}" placeholder="https://afterword-meldingen….workers.dev" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="url"></div>
      <div class="btns"><button class="btn" data-action="push-on">${s.busy ? 'Bezig…' : 'Meldingen aan'}</button></div>`;
  }
  const msg = s.msg ? `<p class="status-line ${s.err ? 'err' : 'ok'}">${esc(s.msg)}</p>` : '';
  return `<section class="card"><h3>Meldingen</h3>${inner}${msg}</section>`;
}

function pushItems() {
  const out = [];
  letters().forEach((n) => {
    if (!n.date || n.status === 'verstuurd') return;
    const title = n.title || 'je nieuwsbrief';
    const ps = prepStart(n);
    if (ps !== n.date && (n.status === 'idee' || n.status === 'concept')) {
      out.push({ key: `${n.id}:prep:${ps}`, date: ps, title: 'Afterword', body: `Vandaag beginnen aan "${title}". Verzenden op ${fmtLong(n.date)}.` });
    }
    out.push({ key: `${n.id}:send:${n.date}`, date: n.date, title: 'Afterword', body: `Verzenddag voor "${title}".` });
  });
  return out;
}

async function pushPost(path, body) {
  const res = await fetch(pushBase() + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ id: local.pushId }, body)) });
  let j = {};
  try { j = await res.json(); } catch (e) { /* */ }
  if (!res.ok || j.ok === false) throw new Error(j.error || ('Worker gaf fout ' + res.status));
  return j;
}

let pushTimer;
function schedulePushSync() { if (!local.pushOn) return; clearTimeout(pushTimer); pushTimer = setTimeout(pushSchedule, 1500); }
async function pushSchedule() {
  if (!local.pushOn || !navigator.onLine) return;
  try { await pushPost('/schedule', { items: pushItems() }); } catch (e) { /* volgende keer weer */ }
}

function setPush(state) { view.push = state; if (view.tab === 'instellingen' && !view.detail) render(); }

async function pushOn() {
  if (!pushBase().startsWith('https://')) { setPush({ err: true, msg: 'Vul eerst het adres van je Worker in (begint met https://).' }); return; }
  setPush({ busy: true });
  try {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('Je iPhone gaf geen toestemming. Kijk bij Instellingen → Meldingen → Afterword.');
    const keyRes = await fetch(pushBase() + '/key');
    const kj = await keyRes.json();
    if (!kj.publicKey) throw new Error(kj.error || 'Worker gaf geen sleutel terug.');
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub) await sub.unsubscribe();
    const raw = atob(kj.publicKey.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((kj.publicKey.length + 3) % 4));
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(raw, (c) => c.charCodeAt(0)) });
    if (!local.pushId) local.pushId = randomVerifier().slice(0, 32);
    saveLocal();
    await pushPost('/subscribe', { subscription: sub.toJSON() });
    local.pushOn = true; saveLocal();
    await pushSchedule();
    setPush({ msg: 'Gelukt. Stuur gerust een testmelding.' });
  } catch (e) {
    setPush({ err: true, msg: 'Aanzetten lukte niet: ' + (e.message || e) });
  }
}

async function pushTest() {
  setPush({ busy: true });
  try { await pushPost('/test', {}); setPush({ msg: 'Testmelding verstuurd. Hij komt binnen een paar tellen.' }); }
  catch (e) { setPush({ err: true, msg: 'Testmelding lukte niet: ' + (e.message || e) }); }
}

async function pushOff() {
  try { await pushPost('/unsubscribe', {}); } catch (e) { /* */ }
  try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) { /* */ }
  local.pushOn = false; saveLocal();
  setPush({ msg: 'Meldingen staan uit.' });
}

/* ---------- Gebeurtenissen ---------- */
function autoGrow(el) { el.style.height = 'auto'; el.style.height = Math.max(el.scrollHeight + 2, 0) + 'px'; }
function autoGrowAll() { document.querySelectorAll('textarea[data-grow]').forEach(autoGrow); }

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action; const id = el.dataset.id;
  switch (a) {
    case 'tab': go(el.dataset.tab); break;
    case 'new-nl': newNewsletter(el.dataset.date); break;
    case 'open': openNl(id); break;
    case 'back': view.detail = null; view.tab = view.from || 'planning'; render(); break;
    case 'month': { const [y, m] = view.month.split('-').map(Number); const d = new Date(y, m - 1 + Number(el.dataset.dir), 1); view.month = toStr(d).slice(0, 7); render(); break; }
    case 'status': { const n = findNl(id); n.status = el.dataset.status; touch(n); save(); render(); break; }
    case 'prep': { const n = findNl(id); n.prepDays = Math.min(30, Math.max(0, (Number(n.prepDays) || 0) + Number(el.dataset.dir))); touch(n); save(); render(); break; }
    case 'toggle-pick': view.pickIdeas = !view.pickIdeas; render(); break;
    case 'link-idea': { const i = findIdea(id); i.newsletterId = view.detail; touch(i); save(); render(); break; }
    case 'unlink-idea': { const i = findIdea(id); i.newsletterId = null; touch(i); save(); render(); break; }
    case 'preview': view.previewId = id; view.detail = null; view.tab = 'stijl'; render(); window.scrollTo(0, 0); break;
    case 'confirm': view.confirm = el.dataset.key; render(); break;
    case 'cancel-confirm': view.confirm = null; render(); break;
    case 'delete-nl': {
      const n = findNl(id); n.deleted = true; touch(n);
      ideas().filter((i) => i.newsletterId === id).forEach((i) => { i.newsletterId = null; touch(i); });
      save(); view.confirm = null; view.detail = null; view.tab = view.from || 'planning'; render(); toast('Verwijderd'); break;
    }
    case 'new-type': view.newIdeaType = view.newIdeaType === el.dataset.type ? null : el.dataset.type; render(); break;
    case 'add-idea': {
      const ta = $('#new-idea'); const text = (ta?.value || '').trim();
      if (!text) { toast('Typ eerst je idee'); ta?.focus(); break; }
      data.ideas.push({ id: uid(), text, type: view.newIdeaType || null, newsletterId: null, createdAt: now(), updatedAt: now(), deleted: false });
      view.newIdeaType = null; view.newIdeaText = ''; save(); render(); toast('Idee bewaard'); break;
    }
    case 'surprise': surprise(); break;
    case 'filter': view.ideaType = el.dataset.type || null; render(); break;
    case 'edit-idea': view.editIdea = id || null; render(); if (id) setTimeout(() => $(`#e-${id}`)?.focus(), 30); break;
    case 'delete-idea': { const i = findIdea(id); i.deleted = true; touch(i); save(); view.confirm = null; render(); break; }
    case 'copy-html': copyHtml(); break;
    case 'copy-text': copyText(); break;
    case 'export': exportBackup(); break;
    case 'dbx-start': dbxStart(); break;
    case 'dbx-finish': dbxFinish(); break;
    case 'dbx-disconnect': ['dbxRefresh', 'dbxAccess', 'dbxExpires', 'lastSync'].forEach((k) => delete local[k]); saveLocal(); view.sync = { state: 'idle', msg: '' }; render(); toast('Dropbox ontkoppeld'); break;
    case 'sync-now': syncNow(); break;
    case 'push-on': pushOn(); break;
    case 'push-test': pushTest(); break;
    case 'push-off': pushOff(); break;
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.matches('textarea[data-grow]')) autoGrow(el);
  const b = el.dataset.bind;
  if (!b) return;
  const [kind, a, f] = b.split(':');
  if (kind === 'nl') { const n = findNl(a); if (n) { n[f] = el.value; touch(n); saveSoon(); } }
  else if (kind === 'idea') { const i = findIdea(a); if (i) { i[f] = el.value; touch(i); saveSoon(); } }
  else if (kind === 'style') {
    data.style[a] = el.value; touch(data.style); saveSoon();
    const p = $('#preview'); if (p) p.innerHTML = emailHtml(view.previewId ? findNl(view.previewId) : null);
  } else if (kind === 'local') { local[a] = el.value; saveLocal(); }
  else if (kind === 'view') { view[a] = el.value; }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.id === 'import-file' && el.files && el.files[0]) { importBackup(el.files[0]); el.value = ''; return; }
  const c = el.dataset.change;
  if (!c) return;
  const [kind, a, f] = c.split(':');
  if (kind === 'nl') { const n = findNl(a); n[f] = el.value; touch(n); save(); render(); }
  else if (kind === 'idea') { const i = findIdea(a); i[f] = el.value || null; touch(i); save(); render(); if (el.value) toast('Verplaatst'); }
  else if (kind === 'style') { data.style[a] = el.value; touch(data.style); save(); render(); }
  else if (kind === 'view') { view[a] = el.value; render(); }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { scheduleSync(); schedulePushSync(); if (!isTyping() && !view.detail) render(); }
  else { clearTimeout(saveTimer); save(); }
});
window.addEventListener('pagehide', () => { clearTimeout(saveTimer); try { localStorage.setItem(DATA_KEY, JSON.stringify(data)); } catch (e) { /* */ } });

/* ---------- Start ---------- */
render();
if (local.dbxRefresh) syncNow();
if (local.pushOn) pushSchedule();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
