document.getElementById('year').textContent = new Date().getFullYear();

const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  statusEl.className = '';

  if (!data.name.trim() || !data.message.trim()) {
    statusEl.textContent = 'نام و پیام را کامل کن.';
    statusEl.className = 'err';
    return;
  }

  const btn = form.querySelector('button');
  btn.disabled = true;
  statusEl.textContent = 'در حال ارسال...';

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok) {
      form.reset();
      statusEl.textContent = 'پیامت ارسال شد. ممنون!';
      statusEl.className = 'ok';
    } else {
      statusEl.textContent = out.error || 'ارسال نشد. دوباره تلاش کن.';
      statusEl.className = 'err';
    }
  } catch {
    statusEl.textContent = 'مشکل اتصال. دوباره تلاش کن.';
    statusEl.className = 'err';
  } finally {
    btn.disabled = false;
  }
});
