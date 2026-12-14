// Native-only helpers. No account data, auth tokens or GPS points are logged.
export function deviceMode(location) {
  if (location.hash) return '';
  if (location.search === '?device=local') return 'local';
  if (location.search === '?device=demo') return 'demo';
  return '';
}

export function callbackSuffix(raw) {
  let url;
  try { url = new URL(raw); } catch { return ''; }
  if (url.protocol !== 'truckingcostrau:' || url.host !== 'auth' ||
      url.username || url.password || url.pathname !== '/callback') return '';
  const fragment = new URLSearchParams(url.hash.slice(1));
  const query = url.searchParams;
  const auth = fragment.has('access_token') && fragment.has('refresh_token') &&
    ['signup', 'recovery', 'magiclink', 'invite', 'email_change'].includes(fragment.get('type'));
  if (!auth && !query.get('code') && ![query, fragment].some(p => p.get('error') || p.get('error_code'))) return '';
  // Never accept a billing route, device mode or a destination from an app link.
  for (const params of [query,fragment]) {
    for (const name of [...params.keys()]) {
      if (!['code','access_token','refresh_token','expires_at','expires_in','token_type','type','error','error_code','error_description'].includes(name)) params.delete(name);
    }
  }
  return url.search + url.hash;
}

export function connectLocation(provider) {
  const watches = new Map();
  let nextId = 1;
  const release = id => {
    if (id != null) provider.clearWatch({ id }).catch(() => {});
  };
  function clearWatch(id) {
    const key = watches.get(id);
    watches.delete(id);
    release(key);
  }
  return {
    getCurrentPosition(success, error, options = {}) {
      provider.getCurrentPosition(options).then(success, failure => error?.(failure));
    },
    watchPosition(success, error, options = {}) {
      const id = nextId++;
      watches.set(id, null);
      function failed(failure) {
        if (!watches.has(id)) return;
        clearWatch(id);
        error?.(failure);
      }
      Promise.resolve().then(() => {
        if (!watches.has(id)) return;
        return provider.watchPosition(options, (position, failure) => {
          if (!watches.has(id)) return;
          if (failure) failed(failure);
          else if (position) success(position);
        });
      }).then(nativeId => {
        if (watches.has(id)) watches.set(id, nativeId);
        else release(nativeId);
      }, failed);
      return id;
    },
    clearWatch,
    clearAll() { for (const id of watches.keys()) clearWatch(id); }
  };
}

// Use only the system share sheet. Do not upload to a default destination.
// A receiving Android app can read after the chooser closes, so prune stale
// cache files on the next launch rather than deleting a selected file early.
export function createExports({ files, share, cache, utf8, now = Date.now }) {
  const dir = 'truckingcostr-exports';
  const pathFor = name => ({ directory: cache, path: dir + '/' + name });
  let busy = false;
  async function prune() {
    const results = await files.readdir({ path: dir, directory: cache }).catch(() => ({ files: [] }));
    for (const item of results.files) {
      if (/^\d+-truckingcostr-[\w.-]+\.(json|csv)$/.test(item.name) &&
          Number(item.name.split('-')[0]) < now() - 86400000) {
        await files.deleteFile(pathFor(item.name)).catch(() => {});
      }
    }
  }
  async function send(name, data) {
    if (busy) return;
    if (!/^truckingcostr-[\w-]+\.(json|csv)$/.test(name) || typeof data !== 'string') throw Error('Invalid export');
    busy = true;
    const target = pathFor(now() + '-' + name);
    try {
      const { uri } = await files.writeFile({ ...target, data, encoding: utf8, recursive: true });
      if (!uri?.startsWith('file://')) throw Error('Invalid export path');
      await share.share({ title: name, files: [uri], dialogTitle: 'Save or share your export' });
    } catch (error) {
      await files.deleteFile(target).catch(() => {});
      throw error;
    } finally { busy = false; }
  }
  return { send, prune };
}

// A quota failure must not look like a completed save. Keep the current records
// in memory and leave the previous durable copy untouched until retry succeeds.
export function localWriter(write, report) {
  let pending = false;
  return {
    get pending() { return pending; },
    store(key, state) {
      try {
        write(key, JSON.stringify(state));
      } catch {
        if (!pending) { pending = true; report(true); }
        return false;
      }
      if (pending) { pending = false; report(false); }
      return true;
    }
  };
}
