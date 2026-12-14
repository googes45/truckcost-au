// Standard themes are a device preference shared with the homepage.
// A paid palette stays in memory only for the verified account.
(() => {
  'use strict';
  const root = document.documentElement;
  const meta = document.querySelector('meta[name="theme-color"]');
  const byId = id => document.getElementById(id);
  const dialog = byId('colour-dialog');
  const options = [...dialog.querySelectorAll('[data-choice]')];
  const custom = dialog.querySelector('[data-choice="custom"]');
  const designer = byId('colour-designer');
  const note = byId('colour-note');
  const base = byId('custom-base'), accent = byId('custom-accent');
  const sample = byId('colour-sample'), review = byId('review-colours');
  const native = !!window.TruckingCostrNative?.isNative;
  const key = 'tc-colour';
  const standard = name => ['blue','gold','red'].includes(name);
  let modeKey = null, active = false;
  function read(name) {
    try { return localStorage.getItem(name); } catch { return undefined; }
  }
  function save(name, value) {
    try { localStorage.setItem(name, value); }
    catch { message('Colour changed for this session only.'); }
  }
  function message(text) {
    byId('preview-info').hidden = !native || !!text;
    note.hidden = !text;
    note.textContent = text;
  }
  function luminance(hex) {
    const rgb = hex.slice(1).match(/../g).map(x => parseInt(x,16)/255)
      .map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
    return rgb[0]*.2126 + rgb[1]*.7152 + rgb[2]*.0722;
  }
  function contrast(hex) {
    return luminance(hex) > .179 ? '#000' : '#fff';
  }
  function paint() {
    root.toggleAttribute('data-custom', active);
    custom.hidden = !modeKey;
    designer.hidden = !!modeKey;
    const name = active ? 'custom' : root.dataset.scheme;
    for (const button of options) {
      button.setAttribute('aria-pressed', String(button.dataset.choice === name));
    }
    meta.content = getComputedStyle(root).getPropertyValue('--header').trim();
  }
  function sync() {
    const saved = read(key);
    if (standard(saved)) root.dataset.scheme = saved;
    if (modeKey) active = read(modeKey) !== 'standard';
    paint();
  }
  for (const button of options) button.addEventListener('click', () => {
    const name = button.dataset.choice;
    if (!standard(name) && !(name === 'custom' && modeKey)) return;
    active = name === 'custom';
    if (!active) {
      root.dataset.scheme = name;
      save(key, name);
    }
    if (modeKey) save(modeKey, active ? 'custom' : 'standard');
    paint();
  });
  function preview() {
    const bg = base.value, action = accent.value;
    sample.style.backgroundColor = bg;
    sample.style.color = contrast(bg);
    sample.lastElementChild.style.backgroundColor = action;
    sample.lastElementChild.style.color = contrast(action);
    byId('colour-codes').textContent = 'Background '+bg.toUpperCase()+' / Accent '+action.toUpperCase();
    if (!native) review.href = './app.html?colour=review&base='+bg.slice(1)+'&accent='+action.slice(1);
  }
  review.addEventListener('click', event => {
    if (native || !window.reviewAppColours) return;
    if (window.reviewAppColours(base.value, accent.value)) {
      event.preventDefault();
      dialog.close();
    }
  });
  for (const input of [base,accent]) input.addEventListener('input', preview);
  document.addEventListener('click', event => {
    if (!event.target.closest('.choose-colours')) return;
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  });
  window.addEventListener('storage', event => {
    if (event.key === key || (modeKey && event.key === modeKey)) sync();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  window.TruckColours = {
    clear() {
      modeKey = null;
      active = false;
      for (const name of ['--custom-base','--custom-accent','--base-text','--action-text','--surface-tone','--soft-text']) {
        root.style.removeProperty(name);
      }
      if (dialog.open) dialog.close();
      designer.open = false;
      base.value = base.defaultValue;
      accent.value = accent.defaultValue;
      preview();
      message('');
      paint();
    },
    restore(userId, bg, action, purchased = false) {
      if (!userId || ![bg,action].every(x => typeof x === 'string' && /^#[0-9a-f]{6}$/.test(x))) return;
      modeKey = 'tc-colour-mode:' + userId;
      root.style.setProperty('--custom-base', bg);
      root.style.setProperty('--custom-accent', action);
      const light = luminance(bg);
      root.style.setProperty('--base-text', contrast(bg));
      // Pale and very dark choices need only a slight shift. For midtones,
      // increase panel contrast in the direction opposite the chosen text.
      root.style.setProperty('--surface-tone',
        light < .055 || (light > .179 && light < .6) ? '#fff' : '#000');
      root.style.setProperty('--soft-text',
        light < .055 ? '#e4eaf1' : light > .6 ? '#282c35' : contrast(bg));
      root.style.setProperty('--action-text', contrast(action));
      if (purchased) save(modeKey, 'custom');
      sync();
    },
    message
  };
  byId('colour-order').hidden = native;
  byId('preview-info').hidden = !native;
  preview();
  paint();
})();
