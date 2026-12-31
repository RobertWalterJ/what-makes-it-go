// Offline copy and the Install button. The button only shows when the browser says the app can be installed
if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
{ let ask = null; const keep = document.getElementById('keep');
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; keep.hidden = false; });
  addEventListener('appinstalled', () => { ask = null; keep.hidden = true; });
  document.getElementById('install').addEventListener('click', async () => { if (!ask) return; ask.prompt(); await ask.userChoice; ask = null; keep.hidden = true; }); }
