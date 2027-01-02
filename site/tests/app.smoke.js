// End-to-end test of the browser app. Needs jsdom (npm i -D jsdom). Run: node tests/app.smoke.js
const { JSDOM, VirtualConsole } = require('jsdom'), path = require('path'), fs = require('fs'), app = path.join(__dirname, '../app');
const S = require('../app/engine/hubstate.js'), C = require('../app/engine/character.js'), errors = []; let bad = 0;
const ok = (n, c, x) => { if (!c) bad++; console.log((c ? 'PASS  ' : 'FAIL  ') + n + (x === undefined ? '' : '  ' + x)); };
const sample = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(app, 'engine/sample.js'), 'utf8'))(w); return w.HubSample; })();
function load(mem = {}, hash = '', confirmAs = true) {
  const vc = new VirtualConsole(); vc.on('jsdomError', e => { if (!/Could not load|Not implemented/.test(String(e.message))) errors.push(e.message); });
  return JSDOM.fromFile(path.join(app, 'index.html'), { url: 'file://' + path.join(app, 'index.html') + hash, runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) {
    w.confirm = () => confirmAs; w.scrollTo = () => {}; w.crypto = require('crypto').webcrypto; w.__mem = mem; w.__blobs = []; w.Blob = function (p) { this.t = p.join(''); }; w.URL.createObjectURL = b => { w.__blobs.push(b.t); return 'blob:x'; }; w.URL.revokeObjectURL = () => {};
    Object.defineProperty(w, 'localStorage', { value: { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } } });
  } }).then(d => new Promise(r => d.window.addEventListener('load', () => setTimeout(() => r(d.window), 60))));
}
const file = async (w, id, text) => { const i = w.document.getElementById(id); Object.defineProperty(i, 'files', { value: [new w.File([text], 'x.json')], configurable: true }); i.dispatchEvent(new w.Event('change')); await new Promise(r => setTimeout(r, 60)); };
(async () => {
  let w = await load(), $ = id => w.document.getElementById(id), cur = () => { const d = JSON.parse(w.__mem['sentientHub.v1']); return d.roster[d.current]; }, set = (id, v) => { $(id).value = v; $(id).dispatchEvent(new w.Event('change')); };
  ok('starts on the welcome screen', !$('welcome').hidden && $('hub').hidden);
  await file(w, 'fileIn', '{"nope":1}'); ok('a wrong file is refused with a reason', /not a usable Sentient/.test($('notice').textContent) && $('hub').hidden);
  await file(w, 'fileIn', 'not json'); ok('broken JSON is refused', /not valid JSON/.test($('notice').textContent));
  const evil = JSON.parse(JSON.stringify(sample)); evil.name = '<img src=x onerror=window.__pwn=1>'; await file(w, 'fileIn', JSON.stringify(evil)); ok('a name is shown as text, never run as code', !w.__pwn && !$('name').querySelector('img') && !$('log').querySelector('img'));
  w = await load({}, '#' + C.toFragment(sample)); ok('a Sentient arrives from the Forge link', $('name').textContent === sample.name && cur().state.resilienceMax === 20 + 4 * sample.attributes.Will);
  let good = true, tiers = new Set(), outgoing = 0, refused = 0, steps = 0;
  for (let i = 0; i < 400; i++) {
    const b = cur().state, a = i % 60; set('actSel', String(a)); set('pathSel', ['none', 'ganga', 'doshi'][i % 3]); if (i % 7 === 0) $('domain-' + C.DOMAINS[i % 4]).click(); $('actBtn').click(); const s = cur().state;
    if ($('notice').textContent) { refused++; if (JSON.stringify(b) !== JSON.stringify(s)) good = false; } else { steps++; if (s.checks !== b.checks + 1 || !S.valid(s)) good = false; tiers.add($('result').className.match(/tier-(.)/)[1]); if ($('result').querySelector('.tell')) outgoing++; }
    if (!$('meters').textContent.includes(s.resilience + ' / ' + s.resilienceMax) || $('fate').textContent !== String(s.fate)) good = false; if (i % 25 === 24) $('restBtn').click();
  }
  ok('400 actions: always a valid record, and the screen shows it', good && tiers.size === 3 && outgoing > 20, steps + ' played, ' + refused + ' refused, ' + outgoing + ' with effects for the table');
  const before = JSON.stringify(cur().state); $('featBtn').click(); $('undoBtn').click(); ok('undo restores the record exactly', JSON.stringify(cur().state) === before);
  const gm = (r, d, n) => { set('gmRes', r); set('gmDir', d); $('gmAmt').value = n; $('gmBtn').click(); }, p = () => $('portrait').firstChild, v = k => +p().style.getPropertyValue('--' + k);
  $('restBtn').click(); ok('rested: no wound or haunting on the portrait', v('hurt') === 0 && v('haunt') === 0 && /Unbowed/.test($('words').textContent) && /Calm/.test($('words').textContent));
  gm('resilience', 'lose', cur().state.resilienceMax - 2); gm('disquiet', 'gain', 8); ok('wounds and Disquiet show on the portrait and in words', v('hurt') > 0.9 && v('haunt') === 0.8 && p().classList.contains('low') && /Barely standing/.test($('words').textContent) && /Haunted/.test($('words').textContent), p().getAttribute('aria-label'));
  ok('Disquiet warns about the penalty', /takes 8 from every roll/.test($('penalty').textContent)); const tb = cur().state.taints; gm('skulduggery', 'gain', 20); ok('20 Skulduggery leaves a Taint mark', cur().state.taints === tb + 1 && p().querySelectorAll('.taints b').length === Math.min(10, tb + 1));
  gm('grace', 'gain', 0); ok('a bad amount is refused', /1 to 200/.test($('notice').textContent));
  gm('tp', 'lose', 6); ok('no Tongue Power: speaking is off', $('speakBtn').disabled); $('restBtn').click(); $('speakBtn').click(); ok('speaking costs Tongue Power', cur().state.tp === 6 - 2, sample.tribe.tongue);
  $('masterBtn').click(); ok('the master ability is once per rest', $('masterBtn').disabled); $('restBtn').click(); ok('rest readies it', !$('masterBtn').disabled);
  for (let i = 0; i < 5 - cur().state.feats % 5; i += 0) { $('featBtn').click(); if (cur().state.feats % 5 === 0) break; } ok('five Feats make a medal', $('medals').querySelectorAll('.won').length === Math.min(25, S.standing(cur().state).medals) && S.standing(cur().state).medals > 0);
  { const X = require('../app/engine/aetherix.js'), sp = sample.dc.spiritual.value; set('pathSel', 'ganga'); ok('a Ganga cannot work aetherix', $('axForm').hidden && /do not work with aetherix/.test($('axInfo').textContent)); set('pathSel', 'none');
    ok('others see the 16 slabs of their band', !$('axForm').hidden && $('axSlab').options.length === 16 && +$('axSlab').value === sp);
    let fine = true; for (let i = 0; i < 60; i++) { const b = cur().state.checks; $('axBtn').click(); if (cur().state.checks !== b + 1 || !S.valid(cur().state) || $('result').parentNode.id !== 'pane-tech' || !/Spiritual|spiritual/.test($('result').textContent)) fine = false; } ok('60 aetherix checks are recorded on the Tech tab', fine);
    gm('disquiet', 'lose', 10); const fill = o => { const r = w.localStorage.getItem('sentientHub.v1'), j = JSON.parse(r); Object.assign(j.roster[j.current].state.pouch, o); return JSON.stringify(j); };
    w = await load({ 'sentientHub.v1': fill({ type1: 45, type2: 0, type3: 0, type4: 3, inGameFuddy: 0 }) });
    set('devSel', 'Aetheric Compass'); ok('the compass costs 20 crystals or 1 Fuddy', /20/.test($('devCrystals').textContent) && !$('devCrystals').disabled && $('devFuddy').disabled); $('devCrystals').click();
    ok('buying takes the crystals once', cur().state.pouch.type1 === 25 && cur().state.devices.join() === 'Aetheric Compass' && $('devCrystals').disabled); $('devices').querySelector('button').click(); ok('powering it takes 1 more', cur().state.pouch.type1 === 24);
    const bank = $('bank').querySelectorAll('button'); ok('the bank only takes whole lots', bank[1].disabled && !bank[0].disabled); bank[0].click(); ok('20 Type 1 make 1 Fuddy', cur().state.pouch.type1 === 4 && cur().state.pouch.inGameFuddy === 1); $('bank').querySelectorAll('button')[3].click(); ok('2 Type 4 make 1 Fuddy', cur().state.pouch.type4 === 1 && cur().state.pouch.inGameFuddy === 2);
    $('undoBtn').click(); ok('a deposit can be undone', cur().state.pouch.type4 === 3); const full = S.deposit(Object.assign({}, cur().state, { pouch: Object.assign({}, cur().state.pouch, { type4: 20, inGameFuddy: 19 }) }), 4, 2); ok('the 20 Fuddy cap never wastes crystals', full.pouch.type4 === 18 && full.pouch.inGameFuddy === 20); }
  $('backupBtn').click(); const backup = w.__blobs[0], saved = JSON.stringify(cur().state), mem = w.__mem;
  w = await load(mem); ok('a reload keeps everything', JSON.stringify(cur().state) === saved && $('name').textContent === sample.name);
  w = await load({}); await file(w, 'fileIn', backup); ok('a backup restores on another device', JSON.stringify(cur().state) === saved);
  const broken = JSON.parse(backup); broken.state.resilience = 999; await file(w, 'fileIn2', JSON.stringify(broken)); ok('a damaged backup changes nothing', /damaged/.test($('notice').textContent) && JSON.stringify(cur().state) === saved);
  const second = JSON.parse(JSON.stringify(sample)); second.id = 'f'.repeat(32); second.name = 'Second'; await file(w, 'fileIn2', JSON.stringify(second)); ok('two Sentients can be switched', $('roster').options.length === 2 && $('name').textContent === 'Second'); set('roster', sample.id); ok('switching brings back the first record', JSON.stringify(cur().state) === saved);
  ok('Hex & Die link carries the Character', C.validateCharacter(C.fromFragment($('playLink').href)).ok); $('removeBtn').click(); $('removeBtn').click(); ok('removing the last one returns to welcome', !$('welcome').hidden);
  w = await load({ 'sentientHub.v1': '{"roster":{"x":{"state":1}}}' }); ok('a corrupt save does not break the page', !$('welcome').hidden);
  for (const t of S.VILLAINY) void t; const A = require('../app/engine/avatars.js'), snd = ['select', 'triumph', 'legendary', 'conflict', 'disaster', 'bolt', 'fate', 'oraclize', 'scene'];
  ok('every portrait and sound exists', Object.values(A.ART).every(f => fs.existsSync(path.join(app, 'assets/avatars', f + '.webp'))) && snd.every(f => fs.existsSync(path.join(app, 'assets/sounds', f + '.mp3'))));
  ok('no page errors', !errors.length, errors.slice(0, 2).join(' | ')); process.exit(bad ? 1 : 0);
})();
