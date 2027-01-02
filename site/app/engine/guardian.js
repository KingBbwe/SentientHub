/* The Guardian Below, the Salt Rite and the Black Rite: every rule and text both apps need. Shared by Hex-Die and SentientHub: keep in sync.
   Approved by the commander on 2027-01-02 (RULES_CANON 6I). The crystal table is generated from the approved document. Pure: no page, no storage. */
(function (root) {
  'use strict';
  // name, other name, the gift, what it asks, its shadow. Two hexagrams each, in order: 1 and 2 are the first crystal, 63 and 64 the last.
  var CRYSTALS = [
    ["Crimson", "Bloodstone", "You cannot be beaten while you stand for someone else", "Forgive your worst enemy, aloud", "Peace feels like a sickness"],
    ["Amber", "Vitality Crystal", "You never tire again", "The comfort of sleep", "You wear out everyone beside you"],
    ["Emerald", "Healing Crystal", "One hurt beyond all healing is healed, in you or another", "You carry its scar", "You feel every wound near you"],
    ["Titanium", "Resilience Crystal", "No fall, blade or cold can break your body", "Your tears", "Touch grows faint"],
    ["Neon Green", "Vitality Essence", "One year at the full blaze of life; nothing is beyond your strength", "The years it burns", "At its end, you are old"],
    ["Platinum", "Eternal Essence", "You stop ageing", "Your place in the wheel of rebirth", "You bury everyone you love"],
    ["Peridot", "Growth Crystal", "Where you settle, dead land lives again", "You may never own land", "It also raises what was better buried"],
    ["Bronze", "Grounding Stone", "One home can never be taken, burned or broken while you live", "You may not leave it for longer than one moon", "You grow as slow to change as its walls"],
    ["Garnet", "Love Stone", "One bond that death does not end; you will find each other in every life", "Every other claim on your heart", "Their pain is yours"],
    ["Sapphire", "Calming Stone", "A grief or terror that has ruled you lets go for ever", "Tell it whole, one last time", "Some of the joy went with it"],
    ["Jade", "Tranquility Crystal", "Where you sit down, quarrels end; even armies lower their voices", "Lay down one just grievance", "You cannot raise your voice when you should"],
    ["Ruby", "Courage Stone", "Fear leaves you, and leaves those who follow you", "Walk away from the safest thing you have", "You no longer know when to run"],
    ["Fuchsia", "Emotion Stone", "What you feel, others feel; your song can turn a city", "You may never hide a feeling again", "Your worst hour spreads too"],
    ["Golden", "Fortune Salt", "For one great purpose, every chance falls your way", "Everything you own", "Someone else’s luck paid for it"],
    ["Cerulean", "Stormstone", "The sky answers your heart: rain to drought, calm to the sea", "An oath never to call it in anger", "Your nightmares bring storms"],
    ["Citrine", "Creativity Crystal", "You make one work that changes all who meet it and outlives the age", "Destroy the work you are proudest of", "Nothing you make afterwards feels like yours"],
    ["Violet", "Mindstone", "You see into any mind whose eyes meet yours", "Your own secrets, told to the circle", "You cannot close the door"],
    ["Rembrance", "Memory Stone", "You remember, whole, the human life your soul lived before the Rending", "One beloved memory of this life", "You grieve for a world no one else recalls"],
    ["Copper", "Alchemist’s Stone", "You change one thing for ever into another: a poisoned river, a cruel heart, yourself", "Something as dear to you is changed as well", "It longs to change back"],
    ["Quartz", "Universal Crystal", "The best of what you already are becomes legend", "Everything else you might have been", "Your faults grow with it"],
    ["Opal", "Chaos Crystal", "One law of the world no longer binds you", "Accept before you learn which", "Another law binds you twice"],
    ["Solar", "Sunstone", "You carry a light that never fails; it could warm a city", "The night sky: you will never see stars again", "Nothing near you stays hidden, and nor do you"],
    ["Azure", "Sky Crystal", "The hexagrams speak to you in their own voice, and magic opens", "A year of silence about what you hear", "They call when you would rather sleep"],
    ["Indigo", "Dreamstone", "You walk in dreams, your own and others’, and once may bring something back", "The dream you have chased all your life", "You are never quite sure you woke"],
    ["Silver", "Purity Crystal", "Every Twisted Taint is washed away", "Confess each one to whoever it harmed", "You feel the stain in others"],
    ["Ivory", "Purity Stone", "A cursed or poisoned place is made clean for good", "Live there for a year", "You carry what it held until you find where to lay it down"],
    ["Obsidian", "Shadowstone", "You can step out of sight of any eye, living or dead", "Someone who loves you forgets you", "You come back a little fainter each time"],
    ["Onyx", "Protection Stone", "No evil can touch one person, or one people, while you live", "It touches you instead", "You flinch from kindness too"],
    ["Charcoal", "Shadow Essence", "One of the dead returns to speak for a night, or goes home at last", "Tell them the truth they died without", "Others begin to queue behind them"],
    ["Iridescent", "Flux Crystal", "You may wear another shape, even a human one", "Your reflection", "You forget which shape came first"],
    ["Magenta", "Reality Bender", "A door opens to a life or a place that is not this one", "Leave part of yourself on the far side", "Doors open both ways"],
    ["Fluorite", "", "Lies fall silent around you: fud, flattery and false faith", "The illusion you love best", "Comfort seldom survives you"]].map(function (c, i) { return { id: i, name: c[0], aka: c[1], gift: c[2], asks: c[3], shadow: c[4], kind: ['body', 'heart', 'mind', 'spirit'][Math.floor(i / 8)] }; });
  var KINDS = { body: { name: 'Body', domain: 'physical', from: 1 }, heart: { name: 'Heart', domain: 'emotional', from: 17 }, mind: { name: 'Mind', domain: 'intellectual', from: 33 }, spirit: { name: 'Spirit', domain: 'spiritual', from: 49 } };
  function crystalFor(hex) { if (!(hex % 1 === 0 && hex >= 1 && hex <= 64)) throw new RangeError('hexagram 1-64 required'); return CRYSTALS[Math.ceil(hex / 2) - 1]; }
  var NOXITE = {
    alpha: { name: 'Nox-Resin Alpha', text: 'The gift can never end, even when you beg it to.' },
    beta: { name: 'Nox-Resin Beta', text: 'The gift feeds on the will of those who love you.' },
    gamma: { name: 'Nox-Resin Gamma', text: 'The gift is real only to you, and you will not believe anyone who says so.' }
  };
  var GHOSTS = {
    retribution: { name: 'Retributioncry', who: 'who died cursing', gift: 'You hear a lie as a wrong note.', burden: 'It wants Kuruzoga to pay, and it will not let go.' },
    mnemonic: { name: 'Mnemonicmist', who: 'who replays the shift', gift: 'You recall anything you have lived.', burden: 'The past plays on while you are trying to live.' },
    nexus: { name: 'Nexustone', who: 'who never left his post', gift: 'You see how things and people are joined.', burden: 'Every place you stay becomes harder to leave.' }
  };
  var TITHES = {
    blood: { name: 'Blood', text: 'Lose 10 Resilience.' }, memory: { name: 'Memory', text: 'One starting skill falls to −2 until your next long rest above ground.' },
    fortune: { name: 'Fortune', text: 'Every crystal and all the in-game Fuddy in your pouch, except what was just won.' }, name: { name: 'Name', text: 'A debt. Once, Kuruzoga may turn one of your Triumphs into a Disaster.' }
  };
  var WAYS = {
    steal: { name: 'Steal', who: 'The thief', checks: [['intellectual', 'Find a crystal it will not miss'], ['physical', 'Pass between the coils'], ['spiritual', 'Hide scent and spirit']], after: 'It knows by morning. Grootslang-Touched miners, with crystals for eyes, come looking.' },
    plead: { name: 'Plead', who: 'The pilgrim', checks: [['emotional', 'Say what the need is'], ['spiritual', 'Hold still beneath its gaze'], ['emotional', 'Admit what you want for yourself']], after: 'Kuruzoga writes your name in white, and will hear you again.' },
    fight: { name: 'Fight', who: 'The challenger', checks: [['physical', 'Lock horns with its brow'], ['emotional', 'Do not see red'], ['physical', 'Still be standing']], after: 'You carry a tusk scar that other beasts can read.' }
  };
  var NEEDS = {
    sick: { name: 'The sick', text: 'A village is failing, and its healers say only a virgin crystal is strong enough to help.' },
    commission: { name: 'The commission', text: 'A buyer in Eweholm will pay a fortune and will not say why.' },
    lost: { name: 'The lost', text: 'A friend went down for crystals and has not come back.' }
  };
  var BLOOD = 10, TYPE3 = 10;

  // ---------------- the encounter ----------------
  function begin(o) { return { white: 0, black: 0, passes: 0, step: 0, way: null, changed: false, stumble: 0, ghost: null, freed: false, feats: 0, checks: 0, lost: 0, resilience: o.resilience, disquiet: o.disquiet || 0, startDisquiet: o.disquiet || 0, skulduggery: 0, grace: 0, weapon: false, fateSpent: 0, broken: false, tithes: [] }; }
  function bonus(s) { return Math.max(-2, Math.min(2, s.white - s.black)); }
  // The Ledger counts from the question onwards. Disquiet takes 1 per point (6E). A ghost helps a thief choose. A Noble Stumble helps the next try, once.
  function modifier(s, inVault) { return (inVault ? bonus(s) : 0) - s.disquiet + s.stumble + (inVault && s.ghost && s.way === 'steal' && s.step === 0 ? 1 : 0); }
  function record(s, r) { s.checks++; s.stumble = !r.pass && r.tier === 'T' ? 1 : 0; if (r.pass) s.white++; else if (r.tier === 'D') s.black++; if (r.pass && r.tier === 'T') s.feats++; }
  function disquiet(s, n) { s.disquiet = Math.min(10, s.disquiet + n); }
  function wound(s, n) { n = Math.min(n, s.resilience); s.resilience -= n; s.lost += n; if (s.resilience === 0) s.broken = true; return n; }
  // How many d6 a fight check costs.
  function woundDice(r) { return r.tier === 'D' ? (r.pass ? 1 : 2) : !r.pass && r.tier === 'C' ? 1 : 0; }
  function prize(s) { return s.broken ? 'none' : s.passes >= 3 ? 'virgin' : s.passes === 2 ? 'ordinary' : 'none'; }
  // The domain this Sentient finds hardest, by the table in the document. Ties go to Kuruzoga: pick is 0 to just under 1.
  function weakest(dc, pick) {
    var names = Object.keys(dc), v = function (n) { return dc[n].value; }, rank = function (d) { return (d >= 17 && d <= 22) || (d >= 43 && d <= 48) ? 0 : d >= 23 && d <= 42 && !(d >= 30 && d <= 35) ? 1 : d >= 30 && d <= 35 ? 2 : 3 + Math.min(Math.abs(d - 16), Math.abs(d - 49)); };
    var best = Math.min.apply(null, names.map(function (n) { return rank(v(n)); })), tied = names.filter(function (n) { return rank(v(n)) === best; });
    return tied[Math.floor((pick || 0) * tied.length)];
  }
  // How many tithes, and who chooses.
  function weigh(r, way, won) {
    var n = r.pass ? (r.tier === 'T' || way === 'plead' ? 0 : 1) : r.tier === 'D' ? 2 : 1;
    if (!won) n = Math.max(0, n - 1);
    return { tithes: n, by: r.pass ? 'you' : 'kuruzoga' };
  }
  function finish(s) {                                       // Grace and Skulduggery from the Endings table: only for those who leave with a crystal
    if (prize(s) === 'none') return s;
    if (s.way === 'plead') s.grace += 3; if (s.way === 'steal') s.skulduggery += 3; if (s.way === 'fight' && !s.weapon) s.grace += 2; return s;
  }

  // ---------------- the result, carried to SentientHub in the address ----------------
  var SCHEMA = 'auld-ewe.guardian';
  function outcome(s, character, id, extra) {
    s.skulduggery = Math.min(60, s.skulduggery);
    return { schema: SCHEMA, version: 1, id: id, characterId: character.id, way: s.way, prize: prize(s), kind: extra && extra.kind || null, lost: s.lost, disquiet: s.disquiet - s.startDisquiet, skulduggery: s.skulduggery, grace: s.grace, feats: s.feats, checks: s.checks, fateSpent: s.fateSpent, ghost: s.ghost, freed: s.freed, tithes: s.tithes.slice(), forgot: extra && extra.forgot || null };
  }
  function validOutcome(o) {
    var int = function (n, max) { return Number.isInteger(n) && n >= 0 && n <= max; }, own = function (t, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(t, k); };
    return !!o && typeof o === 'object' && o.schema === SCHEMA && o.version === 1 && /^[0-9a-f]{32}$/.test(o.id) && typeof o.characterId === 'string' && own(WAYS, o.way) && ['virgin', 'ordinary', 'none'].indexOf(o.prize) >= 0 &&
      (o.kind === null || own(KINDS, o.kind)) && int(o.lost, 60) && int(o.disquiet, 10) && int(o.skulduggery, 60) && int(o.grace, 3) && int(o.feats, 6) && int(o.checks, 8) && int(o.fateSpent, 20) && (o.ghost === null || own(GHOSTS, o.ghost)) && typeof o.freed === 'boolean' &&
      Array.isArray(o.tithes) && o.tithes.length <= 2 && o.tithes.every(function (t) { return own(TITHES, t); }) && (o.forgot === null || (typeof o.forgot === 'string' && o.forgot.length <= 60));
  }
  function toFragment(o) { return 'outcome=' + [o.version, o.id, o.characterId, o.way, o.prize, o.kind || '', o.lost, o.disquiet, o.skulduggery, o.grace, o.feats, o.checks, o.fateSpent, o.ghost || '', o.freed ? 1 : 0, o.tithes.join('+'), o.forgot || ''].map(function (x) { return encodeURIComponent(x).replace(/~/g, '%7E'); }).join('~'); }
  function fromFragment(hash) {
    var m = /(?:^|[#&])outcome=([^&]+)/.exec(String(hash || '')); if (!m) return null;
    try { var p = m[1].split('~').map(decodeURIComponent), n = function (i) { return p[i] === '' ? NaN : Number(p[i]); };
      var o = { schema: SCHEMA, version: n(0), id: p[1], characterId: p[2], way: p[3], prize: p[4], kind: p[5] || null, lost: n(6), disquiet: n(7), skulduggery: n(8), grace: n(9), feats: n(10), checks: n(11), fateSpent: n(12), ghost: p[13] || null, freed: p[14] === '1', tithes: p[15] ? p[15].split('+') : [], forgot: p[16] || null };
      return validOutcome(o) ? o : null; } catch (e) { return null; }
  }

  // ---------------- the Salt Rite ----------------
  // One rite is free of charge. Nox-Resin Beta allows more: the gift holds on one chance in n (never worse than 1 in 6), and each adds 10 more Skulduggery.
  function share(n) { return n <= 1 ? null : n === 2 ? { die: 6, on: 4 } : n === 3 ? { die: 6, on: 5 } : n === 4 ? { die: 8, on: 7 } : n === 5 ? { die: 20, on: 17 } : { die: 6, on: 6 }; }
  function stain(n) { return 10 * (n - 1); }
  function riteResult(n, r, roll) {
    var sh = share(n), held = r.pass && (!sh || roll >= sh.on);
    return { silent: !r.pass && r.tier === 'T', gift: held, night: !r.pass && r.tier === 'C', shadow: n === 1 ? (r.pass ? r.tier !== 'T' : r.tier === 'D') : !(!r.pass && r.tier === 'T') };
  }

  var api = { CRYSTALS: CRYSTALS, KINDS: KINDS, NOXITE: NOXITE, GHOSTS: GHOSTS, TITHES: TITHES, WAYS: WAYS, NEEDS: NEEDS, BLOOD: BLOOD, TYPE3: TYPE3, crystalFor: crystalFor, begin: begin, bonus: bonus, modifier: modifier, record: record, disquiet: disquiet, wound: wound, woundDice: woundDice,
    prize: prize, weakest: weakest, weigh: weigh, finish: finish, outcome: outcome, validOutcome: validOutcome, toFragment: toFragment, fromFragment: fromFragment, share: share, stain: stain, riteResult: riteResult };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AuldEweGuardian = api;
})(typeof window !== 'undefined' ? window : globalThis);
