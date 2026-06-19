/**
 * Contact form — client-side validation + async POST.
 *
 * Validation:
 *   - All fields required (name, email, subject, message)
 *   - Email matches a permissive pattern (HTML5 input[type=email] also helps)
 *   - message >= 10 chars
 * Honeypot: hp_field must be empty. We always send it; server silently drops
 *   non-empty submissions.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const status = document.getElementById('formStatus');

const fields = {
  name: document.getElementById('fName'),
  email: document.getElementById('fEmail'),
  subject: document.getElementById('fSubject'),
  message: document.getElementById('fMessage'),
};

function setError(name, msg) {
  const errEl = form.querySelector(`[data-for="${name}"]`);
  if (errEl) errEl.textContent = msg ?? '';
  const wrap = fields[name]?.closest('.form-field');
  if (wrap) wrap.classList.toggle('has-error', Boolean(msg));
}

function validate(data) {
  let ok = true;
  if (!data.name.trim()) { setError('name', 'Name is required.'); ok = false; } else setError('name');
  if (!data.email.trim()) { setError('email', 'Email is required.'); ok = false; }
  else if (!EMAIL_RE.test(data.email.trim())) { setError('email', 'Enter a valid email.'); ok = false; }
  else setError('email');
  if (!data.subject.trim()) { setError('subject', 'Subject is required.'); ok = false; } else setError('subject');
  if (!data.message.trim()) { setError('message', 'Message is required.'); ok = false; }
  else if (data.message.trim().length < 10) { setError('message', 'Tell me a bit more (>= 10 chars).'); ok = false; }
  else setError('message');
  return ok;
}

function setStatus(kind, message) {
  status.className = 'form-status' + (kind ? ` is-${kind}` : '');
  status.innerHTML = message ? `<span class="prompt">$</span>${message}` : '';
}

// Clear field-level errors as the user types.
Object.entries(fields).forEach(([name, el]) => {
  el.addEventListener('input', () => {
    if (el.closest('.form-field')?.classList.contains('has-error')) {
      setError(name);
    }
  });
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  setStatus();

  const data = {
    name: fields.name.value,
    email: fields.email.value,
    subject: fields.subject.value,
    message: fields.message.value,
    hp_field: form.querySelector('input[name="hp_field"]')?.value || '',
  };

  if (!validate(data)) {
    setStatus('error', 'Please fix the highlighted fields.');
    return;
  }

  submitBtn.classList.add('is-loading');
  submitBtn.disabled = true;

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      let detail = 'Could not deliver message.';
      try {
        const body = await res.json();
        if (body?.detail) detail = body.detail;
      } catch { /* not JSON */ }
      throw new Error(detail);
    }

    setStatus('success', 'Message delivered. I will reply soon.');
    form.reset();
  } catch (err) {
    setStatus('error', err.message || 'Network error — try again later.');
  } finally {
    submitBtn.classList.remove('is-loading');
    submitBtn.disabled = false;
  }
});
