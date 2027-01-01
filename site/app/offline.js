/* Saves the app on this device after the first visit, so it opens without a connection. Shared by the three apps: keep in sync.
   The list of files is in sw.js, which the build writes; without it (a local copy of the repo) this does nothing. */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  function bar(text, button, act) {
    var old = document.getElementById('offlineBar'); if (old) old.remove();
    var b = document.createElement('div'); b.id = 'offlineBar'; b.setAttribute('role', 'status');
    b.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:50;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:12px;padding:12px 14px;background:#14183a;color:#e6e8f5;border:1px solid #22d3ee;font:600 16px/1.35 Rajdhani,system-ui,sans-serif;box-shadow:0 6px 30px rgba(0,0,0,.6)';
    var t = document.createElement('span'); t.textContent = text; t.style.flex = '1'; b.appendChild(t);
    if (button) { var k = document.createElement('button'); k.type = 'button'; k.textContent = button; k.style.cssText = 'width:auto;margin:0;padding:10px 14px;font-size:12px;flex:none'; k.addEventListener('click', act); b.appendChild(k); }
    document.body.appendChild(b); if (!button) setTimeout(function () { b.remove(); }, 6000);
  }
  var sw = navigator.serviceWorker, before = !!sw.controller;
  sw.addEventListener('controllerchange', function () {
    if (before) bar('A new version is ready.', 'Refresh', function () { location.reload(); });
    else { before = true; bar('Saved on this device. It will now open without a connection.'); }
  });
  window.addEventListener('load', function () {
    sw.register('sw.js', { updateViaCache: 'none' }).then(function (r) { document.addEventListener('visibilitychange', function () { if (!document.hidden) r.update().catch(function () {}); }); }).catch(function () {});
  });
})();
