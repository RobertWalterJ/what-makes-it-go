/* A new version is fetched in the background while the saved one is on the screen. This starts the new one by itself,
   but only if nobody has touched the screen yet, and never while the app is handed over. Loaded first, so it misses nothing. */
(() => {
  let sw = null; try { sw = window.isSecureContext && navigator.serviceWorker; } catch (e) {} if (!sw) return;   // some frames do not allow it
  const KEY = 'whatgoes:fresh', AWAY = 120000, AGAIN = 300000; let first = !sw.controller, touched = false, ready = false, left = 0;
  const start = () => { if (!ready || touched || document.body && document.body.classList.contains('given')) return;
    try { if (Date.now() - (+sessionStorage.getItem(KEY) || 0) < AGAIN) return; sessionStorage.setItem(KEY, Date.now()); } catch (e) { return; }   // never twice in a row
    ready = false; location.reload(); };
  const ask = () => sw.getRegistration().then(r => r && r.update()).catch(() => {});   // left to itself, the browser can put this off for half a minute or more
  for (const n of ['pointerdown', 'keydown', 'click']) addEventListener(n, () => { touched = true; }, true);
  sw.addEventListener('controllerchange', () => { if (first) { first = false; return; } ready = true; start(); });   // the first visit is already new
  // phones often bring an app back instead of opening it again: after two minutes away, that counts as opening it
  document.addEventListener('visibilitychange', () => { if (document.hidden) { left = Date.now(); return; } if (Date.now() - left > AWAY) touched = false; start(); ask(); });
  if (!first) ask();
})();
