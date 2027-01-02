/* hubstate.js: one Sentient's state and every rule that changes it, for the browser.
   A port of the canister's Vitals.mo, Progression.mo, Effects.mo, Economy.rewardsFor and Sentient.mo. Every function is pure: it returns a new
   state, or { error }. tests/AppParity.mo replays thousands of these steps through the Motoko code and compares every field.
   The same placeholders apply: Resilience 20 + 4 x Will, Disquiet cap 10 at -1 each, Tongue Power 6. */
(function (root) {
  'use strict';
  var P = { RES_BASE: 20, RES_PER_WILL: 4, DISQUIET_MAX: 10, TP_MAX: 6, SKUL_MAX: 20, TAINTS_FOR_VICE: 5, MAX_VICES: 4, GRACE_STEP: 25, GRACES_FOR_VIRTUE: 4, MAX_VIRTUES: 5,
    FEATS_FOR_MEDAL: 5, MEDALS_FOR_SKILL: 5, SKILLS_FOR_VENERABLE: 5, MAX_LEVEL: 7, GRACE_PER_GRANT: 3, START_FATE: 3 };
  var CAPS = { type1: 100, type2: 80, type3: 50, type4: 20, inGameFuddy: 20 };
  var VILLAINY = ['None', 'Skulduggerous', 'Duplicitous', 'Treacherous', 'Malevolent', 'Tyrannical', 'Diabolical', 'Abyssal'];
  var VENERABLE = ['None', 'Respected', 'Revered', 'Exalted', 'Sanctified', 'Hallowed', 'Transcendent', 'Divine'];
  var div = function (a, b) { return Math.floor(a / b); };
  function copy(s) { return JSON.parse(JSON.stringify(s)); }

  function create(will, tongue, fatePoints) {
    var m = P.RES_BASE + P.RES_PER_WILL * will;
    return { resilience: m, resilienceMax: m, disquiet: 0, tp: P.TP_MAX, tpMax: P.TP_MAX, tongue: tongue || null, masterUsed: false, burnout: false,
      skulduggery: 0, taints: 0, totalSkulduggery: 0, grace: 0, totalGrace: 0, fate: fatePoints === undefined ? P.START_FATE : fatePoints, fateSpent: 0, feats: 0, held: [], checks: 0,
      pouch: { legendary: 0, volitional: 0, ovine: 0, type1: 0, type2: 0, type3: 0, type4: 0, inGameFuddy: 0 } };
  }

  // ---- single changes. They edit the copy they are given.
  function addSkul(s, n) { var m = s.skulduggery + n; s.skulduggery = m % P.SKUL_MAX; s.taints += div(m, P.SKUL_MAX); s.totalSkulduggery += n; }
  function payFate(s, n) { if (s.fate < n) return 'Not enough Fate Points'; var owed = div(s.fateSpent + n, 2) - div(s.fateSpent, 2); s.fate -= n; s.fateSpent += n; addSkul(s, owed); return ''; }
  function change(s, res, dir, n) {
    var up = dir === 'gain';
    if (res === 'skulduggery') { if (up) addSkul(s, n); else s.skulduggery = Math.max(0, s.skulduggery - n); }         // Taints are permanent
    else if (res === 'grace') { if (up) { s.grace += n; s.totalGrace += n; } else s.grace = Math.max(0, s.grace - n); }
    else if (res === 'resilience') s.resilience = up ? Math.min(s.resilienceMax, s.resilience + n) : Math.max(0, s.resilience - n);
    else if (res === 'disquiet') s.disquiet = up ? Math.min(P.DISQUIET_MAX, s.disquiet + n) : Math.max(0, s.disquiet - n);
    else if (res === 'tp') s.tp = up ? Math.min(s.tpMax, s.tp + n) : Math.max(0, s.tp - n);
    else if (res === 'fate') s.fate = up ? s.fate + n : Math.max(0, s.fate - n);
    else throw new Error('unknown resource ' + res);
  }
  // Something done TO this Sentient by a foe or the GM. Losing Fate this way is not spending it.
  function inflict(s, res, dir, n) { s = copy(s); change(s, res, dir, n); return s; }
  function spendFate(s, n) { s = copy(s); var e = payFate(s, n); return e ? { error: e } : s; }

  // ---- checks: rewards by join cell, plus the hexagram's quest prize (whole on a Triumph, half on a Conflict)
  function rewardsFor(pass, tier, dc, venLevel, prize) {
    var pct = Math.min(100, Math.max(20, div(dc * (10 + venLevel), 10))), out = [];
    if (tier === 'D') out = [['skulduggery', 1], ['type4', 1]];
    else if (pass && tier === 'T') out = [['grace', 1], ['type1', div(10 * pct, 100)], ['fate', 2]].concat(prize);
    else if (pass && tier === 'C') out = [['type2', div(5 * pct, 100)], ['inGameFuddy', 1]].concat(prize.map(function (r) { return [r[0], div(r[1], 2)]; }));
    return out.filter(function (r) { return r[1] > 0; }).map(function (r) { return r[0] === 'grace' ? ['grace', Math.min(r[1], P.GRACE_PER_GRANT)] : r; });
  }
  function settle(s, r, dc, prize) {
    var rewards = rewardsFor(r.pass, r.tier, dc, standing(s).venerableLevel, prize); s = copy(s); s.checks++;
    rewards.forEach(function (x) {
      if (x[0] in s.pouch) s.pouch[x[0]] = Math.min(CAPS[x[0]] === undefined ? Infinity : CAPS[x[0]], s.pouch[x[0]] + x[1]);
      else change(s, x[0], 'gain', x[1]);
    });
    return { state: s, rewards: rewards };
  }

  // ---- the Action Economy
  var TIER = { triumph: 'T', conflict: 'C', disaster: 'D' };
  function firing(effects, tier, path) { return effects.filter(function (e) { return (e.when === 'always' || TIER[e.when] === tier) && (!e.condition || e.condition === path); }); }
  // amountOf(effect) gives each effect's rolled amount. Fate costs are paid first: if they cannot be paid, nothing happens.
  function perform(s, effects, tier, path, amountOf) {
    var live = firing(effects, tier, path).map(function (e) { return { target: e.target, resource: e.resource, dir: e.dir, amount: amountOf(e) }; });
    var n = copy(s), isCost = function (e) { return e.target === 'self' && e.resource === 'fate' && e.dir === 'lose'; }, err = '';
    live.filter(isCost).forEach(function (e) { if (!err) err = payFate(n, e.amount); });
    if (err) return { error: err };
    live.forEach(function (e) { if (e.target === 'self' && !isCost(e)) change(n, e.resource, e.dir, e.amount); });
    return { state: n, applied: live.filter(function (e) { return e.target === 'self'; }), outgoing: live.filter(function (e) { return e.target !== 'self'; }), broken: n.resilience === 0 && s.resilience > 0 };
  }

  // ---- the Tongue
  function speak(s, cost) { if (!s.tongue) return { error: 'This Sentient has no Tongue' }; if (s.tp < cost) return { error: 'Not enough Tongue Power: ' + s.tp + ' of ' + cost + ' needed' }; s = copy(s); s.tp -= cost; return s; }
  function afterSpeaking(s, tier) { s = copy(s); if (tier === 'D') s.burnout = true; return s; }
  function useMaster(s) { if (!s.tongue) return { error: 'This Sentient has no Tongue' }; if (s.masterUsed) return { error: 'Already used since the last rest' }; s = copy(s); s.masterUsed = true; return s; }

  // ---- downtime and standing
  function longRest(s) { s = copy(s); s.resilience = s.resilienceMax; s.disquiet = 0; s.tp = s.tpMax; s.masterUsed = false; s.burnout = false; if (s.keeps) s.keeps.forgot = []; return s; }
  function cleanse(s, n) { var c = Math.min(n, s.skulduggery, s.grace); s = copy(s); s.skulduggery -= c; s.grace -= c; return { state: s, cleansed: c }; }
  function awardFeat(s) { s = copy(s); s.feats++; return s; }
  function standing(s) {
    var vices = div(s.taints, P.TAINTS_FOR_VICE), graces = div(s.totalGrace, P.GRACE_STEP), virtues = div(graces, P.GRACES_FOR_VIRTUE), medals = div(s.feats, P.FEATS_FOR_MEDAL);
    var vil = Math.min(div(vices, P.MAX_VICES), P.MAX_LEVEL), ven = Math.min(div(virtues, P.MAX_VIRTUES), P.MAX_LEVEL);
    return { vices: vices, villainyLevel: vil, villainy: VILLAINY[vil], graces: graces, virtues: virtues, venerableLevel: ven, venerable: VENERABLE[ven], medals: medals,
      slotsFree: Math.max(0, div(medals, P.MEDALS_FOR_SKILL) - s.held.length), venerableStatus: s.held.length >= P.SKILLS_FOR_VENERABLE };
  }

  // ---- devices and the Crystal Bank (in-game Fuddy only). Browser only for now: the canister does not hold devices. d is an entry from aetherix.js.
  // state.devices is absent until the first device is acquired, so older saves and the canister comparison are unaffected.
  function devices(s) { return s.devices || []; }
  function acquire(s, d, price, pay) {
    if (devices(s).indexOf(d.name) >= 0) return { error: 'You already have the ' + d.name };
    var k = pay === 'fuddy' ? 'inGameFuddy' : 'type' + d.type, n = pay === 'fuddy' ? price : d.acquire;
    if (s.pouch[k] < n) return { error: 'Not enough in your pouch: ' + s.pouch[k] + ' of ' + n + ' needed' };
    s = copy(s); s.pouch[k] -= n; s.devices = devices(s).concat(d.name); return s;
  }
  function power(s, d) {
    var k = 'type' + d.type; if (devices(s).indexOf(d.name) < 0) return { error: 'You do not have the ' + d.name };
    if (s.pouch[k] < d.use) return { error: 'Not enough Type ' + d.type + ' crystals: ' + s.pouch[k] + ' of ' + d.use + ' needed' };
    s = copy(s); s.pouch[k] -= d.use; return s;
  }
  // Deposits as many whole lots as the pouch and the Fuddy cap allow.
  function deposit(s, type, rate) {
    var k = 'type' + type, lots = Math.min(div(s.pouch[k], rate), CAPS.inGameFuddy - s.pouch.inGameFuddy); if (lots < 1) return { error: 'Nothing to deposit' };
    s = copy(s); s.pouch[k] -= lots * rate; s.pouch.inGameFuddy += lots; return s;
  }

  // ---- what a Sentient keeps from the Guardian Below, and the Salt Rite. Browser only, like devices. G is guardian.js, passed in.
  function keeps(s) { return s.keeps || { pale: [], ghosts: [], debts: 0, forgot: [], rites: [], outcomes: [] }; }
  function withKeeps(s) { s = copy(s); s.keeps = copy(keeps(s)); return s; }
  // Adds one validated result from Hex & Die, once.
  function applyOutcome(s, o, G) {
    if (keeps(s).outcomes.indexOf(o.id) >= 0) return { error: 'That journey is already in the record' };
    s = withKeeps(s); var k = s.keeps, fp = Math.min(o.fateSpent, s.fate); k.outcomes.push(o.id); s.checks += o.checks;
    if (o.tithes.indexOf('fortune') >= 0) Object.keys(s.pouch).forEach(function (x) { s.pouch[x] = 0; });
    if (fp) payFate(s, fp); change(s, 'resilience', 'lose', o.lost); change(s, 'disquiet', 'gain', o.disquiet); change(s, 'skulduggery', 'gain', o.skulduggery); change(s, 'grace', 'gain', o.grace); s.feats += o.feats;
    if (o.prize === 'ordinary') s.pouch.type3 = Math.min(CAPS.type3, s.pouch.type3 + G.TYPE3); if (o.prize === 'virgin') k.pale.push({ way: o.way, kind: o.kind });
    if (o.ghost && k.ghosts.indexOf(o.ghost) < 0) k.ghosts.push(o.ghost); if (o.forgot) k.forgot.push(o.forgot); if (o.tithes.indexOf('name') >= 0) k.debts++;
    return s;
  }
  function callDebt(s) { if (!keeps(s).debts) return { error: 'No debt is owed' }; s = withKeeps(s); s.keeps.debts--; return s; }
  function dropPale(s, spoiled) { if (!keeps(s).pale.length) return { error: 'You hold no virgin crystal' }; s = withKeeps(s); s.keeps.pale.shift(); if (spoiled) s.pouch.type4 = Math.min(CAPS.type4, s.pouch.type4 + 1); return s; }
  // One finished Salt Rite. r is the check, roll the share die (from the second rite on), or spat when the salt was refused.
  function saltRite(s, x, G) {
    if (!keeps(s).pale.length) return { error: 'You hold no virgin crystal' };
    s = withKeeps(s); var k = s.keeps, n = k.rites.length + 1, c = G.CRYSTALS[x.crystal], v = x.spat ? { silent: false, gift: false, night: false, shadow: false } : G.riteResult(n, x.r, x.roll);
    if (!v.silent) k.pale.shift(); else k.pale[0].known = x.crystal;             // the salt has been tasted: it is the same crystal next time
    if (v.gift && c.name === 'Silver') { s.taints = 0; }                         // every earlier Taint; this rite's own stain comes after
    if (n > 1 && !x.spat && !v.silent) k.rites.forEach(function (q) { if (q.gift) q.shadow = true; });
    if (n > 1) addSkul(s, G.stain(n));
    if (!v.silent) k.rites.push({ crystal: x.crystal, by: n > 1 ? 'beta' : 'salt', gift: v.gift, night: v.night, shadow: v.shadow, spat: !!x.spat, words: String(x.words || '').slice(0, 200) });
    return { state: s, result: v, n: n };
  }
  function blackRite(s, x, G) {
    if (!keeps(s).pale.length) return { error: 'You hold no virgin crystal' }; if (keeps(s).rites.length) return { error: 'The Black Rite cannot be stretched: a rite has already been taken' };
    s = withKeeps(s); s.keeps.pale.shift(); if (G.CRYSTALS[x.crystal].name === 'Silver') s.taints = 0; addSkul(s, P.SKUL_MAX);
    s.keeps.rites.push({ crystal: x.crystal, by: 'black', noxite: x.noxite, gift: true, night: false, shadow: false, spat: false, words: String(x.words || '').slice(0, 200) }); return s;
  }
  function validKeeps(k) {
    var str = function (x, n) { return typeof x === 'string' && x.length <= n; }, arr = function (a, n, f) { return Array.isArray(a) && a.length <= n && a.every(f); }, bool = function (b) { return typeof b === 'boolean'; };
    return !!k && typeof k === 'object' && arr(k.pale, 50, function (p) { return !!p && str(p.way, 10) && (p.kind === null || str(p.kind, 10)) && (p.known === undefined || (Number.isInteger(p.known) && p.known >= 0 && p.known < 32)); }) && arr(k.ghosts, 3, function (g) { return ['retribution', 'mnemonic', 'nexus'].indexOf(g) >= 0; }) && Number.isInteger(k.debts) && k.debts >= 0 &&
      arr(k.forgot, 50, function (f) { return str(f, 60); }) && arr(k.outcomes, 1000, function (o) { return str(o, 32); }) &&
      arr(k.rites, 100, function (r) { return !!r && Number.isInteger(r.crystal) && r.crystal >= 0 && r.crystal < 32 && ['salt', 'beta', 'black'].indexOf(r.by) >= 0 && (r.by !== 'black' || ['alpha', 'beta', 'gamma'].indexOf(r.noxite) >= 0) && bool(r.gift) && bool(r.shadow) && bool(r.night) && bool(r.spat) && str(r.words, 200); });
  }

  // Refuses a damaged or hand-made save rather than showing nonsense.
  function valid(s) {
    var int = function (n) { return Number.isInteger(n) && n >= 0; };
    if (!s || typeof s !== 'object' || !s.pouch || !Array.isArray(s.held) || !s.held.every(function (h) { return typeof h === 'string'; })) return false;
    if (s.devices !== undefined && !(Array.isArray(s.devices) && s.devices.every(function (d) { return typeof d === 'string'; }))) return false;
    if (s.keeps !== undefined && !validKeeps(s.keeps)) return false;
    var t = create(3, null);
    return Object.keys(t).every(function (k) { return typeof t[k] === 'number' ? int(s[k]) : typeof t[k] === 'boolean' ? typeof s[k] === 'boolean' : true; }) &&
      Object.keys(t.pouch).every(function (k) { return int(s.pouch[k]); }) && (s.tongue === null || typeof s.tongue === 'string') &&
      s.resilienceMax > 0 && s.resilience <= s.resilienceMax && s.disquiet <= P.DISQUIET_MAX && s.skulduggery < P.SKUL_MAX && s.tp <= s.tpMax;
  }

  // One plain word for each condition, so nobody has to read a number.
  function condition(s) {
    var r = s.resilience / s.resilienceMax, d = s.disquiet;
    return { resilience: s.resilience === 0 ? 'Broken' : r <= 0.25 ? 'Barely standing' : r <= 0.5 ? 'Battered' : r < 1 ? 'Bruised' : 'Unbowed',
      disquiet: d === 0 ? 'Calm' : d <= 3 ? 'Uneasy' : d <= 6 ? 'Troubled' : d < P.DISQUIET_MAX ? 'Haunted' : 'Overwhelmed',
      moral: s.taints ? 'Tainted' : s.skulduggery >= 14 ? 'On the brink' : s.skulduggery >= 7 ? 'Shadowed' : s.grace > s.skulduggery ? 'Graced' : 'Untainted' };
  }

  var api = { P: P, CAPS: CAPS, VILLAINY: VILLAINY, VENERABLE: VENERABLE, create: create, inflict: inflict, spendFate: spendFate, rewardsFor: rewardsFor, settle: settle, firing: firing, perform: perform,
    speak: speak, afterSpeaking: afterSpeaking, useMaster: useMaster, longRest: longRest, cleanse: cleanse, awardFeat: awardFeat, standing: standing, devices: devices, acquire: acquire, power: power, deposit: deposit, keeps: keeps, applyOutcome: applyOutcome, callDebt: callDebt, dropPale: dropPale, saltRite: saltRite, blackRite: blackRite, valid: valid, condition: condition };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HubState = api;
})(typeof window !== 'undefined' ? window : this);
