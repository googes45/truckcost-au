// Preserve authentication callbacks; the public root always displays the homepage otherwise.
(() => {
  const query = new URLSearchParams(location.search);
  const hash = new URLSearchParams(location.hash.slice(1));
  const callback = ['code', 'access_token', 'refresh_token', 'error', 'error_code', 'error_description', 'token_hash']
    .some(key => query.has(key) || hash.has(key));
  if (!callback) return;
  const target = new URL('./app.html', location.href);
  target.search = location.search;
  target.hash = location.hash;
  location.replace(target.href);
})();
