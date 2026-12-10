// Preserve authentication callbacks; ordinary browser visitors see the homepage; legacy installed apps open the workspace.
(() => {
  const query = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.slice(1));
  const callback = ['code', 'access_token', 'refresh_token', 'error', 'error_code', 'error_description', 'token_hash']
    .some(key => query.has(key) || hash.has(key));
  const installed = window.matchMedia?.('(display-mode: standalone)')?.matches || navigator.standalone === true;
  if (!callback && !installed) return;
  const target = new URL('./app.html', location.href);
  target.search = location.search;
  target.hash = location.hash;
  location.replace(target.href);
})();
