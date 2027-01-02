/* SentientHub app: the screen around hubstate.js. All text is set with textContent, never as HTML, because character files come from anywhere. */
(function () {
  'use strict';
  var S = window.HubState, H = window.HexDie, CH = window.AuldEweCharacter, A = window.AuldEweActions, TG = window.AuldEweTongues, AV = window.AuldEweAvatar, D = window.HubData, SND = window.AuldEweSound, AX = window.AuldEweAetherix, G = window.AuldEweGuardian;
  var KEY = 'sentientHub.v1', UNDO = 12, LOG = 60, HEXDIE = 'https://hex-die.onrender.com/';
  var $ = function (id) { return document.getElementById(id); };
  var db = { current: null, roster: {} }, domain = 'physical';
  var RES = { resilience: ['Resilience', '52, 211, 153'], disquiet: ['Disquiet', '167, 139, 250'], skulduggery: ['Skulduggery', '244, 63, 94'], grace: ['Grace', '245, 200, 90'], fate: ['Fate Points', '139, 92, 246'], tp: ['Tongue Power', '34, 211, 238'],
    type1: ['Type 1 crystals'], type2: ['Type 2 crystals'], type3: ['Type 3 crystals'], type4: ['Type 4 crystals'], inGameFuddy: ['In-game Fuddy'], legendary: ['Legendary'], volitional: ['Volitional'], ovine: ['Ovine'] };
  var nameOf = function (r) { return RES[r][0]; }, cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

  function el(tag, text, cls, parent) { var n = document.createElement(tag); if (text !== null && text !== undefined) n.textContent = text; if (cls) n.className = cls; if (parent) parent.appendChild(n); return n; }
  function rng() { var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }
  function notice(t) { $('notice').textContent = t || ''; if (t) window.scrollTo(0, 0); }

  // ---------------- storage: this browser only ----------------
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { notice('This browser would not save your record. Use "Save a backup" on the Table tab before you close the page.'); } }
  function goodEntry(e) { try { return !!e && CH.validateCharacter(e.character).ok && S.valid(e.state) && Array.isArray(e.log); } catch (x) { return false; } }
  function load() {
    var d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (d && d.roster) Object.keys(d.roster).forEach(function (id) { if (goodEntry(d.roster[id])) { d.roster[id].undo = Array.isArray(d.roster[id].undo) ? d.roster[id].undo.filter(S.valid) : []; db.roster[id] = d.roster[id]; } });
    db.current = d && db.roster[d.current] ? d.current : Object.keys(db.roster)[0] || null;
  }
  var me = function () { return db.roster[db.current]; };

  // ---------------- bringing a Sentient in ----------------
  function bring(o) {
    var c = o, backup = null;
    if (o && o.schema === 'auld-ewe.sentient') { c = o.character; backup = o; }
    var v = { ok: false, errors: ['not a Character file'] }; try { v = CH.validateCharacter(c); } catch (e) {}
    if (!v.ok) { notice('That file is not a usable Sentient: ' + v.errors.slice(0, 2).join('; ') + '.'); return false; }
    if (backup && !goodEntry({ character: c, state: backup.state, log: backup.log })) { notice('That backup is damaged, so nothing was loaded.'); return false; }
    var old = db.roster[c.id];
    if (backup) {
      if (old && !confirm('Replace the record of ' + old.character.name + ' in this browser with the backup?')) return false;
      db.roster[c.id] = { character: c, state: backup.state, log: backup.log.slice(0, LOG).map(function (l) { return { t: +l.t || 0, m: String(l.m) }; }), undo: [], path: backup.path === 'ganga' || backup.path === 'doshi' ? backup.path : 'none' };
    } else if (old) {
      old.character = c; var max = S.create(c.attributes.Will).resilienceMax;                    // points spent in the Forge since may have changed Will
      if (max !== old.state.resilienceMax) { old.state.resilienceMax = max; old.state.resilience = Math.min(old.state.resilience, max); }
    } else db.roster[c.id] = { character: c, state: S.create(c.attributes.Will, c.tribe && TG.find(c.tribe.tongue) ? c.tribe.tongue : null), log: [{ t: Date.now(), m: c.name + ' enters the record.' }], undo: [], path: 'none' };
    db.current = c.id; domain = 'physical'; notice(''); $('result').textContent = ''; $('result').className = ''; save(); paint(); return true;
  }
  function readFile(input) {
    var f = input.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function () { var o = null; try { o = JSON.parse(r.result); } catch (e) {} if (!o) notice('That file is not valid JSON.'); else if (bring(o)) { SND.play('oraclize'); window.scrollTo(0, 0); } input.value = ''; };
    r.readAsText(f);
  }

  // Every change goes through here, so each one is logged, saved and can be undone.
  function commit(state, message) {
    var e = me(); e.undo.push(e.state); if (e.undo.length > UNDO) e.undo.shift();
    e.state = state; e.log.unshift({ t: Date.now(), m: message }); e.log.length = Math.min(e.log.length, LOG); save(); paint();
  }

  // ---------------- painting ----------------
  var VEINS = '<svg viewBox="0 0 100 100" fill="none" stroke="#3b0a2a" stroke-width="1.5"><path d="M0 30Q18 34 24 46T38 56M100 26Q82 32 78 45T64 52M14 88Q24 74 34 72T44 62M88 84Q78 72 68 70T58 62M50 0Q48 14 54 22T50 36M6 60Q16 58 22 62M95 58Q86 56 80 61"/></svg>';
  var GHOST = '<svg viewBox="0 0 100 100"><defs><linearGradient id="gh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6f1ff" stop-opacity=".62"/><stop offset=".55" stop-color="#8fd0f5" stop-opacity=".3"/><stop offset="1" stop-color="#8fd0f5" stop-opacity="0"/></linearGradient></defs><path fill="url(#gh)" d="M27 15c7.500 0 12.500 6 12.500 14.500 0 6.500-2.200 11.500-5.500 15 0 5 1.500 7 7 9 9 3.500 15 12 18 40H-5c2-28 7-36.500 16-40 6-2 8.500-4 8.500-9-3.800-3.500-6-8.500-6-15C13.500 21 18.800 15 27 15z"/><g fill="#03101c" fill-opacity=".8"><ellipse cx="22.500" cy="31" rx="2.500" ry="2.900"/><ellipse cx="31.500" cy="31" rx="2.500" ry="2.900"/></g></svg>';
  function portrait(c, s) {
    var p = AV.build(c), f = p.querySelector('.av-frame'), v = { hurt: 1 - s.resilience / s.resilienceMax, dark: Math.min(1, s.skulduggery / 20 + Math.min(s.taints, 5) * 0.12), light: Math.min(1, s.grace / 25), haunt: s.disquiet / 10 };
    p.classList.add('cond'); if (s.resilience / s.resilienceMax <= 0.25) p.classList.add('low');
    Object.keys(v).forEach(function (k) { p.style.setProperty('--' + k, v[k].toFixed(3)); });
    [['ghost', GHOST], ['veins', VEINS], ['cracks', '']].forEach(function (x) { var i = el('i', null, 'cx ' + x[0], f); i.innerHTML = x[1]; });     // fixed artwork, no user text
    if (s.taints) { var t = el('div', null, 'taints', p); for (var i = 0; i < Math.min(s.taints, 10); i++) el('b', null, '', t); }
    var w = S.condition(s); p.setAttribute('aria-label', c.name + ', ' + c.lineage.name + '. ' + w.resilience + ', ' + w.disquiet.toLowerCase() + ', ' + w.moral.toLowerCase() + (s.taints ? ', ' + s.taints + (s.taints > 1 ? ' Taints' : ' Taint') : '') + '.');
    return p;
  }
  // The outcome reaction, without losing the condition underneath it.
  function react(face, r, s) { AV.react(face, r); face.classList.add('cond'); if (s.resilience / s.resilienceMax <= 0.25) face.classList.add('low'); }
  function meter(cls, val, max, label) { var m = document.querySelector('.meter.' + cls); m.querySelector('i').style.width = Math.min(100, val / max * 100) + '%'; m.querySelector('b').textContent = label; }
  function ladder(box, rows) { box.textContent = ''; rows.forEach(function (r) { var d = el('div', null, 'ladder', box); el('span', r[0], '', d); el('b', r[1], '', d); }); }

  function paint() {
    var e = me(); $('welcome').hidden = !!e; $('hub').hidden = !e; if (!e) return;
    var c = e.character, s = e.state, st = S.standing(s), w = S.condition(s), t = s.tongue && TG.find(s.tongue);
    $('portrait').textContent = ''; $('portrait').appendChild(portrait(c, s));
    $('name').textContent = c.name; $('line').textContent = c.lineage.name + (c.tribe ? ' · ' + c.tribe.name : '');
    $('titles').textContent = [st.venerableLevel ? st.venerable : '', st.villainyLevel ? st.villainy : '', st.venerableStatus ? 'Venerable' : ''].filter(Boolean).join(' · ');
    $('words').textContent = ''; [[w.resilience, 'resilience'], [w.disquiet, 'disquiet'], [w.moral, w.moral === 'Graced' ? 'grace' : w.moral === 'Untainted' ? 'tp' : 'skulduggery']].forEach(function (x) { el('span', x[0], '', $('words')).style.setProperty('--c', x[1] === 'resilience' && s.resilience * 2 <= s.resilienceMax ? (s.resilience * 4 <= s.resilienceMax ? RES.skulduggery[1] : '245, 158, 11') : RES[x[1]][1]); });
    meter('res', s.resilience, s.resilienceMax, s.resilience + ' / ' + s.resilienceMax); meter('dis', s.disquiet, 10, s.disquiet + ' / 10'); meter('sku', s.skulduggery, 20, s.skulduggery + ' / 20'); meter('gra', s.grace, Math.max(25, s.grace), String(s.grace));
    $('fate').textContent = s.fate; $('tp').textContent = ''; $('tp').setAttribute('role', 'img'); $('tp').setAttribute('aria-label', s.tp + ' of ' + s.tpMax); for (var i = 0; i < s.tpMax; i++) el('span', null, 'pip' + (i < s.tp ? ' on' : ''), $('tp'));

    $('domainBtns').textContent = ''; CH.DOMAINS.forEach(function (n) {
      var d = c.dc[n], b = el('button', null, 'domain-tile ' + d.mode + (n === domain ? ' active' : ''), $('domainBtns')); b.type = 'button'; b.id = 'domain-' + n; b.setAttribute('aria-pressed', String(n === domain));
      el('span', cap(n), 'dn', b); el('span', d.value, 'dv', b); el('span', cap(d.mode), 'dm', b); b.addEventListener('click', function () { domain = n; SND.play('select'); paint(); $('domain-' + n).focus(); });
    });
    $('penalty').textContent = s.disquiet ? 'Disquiet takes ' + s.disquiet + ' from every roll.' : ''; $('pathSel').value = e.path; paintAction();

    $('tongueCard').hidden = !t;
    if (t) {
      $('tongueInfo').textContent = t.name + ' · costs ' + t.tp + ' Tongue Power.' + (s.burnout ? ' Burned out until you rest.' : ''); $('speakBtn').disabled = s.tp < t.tp; $('speakBtn').textContent = s.tp < t.tp ? 'Too little Tongue Power' : 'Speak';
      $('masterInfo').textContent = t.masterAbility.name + ': ' + t.masterAbility.text; $('masterBtn').disabled = s.masterUsed; $('masterBtn').textContent = s.masterUsed ? 'Used until you rest' : 'Use master ability';
    }
    var can = Math.min(s.skulduggery, s.grace); $('cleanseInfo').textContent = 'Each point of Grace clears 1 Skulduggery. Taints are permanent.' + (can ? ' You can clear ' + can + ' now.' : ''); $('cleanseBtn').disabled = !can; $('cleanseBtn').textContent = can ? 'Cleanse ' + can : 'Nothing to cleanse';
    $('fateBtn').disabled = s.fate < 1; $('playLink').href = HEXDIE + '#' + CH.toFragment(c); $('undoBtn').disabled = !e.undo.length;

    $('medals').textContent = ''; $('medals').setAttribute('role', 'img'); $('medals').setAttribute('aria-label', st.medals + (st.medals === 1 ? ' medal' : ' medals')); for (i = 0; i < Math.max(5, Math.min(st.medals, 25)); i++) el('i', null, i < st.medals ? 'won' : '', $('medals'));
    $('featInfo').textContent = s.feats + (s.feats === 1 ? ' Feat, ' : ' Feats, ') + st.medals + (st.medals === 1 ? ' medal. ' : ' medals. ') + (5 - s.feats % 5) + ' more for the next medal.';
    ladder($('light'), [['Standing', st.venerable], ['Virtues', st.virtues], ['Graces', st.graces], ['Grace earned in all', s.totalGrace]]);
    ladder($('shadow'), [['Standing', st.villainy], ['Vices', st.vices], ['Twisted Taints', s.taints], ['Skulduggery in all', s.totalSkulduggery]]);
    $('pouch').textContent = ''; Object.keys(s.pouch).forEach(function (k) { el('dt', nameOf(k), '', $('pouch')); el('dd', s.pouch[k] + (S.CAPS[k] ? ' / ' + S.CAPS[k] : ''), '', $('pouch')); });
    paintTech(); paintKeeps(); $('belowLink').href = HEXDIE + 'kuruzoga.html#' + CH.toFragment(c) + '&state=' + [Math.max(1, s.resilience), s.disquiet, s.fate].join('.');
    $('log').textContent = ''; e.log.forEach(function (l) { var li = el('li', l.m, '', $('log')); var d = new Date(l.t); if (l.t && !isNaN(d)) li.insertBefore(el('time', d.toLocaleString()), li.firstChild); });
    var ids = Object.keys(db.roster); $('rosterBox').hidden = ids.length < 2; $('roster').textContent = ''; ids.forEach(function (id) { var o = el('option', db.roster[id].character.name, '', $('roster')); o.value = id; }); $('roster').value = db.current;
  }

  // ---------------- technology: aetherix, devices and the Crystal Bank ----------------
  var axFor = null;
  function paintTech() {
    var e = me(), s = e.state, dc = e.character.dc.spiritual.value, b = AX.band(dc), ok = AX.canWork(e.path), P = s.pouch;
    $('axForm').hidden = !ok; $('axInfo').textContent = ok ? 'Your Spiritual DC of ' + dc + ' attunes you to hexagrams ' + b.from + ' to ' + b.to + '. Work a slab with a Spiritual check.' : (e.path === 'ganga' ? 'Gangas' : 'Doshis') + ' do not work with aetherix. They draw on the Aetherium directly.';
    if (axFor !== e.character.id + dc) { axFor = e.character.id + dc; $('axSlab').textContent = ''; AX.slabs(dc).forEach(function (h) { var o = el('option', h + ' · ' + AX.FREQ[h], '', $('axSlab')); o.value = h; }); $('axSlab').value = String(dc); }
    var box = $('devices'), own = S.devices(s).map(AX.device).filter(Boolean); box.textContent = ''; if (!own.length) el('p', 'None yet.', 'fine-left', box);
    own.forEach(function (d) {
      var r = el('div', null, 'device', box), t = el('div', null, '', r); el('b', d.name, '', t); el('span', d.purpose, '', t); var u = el('button', 'Power it: ' + d.use + ' Type ' + d.type, 'teal', r); u.type = 'button'; u.disabled = P['type' + d.type] < d.use; u.setAttribute('aria-label', 'Power the ' + d.name + ' for ' + d.use + ' Type ' + d.type + ' crystals');
      u.addEventListener('click', function () { var n = S.power(me().state, d); if (n.error) { notice(n.error + '.'); return; } commit(n, 'Powered the ' + d.name + ' for one ' + d.per + '. −' + d.use + ' Type ' + d.type + ' crystals.'); SND.play('fate'); });
    });
    paintDevice();
    $('bank').textContent = ''; [1, 2, 3, 4].forEach(function (k) {
      var n = S.deposit(s, k, AX.RATES[k]), r = el('div', null, 'device', $('bank')), t = el('div', null, '', r); el('b', 'Type ' + k + ': ' + P['type' + k], '', t); el('span', AX.RATES[k] + ' for 1 Fuddy', '', t);
      var u = el('button', n.error ? 'Deposit' : 'Deposit for ' + (n.pouch.inGameFuddy - P.inGameFuddy), 'gold', r); u.type = 'button'; u.disabled = !!n.error; u.setAttribute('aria-label', 'Deposit Type ' + k + ' crystals');
      u.addEventListener('click', function () { var was = me().state, now = S.deposit(was, k, AX.RATES[k]); if (now.error) return; commit(now, 'Deposited ' + (was.pouch['type' + k] - now.pouch['type' + k]) + ' Type ' + k + ' crystals for ' + (now.pouch.inGameFuddy - was.pouch.inGameFuddy) + ' in-game Fuddy.'); SND.play('fate'); });
    });
    el('p', 'In-game Fuddy: ' + P.inGameFuddy + ' / ' + S.CAPS.inGameFuddy, '', $('bank'));
  }
  function paintDevice() {
    var d = AX.device($('devSel').value), s = me().state, P = s.pouch, f = AX.fuddyPrice(d), own = S.devices(s).indexOf(d.name) >= 0;
    $('devText').textContent = d.text; ladder($('devCost'), [['Made for', d.purpose], ['To acquire', d.acquire + ' ' + d.crystal + ' (Type ' + d.type + ')'], ['To power', d.use + ' per ' + d.per], ['You hold', P['type' + d.type] + ' Type ' + d.type]]);
    $('devCrystals').hidden = d.acquire > S.CAPS['type' + d.type]; $('devCrystals').textContent = own ? 'Already yours' : 'Pay ' + d.acquire + ' crystals'; $('devCrystals').disabled = own || P['type' + d.type] < d.acquire;
    $('devFuddy').hidden = own && !$('devCrystals').hidden; $('devFuddy').textContent = own ? 'Already yours' : 'Pay ' + f + ' in-game Fuddy'; $('devFuddy').disabled = own || P.inGameFuddy < f;
  }
  function acquire(pay) {
    var d = AX.device($('devSel').value), f = AX.fuddyPrice(d), s = S.acquire(me().state, d, f, pay); if (s.error) { notice(s.error + '.'); return; }
    commit(s, 'Acquired the ' + d.name + ' for ' + (pay === 'fuddy' ? f + ' in-game Fuddy.' : d.acquire + ' Type ' + d.type + ' crystals.')); SND.play('legendary');
  }
  function workAetherix() {
    var e = me(), before = e.state; if (!AX.canWork(e.path)) return; domain = 'spiritual';
    var slab = +$('axSlab').value, work = $('axWork').value, r = check(), after = S.settle(before, r, r.input.dc, D.PRIZES[r.cast]).state, name = AX.WORKS.filter(function (w) { return w.id === work; })[0].name; notice('');
    commit(after, 'Aetherix, ' + name.toLowerCase() + ': ' + r.tierName + ', ' + (r.pass ? 'passed' : 'failed') + '.' + summary(before, after)); showResult(name, r, before, after, null, AX.tell(work, slab, r.pass, r.tier), 'pane-tech');
  }

  // ---------------- what came back from below, and the Salt Rite ----------------
  var rite = null;                                            // the rite in progress: never saved, so leaving the page changes nothing
  function takeOutcome(o) {
    var e = me(); if (!e || o.characterId !== e.character.id) { notice('That journey belongs to another Sentient.'); return; }
    var s = S.applyOutcome(e.state, o, G); if (s.error) { notice(s.error + '.'); return; }
    var what = { virgin: 'with a virgin crystal', ordinary: 'with ordinary crystals', none: 'with nothing' }[o.prize];
    if (!confirm('Add this journey to ' + e.character.name + '’s record? They came back ' + what + '.')) return;
    commit(s, 'Returned from the Guardian Below ' + what + '.' + summary(e.state, s)); tab(o.prize === 'virgin' ? 'rest' : 'honours'); SND.play(o.prize === 'virgin' ? 'legendary' : 'scene');
  }
  function paintKeeps() {
    var s = me().state, k = S.keeps(s), box = $('keeps'), any = k.ghosts.length || k.debts || k.forgot.length || k.rites.length; $('keepsCard').hidden = !any; box.textContent = '';
    k.rites.forEach(function (r) {
      var c = G.CRYSTALS[r.crystal], d = el('div', null, 'salt', box); el('b', c.name + (c.aka ? ', ' + c.aka : ''), '', d); el('small', r.by === 'black' ? 'The Black Rite, ' + G.NOXITE[r.noxite].name : r.by === 'beta' ? 'A stretched rite' : 'The Salt Rite', '', d);
      if (r.spat) el('p', 'You spat it out. You will never know.', '', d); else { if (r.gift) el('p', c.gift + '.', 'gift', d); else el('p', r.night ? 'You had its gift for one night, and you remember it.' : 'The gift did not hold.', '', d); if (r.shadow) el('p', c.shadow + '.', 'shade', d); if (r.by === 'black') el('p', G.NOXITE[r.noxite].text, 'shade', d); el('p', r.by === 'black' ? 'You gave nothing. Someone else did.' : 'It asked: ' + c.asks + '.', 'gave', d); }
      if (r.words) el('p', '“' + r.words + '”', 'gave', d);
    });
    if (k.forgot.length) el('p', 'Forgotten until you rest: ' + k.forgot.join(', ') + ' (−2).', '', box);
    if (k.debts) { el('p', 'Kuruzoga is owed ' + (k.debts > 1 ? k.debts + ' names.' : 'a name.') + ' Once for each, it may turn a Triumph into a Disaster.', '', box); btnIn(box, 'It calls the debt', 'danger', function () { commit(S.callDebt(me().state), 'Kuruzoga called a debt: a Triumph became a Disaster.'); SND.play('bolt'); }); }
    if (k.ghosts.length) { var t = el('details', null, 'secret', box); el('summary', 'Private: for this player only', '', t); k.ghosts.forEach(function (g) { var x = G.GHOSTS[g]; el('b', x.name + ', ' + x.who, '', t); el('p', x.gift, '', t); el('p', x.burden, '', t); }); }
    paintPale();
  }
  function btnIn(box, text, cls, f) { var b = el('button', text, cls, box); b.type = 'button'; b.addEventListener('click', f); return b; }
  function field(box, label, node) { var g = el('div', null, 'input-group', box), l = el('label', label, '', g); node.id = 'f' + label.replace(/\W/g, ''); l.htmlFor = node.id; g.appendChild(node); return node; }
  function select(options) { var n = el('select'); options.forEach(function (o) { var p = el('option', o[1], '', n); p.value = o[0]; }); return n; }
  var tasteOf = function (c) { return c.name + (c.aka ? ', the ' + c.aka : ''); };
  function paintPale() {
    var s = me().state, k = S.keeps(s), box = $('pale'); $('paleCard').hidden = !k.pale.length && !rite; if (rite && rite.who !== me().character.id) rite = null; if (rite) return; box.textContent = ''; if (!k.pale.length) { $('paleCard').hidden = true; return; }
    var n = k.rites.length + 1; el('p', 'You hold ' + (k.pale.length > 1 ? k.pale.length + ' virgin crystals' : 'a virgin crystal') + ', wrapped in your own wool. Nobody knows which kind. Your mouth is watering.', '', box);
    btnIn(box, n === 1 ? 'The Salt Rite' : 'Stretch for another rite', 'gold', prepare).id = 'riteBtn';
    if (n === 1) btnIn(box, 'The Black Rite', 'danger', black).id = 'blackBtn';
    btnIn(box, 'Crush it for one Triumph', 'quiet', function () { if (!confirm('Spend it? One check becomes a pass with a Triumph. The crystal is gone.')) return; commit(S.dropPale(me().state), 'Crushed a virgin crystal: one check became a pass with a Triumph. It tasted of nothing.'); SND.play('triumph'); }).id = 'crushBtn';
    btnIn(box, 'Light has touched it', 'quiet', function () { if (!confirm('Is it spoiled? It becomes one ordinary Type 4 crystal.')) return; commit(S.dropPale(me().state, true), 'Light touched a virgin crystal. It is an ordinary Type 4 crystal now.'); }).id = 'lightBtn';
  }
  function leave(box) { btnIn(box, 'Not yet', 'quiet', function () { rite = null; paintPale(); }); }
  function whichCrystal(p, box) { if (p.known !== undefined) { el('p', 'You have tasted this one before. It is ' + tasteOf(G.CRYSTALS[p.known]) + '.', '', box); return null; }                            // how the crystal was won decides how it is known
    var all = [['', 'Cast for it']].concat(G.CRYSTALS.map(function (c) { return [String(c.id), c.name + ': ' + c.gift]; }));
    if (p.way === 'plead') { all[0][1] = 'Choose for their need'; return field(box, 'For the Game Master', select(all)); } return null;
  }
  function castCrystal(p, pick) { if (p.known !== undefined) return p.known; if (pick && pick.value !== '') return +pick.value; var from = p.kind && G.KINDS[p.kind] ? G.KINDS[p.kind].from : 1, hex = from - 1 + H.randint(rng, p.kind ? 16 : 64); return G.crystalFor(hex).id; }
  function prepare() {
    var k = S.keeps(me().state), n = k.rites.length + 1, sh = G.share(n), box = $('pale'); rite = { who: me().character.id, n: n }; box.textContent = '';
    if (n > 1) { el('p', 'There is room in one life for one rite. Nox-Resin Beta makes more, and it costs.', '', box); ladder(el('div', null, '', box), [['This would be rite', n], ['After a pass, the gift holds on', sh.on === sh.die ? 'a ' + sh.on + ' on a d' + sh.die : sh.on + ' or more on a d' + sh.die], ['The shadow', 'comes unless the salt stays silent'], ['Skulduggery', '+' + G.stain(n)]]); }
    el('p', 'Nine nights of the Veil Moon:', 'gap', box); var ol = el('ol', null, 'rite', box);
    (n > 1 ? ['Work the resin with the grease of your own wool, and rub it into your brow.'] : []).concat(['Shear your own fleece and wrap the crystal. No other hand may touch it.', 'Tell your flock the thing you have never told them.', 'Bind your eyes. No flame, no lamp, no device.', 'On the ninth night, kneel. The flock circles you and hums one low note.']).forEach(function (t) { el('li', t, '', ol); });
    var w = field(box, 'One true sentence', el('textarea')); w.maxLength = 200; w.rows = 2; w.placeholder = 'What you want, and who it is for';
    var wit = field(box, 'Who is in the circle', select([['1', 'At least one witness'], ['0', 'Nobody: −2 to the check']])), pick = whichCrystal(k.pale[0], box);
    btnIn(box, 'Taste', 'gold', function () {
      if (!w.value.trim()) { notice('Say one true sentence first.'); return; } notice(''); rite.words = w.value.trim(); rite.alone = wit.value === '0'; rite.crystal = castCrystal(k.pale[0], pick); taste();
    }).id = 'tasteBtn'; leave(box);
  }
  function taste() {
    var c = G.CRYSTALS[rite.crystal], box = $('pale'), d = G.KINDS[c.kind]; box.textContent = ''; SND.play('oraclize'); el('p', 'The salt opens. It is ' + tasteOf(c) + '.', 'aloud', box); el('p', c.gift + '.', 'gift', box); el('p', 'It asks: ' + c.asks + '.', '', box);
    btnIn(box, 'Give it, and make the ' + d.domain + ' check', 'gold', function () { domain = d.domain; var mod = (parseInt($('modIn').value, 10) || 0) - me().state.disquiet - (rite.alone ? 2 : 0); rolled(H.rollCheck(rng, { die: +$('dieSel').value, mod: mod, dc: me().character.dc[d.domain].value }), 0); }).id = 'giveBtn';
    btnIn(box, 'Spit it out', 'danger', function () { if (!confirm('The crystal is lost, and so is this rite. Spit it out?')) return; var x = S.saltRite(me().state, { crystal: rite.crystal, spat: true, words: rite.words }, G); rite = null; commit(x.state, 'Spat out the salt. It was ' + tasteOf(c) + '.'); }).id = 'spitBtn';
  }
  function rolled(r, used) {
    var box = $('pale'), s = me().state; box.textContent = ''; SND.play(SND.forRoll(r)); window.AuldEweHaptic(r.tier === 'T' ? [60, 40, 140] : [220]);
    el('p', r.tierName + ', ' + (r.pass ? 'passed' : 'failed') + '. Hexagram ' + r.cast + ', ' + D.NAMES[r.cast] + '; d' + r.die + ', ' + (r.bolted ? 'the Bolt' : r.roll) + '.', 'aloud', box);
    if (r.tier === 'D' && s.fate - used > 0 && used < 2) btnIn(box, 'Spend a Fate Point: +1 to the die', 'quiet', function () { var x = H.mitigateDisaster(r, H.newFate(1), 1); rolled(x.result, used + 1); }).id = 'riteFate';
    btnIn(box, 'Let the salt answer', 'gold', function () { answer(r, used); }).id = 'answerBtn';
  }
  function answer(r, used) {
    var before = me().state, s = used ? S.spendFate(before, used) : before, sh = G.share(rite.n), roll = sh && r.pass ? H.randint(rng, sh.die) : 0, c = G.CRYSTALS[rite.crystal], x = S.saltRite(s, { crystal: rite.crystal, r: r, roll: roll, words: rite.words }, G), v = x.result;
    var t = v.silent ? 'The salt is silent. The crystal is not spent; try again next Veil Moon.' : v.gift ? 'The gift is yours' + (v.shadow ? ', and so is its shadow.' : ', whole.') : v.night ? 'You have the gift for one night' + (v.shadow ? ', and its shadow for good.' : ', and the memory of it for ever.') : 'The gift does not hold' + (v.shadow ? '. The shadow does.' : '.');
    rite = null; commit(x.state, 'The ' + (x.n > 1 ? 'stretched ' : '') + 'Salt Rite, ' + tasteOf(c) + ': ' + t + (roll ? ' Share die: ' + roll + '.' : '') + summary(before, x.state)); notice(t + (roll ? ' The share die showed ' + roll + '; it needed ' + sh.on + '.' : '')); SND.play(v.gift ? 'legendary' : v.silent ? 'scene' : 'disaster'); if (!v.silent) tab('honours');
  }
  function black() {
    var k = S.keeps(me().state), box = $('pale'); rite = { who: me().character.id, n: 1 }; box.textContent = '';
    el('p', 'Steep the crystal in noxite and the salt turns black. It always works. Someone who never agreed pays. You gain a Twisted Taint, and no rite after this one.', '', box);
    var nx = field(box, 'Noxite', select(Object.keys(G.NOXITE).map(function (n) { return [n, G.NOXITE[n].name]; }))), w = field(box, 'What you want', el('textarea')), pick = whichCrystal(k.pale[0], box); w.maxLength = 200; w.rows = 2; el('p', G.NOXITE.alpha.text, '', box).id = 'nxText'; nx.addEventListener('change', function () { $('nxText').textContent = G.NOXITE[nx.value].text; });
    btnIn(box, 'Take the black salt', 'danger', function () { if (!confirm('This cannot be a Salt Rite afterwards. Take it?')) return; var before = me().state, id = castCrystal(k.pale[0], pick), s = S.blackRite(before, { crystal: id, noxite: nx.value, words: w.value.trim() }, G); rite = null; if (s.error) { notice(s.error + '.'); paintPale(); return; } commit(s, 'The Black Rite, ' + tasteOf(G.CRYSTALS[id]) + '.' + summary(before, s)); SND.play('disaster'); tab('honours'); }).id = 'blackGo'; leave(box);
  }

  // ---------------- actions ----------------
  var WHEN = { triumph: 'On a Triumph', conflict: 'On a Conflict', disaster: 'On a Disaster', always: 'Always' }, WHO = { self: 'you', foe: 'your foe', allies: 'your allies' };
  function amountText(a) { return String(a); }
  function paintAction() {
    var a = A.ACTIONS[+$('actSel').value], box = $('actInfo'); box.textContent = ''; if (!a) return;
    a.effects.forEach(function (x) { var li = el('li', WHEN[x.when] + ', ' + WHO[x.target] + (x.target === 'foe' ? ' ' + (x.dir === 'gain' ? 'gains ' : 'loses ') : ' ' + x.dir + ' ') + amountText(x.amount) + ' ' + nameOf(x.resource) + (x.condition ? ' (' + cap(x.condition) + ' only)' : '') + '.', '', box); li.style.setProperty('--c', RES[x.resource][1]); });
    if (a.note) el('li', a.note, 'note', box); if (!a.effects.length && !a.note) el('li', 'No lasting effect: the table decides what it does.', 'note', box);
  }
  function rollAmount(x) { var p = A.parseAmount(x.amount), n = p.n; if (p.faces) { n = 0; for (var i = 0; i < p.n; i++) n += H.randint(rng, p.faces); } return n; }
  function check() {
    var c = me().character, mod = parseInt($('modIn').value, 10) || 0;
    return H.rollCheck(rng, { die: +$('dieSel').value, mod: mod - me().state.disquiet, dc: c.dc[domain].value });
  }
  function listChanges(before, after) {
    var out = []; [['resilience'], ['disquiet'], ['skulduggery'], ['grace'], ['fate'], ['tp']].forEach(function (k) { var d = after[k[0]] - before[k[0]]; if (k[0] === 'skulduggery') d = after.totalSkulduggery - before.totalSkulduggery || d; if (d) out.push([k[0], (d > 0 ? '+' : '−') + Math.abs(d) + ' ' + nameOf(k[0])]); });
    if (after.taints > before.taints) out.push(['skulduggery', 'A Twisted Taint settles on you']);
    Object.keys(after.pouch).forEach(function (k) { var d = after.pouch[k] - before.pouch[k]; if (d) out.push([null, (d > 0 ? '+' : '−') + Math.abs(d) + ' ' + nameOf(k)]); });
    return out;
  }
  function showResult(title, r, before, after, outgoing, extra, pane) {
    var b = $('result'); $(pane || 'pane-act').appendChild(b); b.textContent = ''; b.className = 'tier-' + r.tier + ' ' + (r.pass ? 'pass' : 'fail'); void b.offsetWidth; b.classList.add('reveal');
    var face = portrait(me().character, after); b.appendChild(face); react(face, r, after);
    el('h3', title + ': ' + r.tierName, '', b); el('p', (r.pass ? 'Passed' : 'Failed') + ' the ' + domain + ' check. ' + r.join.name + '.', '', b);
    var strip = el('div', null, 'stat-strip', b), push = r.bolted ? -r.die : r.roll, mod = r.input.mod;
    [['HEXAGRAM', r.cast, D.NAMES[r.cast], ''], ['D' + r.die, r.bolted ? 'BOLT' : r.roll, mod ? (mod > 0 ? '+' : '−') + Math.abs(mod) + ' modifier' : '', ''], ['TOTAL', r.mode === 'over' ? r.castAdj + push + mod : r.input.dc + push + mod, r.mode === 'over' ? 'need ≥ ' + r.input.dc : 'cast ≤ this', r.pass ? 'pass' : 'fail']].forEach(function (x) { var q = el('div', null, 'stat ' + x[3], strip); el('span', x[0], 'k', q); el('span', String(x[1]), 'v', q); if (x[2]) el('span', x[2], 's', q); });
    if (r.pulled) el('p', 'The Ovine Pull dragged this check the other way.', 'jinx', b); if (extra) el('p', extra, 'jinx', b);
    var ch = listChanges(before, after), ul = el('ul', null, 'fx', b); if (!ch.length) el('li', 'Nothing changes for you.', 'note', ul); ch.forEach(function (x) { var li = el('li', x[1], '', ul); if (x[0]) li.style.setProperty('--c', RES[x[0]][1]); });
    if (outgoing && outgoing.length) { var p = el('div', null, 'tell', b); el('b', 'Tell the table', '', p); outgoing.forEach(function (o) { el('div', (o.target === 'foe' ? 'Your foe ' + (o.dir === 'gain' ? 'gains ' : 'loses ') : 'Your allies ' + o.dir + ' ') + o.amount + ' ' + nameOf(o.resource) + '.', '', p); }); }
    if (r.pass && r.tier === 'T') { var f = el('button', 'Record this as a Legendary Feat', 'gold gap', b); f.type = 'button'; f.addEventListener('click', function () { f.remove(); feat(); }); }
    SND.play(SND.forRoll(r)); window.AuldEweHaptic(r.tier === 'T' ? [60, 40, 140] : r.tier === 'D' ? [220] : [90]); if (b.scrollIntoView) b.scrollIntoView({ block: 'start' });
  }
  var summary = function (before, after) { var c = listChanges(before, after).map(function (x) { return x[1]; }); return c.length ? ' ' + c.join(', ') + '.' : ''; };

  function act() {
    var e = me(), a = A.ACTIONS[+$('actSel').value], before = e.state, r = check();
    var o = S.perform(before, a.effects, r.tier, e.path, rollAmount); if (o.error) { notice(a.name + ' was not performed: ' + o.error + '.'); return; }
    var after = S.settle(o.state, r, r.input.dc, D.PRIZES[r.cast]).state; notice('');
    commit(after, a.name + ': ' + r.tierName + ', ' + (r.pass ? 'passed' : 'failed') + '.' + summary(before, after)); showResult(a.name, r, before, after, o.outgoing, o.broken ? 'Your Resilience is broken.' : '');
  }
  function speak() {
    var e = me(), t = TG.find(e.state.tongue), before = e.state, s = S.speak(before, t.tp); if (s.error) { notice(s.error + '.'); return; }
    var r = check(), after = S.settle(S.afterSpeaking(s, r.tier), r, r.input.dc, D.PRIZES[r.cast]).state; notice('');
    commit(after, 'Spoke the ' + t.name + ': ' + r.tierName + ', ' + (r.pass ? 'passed' : 'failed') + '.' + summary(before, after)); showResult(t.name, r, before, after, null, r.tier === 'D' ? 'Your Tongue burns out until you rest.' : '');
  }
  function feat() { var s = S.awardFeat(me().state), m = S.standing(s).medals > S.standing(me().state).medals; commit(s, m ? 'A Legendary Feat, and a new medal.' : 'A Legendary Feat is recorded.'); SND.play('legendary'); }
  function tab(name) { ['act', 'rest', 'tech', 'table', 'honours'].forEach(function (n) { var on = n === name; $('pane-' + n).hidden = !on; $('tab-' + n).classList.toggle('active', on); $('tab-' + n).setAttribute('aria-selected', String(on)); }); }

  function wire() {
    SND.only(SND.NAMES.filter(function (n) { return ['forge', 'override', 'shake', 'charged'].indexOf(n) < 0; })); SND.button($('soundBtn'));
    [['head', 'Head combat'], ['melee', 'Melee'], ['armed', 'Armed']].forEach(function (p) { [['offense', 'attack'], ['defense', 'defend']].forEach(function (q) { var g = document.createElement('optgroup'); g.label = p[1] + ', ' + q[1]; A.ACTIONS.forEach(function (a, i) { if (a.phase === p[0] && a.side === q[0]) { var o = el('option', a.name, '', g); o.value = i; } }); $('actSel').appendChild(g); }); });
    var on = function (id, ev, f) { $(id).addEventListener(ev, f); };
    on('fileIn', 'change', function () { readFile(this); }); on('fileIn2', 'change', function () { readFile(this); });
    on('sampleBtn', 'click', function () { var s = SAMPLE(); if (s) bring(s); });
    on('actSel', 'change', paintAction); on('pathSel', 'change', function () { me().path = this.value; save(); paintTech(); }); on('actBtn', 'click', act); on('speakBtn', 'click', speak);
    on('masterBtn', 'click', function () { var s = S.useMaster(me().state), t = TG.find(me().state.tongue); if (s.error) { notice(s.error + '.'); return; } commit(s, t.masterAbility.name + ' is used: ' + t.masterAbility.text); SND.play('oraclize'); });
    on('restBtn', 'click', function () { commit(S.longRest(me().state), 'A long rest.'); SND.play('scene'); }); on('cleanseBtn', 'click', function () { var r = S.cleanse(me().state, 9999); commit(r.state, 'Atoned: ' + r.cleansed + ' Skulduggery cleansed with Grace.'); SND.play('fate'); });
    on('gmBtn', 'click', function () {
      var n = parseInt($('gmAmt').value, 10), res = $('gmRes').value, dir = $('gmDir').value; if (!(n >= 1 && n <= 200)) { notice('Enter an amount from 1 to 200.'); return; } notice('');
      var before = me().state, after = S.inflict(before, res, dir, n); commit(after, (dir === 'gain' ? 'Gained ' : 'Lost ') + n + ' ' + nameOf(res) + '.' + (after.taints > before.taints ? ' A Twisted Taint settles.' : '') + (after.resilience === 0 && before.resilience > 0 ? ' Resilience is broken.' : ''));
      var bad = (res === 'disquiet' || res === 'skulduggery') === (dir === 'gain'), face = $('portrait').firstChild;
      react(face, { tier: bad ? 'D' : 'T' }, after); setTimeout(function () { if ($('portrait').firstChild === face && me()) { $('portrait').textContent = ''; $('portrait').appendChild(portrait(me().character, me().state)); } }, 900);      // the blow passes; the condition stays
      SND.play(bad ? 'disaster' : 'fate'); window.scrollTo(0, 0);
    });
    on('fateBtn', 'click', function () { var b = me().state, s = S.spendFate(b, 1); if (s.error) { notice(s.error + '.'); return; } commit(s, 'Spent a Fate Point.' + (s.totalSkulduggery > b.totalSkulduggery ? ' It cost 1 Skulduggery.' : '')); SND.play('fate'); });
    on('featBtn', 'click', feat); on('undoBtn', 'click', function () { var e = me(); if (!e.undo.length) return; e.state = e.undo.pop(); e.log.unshift({ t: Date.now(), m: 'Undid the last change.' }); $('result').textContent = ''; $('result').className = ''; save(); paint(); });
    on('roster', 'change', function () { db.current = this.value; $('result').textContent = ''; $('result').className = ''; save(); paint(); window.scrollTo(0, 0); });
    on('removeBtn', 'click', function () { var c = me().character; if (!confirm('Remove ' + c.name + ' and their record from this browser? Save a backup first if you may want them again.')) return; delete db.roster[db.current]; db.current = Object.keys(db.roster)[0] || null; $('result').textContent = ''; save(); tab('act'); paint(); window.scrollTo(0, 0); });
    on('backupBtn', 'click', function () {
      var e = me(), o = { schema: 'auld-ewe.sentient', version: 1, savedAt: new Date().toISOString(), character: e.character, state: e.state, log: e.log, path: e.path };
      var a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' })); a.download = 'sentient-' + e.character.name.replace(/[^A-Za-z0-9_-]+/g, '_') + '.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    });
    AX.WORKS.forEach(function (w) { var o = el('option', w.name, '', $('axWork')); o.value = w.id; });
    var kinds = {}; AX.DEVICES.forEach(function (d) { if (!kinds[d.kind]) { kinds[d.kind] = el('optgroup', null, '', $('devSel')); kinds[d.kind].label = d.kind; } var o = el('option', d.name + ' · ' + d.purpose, '', kinds[d.kind]); o.value = d.name; });
    on('axBtn', 'click', workAetherix); on('devSel', 'change', paintDevice); on('devCrystals', 'click', function () { acquire('crystals'); }); on('devFuddy', 'click', function () { acquire('fuddy'); });
    ['act', 'rest', 'tech', 'table', 'honours'].forEach(function (n) { on('tab-' + n, 'click', function () { SND.play('select'); tab(n); }); });
  }
  var SAMPLE = function () { return window.HubSample ? JSON.parse(JSON.stringify(window.HubSample)) : null; };

  wire(); load();
  // A Character can arrive from the Forge in the address (never sent to a server). It is cleared afterwards so a refresh does not load it again.
  var sent = CH.fromFragment(location.hash), back = G.fromFragment(location.hash); if (sent) { var came = bring(sent); if (came && back) takeOutcome(back); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
  if (me()) $('dieSel').value = String(me().character.dieTier); paint();
})();
