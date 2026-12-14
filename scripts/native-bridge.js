import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Geolocation } from '@capacitor/geolocation';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { deviceMode, callbackSuffix, connectLocation, createExports, localWriter } from './native-services.js';

// This bridge is bundled only in the installed app. Default to no web billing
// even during startup, before a native plugin responds.
const mode = deviceMode(location);
const mobile = window.TruckingCostrNative = {
  isNative: true, mode,
  storageKey: mode ? 'truckcost_au_device_v1_' + mode : null,
  async exportFile(name, payload) {
    if (!Capacitor.isNativePlatform()) return window.toast('File sharing needs the installed app.');
    if (!confirm('This file can contain financial and location data. Save it somewhere private or share with a trusted recipient only. Continue?')) return;
    try { await exports.send(name, payload); }
    catch { window.toast('Export cancelled or unavailable. Your records are unchanged.'); }
  }
};
if (mode) {
  mobile.writer = localWriter((key,value) => localStorage.setItem(key,value), failed => {
    if (!failed) {
      document.getElementById('saveWarning')?.remove();
      return;
    }
    const warning = document.createElement('dialog');
    warning.id = 'saveWarning';
    warning.innerHTML = '<h2>Changes haven’t been saved</h2><p>Keep the app open. Export a backup now, then free up phone storage and retry. Your last successful save is unchanged.</p><button class="btn secondary">Export backup</button> <button class="btn">Retry save</button>';
    warning.addEventListener('cancel', event => event.preventDefault());
    const [backup,retry] = warning.querySelectorAll('button');
    backup.onclick = () => window.exportData();
    retry.onclick = () => {
      if (window.save()) window.toast('Saved on this phone');
      else retry.textContent = 'Couldn’t save. Try again';
    };
    document.body.append(warning);
    warning.showModal();
  });
}
const exports = createExports({files: Filesystem, share: Share, cache: Directory.Cache, utf8: Encoding.UTF8});

if (Capacitor.isNativePlatform()) {
  void exports.prune().catch(() => {});
  const gps = connectLocation(Geolocation);
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: gps });
  function suspend() {
    gps.clearAll();
    window.pauseTrip?.('Paused — app moved to background');
  }
  App.addListener('appStateChange', ({ isActive }) => { if (!isActive) suspend(); });
  window.addEventListener('pagehide', suspend);
  // The OS can return the same launch URL again after navigation. Remember
  // only its digest in this WebView session and never persist an auth URL.
  let opening = false;
  async function openLink(raw, launch = false) {
    const suffix = callbackSuffix(raw);
    if (!suffix || opening || mobile.writer?.pending) return;
    opening = true;
    try {
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(suffix));
      const mark = Array.from(new Uint8Array(bytes)).join('.');
      if (sessionStorage.getItem('tc-link-used') === mark) return;
      sessionStorage.setItem('tc-link-used', mark);
      if (launch && location.search + location.hash === suffix) return;
      if (window.pauseTrip) window.pauseTrip('Paused — account link opened');
      // Relative path also works on capacitor://localhost, where origin can be null.
      location.replace('/' + suffix);
    } catch { window.toast?.('Could not open this link. Request a new link.'); }
    finally { opening = false; }
  }
  App.addListener('appUrlOpen', ({ url }) => openLink(url));
  App.getLaunchUrl().then(result => { if (result?.url) return openLink(result.url, true); }).catch(() => {});
  if (Capacitor.getPlatform() === 'android') {
    App.addListener('backButton', ({canGoBack}) => {
      if (mobile.writer?.pending) return;
      const colours = document.querySelector('#colour-dialog[open]');
      if (colours) return colours.close();
      if (document.querySelector('#modal.open')) return window.closeModal();
      if (document.querySelector('#fleetBody')) return window.go('more');
      if (document.querySelector('#app:not(.hidden) .nav button.active:not([data-tab="home"])')) return window.go('home');
      if (canGoBack && !mobile.mode) return history.back();
      App.minimizeApp();
    });
  }
}
