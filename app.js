/* مفتاح Web3Forms: مخصص للنشر في المواقع. يصل كل اقتراح إلى البريد المرتبط به. */
const WEB3FORMS_KEY = '';

/* الاختبار */
const quiz = document.querySelector('.quiz');
if (quiz) {
  const score = document.getElementById('score'), again = document.getElementById('again'), first = score.textContent, items = [...quiz.children];
  const update = () => {
    const done = items.filter(li => li.dataset.r), right = done.filter(li => li.dataset.r === '1').length;
    score.textContent = done.length ? `إجاباتك الصحيحة: ${right} من ${done.length}${done.length === items.length ? '. أكملت الاختبار' : `. المتبقي: ${items.length - done.length}`}` : first;
    again.hidden = !done.length;
  };
  quiz.addEventListener('click', e => {
    const b = e.target.closest('.opts button'), li = b?.closest('li');
    if (!b || li.dataset.r) return;
    const all = [...li.querySelectorAll('.opts button')], good = all[+li.dataset.a];
    li.dataset.r = b === good ? '1' : '0';
    good.classList.add('good');
    if (b !== good) b.classList.add('bad');
    all.forEach(x => { x.disabled = true; });
    const why = li.querySelector('.why');
    why.hidden = false; why.tabIndex = -1; why.focus({ preventScroll: true });
    update();
  });
  again.addEventListener('click', () => {
    items.forEach(li => { delete li.dataset.r; li.querySelector('.why').hidden = true; li.querySelectorAll('.opts button').forEach(b => { b.disabled = false; b.className = ''; }); });
    update();
    document.getElementById('quiz').scrollIntoView();
  });
}

/* الدرس الظاهر في قائمة المحتويات */
const links = new Map([...document.querySelectorAll('.toc a')].map(a => [a.hash.slice(1), a]));
if (links.size && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.removeAttribute('aria-current'));
    links.get(e.target.id)?.setAttribute('aria-current', 'true');
  }), { rootMargin: '-20% 0px -70%' });
  document.querySelectorAll('.lesson').forEach(s => io.observe(s));
}
document.querySelector('.mtoc')?.addEventListener('click', e => { if (e.target.closest('a')) e.currentTarget.open = false; });

/* الاقتراحات */
const form = document.getElementById('sform');
if (form) {
  const state = document.getElementById('sstate'), btn = form.querySelector('.btn'), msg = form.message, err = document.getElementById('e-msg'), about = new URLSearchParams(location.search).get('about');
  if (about && [...form.about.options].some(o => o.value === about)) form.about.value = about;
  if (!WEB3FORMS_KEY) { btn.setAttribute('aria-disabled', 'true'); state.textContent = 'سيُفتح استقبال الاقتراحات قريبًا.'; }
  let busy = false;
  const check = () => { const ok = msg.value.trim().length > 0; err.hidden = ok; msg.setAttribute('aria-invalid', String(!ok)); return ok; };
  msg.addEventListener('input', () => { if (!err.hidden) check(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy || !WEB3FORMS_KEY) return;
    if (!check()) return msg.focus();
    const contact = form.contact.value.trim();
    busy = true; btn.setAttribute('aria-disabled', 'true'); state.textContent = 'جارٍ الإرسال…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY, subject: 'اقتراح لموقع مهارات اللغة العربية', from_name: 'موقع مهارات اللغة العربية',
          'الموضع': form.about.value, 'الاقتراح': msg.value.trim(), 'وسيلة التواصل': contact || 'لم يكتبها',
          ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) && { replyto: contact }), botcheck: form.botcheck.checked,
        }),
      });
      if (!r.ok || !(await r.json()).success) throw 0;
      msg.value = ''; form.contact.value = '';
      state.textContent = 'وصل اقتراحك. شكرًا لمساعدتك في تحسين الموقع.';
    } catch {
      state.textContent = 'تعذّر إرسال الاقتراح. تأكد من اتصالك ثم أرسله مرة أخرى.';
    }
    busy = false; btn.removeAttribute('aria-disabled');
  });
}
