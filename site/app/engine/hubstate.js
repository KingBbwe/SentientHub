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
  function longRest(s) { s = copy(s); s.resilience = s.resilienceMax; s.disquiet = 0; s.tp = s.tpMax; s.masterUsed = false; s.burnout = false; return s; }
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

  // Refuses a damaged or hand-made save rather than showing nonsense.
  function valid(s) {
    var int = function (n) { return Number.isInteger(n) && n >= 0; };
    if (!s || typeof s !== 'object' || !s.pouch || !Array.isArray(s.held) || !s.held.every(function (h) { return typeof h === 'string'; })) return false;
    if (s.devices !== undefined && !(Array.isArray(s.devices) && s.devices.every(function (d) { return typeof d === 'string'; }))) return false;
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
    speak: speak, afterSpeaking: afterSpeaking, useMaster: useMaster, longRest: longRest, cleanse: cleanse, awardFeat: awardFeat, standing: standing, devices: devices, acquire: acquire, power: power, deposit: deposit, valid: valid, condition: condition };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HubState = api;
})(typeof window !== 'undefined' ? window : this);
