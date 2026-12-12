const menu = document.querySelector('.menu-toggle');
const links = document.getElementById('site-links');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open', open);
});
links.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  menu.setAttribute('aria-expanded', 'false');
  links.classList.remove('open');
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
  menu.setAttribute('aria-expanded', 'false');
  links.classList.remove('open');
  menu.focus();
});
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {}));
}

// Only the public availability flag is used here. The app checks the driver's own plan.
async function checkOwnerPlan() {
  const link = document.getElementById('owner-subscribe');
  const note = document.getElementById('owner-availability');
  if (!link || !note) return;
  link.hidden = true;
  note.textContent = 'Checking checkout availability…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch('https://yxbuafwhfyxyrfvzbzpb.supabase.co/functions/v1/owner-billing', {
      cache: 'no-store', credentials: 'omit', redirect: 'error', signal: controller.signal
    });
    if (response.ok && (await response.json()).enabled === true) {
      link.hidden = false;
      note.textContent = 'Sign in or create an account, then confirm your subscription on Stripe.';
    } else {
      note.textContent = 'Checkout is temporarily unavailable. You can still try the demo without a card.';
    }
  } catch {
    note.textContent = 'We couldn’t check availability. Open the app and select More to check your plan.';
  } finally {
    clearTimeout(timeout);
  }
}

checkOwnerPlan();
window.addEventListener('pageshow', event => {
  if (event.persisted) checkOwnerPlan();
});

// Quote software for the actual fleet size. All calculations use integer cents.
function monthlyFleetCost(count) {
  if (!Number.isSafeInteger(count) || count < 1 || count > 100) return null;
  const net = count * 1400;
  return { net, gross: net + Math.round(net / 10) };
}

function showFleetEstimate() {
  const box = document.getElementById('fleet-estimate');
  if (!box) return;
  const input = document.getElementById('fleet-count');
  const output = document.getElementById('fleet-result');
  const aud = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' });
  function update() {
    const count = input.valueAsNumber;
    const cost = monthlyFleetCost(count);
    if (!cost) {
      output.textContent = Number.isSafeInteger(count) && count > 100
        ? 'Request a custom quote for 101 or more trucks.'
        : 'Enter a whole number of trucks, starting at 1.';
      return;
    }
    const total = document.createElement('strong');
    total.textContent = aud.format(cost.gross / 100) + ' a month incl. GST';
    output.replaceChildren(total, aud.format(cost.net / 100) + ' before GST');
  }
  input.addEventListener('input', update);
  update();
  box.hidden = false;
}
showFleetEstimate();
