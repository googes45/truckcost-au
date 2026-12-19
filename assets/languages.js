// Interface strings only. The only request is a static catalogue on this origin.
// Never send form values, driver details or workspace contents for translation.
(() => {
  'use strict';
  const key = 'tc-language';
  const picker = document.getElementById(key);
  if (!picker) return;
  const choices = new Map(Array.from(picker.options, o => [o.value, o]));
  const root = document.documentElement;
  const caption = document.getElementById('language-caption');
  const login = document.getElementById('login');
  const originals = new WeakMap();
  const catalogues = new Map([['en', null]]);
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  status.setAttribute('translate', 'no');
  status.lang = 'en-AU';
  status.hidden = true;
  picker.parentElement.append(status);
  let current = 'en';
  let revision = 0;
  let messages = null;

  function label(source) {
    return messages && Object.hasOwn(messages, source) ? messages[source] : source;
  }

  function translate(text) {
    if (!messages || Object.hasOwn(messages, text)) return label(text);
    let m = text.match(/^([A$0-9,.]+) (a month incl\. GST|before GST)$/);
    if (m) return m[1] + ' ' + label(m[2]);
    m = text.match(/^Background (#[A-F0-9]{6}) \/ Accent (#[A-F0-9]{6})$/);
    if (m) return label('Background') + ' ' + m[1] + ' / ' + label('Accent') + ' ' + m[2];
    m = text.match(/^(Unpaid order\. )?One custom scheme for (.+) only\. Background (#[a-f0-9]{6}) and accent (#[a-f0-9]{6})\. A\$53\.90 once including GST\. This does not include a subscription\.$/);
    if (m) return (m[1] ? label('Unpaid order.') + ' ' : '') + label('For this account only') + ' · ' + m[2] + ' · ' +
      label('Background') + ' ' + m[3] + ' / ' + label('Accent') + ' ' + m[4] + ' · ' +
      label('A$53.90 once including GST') + ' · ' + label('Subscription not included.');
    // Translate only the labels around the original AUD, percentage and distance values.
    m = text.match(/^([\d,]+) recorded km · ([\d,]+) vehicles?$/);
    if (m) return label('Recorded distance') + ' ' + m[1] + ' km · ' + label('Vehicles') + ' ' + m[2];
    m = text.match(/^([\d,]+) jobs?$/);
    if (m) return label('Jobs') + ' · ' + m[1];
    m = text.match(/^Total (\$[\d,.]+)$/);
    if (m) return label('Total') + ' ' + m[1];
    m = text.match(/^(-?[\d.]+%) true-cost margin · (.+\/km)$/);
    if (m) return label('True-cost margin') + ' ' + m[1] + ' · ' + m[2];
    m = text.match(/^Minimum revenue for target margin: (.+)$/);
    if (m) return label('Minimum revenue for target margin') + ' ' + m[1];
    m = text.match(/^Fuel (.+) · truck overhead (.+) · (measured fuel|estimated fuel)$/);
    if (m) return label('Fuel') + ' ' + m[1] + ' · ' + label('Truck overhead') + ' ' +
      (m[2] === 'excluded until you record distance' ? label('Excluded until you record distance') : m[2]) + ' · ' + label(m[3]);
    m = text.match(/^True-cost estimate · Margin (-?[\d.]+%) · Total cost (.+)$/);
    if (m) return label('True-cost margin') + ' ' + m[1] + ' · ' + label('Total cost') + ' ' + m[2];
    m = text.match(/^Fuel: (.+) \((.+)\) · Truck overhead allocation: (.+)$/);
    if (m) return label('Fuel') + ' ' + m[1] + ' (' + label(m[2]) + ') · ' + label('Truck overhead') + ' ' + label(m[3]);
    return text;
  }

  function render(node) {
    const el = node.parentElement;
    if (!el || !node.data.trim() ||
        el.closest('script,style,textarea,pre,code,[translate=no],[contenteditable],[data-record]')) return;
    if (login) {
      if (el.matches('b:not([data-label]),p[style*="pre-wrap"],.item .small.muted')) return;
      // Fixed category labels can be translated. A vehicle, fleet or other record
      // with an explicit option value must keep the original user-provided name.
      if (el.tagName === 'OPTION') {
        if (el.hasAttribute('value') && !el.hasAttribute('data-tc-option')) return;
        if (!el.hasAttribute('value')) {
          el.value = el.textContent;
          el.dataset.tcOption = 'true';
        }
      }
    }
    const remembered = originals.get(node);
    const source = remembered?.shown === node.data ? remembered.source : node.data;
    const clean = source.trim();
    const next = translate(clean);
    if (next === clean && source === node.data) return;
    const shown = source.replace(clean, () => next);
    originals.set(node, {source, shown});
    if (node.data !== shown) node.data = shown;
  }

  function scan(container) {
    if (container.nodeType === Node.TEXT_NODE) return render(container);
    if (container.nodeType !== Node.ELEMENT_NODE) return;
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) render(walker.currentNode);
    if (!login) return;
    const password = document.getElementById('cloudPassword');
    if (password) password.placeholder = label('At least 8 characters');
    const odometer = document.getElementById('fo');
    if (odometer) odometer.placeholder = label('Required for consumption');
    for (const close of document.querySelectorAll('.close[aria-label]')) {
      close.setAttribute('aria-label', label('Close'));
    }
  }

  function read() {
    try {
      const saved = localStorage.getItem(key);
      if (choices.has(saved)) return saved;
    } catch { return current; }
    return 'en';
  }

  function save(code) {
    try { localStorage.setItem(key, code); } catch { /* Keep the in-page choice. */ }
  }

  async function select(code, remember = false) {
    if (!choices.has(code)) return;
    const request = ++revision;
    picker.value = code;
    status.hidden = true;
    if (remember) save(code);
    picker.setAttribute('aria-busy', 'true');
    try {
      if (!catalogues.has(code)) {
        const response = await fetch('./assets/locales/' + code + '.json?v=20261219-1', {credentials: 'omit'});
        if (!response.ok) throw Error('Unavailable');
        const data = await response.json();
        if (!data?.Language || !data['Open app']) throw Error('Invalid catalogue');
        catalogues.set(code, data);
      }
    } catch {
      if (request !== revision) return;
      picker.value = current;
      if (remember) save(current);
      status.textContent = 'Could not load ' + choices.get(code).text + '. Reconnect and try again.';
      status.hidden = false;
      return;
    } finally {
      if (request === revision) picker.removeAttribute('aria-busy');
    }
    if (request !== revision) return;
    const choice = choices.get(code);
    messages = catalogues.get(code);
    current = code;
    root.lang = choice.lang;
    root.dir = choice.dir;
    caption.textContent = label('Language');
    if (login) login.dataset.headline = label('Know your costs.') + '\n' + label('Own your road.');
    scan(document.body);
  }

  function sync() {
    const saved = read();
    if (saved !== picker.value || (saved !== current && !picker.hasAttribute('aria-busy'))) select(saved);
  }
  picker.addEventListener('change', () => select(picker.value, true));
  window.addEventListener('pageshow', () => setTimeout(sync, 0));
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) sync(); });
  new MutationObserver(records => {
    if (!messages) return;
    for (const rec of records) {
      if (rec.type === 'characterData') render(rec.target);
      else for (const node of rec.addedNodes) scan(node);
    }
  }).observe(document.body, {childList:true, subtree:true, characterData:true});
  select(read());
})();
