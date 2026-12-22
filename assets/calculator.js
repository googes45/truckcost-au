// Inputs in one currency, before tax. Keep full precision until the display step.
const fields = ['offer', 'loaded', 'empty', 'burn', 'price', 'fixed', 'annual',
  'maintenance', 'hours', 'hourly', 'tolls', 'target'];

function roundUp(value) {
  // Avoid raising a quote by a cent for floating-point noise at an exact cent.
  const cents = value * 100;
  return Math.ceil(cents - Math.abs(cents) * Number.EPSILON * 4) / 100;
}

export function estimate(x) {
  if (fields.some(key => !Number.isFinite(x[key]) || x[key] < 0)
      || !x.loaded || !x.annual || !x.burn || x.target >= 100) return null;
  const distance = x.loaded + x.empty;
  const litres = x.kmPerLitre ? distance / x.burn : distance * x.burn / 100;
  const diesel = litres * x.price;
  const allocated = distance * x.fixed / x.annual;
  const wear = distance * x.maintenance;
  const truck = diesel + allocated + wear;
  const labour = x.hours * x.hourly;
  const total = truck + labour + x.tolls;
  const balance = x.offer - total;
  const quote = total / ((100 - x.target) / 100);
  const truckRate = truck / distance;
  const extra = truckRate * x.empty;
  const rate = quote / x.loaded;
  if (![quote, rate, total, distance, litres, extra, truckRate].every(Number.isFinite)
      || Math.max(quote, rate, total, truckRate) > Number.MAX_SAFE_INTEGER / 100) return null;
  return {
    distance, litres, diesel, allocated, wear, labour, total, balance,
    truckRate, jobRate: total / distance, extra,
    rateIncrease: extra / x.loaded, quote: roundUp(quote), rate: roundUp(rate),
    margin: x.offer ? 100 * (balance / x.offer) : null
  };
}

function setup() {
  const get = id => document.getElementById(id);
  const form = get('inputs');
  const inputs = fields.map(get);
  const number = new Intl.NumberFormat('en-AU', { maximumFractionDigits: 2 });
  const dollars = new Intl.NumberFormat('en-AU', {style: 'currency', currency: 'AUD'});
  const money = n => dollars.format(Math.abs(n) < 0.005 ? 0 : n);
  let kmPerLitre = false;
  function update() {
    const selected = get('units').value === 'perL';
    const burn = get('burn');
    if (selected !== kmPerLitre) {
      // Keep the same consumption when changing how it is expressed.
      if (burn.validity.valid) burn.value = String(Number((100 / burn.valueAsNumber).toPrecision(12)));
      kmPerLitre = selected;
    }
    get('fuel-label').textContent = kmPerLitre ? 'Fuel economy (km/L)' : 'Fuel use (L/100 km)';
    const x = Object.fromEntries(inputs.map(input => [input.id, input.valueAsNumber]));
    x.kmPerLitre = kmPerLitre;
    const invalid = inputs.find(input => !input.validity.valid);
    const result = invalid ? null : estimate(x);
    for (const input of inputs) input.setAttribute('aria-invalid', String(!input.validity.valid));
    const set = (id, value) => { get(id).textContent = value; };
    get('numbers').hidden = !result;
    get('balance').removeAttribute('data-sign');
    if (!result) {
      set('balance', 'Check entries');
      set('status', invalid ? invalid.labels[0].textContent.trim() + ' — ' + invalid.validationMessage
        : 'Check the distance, costs and target margin. The result is too large.');
      set('edit', 'Check my numbers');
      set('review', 'Check my numbers');
      return;
    }

    const { balance, margin, extra, rateIncrease, quote, rate } = result;
    set('balance', money(balance));
    const shortfall = balance <= -0.005;
    get('balance').dataset.sign = shortfall ? 'loss' : 'gain';
    const verdict = shortfall ? 'Loss on this offer' : balance < 0.005 ? 'Break-even'
      : x.offer >= quote ? 'Meets your target' : 'Below target margin';
    set('status', verdict + (margin === null ? '' : ' · ' + number.format(margin) + '% margin'));
    set('quote-label', 'Quote for ' + number.format(x.target) + '% margin');
    set('paid-leg', number.format(x.loaded) + ' km loaded');
    set('empty-leg', number.format(x.empty) + ' km empty');
    get('share').style.width = 100 * x.loaded / result.distance + '%';
    set('return-cost', x.empty
      ? 'Empty running adds ' + money(extra) + ' to the job, or ' + money(rateIncrease) + ' per loaded km, before extra time and tolls.'
      : 'All kilometres are loaded. Add any empty travel to the pick-up or home.');
    set('litres', ' (' + number.format(result.litres) + ' L)');
    for (const key of ['diesel', 'allocated', 'wear', 'labour', 'total']) set(key, money(result[key]));
    set('fees', money(x.tolls));
    set('truck-rate', money(result.truckRate));
    set('job-rate', money(result.jobRate));
    set('quote', money(quote));
    set('rate', money(rate));
    const changed = kmPerLitre || inputs.some(input => input.valueAsNumber !== Number(input.defaultValue));
    set('scenario',changed?'Your load · AUD':'Example · AUD');
    set('edit', changed ? 'Adjust my numbers' : 'Use my numbers');
    set('review', 'View estimate · ' + money(balance) + ' after costs');
  }
  form.addEventListener('input', update);
  get('units').addEventListener('change', update);
  form.addEventListener('reset', () => {
    kmPerLitre = false;
    requestAnimationFrame(update);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    get('results').focus({ preventScroll: true });
    get('results').scrollIntoView({ block: 'start' });
  });
  get('edit').addEventListener('click', event => {
    event.preventDefault();
    const input = inputs.find(field => !field.validity.valid) || get('offer');
    input.focus({preventScroll: true});
    input.select();
    input.scrollIntoView({block: 'center'});
  });
  window.addEventListener('pageshow', update);
  update();
  get('workspace').hidden = false;
}

if (typeof document !== 'undefined') setup();
