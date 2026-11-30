/* Character Tavern – Hauptseite: baut Navigation und Ansichten aus data/site.json
   Die Navigation darf beliebig tief verschachtelt sein:
   Eintrag mit "file"      = Seite (Tool)
   Eintrag ohne "file"     = Gruppe (Ausklappmenü + Übersichtsseite), "children" enthält die Unterpunkte */
(function () {
  'use strict';

  var site = null;
  var IDX = { map: {}, leaves: [] };
  var $ = function (s) { return document.querySelector(s); };

  function el(tag, attrs) {
    var n = document.createElement(tag);
    for (var k in (attrs || {})) {
      if (k === 'class') n.className = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      n.append(c.nodeType ? c : document.createTextNode(c));
    }
    return n;
  }
  function base(p) { return String(p).split('/').pop(); }

  /* ---------- Baum-Helfer ---------- */
  function kids(n) { return Array.isArray(n.children) ? n.children : []; }
  function isPage(n) { return !!n.file; }
  function href(n) { return (isPage(n) ? '#/p/' : '#/g/') + n.id; }
  function buildIndex() {
    IDX = { map: {}, leaves: [] };
    (function walk(list, path) {
      list.forEach(function (n) {
        IDX.map[n.id] = { node: n, path: path };
        if (isPage(n)) IDX.leaves.push({ item: n, path: path });
        else walk(kids(n), path.concat([n]));
      });
    })(site.nav || [], []);
  }
  function pages() { return IDX.leaves; }
  function lookup(id) { return IDX.map[id] || null; }
  function iconNode(item, cls) {
    if (item.logo) return el('img', { class: cls || 'nav-logo', src: item.logo, alt: '' });
    if (item.icon) return el('span', { 'aria-hidden': 'true', text: item.icon });
    return null;
  }

  /* ---------- Navigation ---------- */
  function navItem(n) {
    if (isPage(n)) {
      return el('li', {}, el('a', { href: '#/p/' + n.id, 'data-route': '/p/' + n.id }, iconNode(n), n.title));
    }
    var btn = el('button', { class: 'navbtn', type: 'button', 'aria-expanded': 'false', 'aria-haspopup': 'true' },
      iconNode(n), n.title, el('span', { class: 'caret', 'aria-hidden': 'true', text: '▼' }));
    var sub = el('ul', { class: 'sub' });
    var list = kids(n);
    if (!list.length) sub.append(el('li', { class: 'soon' }, el('span', { text: 'Bald verfügbar …' })));
    list.forEach(function (c) { sub.append(navItem(c)); });
    var li = el('li', { class: 'has-sub', 'data-gid': n.id }, btn, sub);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !li.classList.contains('open');
      closeSiblings(li);
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (!open) closeWithin(li);
    });
    return li;
  }
  function renderNav() {
    var nav = $('#nav');
    nav.textContent = '';
    var ul = el('ul', { class: 'menu' });
    ul.append(el('li', {}, el('a', { href: '#/', 'data-route': '/' }, el('span', { 'aria-hidden': 'true', text: '🏠' }), 'Tavern')));
    (site.nav || []).forEach(function (t) { ul.append(navItem(t)); });
    ul.append(el('li', {}, el('a', { href: '#/downloads', 'data-route': '/downloads' }, el('span', { 'aria-hidden': 'true', text: '📜' }), 'Downloads')));
    nav.append(ul);
  }
  function setOpen(li, open) {
    li.classList.toggle('open', open);
    var b = li.querySelector(':scope > button');
    if (b) b.setAttribute('aria-expanded', String(open));
  }
  function closeWithin(li) {
    li.querySelectorAll('.has-sub.open').forEach(function (n) { setOpen(n, false); });
  }
  function closeSiblings(li) {
    Array.prototype.forEach.call(li.parentNode.children, function (s) {
      if (s !== li && s.classList.contains('has-sub')) { setOpen(s, false); closeWithin(s); }
    });
  }
  function closeMenus() {
    document.querySelectorAll('.has-sub.open').forEach(function (n) { setOpen(n, false); });
  }
  function markActive(route, gid) {
    document.querySelectorAll('#nav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('data-route') === route);
    });
    var groups = Array.prototype.slice.call(document.querySelectorAll('#nav .has-sub')).reverse(); // innere zuerst
    groups.forEach(function (li) {
      var on = li.getAttribute('data-gid') === gid ||
        !!li.querySelector(':scope > .sub a.active, :scope > .sub .has-sub.active');
      li.classList.toggle('active', on);
    });
  }

  /* ---------- Ansichten ---------- */
  function crumbs(path, last) {
    var nav = el('nav', { class: 'crumbs', 'aria-label': 'Pfad' }, el('a', { href: '#/' }, 'Tavern'));
    path.forEach(function (p) {
      nav.append(el('span', { class: 'sep', 'aria-hidden': 'true', text: '›' }), el('a', { href: '#/g/' + p.id }, p.title));
    });
    if (last) nav.append(el('span', { class: 'sep', 'aria-hidden': 'true', text: '›' }), el('span', { class: 'cur', text: last }));
    return nav;
  }
  function linkList(n) {
    var list = el('ul');
    var c = kids(n);
    c.forEach(function (x) { list.append(el('li', {}, el('a', { href: href(x) }, x.title))); });
    return list;
  }
  function card(n, opts) {
    opts = opts || {};
    var list;
    if (isPage(n)) list = el('ul', {}, el('li', {}, el('a', { href: href(n) }, 'Öffnen')));
    else {
      list = linkList(n);
      if (!kids(n).length) list = el('p', { class: 'muted', text: 'Bald verfügbar …' });
      else if (opts.overviewLink) list.append(el('li', {}, el('a', { href: href(n) }, 'Zur Übersicht')));
    }
    return el('article', { class: 'card' },
      n.logo ? el('img', { class: 'card-logo', src: n.logo, alt: '' }) : el('div', { class: 'card-icon', 'aria-hidden': 'true', text: n.icon || '📜' }),
      el('h2', { text: n.title }),
      n.desc ? el('p', { text: n.desc }) : null,
      list);
  }

  function viewHome() {
    var h = site.home || {};
    var wrap = document.createDocumentFragment();
    wrap.append(el('section', { class: 'signboard' },
      el('h1', { text: h.heading || site.title }),
      h.lead ? el('p', { class: 'lead', text: h.lead }) : null));

    var cards = el('section', { class: 'cards' });
    (site.nav || []).forEach(function (t) { cards.append(card(t)); });
    cards.append(el('article', { class: 'card' },
      el('div', { class: 'card-icon', 'aria-hidden': 'true', text: '📜' }),
      el('h2', { text: 'Downloads' }),
      el('p', { text: 'Jede Seite einzeln oder alles als Paket – für die Nutzung ohne Internet.' }),
      el('ul', {}, el('li', {}, el('a', { href: '#/downloads' }, 'Zum Download-Bereich')))));
    wrap.append(cards);

    var blocks = el('section', { class: 'blocks' });
    (h.blocks || []).forEach(function (b) {
      blocks.append(el('article', { class: 'parchment' }, el('h3', { text: b.heading }), el('p', { text: b.text })));
    });
    wrap.append(blocks);
    setView(wrap, false);
    document.title = site.title;
  }

  function viewGroup(entry) {
    var n = entry.node;
    var wrap = document.createDocumentFragment();
    wrap.append(crumbs(entry.path, n.title));
    wrap.append(el('section', { class: 'signboard' },
      el('h1', { text: n.title }),
      n.desc ? el('p', { class: 'lead', text: n.desc }) : null));
    var list = kids(n);
    if (!list.length) {
      wrap.append(el('section', { class: 'parchment' }, el('h2', { text: 'Hier wird noch gewerkelt' }),
        el('p', { text: 'In diesem Bereich sind noch keine Tools vorhanden. Schau bald wieder vorbei!' })));
    } else {
      var cards = el('section', { class: 'cards' });
      list.forEach(function (c) { cards.append(card(c, { overviewLink: true })); });
      wrap.append(cards);
    }
    setView(wrap, false);
    document.title = n.title + ' – ' + site.title;
  }

  function viewPage(entry) {
    var it = entry.node;
    var bar = el('div', { class: 'pagebar' },
      crumbs(entry.path, it.title),
      el('a', { class: 'btn small', href: it.file, target: '_blank', rel: 'noopener' }, 'In neuem Tab'),
      el('a', { class: 'btn small gold', href: it.file, download: base(it.file) }, '⬇ Herunterladen'));
    var frame = el('iframe', { class: 'frame', src: it.file, title: it.title, allow: 'clipboard-write',
      sandbox: 'allow-scripts allow-same-origin allow-downloads allow-popups allow-forms allow-modals' });
    var wrap = document.createDocumentFragment();
    wrap.append(bar, frame);
    setView(wrap, true);
    document.title = it.title + ' – ' + site.title;
  }

  function dlRow(title, desc, file) {
    return el('div', { class: 'dl-row' },
      el('div', { class: 'dl-info' }, el('strong', { text: title }), desc ? el('span', { text: desc }) : null),
      el('a', { class: 'btn small gold', href: file, download: base(file) }, '⬇ Herunterladen'));
  }

  function viewDownloads() {
    var wrap = document.createDocumentFragment();
    wrap.append(el('section', { class: 'signboard' }, el('h1', { text: 'Downloads' }),
      el('p', { class: 'lead', text: 'Nimm dir die Werkzeuge mit. Jede Datei läuft allein im Browser – ganz ohne Internet.' })));

    var status = el('span', { id: 'offline-state', class: 'muted' });
    var offBtn = el('button', { class: 'btn gold', type: 'button' }, '💾 Für Offline-Nutzung speichern');
    offBtn.addEventListener('click', function () { requestPrecache(status); });
    var zipBtn = el('button', { class: 'btn', type: 'button' }, '📦 Alle Seiten als ZIP');
    zipBtn.addEventListener('click', function () { downloadZip(zipBtn); });
    wrap.append(el('section', { class: 'parchment' },
      el('h2', { text: 'Tavern offline nutzen' }),
      el('div', { class: 'offline-box' },
        el('p', { text: 'Speichere die gesamte Tavern in deinem Browser – danach funktionieren alle Seiten auch ohne Verbindung. Alternativ lädst du alles als ZIP herunter.' }),
        offBtn, zipBtn),
      el('p', { class: 'muted', style: 'margin:.8rem 0 0' }, status)));
    updateOfflineState(status);

    // Eigene Kategorien aus der Verwaltung
    var covered = {};
    var cats = (site.downloads || {}).categories || [];
    cats.forEach(function (c) {
      if (!c.items || !c.items.length) return;
      var sec = el('section', { class: 'parchment' }, el('h2', { text: c.title }));
      c.items.forEach(function (i) { covered[base(i.file)] = 1; sec.append(dlRow(i.title, i.desc, i.file)); });
      wrap.append(sec);
    });
    // Seiten, die in keiner Kategorie vorkommen, stehen automatisch am Ende
    var rest = pages().filter(function (f) { return !covered[base(f.item.file)]; });
    if (rest.length) {
      var sec = el('section', { class: 'parchment' }, el('h2', { text: cats.length ? 'Weitere Seiten als Einzeldatei' : 'Alle Seiten als Einzeldatei' }));
      rest.forEach(function (f) {
        var group = f.path.length ? f.path[f.path.length - 1].title + ' – ' : '';
        sec.append(dlRow(group + f.item.title, f.item.desc || 'Eigenständige HTML-Datei, funktioniert offline.', f.item.file));
      });
      wrap.append(sec);
    }
    setView(wrap, false);
    document.title = 'Downloads – ' + site.title;
  }

  function setView(node, wide) {
    var v = $('#view');
    v.className = wide ? 'wide' : '';
    v.textContent = '';
    v.append(node);
    if (!wide) window.scrollTo(0, 0);
  }

  /* ---------- Routing ---------- */
  function route() {
    if (!site) return;
    var h = location.hash.replace(/^#/, '') || '/';
    closeMenus();
    $('#nav').classList.remove('open');
    $('#burger').setAttribute('aria-expanded', 'false');
    var m = h.match(/^\/([pg])\/(.+)$/);
    if (m) {
      var id = decodeURIComponent(m[2]), entry = lookup(id);
      if (entry) {
        if (isPage(entry.node)) { viewPage(entry); markActive('/p/' + id, null); }
        else { viewGroup(entry); markActive('/g/' + id, id); }
        return;
      }
    }
    if (h === '/downloads') { viewDownloads(); markActive('/downloads', null); return; }
    viewHome(); markActive('/', null);
  }

  /* ---------- Offline ---------- */
  function updateOfflineState(node) {
    if (!node) return;
    if (!('serviceWorker' in navigator)) { node.textContent = 'Dein Browser unterstützt das Offline-Speichern hier nicht.'; return; }
    navigator.serviceWorker.getRegistration().then(function (reg) {
      node.textContent = reg && reg.active
        ? '✔ Offline-Modus ist aktiv. Neue Inhalte werden beim nächsten Besuch automatisch gespeichert.'
        : 'Offline-Modus wird eingerichtet … (nur über https oder localhost möglich)';
    });
  }
  function requestPrecache(statusNode) {
    if (!('serviceWorker' in navigator)) return updateOfflineState(statusNode);
    statusNode.textContent = 'Speichere …';
    navigator.serviceWorker.ready.then(function (reg) {
      reg.active.postMessage({ type: 'precache' });
    });
  }
  function downloadZip(btn) {
    var old = btn.textContent;
    btn.textContent = 'Packe …';
    var files = [{ path: 'README.txt', data: new TextEncoder().encode('Character Tavern – Einzeldateien. Jede HTML-Datei per Doppelklick im Browser öffnen.\n') }];
    var seen = {};
    var jobs = pages().map(function (f) {
      return fetch(f.item.file).then(function (r) { return r.arrayBuffer(); }).then(function (b) {
        var name = base(f.item.file);
        if (seen[name]) return;
        seen[name] = 1;
        files.push({ path: name, data: new Uint8Array(b) });
      });
    });
    Promise.all(jobs).then(function () {
      var a = el('a', { href: URL.createObjectURL(window.CTZip.make(files)), download: 'character-tavern.zip' });
      document.body.append(a); a.click(); a.remove();
    }).catch(function () { alert('Das ZIP konnte nicht erstellt werden (offline und nicht gespeichert?).'); })
      .then(function () { btn.textContent = old; });
  }
  function setOnlineState() {
    var on = navigator.onLine;
    $('#status').innerHTML = '<span class="dot' + (on ? '' : ' off') + '"></span>' + (on ? 'online' : 'offline – gespeicherte Seiten laufen weiter');
  }

  /* ---------- Start ---------- */
  function start() {
    $('#burger').addEventListener('click', function (e) {
      e.stopPropagation();
      var open = $('#nav').classList.toggle('open');
      this.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('.has-sub')) closeMenus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenus(); });
    window.addEventListener('hashchange', route);
    window.addEventListener('online', setOnlineState);
    window.addEventListener('offline', setOnlineState);
    setOnlineState();

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
      navigator.serviceWorker.addEventListener('message', function (e) {
        if (e.data && e.data.type === 'precache-done') {
          var n = $('#offline-state');
          if (n) n.textContent = '✔ ' + e.data.count + ' Dateien für die Offline-Nutzung gespeichert.';
        }
      });
    }

    fetch('data/site.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { site = j; buildIndex(); renderNav(); route(); })
      .catch(function () {
        $('#view').innerHTML = '<p class="error">Die Seitendaten konnten nicht geladen werden.<br>' +
          'Bitte die Tavern über GitHub Pages oder einen lokalen Server öffnen (z. B. <code>python3 -m http.server</code>), nicht per Doppelklick.</p>';
      });
  }
  start();
})();
