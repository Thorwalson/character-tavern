/* ===== TAVERN-BAUSTEIN v1.2 – ANFANG =====
   Gemeinsamer Code der 8-Bit-Horizon-Tools: „Meine Helden“, „Meine Gruppe“, „Weiter mit …“, „In die Spielabend-Mappe“, „Einfach | Profi“.
   Unverändert übernehmen (Anleitung: claude/tavern-baustein.md). Keine Fremdbibliotheken, läuft offline. */
(function () {
'use strict';
if (window.TavernBaustein) return;
const VERSION = '1.2', DB = '8bh-regal', GRUPPEN = '8bh-gruppen', FRIST = 10 * 60 * 1000;
const STORES = ['helden', 'heldendaten', 'mappe', 'mappedaten', 'uebergabe'];

/* ---------- Ziele für „Weiter mit …“ ---------- */
const held = (d) => ({ held: d });
const ZIELE = {
  ausweis:    { name: 'Heldenausweis', icon: '🪪', seite: 'dsa-heldenausweis.html', schluessel: '8bh-held-uebergabe', hash: 'held-uebergabe', held, alt: 1 },
  puppe:      { name: 'Puppenmacher', icon: '🧍', seite: 'puppenmacher.html', schluessel: '8bh-puppe-uebergabe', hash: 'held-uebergabe', held, alt: 1 },
  heldenbuch: { name: 'Heldenbuch', icon: '📖', seite: 'heldenbuch.html', schluessel: '8bh-heldenbuch-uebergabe', hash: 'held-uebergabe', held },
  token:      { name: 'Token-Werkstatt', icon: '⭕', seite: 'token-werkstatt/token-werkstatt.html', schluessel: '8bh-token-uebergabe', hash: 'held-uebergabe', held },
  raetsel:    { name: 'Rätselmaschine', icon: '🧩', seite: 'pnp-raetselmaschine.html', schluessel: '8bh-raetsel-auftrag', hash: 'raetsel-auftrag', alt: 1 },
  chronik:    { name: 'Weltenchronik', icon: '📚', seite: 'pnp-weltenchronik.html', schluessel: '8bh-karte-uebergabe', hash: 'karte-uebergabe', alt: 1 },
  handout:    { name: 'Handout-Werkstatt', icon: '📜', seite: 'handout-werkstatt.html', schluessel: '8bh-handout-uebergabe', hash: 'handout-uebergabe' },
  beute:      { name: 'Beute & Händler', icon: '💰', seite: 'beute-haendler-generator.html', schluessel: '8bh-beute-uebergabe', hash: 'beute-uebergabe' },
  quest:      { name: 'Auftragsbrett', icon: '📋', seite: 'quest-generator.html', schluessel: '8bh-quest-uebergabe', hash: 'quest-uebergabe' },
  taverne:    { name: 'Tavernen-Generator', icon: '🍺', seite: 'tavernen-generator.html', schluessel: '8bh-taverne-uebergabe', hash: 'taverne-uebergabe' },
  reise:      { name: 'Kalender & Wetter', icon: '🌦', seite: 'aventurischer-kalender.html', schluessel: '8bh-reise-uebergabe', hash: 'reise-uebergabe' },
  schicksalDsa: { name: 'DSA-Schicksalsfeder', icon: '🎲', seite: 'dsa-schicksalsfeder.html', schluessel: '8bh-name-dsa-uebergabe', hash: 'name-uebergabe' },
  schicksalDnd: { name: 'DnD-Schicksalsfeder', icon: '🎲', seite: 'dnd-schicksalsfeder.html', schluessel: '8bh-name-dnd-uebergabe', hash: 'name-uebergabe' },
  bestiarium: { name: 'Bestiarium', icon: '🐉', seite: 'bestiarium.html', schluessel: '8bh-bestiarium-uebergabe', hash: 'bestiarium-uebergabe' },
  zauber:     { name: 'Heldenbuch', icon: '📖', seite: 'heldenbuch.html', schluessel: '8bh-zauber-uebergabe', hash: 'zauber-uebergabe' }
};
const MAPPE_SEITE = 'spielabend-mappe.html';
const VON = {
  'schicksalsfeder-dsa': 'aus der DSA-Schicksalsfeder', 'schicksalsfeder-dnd': 'aus der D&D-Schicksalsfeder', puppenmacher: 'aus dem Puppenmacher',
  heldenausweis: 'aus der Heldenausweis-Werkstatt', heldenbuch: 'aus dem Heldenbuch', 'token-werkstatt': 'aus der Token-Werkstatt',
  'tavernen-generator': 'aus dem Tavernen-Generator', 'beute-haendler-generator': 'aus dem Beute- & Händler-Generator', 'quest-generator': 'aus dem Quest-Generator',
  'pnp-weltenchronik': 'aus der Weltenchronik', 'pnp-kartograph': 'aus dem PnP Kartographen', 'handout-werkstatt': 'aus der Handout-Werkstatt',
  'pnp-raetselmaschine': 'aus der Rätselmaschine', 'kalender-wetter': 'aus Kalender & Wetter', 'spielabend-mappe': 'aus der Spielabend-Mappe',
  'namensschmiede-dsa': 'aus der Aventurischen Namensschmiede', 'namensschmiede-dnd': 'aus der Namensschmiede', bestiarium: 'aus dem Bestiarium', grimoire: 'aus dem Grimoire',
  'helden-software': 'aus der Helden-Software', datei: 'aus einer Datei'
};
const SYS = { dsa41: 'DSA 4.1', dsa5: 'DSA 5', dnd2014: 'D&D 2014', dnd2024: 'D&D 2024' };
const vonName = (v) => VON[v] || (v ? 'aus „' + v + '“' : 'aus einem anderen Tool');

/* ---------- Kleine Helfer ---------- */
const klon = (o) => (o === undefined ? undefined : JSON.parse(JSON.stringify(o)));
const neueId = (p) => p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
const istObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const leer = (v) => v == null || v === '' || (Array.isArray(v) && !v.length) || (istObj(v) && !Object.keys(v).length);
const familie = (s) => (/^dsa/.test(s || '') ? 'dsa' : /^dnd/.test(s || '') ? 'dnd' : '');
const imNetz = () => /^https?:$/.test(location.protocol);
function el(tag, attr, ...kinder) {
  const e = document.createElement(tag);
  for (const k in attr || {}) {
    const v = attr[k];
    if (v == null || v === false) continue;
    if (k === 'text') e.textContent = v;
    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  kinder.flat().forEach((c) => { if (c != null && c !== false) e.append(c); });
  return e;
}

/* ---------- Datenbank (IndexedDB 8bh-regal, Version 1) ---------- */
let dbP = null;
function oeffneDb() {
  if (dbP) return dbP;
  dbP = new Promise((ok, nein) => {
    if (!window.indexedDB) return nein(new Error('Kein Browser-Speicher'));
    let r;
    try { r = indexedDB.open(DB, 1); } catch (e) { return nein(e); }
    const uhr = setTimeout(() => nein(new Error('Browser-Speicher antwortet nicht')), 6000);
    r.onupgradeneeded = () => STORES.forEach((s) => { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); });
    r.onsuccess = () => { clearTimeout(uhr); const d = r.result; d.onversionchange = () => { d.close(); dbP = null; }; d.onclose = () => { dbP = null; }; ok(d); };
    r.onerror = () => { clearTimeout(uhr); nein(r.error); };
  });
  dbP.catch(() => { dbP = null; });
  return dbP;
}
/* fn(tx) darf Anfragen stellen; zurück kommt das Ergebnis der letzten zurückgegebenen Anfrage, sobald alles gespeichert ist */
async function mit(stores, art, fn) {
  const db = await oeffneDb();
  return new Promise((ok, nein) => {
    const tx = db.transaction(stores, art), r = fn(tx);
    tx.oncomplete = () => ok(r && 'result' in r ? r.result : undefined);
    tx.onerror = tx.onabort = () => nein(tx.error || new Error('Speichern abgebrochen'));
  });
}
const kanal = window.BroadcastChannel ? new BroadcastChannel(DB) : null;
const hoerer = new Set();
const melde = (was) => { hoerer.forEach((f) => { try { f(was); } catch (e) { console.error(e); } }); };
function geaendert(was) { melde(was); if (kanal) try { kanal.postMessage(was); } catch (e) { /* egal */ } }
if (kanal) kanal.onmessage = (e) => melde(e.data);
window.addEventListener('storage', (e) => { if (e.key === GRUPPEN || e.key === null) melde('gruppen'); });

/* ---------- Helden lesen ---------- */
function heldName(h) {
  const n = h && h.name;
  if (typeof n === 'string') return n.trim() || 'Ohne Namen';
  if (!n) return 'Ohne Namen';
  const b = (n.beiname || '').trim();
  return [n.titel, n.vorname, b && '„' + b.replace(/^[„"]+|[“"]+$/g, '') + '“', n.nachname].map((x) => (x || '').trim()).filter(Boolean).join(' ') || 'Ohne Namen';
}
function heldKurz(h) {
  const kl = (h.klassen || []).filter((k) => k && k.klasse).map((k) => k.klasse + (k.stufe ? ' ' + k.stufe : '')).join(' / ');
  return [h.kultur || h.volk, kl || h.profession || h.beruf].filter(Boolean).join(' · ');
}
function pruefeHeld(h) {
  if (!istObj(h) || (h.format && h.format !== '8bh-held') || (!h.format && !h.name)) throw new Error('Das ist keine Heldendatei (.held.json).');
  return h;
}
function vorschau(quelle, breite) {
  return new Promise((ok) => {
    if (!quelle || typeof quelle !== 'string') return ok('');
    const i = new Image(), B = breite || 160;
    i.onload = () => {
      try {
        const s = Math.min(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas');
        c.width = c.height = B;
        c.getContext('2d').drawImage(i, (i.naturalWidth - s) / 2, 0, s, s, 0, 0, B, B);
        ok(c.toDataURL('image/webp', 0.82));
      } catch (e) { ok(''); }
    };
    i.onerror = () => ok('');
    i.src = quelle;
  });
}

/* ---------- Helden zusammenführen ---------- */
const TEILE = ['name', 'aussehen', 'eigenschaften', 'werte', 'persoenlichkeit'];
const KERN = ['system', 'name', 'geschlecht', 'volk', 'kultur', 'profession', 'beruf', 'klassen', 'stufe', 'hintergrund', 'gesinnung', 'glaube', 'heimat', 'geburtsdatum', 'alter', 'erfahrung', 'aussehen', 'eigenschaften', 'werte', 'persoenlichkeit', 'notizen'];
/* felder = Liste der Felder, die das Tool selbst bearbeitet („portrait“, „aussehen.haare“ …): nur sie werden ersetzt, auch wenn sie leer sind.
   Ohne felder: alles Ausgefüllte wird übernommen, Leeres überschreibt nie etwas Ausgefülltes. */
function mischen(alt, neu, felder, tool) {
  const out = klon(alt), n = klon(neu);
  if (felder) {
    felder.forEach((p) => {
      const w = p.split('.'), k = w.pop();
      let a = n, b = out;
      for (const t of w) { a = istObj(a) ? a[t] : undefined; if (!istObj(a)) return; if (!istObj(b[t])) b[t] = {}; b = b[t]; }
      if (a[k] !== undefined) b[k] = a[k];
    });
  } else {
    const gleich = !n.system || !out.system || n.system === out.system;
    Object.keys(n).forEach((k) => {
      if (leer(n[k])) return;
      if (gleich && TEILE.includes(k) && istObj(n[k]) && istObj(out[k])) Object.keys(n[k]).forEach((t) => { if (!leer(n[k][t])) out[k][t] = n[k][t]; });
      else out[k] = n[k];
    });
  }
  const q = out.quelle;
  if (istObj(q) && q.daten) {
    const anders = KERN.some((k) => JSON.stringify(out[k]) !== JSON.stringify(alt[k]));
    if (q.tool === tool) delete q.ueberholt; else if (anders) q.ueberholt = true;
  }
  return out;
}

/* ---------- Aussehen: alles in Shadow DOM, damit sich Tool und Baustein nicht stören ---------- */
const CSS = `
:host{all:initial;display:block;font-family:var(--tb-schrift,Georgia,"Palatino Linotype",serif);--pap:#fbf4e2;--pap2:#f1e4c6;--rand:#cdb27e;--text:#2b1d0e;--dim:#6f5a3f;--knopf:#7b3f1d;--kt:#fff8e6;--gold:#a87908;--rot:#a3271a;--gruen:#2f7a3b;color:var(--text)}
:host([data-dunkel]){--pap:#261c14;--pap2:#33271c;--rand:#5a452f;--text:#f0e4cb;--dim:#b9a582;--knopf:#8f4d25;--kt:#fff3da;--gold:#e0b44c;--rot:#ff8a78;--gruen:#8fce8f}
:host([hidden]){display:none!important}
@media print{:host{display:none!important}}
*{box-sizing:border-box}
button,input,select{font:inherit;color:inherit}
button{cursor:pointer}
.k{display:inline-flex;align-items:center;justify-content:center;gap:.4em;min-height:40px;padding:7px 13px;border:1px solid var(--rand);border-radius:8px;background:var(--pap2);color:var(--text);font-size:15px;line-height:1.2}
.k:hover{border-color:var(--gold)}
.k.h{background:var(--knopf);border-color:var(--knopf);color:var(--kt);font-weight:700}
.k.h:hover{filter:brightness(1.12)}
.k.g{color:var(--rot)}
.k[disabled]{opacity:.5;cursor:default}
:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
[hidden]{display:none!important}
.leiste{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:11px 13px;border:1px solid var(--rand);border-radius:10px;background:var(--pap)}
.leiste b{font-size:15px;margin-right:4px}
.modus{display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:15px}
.modus div{display:inline-flex;border:1px solid var(--rand);border-radius:9px;overflow:hidden;background:var(--pap2)}
.modus div button{border:0;background:none;min-height:38px;padding:6px 15px}
.modus div button[aria-pressed=true]{background:var(--knopf);color:var(--kt);font-weight:700}
.modus p{margin:0;font-size:14px;color:var(--dim)}
.link{border:0;background:none;padding:4px 2px;text-decoration:underline;color:inherit}
dialog{border:1px solid var(--rand);border-radius:14px;padding:0;background:var(--pap);color:var(--text);width:min(760px,calc(100vw - 20px));max-height:min(86vh,820px);box-shadow:0 18px 60px rgba(0,0,0,.5);overflow:hidden}
dialog[open]{display:flex;flex-direction:column}
dialog.klein{width:min(480px,calc(100vw - 20px))}
dialog::backdrop{background:rgba(15,8,3,.62)}
.kopf{display:flex;align-items:center;gap:10px;padding:14px 16px 10px;border-bottom:1px solid var(--rand)}
.kopf h2{margin:0;font-size:21px;flex:1;outline:0}
.zu{min-width:40px;padding:6px}
.inh{padding:14px 16px;overflow:auto;-webkit-overflow-scrolling:touch}
.inh p{margin:0 0 10px;line-height:1.5;font-size:16px}
.fuss{display:flex;flex-wrap:wrap;gap:8px;padding:12px 16px;border-top:1px solid var(--rand);background:var(--pap2)}
.fuss .luft{flex:1}
.fuss .k{background:var(--pap)}
.fuss .k.h{background:var(--knopf)}
.gruppen{display:flex;gap:7px;margin:0 0 11px;padding:3px;overflow-x:auto;-webkit-overflow-scrolling:touch}
.chip{flex:none;display:inline-flex;align-items:center;gap:.35em;min-height:40px;max-width:260px;padding:6px 14px;border:1px solid var(--rand);border-radius:21px;background:var(--pap2);color:var(--text);font-size:15px;line-height:1.2}
.chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chip:hover{border-color:var(--gold)}
.chip[aria-pressed=true]{background:var(--knopf);border-color:var(--knopf);color:var(--kt);font-weight:700}
.chip.neu{border-style:dashed;background:none}
.gbox{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 12px;padding:9px 12px;border:1px solid var(--gold);border-radius:10px;background:var(--pap2)}
.gbox .tx{flex:1 1 170px}
.gbox .k{background:var(--pap)}
.gbox .k.h{background:var(--knopf)}
.feld{display:block;margin:0 0 12px;font-size:15px;color:var(--dim)}
.feld input{display:block;width:100%;margin-top:4px;min-height:42px;border:1px solid var(--rand);border-radius:8px;background:var(--pap2);color:var(--text);padding:6px 10px;font-size:16px}
.stapel{flex:none;display:flex;align-items:center;padding-left:14px;min-width:60px}
.stapel .bild{width:46px;height:46px;font-size:20px;margin-left:-14px}
.filter{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.filter input{flex:1 1 190px;min-width:0}
.filter input,.filter select{min-height:40px;border:1px solid var(--rand);border-radius:8px;background:var(--pap2);padding:6px 10px;font-size:16px}
.liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:10px;margin:0;padding:0;list-style:none}
.liste li{display:flex;border:1px solid var(--rand);border-radius:10px;background:var(--pap2);overflow:hidden;min-width:0}
.liste li:hover{border-color:var(--gold)}
.nimm{flex:1;min-width:0;display:flex;gap:11px;align-items:center;text-align:left;border:0;background:none;padding:9px}
.nimm[aria-pressed=true]{background:color-mix(in srgb,var(--gold) 26%,transparent)}
.bild{flex:none;width:60px;height:60px;border-radius:50%;border:2px solid var(--gold);background:var(--pap);object-fit:cover;display:flex;align-items:center;justify-content:center;font-size:25px}
.tx{min-width:0;display:block}
.tx strong,.tx span{display:block;overflow-wrap:anywhere}
.tx strong{font-size:17px;line-height:1.25}
.tx span{font-size:14px;color:var(--dim);line-height:1.35}
.neben{display:flex;flex-direction:column;border-left:1px solid var(--rand)}
.neben button{flex:1;border:0;background:none;min-width:42px;min-height:39px;font-size:16px}
.neben button+button{border-top:1px solid var(--rand)}
.neben button:hover{background:var(--pap)}
.frage{flex:1;display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px;font-size:15px}
.frage span{flex:1 1 100%}
.leer{text-align:center;color:var(--dim);padding:26px 8px}
.leer .gr{font-size:42px;display:block;margin-bottom:6px}
.achtung{border-left:4px solid var(--gold);padding:8px 12px;background:var(--pap2);font-size:15px!important}
.toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483000;display:flex;align-items:center;gap:12px;max-width:min(560px,calc(100vw - 20px));padding:11px 16px;border-radius:10px;border:1px solid var(--gold);background:#2b1d0e;color:#fff3da;font-size:15px;line-height:1.4;box-shadow:0 8px 30px rgba(0,0,0,.45)}
.toast.f{border-color:#ff8a78}
.toast button{flex:none;border:1px solid #c9a227;border-radius:7px;background:none;color:#ffdf8f;min-height:36px;padding:4px 11px}
`;
const wirte = new Set();
let wieHell = null;
function istDunkel() {
  if (wieHell) { try { return !wieHell(); } catch (e) { /* unten weiter */ } }
  const m = (getComputedStyle(document.body).color.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
  return (m[0] * 299 + m[1] * 587 + m[2] * 114) / 1000 > 128; // helle Schrift = dunkler Hintergrund
}
function faerben() { const d = istDunkel(); wirte.forEach((w) => { if (w.isConnected) w.__da = 1; if (w.isConnected || !w.__da) w.toggleAttribute('data-dunkel', d); else wirte.delete(w); }); }
const TASTEN = ['keydown', 'keyup', 'keypress'], ALLES = TASTEN.concat('paste', 'copy', 'cut', 'input', 'change', 'dragenter', 'dragover', 'dragleave', 'drop');
function wirt(fern) { // Behälter mit Shadow DOM; die Ereignisse aus der Liste erreichen das Tool nicht (Tastenkürzel, Einfügen, Ziehen)
  const h = el('div', { 'data-tavern-baustein': VERSION }), s = h.attachShadow({ mode: 'open' });
  s.append(el('style', { text: CSS }));
  (fern || []).forEach((n) => h.addEventListener(n, (e) => { e.stopPropagation(); if (n === 'dragover' || n === 'drop') e.preventDefault(); }));
  h.toggleAttribute('data-dunkel', istDunkel());
  wirte.add(h);
  return { h, s };
}
new MutationObserver(faerben).observe(document.documentElement, { attributes: true, subtree: false });
const amBody = () => { new MutationObserver(faerben).observe(document.body, { attributes: true }); faerben(); };
if (document.body) amBody(); else document.addEventListener('DOMContentLoaded', amBody);
document.addEventListener('change', () => setTimeout(faerben, 30));
document.addEventListener('click', () => setTimeout(faerben, 30));

/* ---------- Kurze Meldung unten ---------- */
let toastW = null, toastUhr = 0;
function hinweis(text, o) {
  o = o || {};
  if (toastW) toastW.h.remove();
  toastW = wirt(TASTEN);
  const zu = () => { if (toastW) { toastW.h.remove(); wirte.delete(toastW.h); toastW = null; } };
  const box = el('div', { class: 'toast' + (o.fehler ? ' f' : ''), role: o.fehler ? 'alert' : 'status' }, el('span', { text }),
    o.knopf && el('button', { type: 'button', text: o.knopf, onclick: () => { zu(); o.aktion(); } }));
  toastW.s.append(box);
  (offen.length ? offen[offen.length - 1].d : document.body).append(toastW.h);
  clearTimeout(toastUhr); toastUhr = setTimeout(zu, o.knopf ? 9000 : 4500);
}

/* ---------- Fenster ---------- */
const offen = [];
function fenster(titel, klein) {
  const w = wirt(ALLES);
  let fertig;
  const p = new Promise((r) => { fertig = r; });
  const h2 = el('h2', { text: titel, tabindex: '-1' });
  const inh = el('div', { class: 'inh' }), fuss = el('div', { class: 'fuss', hidden: true });
  const d = el('dialog', { class: klein ? 'klein' : '', 'aria-label': titel },
    el('div', { class: 'kopf' }, h2, el('button', { type: 'button', class: 'k zu', 'aria-label': 'Schließen', text: '✕', onclick: () => zu(null) })), inh, fuss);
  const eintrag = { d };
  function zu(wert) { if (!fertig) return; const f = fertig; fertig = null; offen.splice(offen.indexOf(eintrag), 1); if (d.open) d.close(); w.h.remove(); wirte.delete(w.h); f(wert); }
  d.addEventListener('cancel', (e) => { e.preventDefault(); zu(null); });
  d.addEventListener('close', () => zu(null));
  let unten = false;
  d.addEventListener('pointerdown', (e) => { unten = e.target === d; });
  d.addEventListener('click', (e) => { if (unten && e.target === d) zu(null); });
  w.s.append(d); document.body.append(w.h); offen.push(eintrag); d.showModal(); h2.focus();
  return { d, inh, fuss, zu, p };
}
function frage(titel, text, knoepfe) { // knoepfe: [[Wert, Beschriftung, Hauptknopf?], …] → Wert oder null
  const f = fenster(titel, true);
  f.inh.append(el('p', { text }));
  f.fuss.hidden = false;
  knoepfe.forEach(([w, t, h]) => f.fuss.append(el('button', { type: 'button', class: 'k' + (h ? ' h' : ''), text: t, onclick: () => f.zu(w) })));
  return f.p;
}
const speicherFehler = (e) => { console.error('Tavern-Baustein:', e); hinweis(e && e.name === 'QuotaExceededError' ? 'Der Browser-Speicher ist voll. Speichere bitte als Datei.' : 'Der Browser-Speicher ist hier nicht verfügbar. Speichere bitte als Datei.', { fehler: 1 }); };

/* ---------- 🛡 Meine Helden ---------- */
const kachelBild = (k) => (k.bild ? el('img', { class: 'bild', src: k.bild, alt: '' }) : el('span', { class: 'bild', 'aria-hidden': 'true', text: k.rolle === 'nsc' ? '🎭' : '🛡' }));
const kachel = (k, an) => [kachelBild(k), el('span', { class: 'tx' }, el('strong', { text: (an ? '✓ ' : '') + k.name }), el('span', { text: k.kurz || (k.rolle === 'nsc' ? 'NSC' : 'Held') }),
  el('span', { text: [SYS[k.system], k.rolle === 'nsc' && 'NSC', new Date(k.geaendert).toLocaleDateString('de-DE')].filter(Boolean).join(' · ') }))];
async function heldSetzen(id, h, von) {
  h = klon(h); h.format = '8bh-held'; if (!h.version) h.version = 1; h.regalId = id;
  const karte = { id, name: heldName(h), kurz: heldKurz(h), system: h.system || '', rolle: h.rolle === 'nsc' ? 'nsc' : 'held', von: von || '', geaendert: Date.now(), bild: await vorschau(h.portrait) };
  await mit(['helden', 'heldendaten'], 'readwrite', (tx) => { tx.objectStore('helden').put(karte); tx.objectStore('heldendaten').put({ id, held: h }); });
  geaendert('helden');
  return h;
}
const helden = {
  liste: async () => (await mit(['helden'], 'readonly', (tx) => tx.objectStore('helden').getAll())).sort((a, b) => b.geaendert - a.geaendert),
  anzahl: () => mit(['helden'], 'readonly', (tx) => tx.objectStore('helden').count()),
  holen: async (id) => { const r = await mit(['heldendaten'], 'readonly', (tx) => tx.objectStore('heldendaten').get(id)); return r ? r.held : null; },
  loeschen: async (id) => { await mit(['helden', 'heldendaten'], 'readwrite', (tx) => { tx.objectStore('helden').delete(id); tx.objectStore('heldendaten').delete(id); }); gruppenOhne(id); geaendert('helden'); },
  mischen,
  /* Held ablegen. o: {felder, von, neu:true (immer als neuer Held), leise:true (keine Meldung)} → {id, held, neu} oder null */
  async ablegen(h, o) {
    o = o || {};
    try {
      pruefeHeld(h);
      const von = o.von || cfg.tool || '', name = heldName(h), alle = await helden.liste();
      let karte = o.neu ? null : alle.find((k) => k.id === h.regalId), fragen = karte && (karte.name !== name || familie(karte.system) !== familie(h.system));
      if (!karte && !o.neu) { karte = alle.find((k) => k.name === name && familie(k.system) === familie(h.system) && k.rolle === (h.rolle === 'nsc' ? 'nsc' : 'held')); fragen = !!karte; }
      if (karte && fragen) {
        const a = await frage('Schon im Regal', '„' + karte.name + '“ (' + (SYS[karte.system] || 'ohne Regelwerk') + ') liegt schon in „Meine Helden“. Soll dieser Eintrag aktualisiert werden?',
          [['alt', 'Aktualisieren', 1], ['neu', 'Als neuen Helden ablegen'], [null, 'Abbrechen']]);
        if (!a) return null;
        if (a === 'neu') karte = null;
      }
      if (!karte) {
        const id = neueId('held'), fertig = await heldSetzen(id, h, von);
        if (!o.leise) hinweis('„' + name + '“ liegt jetzt in „Meine Helden“.');
        return { id, held: fertig, neu: true };
      }
      const alt = await helden.holen(karte.id);
      const fertig = await heldSetzen(karte.id, alt ? mischen(alt, h, o.felder, von) : h, von);
      if (!o.leise) hinweis('„' + heldName(fertig) + '“ ist aktualisiert.', alt && { knopf: 'Rückgängig', aktion: () => heldSetzen(karte.id, alt, karte.von).then(() => hinweis('Der vorige Stand ist wieder da.')).catch(speicherFehler) });
      return { id: karte.id, held: fertig, neu: false };
    } catch (e) { if (/Heldendatei/.test(e.message)) hinweis(e.message, { fehler: 1 }); else speicherFehler(e); return null; }
  },
  /* Auswahlfenster. o: {titel, system:'dsa'|'dnd', rolle:'held'|'nsc', mehrere:true, gruppe:id (vorgewählt)} → Held (mehrere: Liste) oder null */
  async waehlen(o) {
    o = o || {};
    const f = fenster(o.titel || '🛡 Meine Helden'), gewaehlt = new Set();
    let karten = [], fehler = null, weg = null, grp = [], gAn = o.gruppe || '';
    const suche = el('input', { type: 'search', placeholder: 'Suchen …', 'aria-label': 'Helden suchen', oninput: () => malen() });
    const sysW = el('select', { 'aria-label': 'Regelwerk', onchange: () => malen() }, [['', 'Alle Regeln'], ['dsa', 'DSA'], ['dnd', 'D&D']].map(([v, t]) => el('option', { value: v, text: t })));
    const rolW = el('select', { 'aria-label': 'Helden oder NSC', onchange: () => malen() }, [['', 'Helden & NSC'], ['held', 'Nur Helden'], ['nsc', 'Nur NSC']].map(([v, t]) => el('option', { value: v, text: t })));
    sysW.value = o.system ? familie(o.system) : ''; rolW.value = o.rolle || '';
    const chips = el('div', { class: 'gruppen', role: 'group', 'aria-label': 'Meine Gruppen' }), gBox = el('div', { class: 'gbox', hidden: true });
    const filter = el('div', { class: 'filter' }, suche, sysW, rolW), liste = el('ul', { class: 'liste' }), leerBox = el('div', { class: 'leer', hidden: true });
    const datei = el('input', { type: 'file', accept: '.json,application/json', multiple: true, hidden: true, onchange: () => { dateien(datei.files); datei.value = ''; } });
    const nimm = el('button', { type: 'button', class: 'k h', hidden: !o.mehrere, onclick: () => fertig([...gewaehlt]) });
    f.inh.append(chips, gBox, filter);
    if (!imNetz()) f.inh.append(el('p', { class: 'achtung', text: 'Diese Seite läuft als einzelne Datei. Die Helden, die du auf der Website abgelegt hast, siehst du hier nicht.' }));
    f.inh.append(liste, leerBox);
    f.fuss.hidden = false;
    f.fuss.append(datei, el('button', { type: 'button', class: 'k', text: '📂 Heldendatei hinzufügen', onclick: () => datei.click() }), el('span', { class: 'luft' }), nimm);
    f.d.addEventListener('drop', (e) => dateien(e.dataTransfer.files));
    async function dateien(l) {
      let n = 0;
      for (const d of l) { try { const r = await helden.ablegen(pruefeHeld(JSON.parse(await d.text())), { von: 'datei', leise: 1 }); if (r) n++; } catch (e) { hinweis('„' + d.name + '“ ist keine Heldendatei (.held.json).', { fehler: 1 }); } }
      if (n) hinweis(n === 1 ? 'Ein Held ist dazugekommen.' : n + ' Helden sind dazugekommen.');
    }
    async function fertig(ids) {
      try {
        const l = [];
        for (const id of ids) { const h = await helden.holen(id); if (h) l.push(h); }
        if (l.length) f.zu(o.mehrere ? l : l[0]);
      } catch (e) { speicherFehler(e); }
    }
    function zeile(k) {
      const li = el('li');
      if (weg === k.id) {
        li.append(el('div', { class: 'frage' }, el('span', { text: '„' + k.name + '“ wirklich aus dem Regal löschen?' }),
          el('button', { type: 'button', class: 'k g', text: 'Löschen', onclick: async () => { weg = null; gewaehlt.delete(k.id); try { await helden.loeschen(k.id); } catch (e) { speicherFehler(e); } } }),
          el('button', { type: 'button', class: 'k', text: 'Behalten', onclick: () => { weg = null; malen(); } })));
        return li;
      }
      const an = gewaehlt.has(k.id);
      li.append(el('button', { type: 'button', class: 'nimm', 'aria-pressed': o.mehrere ? String(an) : null,
        onclick: () => { if (!o.mehrere) return fertig([k.id]); if (an) gewaehlt.delete(k.id); else gewaehlt.add(k.id); malen(); } },
        kachel(k, an)),
        el('div', { class: 'neben' },
          el('button', { type: 'button', title: 'Als Datei speichern', 'aria-label': k.name + ' als Datei speichern', text: '💾', onclick: async () => { try { dateiSpeichern(await helden.holen(k.id), k.name + '.held.json'); } catch (e) { speicherFehler(e); } } }),
          el('button', { type: 'button', title: 'Löschen', 'aria-label': k.name + ' löschen', text: '🗑', onclick: () => { weg = k.id; malen(); } })));
      return li;
    }
    async function bearbeiten(id) {
      const g = await gruppeFenster(id, { vorwahl: id ? null : [...gewaehlt], system: sysW.value });
      if (g && g.id) { gAn = g.id; await laden(); }
    }
    function malenGruppen() {
      const l = grp.filter((g) => g.id === gAn || !sysW.value || !g.system || g.system === sysW.value);
      const jetzt = l.find((g) => g.id === gAn);
      if (!jetzt) gAn = '';
      chips.hidden = !karten.length;
      const chip = (id, text, zahl) => el('button', { type: 'button', class: 'chip', 'aria-pressed': String(gAn === id), 'data-g': id, title: text, onclick: () => { gAn = gAn === id ? '' : id; malen(); } }, el('span', { text }), zahl == null ? null : '(' + zahl + ')');
      const aktiv = document.activeElement && f.d.getRootNode().activeElement, merk = aktiv && aktiv.classList.contains('chip') ? aktiv.dataset.g : null, x = chips.scrollLeft;
      chips.replaceChildren(...(l.length ? [chip('', 'Alle')] : []), ...l.map((g) => chip(g.id, '👥 ' + g.name, g.helden.length)),
        el('button', { type: 'button', class: 'chip neu', text: '＋ Neue Gruppe', title: 'Helden zu einer Gruppe zusammenfassen', onclick: () => bearbeiten('') }));
      chips.scrollLeft = x;
      if (merk != null) { const b = [...chips.children].find((c) => c.dataset.g === merk); if (b) b.focus(); }
      gBox.hidden = !jetzt;
      if (jetzt) gBox.replaceChildren(...[el('span', { class: 'tx' }, el('strong', { text: '👥 ' + jetzt.name }), el('span', { text: heldenZahl(jetzt.helden.length) + (SYSF[jetzt.system] ? ' · ' + SYSF[jetzt.system] : '') })),
        el('button', { type: 'button', class: 'k', text: '✏ Bearbeiten', title: 'Umbenennen, Helden zuordnen oder Gruppe löschen', onclick: () => bearbeiten(jetzt.id) }),
        o.mehrere && jetzt.helden.length ? el('button', { type: 'button', class: 'k h', text: 'Ganze Gruppe nehmen', onclick: () => fertig(jetzt.helden) }) : null].filter(Boolean));
      return jetzt;
    }
    function malen() {
      const s = suche.value.trim().toLowerCase(), g = malenGruppen();
      const z = karten.filter((k) => (!g || g.helden.includes(k.id)) && (!sysW.value || familie(k.system) === sysW.value) && (!rolW.value || k.rolle === rolW.value) && (!s || (k.name + ' ' + k.kurz).toLowerCase().includes(s)));
      liste.replaceChildren(...z.map(zeile));
      filter.hidden = !karten.length; leerBox.hidden = !!z.length;
      leerBox.replaceChildren(el('span', { class: 'gr', text: fehler ? '🔒' : '🛡' }),
        fehler ? 'Der Browser-Speicher ist hier nicht verfügbar. Lade deinen Helden bitte über die Heldendatei.'
          : g && !g.helden.length ? 'In dieser Gruppe ist noch niemand. Mit „Bearbeiten“ nimmst du Helden auf.' : karten.length ? 'Kein Held passt zu dieser Auswahl.' : 'Dein Regal ist noch leer. Lege einen Helden aus einem Tool ab oder füge eine Heldendatei hinzu.');
      nimm.textContent = gewaehlt.size === 1 ? '1 Held übernehmen' : gewaehlt.size + ' Helden übernehmen'; nimm.disabled = !gewaehlt.size;
    }
    const laden = async () => { try { karten = await helden.liste(); fehler = null; } catch (e) { fehler = e; } grp = gruppenMit(karten); malen(); };
    const ab = beiAenderung((w) => { if (w === 'helden' || w === 'gruppen') laden(); });
    laden();
    const erg = await f.p; ab();
    return erg;
  }
};
/* ---------- 👥 Meine Gruppe ----------
   localStorage['8bh-gruppen'] = {version:1, gruppen:[{id, name, system:'dsa'|'dnd'|'', helden:[regalId …], geaendert}]}
   Bewusst nicht in der Datenbank: So bleibt sie Version 1, und Tools mit Baustein v1.0 laufen unverändert weiter. */
const SYSF = { dsa: 'DSA', dnd: 'D&D' };
const heldenZahl = (n) => (n === 1 ? '1 Held' : n + ' Helden');
function gruppenLesen() {
  try {
    const d = JSON.parse(localStorage.getItem(GRUPPEN));
    return (d && Array.isArray(d.gruppen) ? d.gruppen : []).filter((g) => istObj(g) && g.id).map((g) => Object.assign({}, g, { name: String(g.name || 'Meine Gruppe'), system: g.system || '', helden: Array.isArray(g.helden) ? g.helden.filter((x) => typeof x === 'string') : [] }));
  } catch (e) { return []; }
}
function gruppenSchreiben(l) { localStorage.setItem(GRUPPEN, JSON.stringify({ version: 1, gruppen: l })); melde('gruppen'); }
/* Gruppen passend zum Regal: Helden, die es nicht mehr gibt, werden nicht mitgezählt (gespeichert wird dabei nichts) */
function gruppenMit(karten) {
  const da = new Set(karten.map((k) => k.id));
  return gruppenLesen().map((g) => Object.assign(g, { helden: g.helden.filter((x) => da.has(x)) })).sort((a, b) => a.name.localeCompare(b.name, 'de'));
}
function gruppenOhne(id) {
  const l = gruppenLesen();
  if (!l.some((g) => g.helden.includes(id))) return;
  l.forEach((g) => { g.helden = g.helden.filter((x) => x !== id); });
  try { gruppenSchreiben(l); } catch (e) { /* beim Lesen fällt der Held ohnehin heraus */ }
}
async function gruppeHolen(id) {
  const g = gruppenLesen().find((x) => x.id === id);
  if (!g) return null;
  const l = [], da = [];
  for (const x of g.helden) { const h = await helden.holen(x); if (h) { l.push(h); da.push(x); } }
  g.helden = da;
  return { gruppe: g, helden: l };
}
const gruppen = {
  /* Alle Gruppen, nach Namen sortiert: [{id, name, system, helden:[regalId …], geaendert}] */
  liste: async () => gruppenMit(await helden.liste()),
  /* → {gruppe, helden:[Held …]} oder null */
  holen: gruppeHolen,
  /* g: {id? (fehlt = neue Gruppe), name, helden:[regalId oder Held …]} → {gruppe, helden} oder null (abgebrochen).
     Helden, die noch nicht im Regal liegen, werden dabei abgelegt. o: {leise:true} */
  async speichern(g, o) {
    o = o || {};
    try {
      const karten = await helden.liste(), da = new Set(karten.map((k) => k.id)), ids = [];
      const name = String(g.name || '').trim() || 'Meine Gruppe';
      let id = g.id || '';
      const gleich = gruppenLesen().find((x) => x.id !== id && x.name.toLowerCase() === name.toLowerCase());
      if (gleich) {
        const a = await frage('Gruppe gibt es schon', 'Eine Gruppe „' + gleich.name + '“ hast du schon. Soll sie ersetzt werden?', [['alt', 'Ersetzen', 1], ['neu', 'Zweite Gruppe anlegen'], [null, 'Abbrechen']]);
        if (!a) return null;
        if (a === 'alt') { if (id) gruppenSchreiben(gruppenLesen().filter((x) => x.id !== gleich.id)); else id = gleich.id; }
      }
      for (const h of g.helden || []) {
        let x = typeof h === 'string' ? h : h && h.regalId;
        if (!da.has(x)) { if (!istObj(h)) continue; const r = await helden.ablegen(h, { leise: 1 }); if (!r) continue; x = r.id; }
        if (!ids.includes(x)) ids.push(x);
      }
      const fam = new Set((await helden.liste()).filter((k) => ids.includes(k.id)).map((k) => familie(k.system)));
      const l = gruppenLesen(), alt = l.find((x) => x.id === id);
      const neu = Object.assign({}, alt, { id: id || neueId('gruppe'), name, system: fam.size === 1 ? [...fam][0] : '', helden: ids, geaendert: Date.now() });
      if (alt) l[l.indexOf(alt)] = neu; else l.push(neu);
      gruppenSchreiben(l);
      if (!o.leise) hinweis('Gruppe „' + name + '“ ist gespeichert (' + heldenZahl(ids.length) + ').');
      return await gruppeHolen(neu.id);
    } catch (e) { speicherFehler(e); return null; }
  },
  /* Löscht nur die Gruppe, nie die Helden */
  loeschen: async (id) => { try { gruppenSchreiben(gruppenLesen().filter((g) => g.id !== id)); } catch (e) { speicherFehler(e); } },
  /* Auswahlfenster für eine ganze Gruppe. o: {titel, system:'dsa'|'dnd'} → {gruppe, helden:[Held …]} oder null */
  async waehlen(o) {
    o = o || {};
    const f = fenster(o.titel || '👥 Gruppe laden');
    let karten = [], fehler = null;
    const liste = el('ul', { class: 'liste' }), leerBox = el('div', { class: 'leer', hidden: true });
    const neu = el('button', { type: 'button', class: 'k', text: '＋ Neue Gruppe', onclick: async () => { const g = await gruppeFenster('', { system: o.system }); if (g && g.id && g.helden.length) nimm(g.id); } });
    if (!imNetz()) f.inh.append(el('p', { class: 'achtung', text: 'Diese Seite läuft als einzelne Datei. Gruppen, die du auf der Website angelegt hast, siehst du hier nicht.' }));
    f.inh.append(liste, leerBox); f.fuss.hidden = false; f.fuss.append(neu);
    async function nimm(id) { try { const r = await gruppeHolen(id); if (r && r.helden.length) f.zu(r); else hinweis('In dieser Gruppe ist noch niemand.'); } catch (e) { speicherFehler(e); } }
    function malen() {
      const fam = o.system ? familie(o.system) : '', alle = gruppenMit(karten), l = alle.filter((g) => !fam || !g.system || g.system === fam);
      liste.replaceChildren(...l.map((g) => {
        const wer = g.helden.map((x) => karten.find((k) => k.id === x));
        return el('li', {}, el('button', { type: 'button', class: 'nimm', onclick: () => nimm(g.id) },
          el('span', { class: 'stapel' }, wer.length ? wer.slice(0, 3).map(kachelBild) : el('span', { class: 'bild', 'aria-hidden': 'true', text: '👥' })),
          el('span', { class: 'tx' }, el('strong', { text: g.name }), el('span', { text: wer.map((k) => k.name).join(', ') || 'Noch niemand dabei' }), el('span', { text: [heldenZahl(wer.length), SYSF[g.system]].filter(Boolean).join(' · ') }))),
          el('div', { class: 'neben' }, el('button', { type: 'button', title: 'Bearbeiten', 'aria-label': 'Gruppe ' + g.name + ' bearbeiten', text: '✏', onclick: () => gruppeFenster(g.id) })));
      }));
      leerBox.hidden = !!l.length; neu.hidden = !!fehler || !karten.length;
      leerBox.replaceChildren(el('span', { class: 'gr', text: fehler ? '🔒' : '👥' }), fehler ? 'Der Browser-Speicher ist hier nicht verfügbar. Lade deine Helden bitte einzeln über die Heldendatei.'
        : !karten.length ? 'Dein Heldenregal ist noch leer. Lege zuerst Helden in „Meine Helden“ ab, dann kannst du sie zu einer Gruppe zusammenfassen.'
          : alle.length ? 'Du hast noch keine ' + SYSF[fam] + '-Gruppe.' : 'Du hast noch keine Gruppe. Fasse deine Helden zusammen, dann lädst du sie überall mit einem Klick.');
    }
    const laden = async () => { try { karten = await helden.liste(); fehler = null; } catch (e) { fehler = e; } malen(); };
    const ab = beiAenderung((w) => { if (w === 'helden' || w === 'gruppen') laden(); });
    laden();
    const erg = await f.p; ab();
    return erg;
  }
};
/* Gruppe anlegen (id = '') oder bearbeiten: Name, wer dabei ist, löschen → gespeicherte Gruppe, {} nach dem Löschen oder null */
async function gruppeFenster(id, o) {
  o = o || {};
  const alt = id ? gruppenLesen().find((g) => g.id === id) : null, an = new Set(alt ? alt.helden : o.vorwahl || []);
  const f = fenster(alt ? '👥 Gruppe bearbeiten' : '👥 Neue Gruppe');
  let karten = [];
  const name = el('input', { type: 'text', maxlength: '60', placeholder: 'z. B. Die Nordmänner', onkeydown: (e) => { if (e.key === 'Enter') sichern(); } });
  name.value = alt ? alt.name : '';
  const suche = el('input', { type: 'search', placeholder: 'Suchen …', 'aria-label': 'Helden suchen', oninput: () => malen() }), filter = el('div', { class: 'filter' }, suche);
  const liste = el('ul', { class: 'liste' }), leerBox = el('div', { class: 'leer', hidden: true });
  const speichern = el('button', { type: 'button', class: 'k h', onclick: () => sichern() });
  f.inh.append(el('label', { class: 'feld' }, 'Name der Gruppe', name), el('p', { text: 'Wer gehört dazu? Tippe die Helden an.' }), filter, liste, leerBox);
  f.fuss.hidden = false;
  if (alt) f.fuss.append(el('button', { type: 'button', class: 'k g', text: '🗑 Löschen', title: 'Nur die Gruppe löschen, die Helden bleiben', 'aria-label': 'Gruppe löschen', onclick: async () => {
    if (await frage('Gruppe löschen?', '„' + alt.name + '“ wird gelöscht. Die Helden bleiben in deinem Regal.', [['ja', 'Gruppe löschen', 1], [null, 'Behalten']])) { await gruppen.loeschen(alt.id); f.zu({}); hinweis('Die Gruppe ist gelöscht. Deine Helden sind noch da.'); }
  } }));
  f.fuss.append(el('span', { class: 'luft' }), speichern);
  async function sichern() { if (speichern.disabled) return; speichern.disabled = true; const r = await gruppen.speichern({ id: alt ? alt.id : '', name: name.value, helden: karten.filter((k) => an.has(k.id)).map((k) => k.id) }, { leise: 1 }); speichern.disabled = false; if (r) { f.zu(r.gruppe); hinweis('Gruppe „' + r.gruppe.name + '“ ist gespeichert (' + heldenZahl(r.gruppe.helden.length) + ').'); } }
  function malen() {
    const s = suche.value.trim().toLowerCase(), fam = o.system ? familie(o.system) : '';
    const z = karten.filter((k) => !s || (k.name + ' ' + k.kurz).toLowerCase().includes(s));
    if (fam) z.sort((a, b) => (familie(b.system) === fam) - (familie(a.system) === fam));
    const y = f.inh.scrollTop, fokus = f.d.getRootNode().activeElement, merk = fokus && fokus.dataset ? fokus.dataset.h : '';
    liste.replaceChildren(...z.map((k) => el('li', {}, el('button', { type: 'button', class: 'nimm', 'data-h': k.id, 'aria-pressed': String(an.has(k.id)), onclick: () => { if (an.has(k.id)) an.delete(k.id); else an.add(k.id); malen(); } }, kachel(k, an.has(k.id))))));
    f.inh.scrollTop = y; if (merk) { const b = [...liste.querySelectorAll('.nimm')].find((c) => c.dataset.h === merk); if (b) b.focus({ preventScroll: true }); }
    filter.hidden = karten.length < 7; leerBox.hidden = !!z.length;
    leerBox.replaceChildren(el('span', { class: 'gr', text: '🛡' }), karten.length ? 'Kein Held passt zu dieser Suche.' : 'Dein Regal ist noch leer. Lege zuerst einen Helden aus einem Tool ab.');
    const n = karten.filter((k) => an.has(k.id)).length;
    speichern.textContent = 'Gruppe speichern' + (n ? ' (' + n + ')' : '');
  }
  const laden = async () => { try { karten = await helden.liste(); } catch (e) { speicherFehler(e); } malen(); };
  const ab = beiAenderung((w) => { if (w === 'helden') laden(); });
  await laden();
  if (!alt) name.focus();
  const erg = await f.p; ab();
  return erg;
}
function dateiSpeichern(obj, name) {
  const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' })), download: name.replace(/[\\/:*?"<>|„“]+/g, '').replace(/\s+/g, ' ').trim() });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
function beiAenderung(f) { hoerer.add(f); return () => hoerer.delete(f); }

/* Knopf „🛡 Meine Helden (3)“; nehmen(held) wird nach der Auswahl aufgerufen */
function heldenKnopf(ziel, o) {
  const w = wirt(TASTEN), text = o.text || 'Meine Helden';
  const b = el('button', { type: 'button', class: 'k', text: '🛡 ' + text, title: 'Einen Helden aus deinem Regal nehmen', onclick: async () => { const h = await helden.waehlen(o); if (h) o.nehmen(h); } });
  const zahl = () => helden.anzahl().then((n) => { b.textContent = '🛡 ' + text + (n ? ' (' + n + ')' : ''); }).catch(() => {});
  w.h.style.display = 'inline-block'; w.s.append(b); ziel.append(w.h); zahl(); beiAenderung((x) => { if (x === 'helden') zahl(); });
  return w.h;
}
/* Knopf „👥 Gruppe laden (2)“; nehmen({gruppe, helden}) wird nach der Auswahl aufgerufen. o: {text, titel, system, nehmen} */
function gruppenKnopf(ziel, o) {
  const w = wirt(TASTEN), text = o.text || 'Gruppe laden';
  const b = el('button', { type: 'button', class: 'k', text: '👥 ' + text, title: 'Alle Helden einer Gruppe auf einmal nehmen', onclick: async () => { const r = await gruppen.waehlen(o); if (r) o.nehmen(r); } });
  const zahl = () => { const n = gruppenLesen().length; b.textContent = '👥 ' + text + (n ? ' (' + n + ')' : ''); };
  w.h.style.display = 'inline-block'; w.s.append(b); ziel.append(w.h); zahl(); beiAenderung((x) => { if (x === 'gruppen') zahl(); });
  return w.h;
}

/* ---------- Seiten finden, senden, empfangen ---------- */
let seitenP = null; const kopf = {};
function gibt(seite) { // Gibt es diese Tool-Seite auf der Website? Fragt zuerst die Seitenliste der Tavern (eine Abfrage), sonst per HEAD.
  if (!imNetz()) return Promise.resolve(false);
  seitenP = seitenP || fetch(cfg.basis + '../data/site.json').then((r) => (r.ok ? r.text() : '')).then((t) => { const m = t.match(/pages\/[\w./-]+\.html/g); return m ? new Set(m.map((x) => x.slice(6))) : null; }).catch(() => null);
  return seitenP.then((s) => (s ? s.has(seite) : (kopf[seite] = kopf[seite] || fetch(cfg.basis + seite, { method: 'HEAD' }).then((r) => r.ok).catch(() => false))));
}
const adresse = (z) => cfg.basis + z.seite + '#' + z.hash;
function ablegenLs(z, paket) {
  const versuch = (p) => { try { localStorage.setItem(z.schluessel, JSON.stringify(p)); return true; } catch (e) { return false; } };
  if (versuch(paket)) return true;
  if (z.alt && paket.held) return versuch(Object.assign({}, paket, { held: Object.assign({}, paket.held, { portrait: '' }) }));
  return false;
}
/* Daten an ein anderes Tool schicken und es öffnen. daten: Objekt, Funktion oder Promise; null = abgebrochen. → true/false */
async function senden(an, daten) {
  brauchtStart();
  const z = ZIELE[an];
  if (!z) throw new Error('Unbekanntes Ziel: ' + an);
  let fen = null;
  if (typeof daten === 'function') daten = daten();
  if (daten && daten.then) { fen = window.open('', '_blank'); daten = await daten; }
  if (!daten) { if (fen) fen.close(); return false; }
  if (z.held && !daten.held) daten = z.held(daten);
  const paket = Object.assign({ zeit: Date.now(), von: cfg.tool }, daten);
  if (!ablegenLs(z, paket)) {
    if (z.alt) { if (fen) fen.close(); hinweis('Das ist zu groß für den Browser-Speicher. Speichere es bitte als Datei und lade sie dort.', { fehler: 1 }); return false; }
    fen = fen || window.open('', '_blank');
    try {
      await mit(['uebergabe'], 'readwrite', (tx) => tx.objectStore('uebergabe').put({ id: z.schluessel, paket }));
      localStorage.setItem(z.schluessel, JSON.stringify({ zeit: paket.zeit, von: paket.von, imRegal: true }));
    } catch (e) { if (fen) fen.close(); speicherFehler(e); return false; }
  }
  if (fen) fen.location.href = new URL(adresse(z), location.href).href; else fen = window.open(adresse(z), '_blank');
  if (!fen) hinweis('Der Browser hat das neue Fenster blockiert.', { knopf: z.name + ' öffnen', aktion: () => window.open(adresse(z), '_blank') });
  return true;
}
/* Übergabe annehmen. was: Ziel-Kürzel (z. B. 'beute') oder {schluessel, hash, passt:(paket)=>bool}; fn(paket) bekommt {zeit, von, …} */
function empfangen(was, fn) {
  const z = typeof was === 'string' ? ZIELE[was] : was;
  let beschaeftigt = false;
  async function pruefen(immer) {
    if (beschaeftigt) return;
    let p = null;
    try { const r = localStorage.getItem(z.schluessel); if (!r) return; p = JSON.parse(r); } catch (e) { p = null; }
    if (p && !immer && !(Date.now() - p.zeit < FRIST)) return;
    if (p && z.passt && !z.passt(p)) return; // für ein anderes Tool bestimmt: liegen lassen
    beschaeftigt = true;
    try {
      localStorage.removeItem(z.schluessel);
      if (p && p.imRegal) {
        const r = await mit(['uebergabe'], 'readonly', (tx) => tx.objectStore('uebergabe').get(z.schluessel));
        await mit(['uebergabe'], 'readwrite', (tx) => tx.objectStore('uebergabe').delete(z.schluessel));
        p = r && r.paket;
      }
      if (p) await fn(p);
    } catch (e) { console.error('Tavern-Baustein, Übergabe:', e); hinweis('Die Übergabe hat nicht geklappt. Nimm bitte den Weg über die Datei.', { fehler: 1 }); }
    beschaeftigt = false;
  }
  const amHash = () => { if (location.hash !== '#' + z.hash) return false; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* egal */ } return true; };
  const sichtbar = () => { if (document.visibilityState === 'visible') pruefen(false); };
  pruefen(amHash());
  window.addEventListener('hashchange', () => { if (amHash()) pruefen(true); });
  window.addEventListener('focus', sichtbar);
  document.addEventListener('visibilitychange', sichtbar);
  window.addEventListener('storage', (e) => { if (e.key === z.schluessel && e.newValue) setTimeout(sichtbar, 1500); }); // erst dem neu geöffneten Tab den Vortritt lassen
}

/* ---------- 📋 Spielabend-Mappe ---------- */
const MART = { quest: 'Auftrag', taverne: 'Taverne', raetsel: 'Rätsel', beute: 'Beute', haendler: 'Händler', handout: 'Handout', karte: 'Karte', chronik: 'Chronik', wetter: 'Wetter', held: 'Held', begegnung: 'Begegnung', zauber: 'Zauber' };
const mappe = {
  ARTEN: MART,
  liste: async () => (await mit(['mappe'], 'readonly', (tx) => tx.objectStore('mappe').getAll())).sort((a, b) => b.zeit - a.zeit),
  holen: (id) => mit(['mappedaten'], 'readonly', (tx) => tx.objectStore('mappedaten').get(id)),
  loeschen: async (id) => { await mit(['mappe', 'mappedaten'], 'readwrite', (tx) => { tx.objectStore('mappe').delete(id); tx.objectStore('mappedaten').delete(id); }); geaendert('mappe'); },
  /* e: {art, titel, system, datei, bild?, kurz?} → id oder null */
  async ablegen(e) {
    try {
      if (!e || !MART[e.art] || !e.datei) throw new Error('Für die Mappe fehlen Art oder Datei.');
      const titel = (e.titel || MART[e.art]).trim(), da = (await mappe.liste()).find((k) => k.art === e.art && k.titel === titel && k.von === cfg.tool);
      let id = neueId('mappe');
      if (da) {
        const a = await frage('Schon in der Mappe', '„' + titel + '“ liegt schon in der Spielabend-Mappe.', [['alt', 'Ersetzen', 1], ['neu', 'Zusätzlich ablegen'], [null, 'Abbrechen']]);
        if (!a) return null;
        if (a === 'alt') id = da.id;
      }
      const karte = { id, art: e.art, titel, kurz: e.kurz || '', system: e.system || '', von: cfg.tool, zeit: Date.now(), bild: await vorschau(e.bild) };
      await mit(['mappe', 'mappedaten'], 'readwrite', (tx) => { tx.objectStore('mappe').put(karte); tx.objectStore('mappedaten').put({ id, datei: klon(e.datei), bild: e.bild || '' }); });
      geaendert('mappe'); hinweis('„' + titel + '“ liegt in der Spielabend-Mappe.');
      return id;
    } catch (x) { speicherFehler(x); return null; }
  }
};

/* ---------- ➡ Leiste „Weiter mit …“ ----------
   o: {titel, held:()=>Held|null, felder:[…], abgelegt:(erg)=>{}, ziele:['ausweis', {an:'raetsel', text, icon, hinweis, daten:()=>({…}), sonst:()=>{…}}], mappe:()=>({art,titel,system,datei,bild})}
   sonst = Ersatz (Datei speichern), wenn es das Ziel hier nicht gibt; ohne sonst wird der Knopf dann ausgeblendet. */
function leiste(ziel, o) {
  brauchtStart();
  const w = wirt(TASTEN), box = el('div', { class: 'leiste', role: 'group', 'aria-label': 'Weiter mit' }, el('b', { text: o.titel || 'Weiter mit' }));
  const knopf = (icon, text, hin, fn, haupt) => el('button', { type: 'button', class: 'k' + (haupt ? ' h' : ''), title: hin, text: icon + ' ' + text, hidden: true, onclick: async (e) => {
    const b = e.currentTarget; if (b.disabled) return; b.disabled = true;
    try { await fn(); } catch (x) { console.error(x); hinweis('Das hat leider nicht geklappt.', { fehler: 1 }); }
    b.disabled = false;
  } });
  const keiner = () => { hinweis('Es gibt noch keinen Helden zum Weitergeben.'); return null; };
  const zeig = () => { w.h.hidden = ![...box.querySelectorAll('button')].some((b) => !b.hidden); };
  if (o.held) {
    const b = knopf('🛡', 'In „Meine Helden“ ablegen', 'Danach findest du ihn in allen Tools', async () => { const h = o.held() || keiner(); if (!h) return; const r = await helden.ablegen(h, { felder: o.felder }); if (r && o.abgelegt) o.abgelegt(r); }, 1);
    b.hidden = false; box.append(b);
  }
  (o.ziele || []).forEach((e) => {
    if (typeof e === 'string') e = { an: e };
    const z = ZIELE[e.an]; if (!z) throw new Error('Unbekanntes Ziel: ' + e.an);
    const daten = e.daten || (() => (o.held && o.held()) || keiner());
    const b = knopf(e.icon || z.icon, e.text || z.name, e.hinweis || z.name + ' öffnen und die Daten mitnehmen', () => senden(e.an, daten), e.haupt);
    box.append(b);
    gibt(z.seite).then((da) => {
      if (da) b.hidden = false;
      else if (e.sonst) { const n = knopf('💾', 'Für ' + z.name + ' speichern', 'Als Datei speichern und dort laden', e.sonst); n.hidden = false; b.replaceWith(n); }
      zeig();
    });
  });
  if (o.mappe) {
    const b = knopf('📋', 'In die Spielabend-Mappe', 'Für den nächsten Spielabend bereitlegen', async () => { const m = await o.mappe(); if (m) await mappe.ablegen(m); });
    box.append(b); gibt(MAPPE_SEITE).then((da) => { b.hidden = !da; zeig(); });
  }
  w.s.append(box); ziel.append(w.h); zeig();
  return w.h;
}

/* ---------- Einfach | Profi ----------
   Was nur Profis brauchen, bekommt im HTML das Attribut data-profi. o: {wurzel, hatStand:bool, eigenes:()=>['Siegel', …], beiWechsel:(modus)=>{}} */
function modus(ziel, o) {
  o = o || {}; brauchtStart();
  const wurzel = o.wurzel || document.body, w = wirt(TASTEN);
  if (!document.getElementById('tavern-baustein-modus')) document.head.append(el('style', { id: 'tavern-baustein-modus', text: '[data-modus="einfach"] [data-profi]{display:none!important}' }));
  const lesen = () => { try { return JSON.parse(localStorage.getItem('8bh-modus')) || {}; } catch (e) { return {}; } };
  let jetzt = lesen()[cfg.tool] || (o.hatStand ? 'profi' : 'einfach');
  const kn = { einfach: 'Einfach', profi: 'Profi' }, grp = el('div', { role: 'group', 'aria-label': 'Umfang der Bedienung' });
  for (const k in kn) grp.append(el('button', { type: 'button', 'data-m': k, text: kn[k], title: k === 'einfach' ? 'Zeigt nur das Wichtigste' : 'Zeigt alle Einstellungen', onclick: () => setze(k) }));
  const info = el('p', { hidden: true });
  function aktualisieren() {
    wurzel.setAttribute('data-modus', jetzt);
    grp.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === jetzt)));
    let l = []; if (jetzt === 'einfach' && o.eigenes) try { l = o.eigenes() || []; } catch (e) { console.error(e); }
    info.hidden = !l.length;
    info.replaceChildren('Ausgeblendet, aber weiter aktiv: ' + l.join(', ') + '. ', el('button', { type: 'button', class: 'link', text: 'Alles zeigen', onclick: () => setze('profi') }));
  }
  function setze(k) {
    const neu = k !== jetzt; jetzt = k === 'profi' ? 'profi' : 'einfach';
    try { const s = lesen(); s[cfg.tool] = jetzt; localStorage.setItem('8bh-modus', JSON.stringify(s)); } catch (e) { /* egal */ }
    aktualisieren(); if (neu && o.beiWechsel) o.beiWechsel(jetzt);
  }
  w.h.style.display = 'inline-block'; w.s.append(el('div', { class: 'modus' })); w.s.lastChild.append(grp, info);
  ziel.append(w.h); aktualisieren();
  return { wirt: w.h, setze, aktualisieren, get modus() { return jetzt; } };
}

/* ---------- Start: einmal je Tool aufrufen ---------- */
const cfg = { tool: '', basis: /\/token-werkstatt\/[^/]*$/.test(location.pathname) ? '../' : '' };
const brauchtStart = () => { if (!cfg.tool) throw new Error('Erst TavernBaustein.start({tool: …}) aufrufen.'); };
function start(o) { // o: {tool:'quest-generator', hell:()=>true/false (optional), basis:'../' (nur für Tools in Unterordnern)}
  if (!o || !o.tool) throw new Error('TavernBaustein.start braucht den Namen des Tools.');
  cfg.tool = o.tool; if (o.basis != null) cfg.basis = o.basis; if (o.hell) wieHell = o.hell;
  if (document.body) faerben();
  return window.TavernBaustein;
}
window.TavernBaustein = { version: VERSION, start, ZIELE, SYSTEME: SYS, vonName, heldName, heldKurz, helden, heldenKnopf, gruppen, gruppenKnopf, mappe, leiste, modus, senden, empfangen, gibt, hinweis, frage, dateiSpeichern, beiAenderung, faerben };
})();
/* ===== TAVERN-BAUSTEIN v1.2 – ENDE ===== */
