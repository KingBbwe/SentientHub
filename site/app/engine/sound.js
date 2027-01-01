/* Sound for The Chronicles of Auld Ewe: short effects cut from the sneak peek. Shared by Hex-Die and identify-eweself: keep in sync.
   Nothing plays on its own: every sound answers something the player did. Browsers stay silent until the first tap, so the audio
   engine is started there; after that a shake can make sound too. An iPhone on silent mode plays nothing. Missing audio never breaks a roll. */
(function (root) {
    'use strict';
    var KEY = 'auldEweSound', DIR = 'assets/sounds/';
    var NAMES = ['select', 'shake', 'charged', 'triumph', 'legendary', 'conflict', 'disaster', 'bolt', 'fate', 'oraclize', 'scene', 'forge', 'override'];
    var ctx = null, gain = null, buffers = {}, loop = null, started = false, list = NAMES;
    function on() { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } }
    function start() {
        var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
        try {
            if (!ctx) { ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0.8; gain.connect(ctx.destination); }
            if (ctx.state !== 'running' && ctx.resume) ctx.resume();
            if (!started && on()) { started = true; list.forEach(load); }
        } catch (e) {}
    }
    function load(n) {
        root.fetch(DIR + n + '.mp3').then(function (r) { if (!r.ok) throw new Error(n); return r.arrayBuffer(); })
            .then(function (b) { return new Promise(function (y, x) { var p = ctx.decodeAudioData(b, y, x); if (p && p.catch) p.catch(function () {}); }); })
            .then(function (d) { buffers[n] = d; }).catch(function () {});
    }
    function source(n, looped) { var s = ctx.createBufferSource(); s.buffer = buffers[n]; s.loop = !!looped; s.connect(gain); s.start(0); return s; }
    // Returns the name when it was asked to play, or '' when sound is off. __log lets tests see what was asked for.
    function play(n) {
        if (!on() || NAMES.indexOf(n) < 0) return '';
        api.__log.push(n); if (api.__log.length > 50) api.__log.shift();
        if (ctx && buffers[n]) try { source(n); } catch (e) {}
        return n;
    }
    function shake(go) {
        if (go && on() && !loop && ctx && buffers.shake) try { loop = source('shake', true); } catch (e) {}
        if (!go && loop) { try { loop.stop(); } catch (e) {} loop = null; }
    }
    // The sound for a roll result from the engine.
    function forRoll(r) { return r.bolted ? 'bolt' : r.tier === 'T' ? (r.pass ? 'legendary' : 'triumph') : r.tier === 'D' ? 'disaster' : 'conflict'; }
    function paint(b) { var v = on(); b.textContent = v ? '🔊' : '🔇'; b.setAttribute('aria-pressed', String(v)); b.setAttribute('aria-label', v ? 'Sound on. Tap to mute' : 'Sound off. Tap to unmute'); }
    function button(b) {
        paint(b);
        b.addEventListener('click', function () {
            var v = !on(); try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) {}
            if (!v) shake(false); else { start(); play('select'); }
            paint(b);
        });
    }
    var api = { play: play, shake: shake, forRoll: forRoll, button: button, on: on, NAMES: NAMES, only: function (n) { list = n; }, __log: [] };
    if (typeof document !== 'undefined') ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (e) { document.addEventListener(e, start, { passive: true, capture: true }); });
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', function () { if (document.hidden) shake(false); });
    root.AuldEweSound = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
