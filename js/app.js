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
    IDX = { map: {}, leaves: [], alias: {}, aliasFiles: [] };
    (function walk(list, path) {
      list.forEach(function (n) {
        IDX.map[n.id] = { node: n, path: path };
        if (isPage(n)) {
          IDX.leaves.push({ item: n, path: path });
          (Array.isArray(n.alias) ? n.alias : []).forEach(function (al) {
            if (al.id) IDX.alias[al.id] = { id: n.id, anchor: al.anchor || '' };
            if (al.file) IDX.aliasFiles.push({ file: al.file, id: n.id, anchor: al.anchor || '' });
          });
        }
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

  /* ---------- Neuigkeiten ("Neu"-Seite) ---------- */
  var SEEN_KEY = 'ct-neu-gesehen';
  function news() {
    var list = (site.news || []).filter(function (n) { return n && n.title; }).map(function (n, i) { return { n: n, i: i }; });
    list.sort(function (a, b) { return String(b.n.date || '').localeCompare(String(a.n.date || '')) || a.i - b.i; });
    return list.map(function (x) { return x.n; });
  }
  function fmtDate(iso) {
    var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? m[3] + '.' + m[2] + '.' + m[1] : String(iso || '');
  }
  function newsSig() { var l = news(); return l.length ? (l[0].date || '') + '#' + l.length : ''; }
  function hasUnseen() {
    var sig = newsSig(), seen = '';
    try { seen = localStorage.getItem(SEEN_KEY) || ''; } catch (e) { /* privater Modus */ }
    return !!sig && sig !== seen;
  }
  function updateNewDot() {
    var d = document.querySelector('#nav .new-dot');
    if (d) d.hidden = !hasUnseen();
  }
  function markSeen() {
    try { localStorage.setItem(SEEN_KEY, newsSig()); } catch (e) { /* ignorieren */ }
    updateNewDot();
  }
  function newsTarget(n) { return n.link ? lookup(n.link) : null; }
  function newsEntry(n) {
    var e = newsTarget(n), kind = n.kind === 'update' ? 'update' : 'neu';
    return el('article', { class: 'parchment news-item' },
      el('div', { class: 'news-meta' },
        el('span', { class: 'badge ' + kind, text: kind === 'update' ? 'Update' : 'Neu' }),
        el('time', { datetime: n.date || '', text: fmtDate(n.date) })),
      el('h3', { text: n.title }),
      n.text ? el('p', { text: n.text }) : null,
      e ? el('a', { class: 'btn small gold', href: href(e.node) }, isPage(e.node) ? 'Öffnen' : 'Zur Übersicht') : null);
  }
  function viewNews() {
    var wrap = document.createDocumentFragment();
    wrap.append(crumbs([], 'Neu'));
    wrap.append(el('section', { class: 'signboard' },
      el('h1', { text: '✨ Neu in der Tavern' }),
      el('p', { class: 'lead', text: 'Neue Werkzeuge und Änderungen – das Neueste steht oben.' })));
    var list = news();
    if (!list.length) wrap.append(el('section', { class: 'parchment' }, el('p', { text: 'Noch keine Neuigkeiten.' })));
    list.forEach(function (n) { wrap.append(newsEntry(n)); });
    setView(wrap, false);
    document.title = 'Neu – ' + site.title;
    markSeen();
  }
  function recentBlock() {
    var recent = news().slice(0, 3);
    if (!recent.length) return null;
    var ul = el('ul', { class: 'recent-list' });
    recent.forEach(function (n) {
      var e = newsTarget(n), label = e ? el('a', { href: href(e.node) }, n.title) : document.createTextNode(n.title);
      ul.append(el('li', {}, el('time', { text: fmtDate(n.date) }), label));
    });
    return el('section', { class: 'parchment recent' },
      el('h2', { text: '✨ Zuletzt neu' }), ul,
      el('a', { class: 'btn small', href: '#/neu' }, 'Alle Neuigkeiten'));
  }

  /* ---------- Suche ---------- */
  var SR = { panel: null, input: null, list: null, shown: [], on: -1 };
  function norm(s) { // Groß-/Kleinschreibung, Umlaute und ä/ae-Schreibweisen egal
    return String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u');
  }
  function clip(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '').replace(/[\s.,;:–-]+$/, '') + ' …' : s; }
  function searchIndex() {
    var out = [];
    function add(it) {
      it.path = it.path || [];
      it.hay = { t: norm(it.title), k: norm(it.kw), d: norm(it.desc), p: norm(it.path.map(function (p) { return p.title; }).join(' ')) };
      it.hay.k1 = it.hay.k.split(/[\s,;]+/)[0] || ''; // erster Suchbegriff = Haupt-Suchbegriff
      out.push(it);
    }
    (function walk(list, path) {
      list.forEach(function (n) {
        var kw = Array.isArray(n.keywords) ? n.keywords.join(' ') : (n.keywords || '');
        add({ node: n, title: n.title, desc: n.desc || '', kw: kw, path: path, href: href(n), kind: isPage(n) ? 'Tool' : 'Gruppe' });
        if (!isPage(n)) walk(kids(n), path.concat([n]));
      });
    })(site.nav || [], []);
    add({ title: 'Neuigkeiten', icon: '✨', desc: 'Neue Werkzeuge und Änderungen in der Tavern.', kw: 'neu neuigkeiten changelog updates änderungen was ist neu', href: '#/neu', kind: 'Seite' });
    add({ title: 'Downloads', icon: '📜', desc: 'Jede Seite einzeln oder alles als Paket – für die Nutzung ohne Internet.', kw: 'download herunterladen offline zip paket speichern', href: '#/downloads', kind: 'Seite' });
    return out;
  }
  function searchResults(q) {
    var tokens = norm(q).split(/\s+/).filter(Boolean), idx = searchIndex(), res = [];
    if (!tokens.length) return idx.filter(function (it) { return it.kind === 'Tool'; });
    idx.forEach(function (it, pos) {
      var score = 0, ok = true;
      tokens.forEach(function (t) {
        var s = 0;
        if (it.hay.t.indexOf(t) >= 0) s = it.hay.t.split(/[^a-z0-9]+/).some(function (w) { return w.indexOf(t) === 0; }) ? 14 : 10;
        else if (it.hay.k1.indexOf(t) === 0) s = 9;
        else if (it.hay.k.indexOf(t) >= 0) s = 7;
        else if (it.hay.d.indexOf(t) >= 0) s = 4;
        else if (it.hay.p.indexOf(t) >= 0) s = 2;
        if (!s) ok = false;
        score += s;
      });
      if (ok) res.push({ it: it, score: score - (it.kind === 'Gruppe' ? 1 : 0), pos: pos });
    });
    res.sort(function (a, b) { return b.score - a.score || a.pos - b.pos; });
    return res.map(function (r) { return r.it; });
  }
  function setSearchOn(i) {
    var nodes = SR.list.querySelectorAll('.sr-item');
    if (!nodes.length) { SR.on = -1; return; }
    SR.on = (i + nodes.length) % nodes.length;
    nodes.forEach(function (n, k) {
      n.classList.toggle('on', k === SR.on);
      n.setAttribute('aria-selected', String(k === SR.on));
    });
    nodes[SR.on].scrollIntoView({ block: 'nearest' });
  }
  function renderSearch() {
    var q = SR.input.value, res = site ? searchResults(q) : [];
    SR.list.textContent = '';
    if (!res.length) {
      SR.list.append(el('p', { class: 'sr-none', text: 'Nichts gefunden. Versuch es mit einem anderen Wort – z. B. „Token“, „Ausweis“, „Wetter“ oder „Namen“.' }));
      SR.on = -1;
      return;
    }
    if (!q.trim()) SR.list.append(el('p', { class: 'sr-head', text: 'Alle Werkzeuge' }));
    res.forEach(function (it) {
      var n = it.node;
      SR.list.append(el('a', { class: 'sr-item', href: it.href, role: 'option', 'aria-selected': 'false' },
        n && n.logo ? el('img', { class: 'sr-logo', src: n.logo, alt: '' }) : el('span', { class: 'sr-ico', 'aria-hidden': 'true', text: (n && n.icon) || it.icon || '📜' }),
        el('span', { class: 'sr-txt' },
          el('strong', { text: it.title }),
          it.path.length ? el('small', { class: 'sr-path', text: it.path.map(function (p) { return p.title; }).join(' › ') }) : null,
          it.desc ? el('span', { class: 'sr-desc', text: clip(it.desc, 120) }) : null),
        el('span', { class: 'sr-kind', text: it.kind })));
    });
    setSearchOn(0);
  }
  function openSearch() {
    if (!site) return;
    if (!SR.panel) {
      SR.input = el('input', { class: 'sr-input', type: 'search', placeholder: 'Suchen … z. B. Token, Ausweis, Wetter, Namen', 'aria-label': 'Suche', autocomplete: 'off', spellcheck: 'false' });
      SR.list = el('div', { class: 'sr-list', role: 'listbox', 'aria-label': 'Ergebnisse' });
      var close = el('button', { class: 'sr-close', type: 'button', 'aria-label': 'Suche schließen', text: '✕' });
      close.addEventListener('click', closeSearch);
      SR.panel = el('div', { class: 'sr-panel', hidden: '' },
        el('div', { class: 'sr-box', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Suche' },
          el('div', { class: 'sr-bar' }, el('span', { 'aria-hidden': 'true', text: '🔍' }), SR.input, close),
          SR.list,
          el('p', { class: 'sr-hint', text: '↑ ↓ wählen · Enter öffnet · Esc schließt · Taste „/“ öffnet die Suche' })));
      SR.panel.addEventListener('mousedown', function (e) { if (e.target === SR.panel) closeSearch(); });
      SR.list.addEventListener('click', function () { setTimeout(closeSearch, 0); });
      SR.input.addEventListener('input', renderSearch);
      SR.input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); setSearchOn(SR.on + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setSearchOn(SR.on - 1); }
        else if (e.key === 'Enter') {
          var a = SR.list.querySelectorAll('.sr-item')[Math.max(SR.on, 0)];
          if (a) { e.preventDefault(); a.click(); }
        }
      });
      document.body.append(SR.panel);
    }
    closeMenus();
    closeSearch();
    $('#nav').classList.remove('open');
    $('#burger').setAttribute('aria-expanded', 'false');
    SR.input.value = '';
    renderSearch();
    SR.panel.hidden = false;
    SR.input.focus();
  }
  function closeSearch() { if (SR.panel) SR.panel.hidden = true; }
  function searchOpen() { return !!SR.panel && !SR.panel.hidden; }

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
    if (list.some(function (c) { return c.kat; })) {
      /* Untereinträge mit Feld "kat" erscheinen in Spalten unter ihrer Überschrift */
      sub.classList.add('cols');
      var order = [], map = {};
      list.forEach(function (c) { var k = c.kat || 'Weitere'; if (!map[k]) { map[k] = []; order.push(k); } map[k].push(c); });
      order.forEach(function (k) {
        var ul = el('ul', { class: 'col-list' });
        map[k].forEach(function (c) { ul.append(navItem(c)); });
        sub.append(el('li', { class: 'col' }, el('div', { class: 'col-title', text: k }), ul));
      });
    } else {
      list.forEach(function (c) { sub.append(navItem(c)); });
    }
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
    if ((site.news || []).length) {
      ul.append(el('li', {}, el('a', { href: '#/neu', 'data-route': '/neu' },
        el('span', { 'aria-hidden': 'true', text: '✨' }), 'Neu', el('span', { class: 'new-dot', hidden: '', 'aria-label': 'ungelesene Neuigkeiten' }))));
    }
    ul.append(el('li', {}, el('a', { href: '#/downloads', 'data-route': '/downloads' }, el('span', { 'aria-hidden': 'true', text: '📜' }), 'Downloads')));
    var sb = el('button', { class: 'navbtn sr-btn', type: 'button', title: 'Suche (Taste /)', 'aria-label': 'Suche öffnen' },
      el('span', { 'aria-hidden': 'true', text: '🔍' }), el('span', { class: 'sr-btn-text', text: 'Suche' }));
    sb.addEventListener('click', function (e) { e.stopPropagation(); openSearch(); });
    ul.append(el('li', {}, sb));
    nav.append(ul);
    updateNewDot();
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

    var recent = recentBlock();
    if (recent) wrap.append(recent);

    var blocks = el('section', { class: 'blocks' });
    (h.blocks || []).forEach(function (b) {
      var art = el('article', { class: 'parchment' }, el('h3', { text: b.heading }), el('p', { text: b.text }));
      if (b.link && b.link.href) art.append(el('p', {}, el('a', { class: 'btn small gold', href: b.link.href }, b.link.text || 'Öffnen')));
      blocks.append(art);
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

  /* Links in einer Tool-Seite (z. B. die „Öffnen“-Knöpfe im Weltenbaum), die auf eine andere Seite der Tavern zeigen,
     bleiben im Tavern-Rahmen (#/p/<id>) – der iframe darf das Fenster nicht selbst wechseln, und die nackte Seite wäre
     ohne Menü. Nur einfache Links ohne Ankerteil/Suchteil, ohne Sondertasten und ohne neues Fenster. */
  function idForUrl(url) {
    var u = String(url), hashPart = '';
    var q = u.indexOf('?');
    if (q >= 0) return '';
    var h = u.indexOf('#');
    if (h >= 0) { hashPart = u.slice(h + 1); u = u.slice(0, h); }
    var i, hit = null;
    for (i = 0; i < IDX.leaves.length; i++) {
      if (new URL(IDX.leaves[i].item.file, document.baseURI).href === u) { hit = { id: IDX.leaves[i].item.id, anchor: '' }; break; }
    }
    if (!hit) {
      for (i = 0; i < IDX.aliasFiles.length; i++) {
        if (new URL(IDX.aliasFiles[i].file, document.baseURI).href === u) { hit = IDX.aliasFiles[i]; break; }
      }
    }
    if (!hit) return '';
    // Mit Sprungmarke (z. B. #dnd) nur dann umleiten, wenn die Adresse ein Alias mit eigener Marke ist.
    if (hashPart && !hit.anchor) return '';
    return encodeURIComponent(hit.id) + (hit.anchor ? '/' + encodeURIComponent(hit.anchor) : '');
  }
  function hookFrame(frame) {
    var doc;
    try { doc = frame.contentDocument; } catch (e) { return; }
    if (!doc || doc.__ctHooked) return;
    doc.__ctHooked = true;
    doc.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.hasAttribute('download')) return;
      var tg = (a.getAttribute('target') || '').toLowerCase();
      if (tg && tg !== '_top' && tg !== '_parent' && tg !== '_self') return;
      var id = idForUrl(a.href);
      if (!id || a.href === doc.location.href) return;
      e.preventDefault();
      location.hash = '#/p/' + id;
    }, true);
  }

  // Hilfe-Fenster (Texte aus data/site.json, Feld "hilfe")
  function openHelp(it, opener) {
    var h = it.hilfe;
    if (!h || document.getElementById('helpOverlay')) return;
    var close = el('button', { class: 'help-close', type: 'button', 'aria-label': 'Hilfe schließen' }, '✕');
    var steps = el('ol', {});
    (h.start || []).forEach(function (s) { steps.append(el('li', { text: s })); });
    var box = el('div', { class: 'help-box parchment', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'helpTitle', tabindex: '-1' },
      close,
      el('h2', { id: 'helpTitle', text: it.title }),
      el('p', { text: h.wofuer || '' }),
      el('h3', { text: 'So fängst du an' }), steps,
      h.weiter ? el('h3', { text: 'So geht es weiter' }) : null,
      h.weiter ? el('p', { text: h.weiter }) : null);
    var ov = el('div', { id: 'helpOverlay', class: 'help-overlay' }, box);
    function shut() {
      document.removeEventListener('keydown', onKey, true);
      ov.remove();
      if (opener && opener.focus) opener.focus();
    }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); shut(); } }
    close.addEventListener('click', shut);
    ov.addEventListener('click', function (e) { if (e.target === ov) shut(); });
    document.addEventListener('keydown', onKey, true);
    document.body.append(ov);
    close.focus();
  }

  function viewPage(entry, anchor) {
    var it = entry.node;
    var helpBtn = it.hilfe ? el('button', { class: 'btn small help-btn', type: 'button', title: 'Hilfe zu diesem Werkzeug' }, '❔ Hilfe') : null;
    if (helpBtn) helpBtn.addEventListener('click', function () { openHelp(it, helpBtn); });
    var bar = el('div', { class: 'pagebar' },
      crumbs(entry.path, it.title),
      helpBtn,
      el('a', { class: 'btn small', href: it.file, target: '_blank', rel: 'noopener' }, 'In neuem Tab'),
      el('a', { class: 'btn small gold', href: it.file, download: base(it.file) }, '⬇ Herunterladen'));
    var frame = el('iframe', { class: 'frame', src: it.file + (anchor ? '#' + anchor : ''), title: it.title, allow: 'clipboard-write',
      sandbox: 'allow-scripts allow-same-origin allow-downloads allow-popups allow-forms allow-modals' });
    frame.addEventListener('load', function () { hookFrame(frame); });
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
    closeSearch();
    $('#nav').classList.remove('open');
    $('#burger').setAttribute('aria-expanded', 'false');
    var m = h.match(/^\/([pg])\/(.+)$/);
    if (m) {
      var rest = m[2].split('/'), anchor = rest.length > 1 ? rest.slice(1).join('/') : '';
      var id = decodeURIComponent(rest[0]), entry = lookup(id);
      if (!entry && IDX.alias[id]) { var al = IDX.alias[id]; entry = lookup(al.id); if (entry && !anchor) anchor = al.anchor; id = al.id; }
      if (entry) {
        if (isPage(entry.node)) { viewPage(entry, anchor); markActive('/p/' + id, null); }
        else { viewGroup(entry); markActive('/g/' + id, id); }
        return;
      }
    }
    if (h === '/downloads') { viewDownloads(); markActive('/downloads', null); return; }
    if (h === '/neu') { viewNews(); markActive('/neu', null); return; }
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
    IDX.aliasFiles.forEach(function (al) {
      var src = lookup(al.id);
      if (!src) return;
      jobs.push(fetch(src.node.file).then(function (r) { return r.arrayBuffer(); }).then(function (b) {
        var name = base(al.file);
        if (seen[name]) return;
        seen[name] = 1;
        files.push({ path: name, data: new Uint8Array(b) });
      }));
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
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { if (searchOpen()) closeSearch(); else closeMenus(); return; }
      var t = e.target, typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
      if (((e.key === '/' && !typing) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) && !e.altKey) {
        e.preventDefault();
        openSearch();
      }
    });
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
