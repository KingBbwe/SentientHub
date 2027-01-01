/* Sentient portraits for The Chronicles of Auld Ewe. Shared by Hex-Die and identify-eweself: keep in sync.
   Keyed on the Character's lineage name, so the Character contract is unchanged. Matches confirmed by the commander 2027-01-01.
   A lineage with no art yet shows the Character's name hexagram as a sigil. Still without art: Lamoling Seafleeces,
   Mersheep Eweings. The commander cleared Raiinmaker images for use, 2027-01-01. Eweing Tinkerwools has art ready but is not yet a playable lineage. */
(function (root) {
    'use strict';
    var DIR = 'assets/avatars/';
    var ART = { 'Ewelings': 'ewelings', 'Mersheep': 'mersheep', 'Half-Goblin Tinkerwools': 'half-goblin-tinkerwools', 'Lamolians': 'lamolians',
        'Mechanized Tinkerweaves': 'mechanized-tinkerweaves', 'Noble Ewelings': 'noble-ewelings', 'Ramshorn Elves': 'ramshorn-elves',
        'Elder Ewelings': 'elder-ewelings', 'Seafleece Elves': 'seafleece-elves', 'Shaggy Dwarves': 'shaggy-dwarves', 'Fairyflocks': 'fairyflocks', 'Battlefleece Minotaurs': 'battlefleece-minotaurs',
        'Luminary Ewelings': 'luminary-ewelings', 'Eweing Tinkerwools': 'eweing-tinkerwools' };
    // King Wen line patterns 1-64, bottom line first (same table as Hex-Die engine/narratives.js; a test compares them).
    var LINES = '111111 000000 100010 010001 111010 010111 010000 000010 111011 110111 111000 000111 101111 111101 001000 000100 100110 011001 110000 000011 100101 101001 000001 100000 100111 111001 100001 011110 010010 101101 001110 011100 001111 111100 000101 101000 101011 110101 001010 010100 110001 100011 111110 011111 000110 011000 010110 011010 101110 011101 100100 001001 001011 110100 101100 001101 011011 110110 010011 110010 110011 001100 101010 010101'.split(' ');
    function el(t, c) { var n = document.createElement(t); if (c) n.className = c; return n; }
    function sigil(hex) {
        var s = el('span', 'av-sigil'), b = LINES[(hex || 1) - 1] || LINES[0];
        for (var i = 5; i >= 0; i--) { var l = el('i', b[i] === '1' ? 'yang' : 'yin'); l.appendChild(el('b')); l.appendChild(el('b')); s.appendChild(l); }
        return s;
    }
    function build(c) {
        var box = el('div', 'avatar'), key = ART[c.lineage && c.lineage.name], f = el('div', 'av-frame');
        box.setAttribute('role', 'img'); box.setAttribute('aria-label', c.name + ', ' + c.lineage.name);
        if (key) {
            var im = el('img'); im.alt = ''; im.width = im.height = 512; im.src = DIR + key + '.webp';
            im.onerror = function () { if (im.parentNode) f.replaceChild(sigil(c.nameHexagram), im); };
            f.appendChild(im);
        } else f.appendChild(sigil(c.nameHexagram));
        box.appendChild(f); return box;
    }
    function react(box, r) {
        if (!box) return; box.className = 'avatar'; void box.offsetWidth;
        box.className = 'avatar av-' + (r.bolted ? 'B' : r.tier);
    }
    var api = { ART: ART, LINES: LINES, build: build, react: react };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.AuldEweAvatar = api;
})(typeof window !== 'undefined' ? window : this);
