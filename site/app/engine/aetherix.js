/* Aetherix and fudment devices for The Chronicles of Auld Ewe. The same file is used by the Identity Forge, Hex & Die and SentientHub.
   Sources (commander's Drive): Introduction (Edited), Aetherix Codex, Personal DC, Economy, Technology and its Economy, Geography narrative.
     - Aetherix are crystalline manifestations of the Aetherium. An attuned being works a slab within a specific frequency band.
     - Attuning to aetherix is a check on the Spiritual DC.
     - Gangas and Doshis DO NOT work with aetherix.
     - Devices run on fudment crystals: one price to acquire, another to use.
   Ruled 2027-01-02: the four frequency bands are the four DC bands; a device's effect is the Game Master's word.
   Readings made here, open to ruling: the slab's frequency is the Codex's core frequency for its
   hexagram (the word "Magical" is dropped, as aetherix work is not magic); only devices within the 20 in-game Fuddy cap are offered. */
(function (root) {
  'use strict';
  var FREQ = [null,
    "Personal Potential", "Foundational Adaptation", "Initial Challenge", "Learning and Guidance",
    "Patience and Nourishment", "Resolution and Balance", "Organizational Coherence", "Collective Bonding",
    "Incremental Transformation", "Delicate Engagement", "Cosmic Alignment", "Potential Suspension",
    "Collective Empowerment", "Potency and Manifestation", "Measured Cultivation", "Creative Inspiration",
    "Synchronistic Following", "Restoration and Healing", "Convergence", "Perception",
    "Clarity", "Elegance", "Deconstruction", "Cyclical Renewal",
    "Unbounded Potential", "Strategic Empowerment", "Regenerative Nourishment", "Transcendent Emergence",
    "Profound Immersion", "Illuminative Consciousness", "Harmonic Synchronization", "Sustained Integrity",
    "Strategic Recalibration", "Empowered Sovereignty", "Evolutionary Progression", "Resilience through Concealment",
    "Coherence and Collective Potential", "Reconciliation and Polarity Integration", "Resilience and Transformative Constraint", "Liberation and Energetic Release",
    "Refinement and Purposeful Reduction", "Amplification and Generative Potential", "Decisiveness and Transformative Resolution", "Transformative Interaction",
    "Collective Convergence", "Evolutionary Ascension", "Resilience and Liberation", "Essence and Sustenance",
    "Transformative Renewal", "Alchemical Transformation", "Awakening and Revelation", "Contemplative Stabilization",
    "Evolutionary Development", "Cyclical Restoration", "Abundance Cultivation", "Transitory Exploration",
    "Subtle Penetration", "Euphoric Resonance", "Dissolution and Renewal", "Constraint and Liberation",
    "Essence Revelation", "Subtle Emergence", "Culmination and Renewal", "Potential and Emergence"];
  // Three uses of a slab, as the Introduction lists them.
  var WORKS = [
    { id: 'craft', name: 'Craft a device', does: 'shape a device' },
    { id: 'amplify', name: 'Amplify an ability', does: 'strengthen an ability' },
    { id: 'alter', name: 'Alter conditions', does: 'change the conditions around you' }
  ];
  // name, kind, scale, purpose, crystal type, crystal, crystals to acquire, crystals per use, use period, description
  var DEVICES = [
    ["Lumen Globe", "Personal", "Personal", "Illumination", 1, "Quartz", 20, 1, "week", "Adaptive illumination sphere that responds to user's emotional state and circadian rhythms. Features adjustable color temperature and intensity."],
    ["Thermal Regulator", "Personal", "Personal", "Climate Control", 2, "Amber", 50, 2, "month", "Personal microclimate generator with predictive weather adaptation and emergency survival modes."],
    ["Ethereal Scribe", "Personal", "Personal", "Documentation", 2, "Citrine", 40, 1, "month", "Thought-to-text device that preserves emotional context and includes translation capabilities."],
    ["Fud Purifier", "Personal", "Personal", "Energy Conversion", 3, "Silver", 60, 3, "session", "Converts harmful fud radiation into usable energy with storage capabilities."],
    ["Plant Communicator", "Personal", "Personal", "Nature Interaction", 2, "Peridot", 50, 2, "use", "Enables basic communication with plant life and assessment of ecosystem health."],
    ["Echo Shard", "Personal", "Personal", "Sound Projection", 3, "Sapphire", 40, 1, "use", "Long-range sound capture and projection device with filtering capabilities."],
    ["Aetheric Compass", "Personal", "Personal", "Navigation", 1, "Quartz", 20, 1, "week", "Multi-dimensional navigation tool that tracks aetheric currents and anomalies."],
    ["Sensory Enhancer", "Personal", "Personal", "Perception", 3, "Sapphire", 60, 3, "use", "Augments natural senses with supernatural awareness capabilities."],
    ["Aura Filter", "Personal", "Room", "Purification", 2, "Fluorite", 150, 10, "week", "Environmental purification system that cleanses both physical and ethereal contamination."],
    ["Dreamcatcher Orb", "Personal", "Personal", "Dream Protection", 3, "Indigo", 100, 5, "night", "Creates protective dreamspace and enables controlled lucid dreaming."],
    ["Fudwatch Drone", "Personal", "Personal", "Surveillance", 2, "Bronze", 200, 10, "week", "Autonomous monitoring device with energy pattern recognition."],
    ["Crystal Hearth", "Household", "Room", "Cooking", 1, "Amber", 40, 2, "week", "Temperature-controlled cooking surface with energy efficiency features."],
    ["Purification Font", "Household", "Room", "Cleaning", 2, "Silver", 80, 4, "month", "Automated cleaning system using crystalline resonance."],
    ["Comfort Weave", "Household", "Room", "Climate", 2, "Jade", 100, 5, "month", "Adaptive room temperature and humidity control system."],
    ["Storage Matrix", "Household", "Room", "Organization", 2, "Bronze", 120, 6, "month", "Dimensional storage system with inventory management."],
    ["Light Symphony", "Household", "Room", "Illumination", 1, "Quartz", 30, 1, "week", "Programmable lighting system with mood enhancement."],
    ["Crystal Garden", "Household", "Room", "Agriculture", 2, "Peridot", 90, 4, "month", "Indoor growing system with accelerated plant growth."],
    ["Harmony Chimes", "Household", "Room", "Atmosphere", 2, "Sapphire", 70, 3, "month", "Creates beneficial sound frequencies for wellbeing."],
    ["Water Purifier", "Household", "Room", "Hydration", 1, "Silver", 50, 2, "week", "Advanced water purification with mineral enhancement."],
    ["Comfort Adjuster", "Household", "Room", "Furniture", 2, "Jade", 110, 5, "month", "Self-adjusting furniture for optimal comfort."],
    ["Air Sculptor", "Household", "Room", "Ventilation", 2, "Azure", 95, 4, "month", "Advanced air purification and circulation system."],
    ["Crystal Battery", "Household", "House", "Power", 2, "Bronze", 150, 7, "month", "Home energy storage and distribution system."],
    ["Pest Guardian", "Household", "House", "Protection", 1, "Peridot", 60, 3, "month", "Harmless pest deterrent using crystal resonance."],
    ["Echo Mirror", "Household", "Room", "Communication", 2, "Sapphire", 130, 6, "month", "Room-to-room communication system with visual display."],
    ["Waste Recycler", "Household", "House", "Sanitation", 2, "Silver", 140, 7, "month", "Converts waste into useful materials or energy."],
    ["Mood Lantern", "Household", "Room", "Ambiance", 1, "Citrine", 40, 2, "week", "Responsive lighting that adapts to emotional needs."],
    ["Resonance Drill", "Trade", "Personal", "Mining", 2, "Copper", 120, 6, "day", "Harmonic drilling tool that preserves crystal integrity."],
    ["Material Reader", "Trade", "Personal", "Analysis", 2, "Sapphire", 100, 5, "day", "Analyzes material composition and quality."],
    ["Enchanter's Pen", "Trade", "Personal", "Inscription", 2, "Violet", 140, 7, "day", "Creates permanent magical inscriptions."],
    ["Merchant's Scale", "Trade", "Personal", "Commerce", 1, "Golden", 90, 4, "week", "Measures both physical and magical value."],
    ["Artisan's Lens", "Trade", "Personal", "Inspection", 2, "Opal", 110, 5, "day", "Reveals flaws and qualities in crafted items."],
    ["Quality Seal", "Trade", "Personal", "Verification", 2, "Silver", 130, 6, "week", "Certifies item quality and authenticity."],
    ["Apprentice Guide", "Trade", "Personal", "Training", 2, "Jade", 150, 7, "month", "Interactive training and safety system."],
    ["Tactical Visor", "Defence", "Personal", "Analysis", 2, "Azure", 200, 10, "battle", "Combat analysis and targeting system."],
    ["Wound Sealer", "Healing", "Personal", "Emergency", 2, "Crimson", 200, 10, "use", "Rapid wound closure and infection prevention."],
    ["Path Finder", "Travel", "Personal", "Navigation", 2, "Quartz", 200, 10, "week", "Advanced navigation system with danger detection."],
    ["Emergency Beacon", "Messages", "Personal", "Distress", 2, "Crimson", 200, 10, "use", "Emergency signal device with location tracking."]].map(function (d) { return { name: d[0], kind: d[1], scale: d[2], purpose: d[3], type: d[4], crystal: d[5], acquire: d[6], use: d[7], per: d[8], text: d[9] }; });
  var RATES = { 1: 20, 2: 10, 3: 5, 4: 2 };          // crystals of each type for 1 in-game Fuddy
  // Where each lineage comes from: settlement, place, alliances. Lineages that were made rather than settled are in ORIGINS.
  var HOMES = {
    'Lamolians': ['Woolhaven', 'a valley of DYORberry groves in the Verdant Woods', ['Order of DYOR']],
    'Ewelings': ['Truesite', 'a high plateau between the Sky Peaks and the Golden Plains', ['Order of DYOR', 'Aether Watch']],
    'Half-Goblin Tinkerwools': ['Gearhaven', 'the shifting edge of the Mired Lands', ["Tinker's Guild"]],
    'Seafleece Elves': ['Tidehaven', 'a sheltered bay on the Sapphire Coast', ['Coastal Alliance']],
    'Mersheep': ['Abyssal Spire', 'a hidden city beneath the Ocean of Mists', ['Coastal Alliance']],
    'Shaggy Dwarves': ['Stonewool Hold', 'a city-mountain in the heart of the Sky Peaks', ['Stonehearth Clan']],
    'Ramshorn Elves': ['Cloudspire', 'a city of towers adrift above the central lands', ['Aether Watch']],
    'Fairyflocks': ['the Enchanted DYOR Grove', 'hidden glades in the Verdant Woods', []],
    'Battlefleece Minotaurs': ['Ironhoof Citadel', 'a fortress where the Sky Peaks meet the Golden Plains', []],
    'Lamoling Seafleeces': ['Tidegrove', 'a river bay where the Verdant Woods meet the Sapphire Coast', ['Order of DYOR', 'Coastal Alliance']],
    'Mersheep Eweings': ['Luminous Depths', 'a city of living coral in the Ocean of Mists', ['Coastal Alliance', 'Aether Watch']],
    'Eweing Tinkerwools': ['Visionforge', 'a valley where the Sky Peaks meet the Golden Plains', ['Aether Watch', "Tinker's Guild"]]
  };
  // Ruled 2027-01-02: these four have no homeland, because they were made.
  var FIRST = 'One of the oldest, original lineages: made and genetically stabilised, not born of any land.';
  var ORIGINS = { 'Elder Ewelings': FIRST, 'Luminary Ewelings': FIRST, 'Noble Ewelings': FIRST,
    'Mechanized Tinkerweaves': 'A hybrid lineage made in centres of high technology, where the tinkering with genetics and robotics goes on.' };
  function origin(lineage) { return ORIGINS[lineage] || null; }
  function hex(n) { n = +n; if (!(n % 1 === 0 && n >= 1 && n <= 64)) throw new RangeError('hexagram 1-64 required'); return n; }
  function band(n) { var i = Math.floor((hex(n) - 1) / 16); return { from: i * 16 + 1, to: i * 16 + 16, name: ['First', 'Second', 'Third', 'Fourth'][i] }; }
  function slabs(n) { var b = band(n), out = []; for (var i = b.from; i <= b.to; i++) out.push(i); return out; }
  function canAttune(spiritualDc, slab) { var b = band(spiritualDc); return hex(slab) >= b.from && slab <= b.to; }
  function canWork(path) { return path !== 'ganga' && path !== 'doshi'; }
  function device(name) { for (var i = 0; i < DEVICES.length; i++) if (DEVICES[i].name === name) return DEVICES[i]; return null; }
  function fuddyPrice(d) { return Math.ceil(d.acquire / RATES[d.type]); }
  function home(lineage) { var h = HOMES[lineage]; return h ? { settlement: h[0], place: h[1], alliances: h[2].slice() } : null; }
  // What the table sees. Pass or fail and the tier keep their ratified meaning (RULES_CANON 6B); no numbers are added.
  function tell(workId, slab, pass, tier) {
    var w = WORKS.filter(function (x) { return x.id === workId; })[0] || WORKS[0], f = FREQ[hex(slab)];
    if (pass) return 'The slab answers at the frequency of ' + f + ', and you ' + w.does + (tier === 'T' ? ', just as you meant it.' : tier === 'C' ? ', but with a complication.' : ', at a serious price.');
    return 'The slab will not hold the frequency of ' + f + (tier === 'T' ? ', but you learn from its silence.' : tier === 'C' ? '. Nothing is lost; you may try again at a price.' : ', and its energy turns on you.');
  }
  var api = { FREQ: FREQ, WORKS: WORKS, DEVICES: DEVICES, RATES: RATES, HOMES: HOMES, ORIGINS: ORIGINS, origin: origin, band: band, slabs: slabs, canAttune: canAttune, canWork: canWork, device: device, fuddyPrice: fuddyPrice, home: home, tell: tell };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AuldEweAetherix = api;
})(typeof window !== 'undefined' ? window : this);
