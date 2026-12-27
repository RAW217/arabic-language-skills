/* مفتاح Web3Forms: مخصص للنشر في المواقع. يصل كل اقتراح إلى البريد المرتبط به. */
const WEB3FORMS_KEY = 'c3f700cc-02f1-4f0a-838e-628542c70426';

/* ما يُحفظ في متصفح الزائر: الدروس المراجَعة وآخر درس والمظهر */
const store = {
  get(k, v) { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
document.getElementById('theme').addEventListener('click', () => {
  const root = document.documentElement, dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

/* الاختبار */
const quiz = document.querySelector('.quiz');
if (quiz) {
  const score = document.getElementById('score'), again = document.getElementById('again'), first = score.textContent, items = [...quiz.children];
  const update = () => {
    const done = items.filter(li => li.dataset.r), right = done.filter(li => li.dataset.r === '1').length;
    score.textContent = done.length ? `إجاباتك الصحيحة: ${right} من ${done.length}${done.length === items.length ? '. أكملت الاختبار' : `. المتبقي: ${items.length - done.length}`}` : first;
    score.style.setProperty('--p', done.length / items.length * 100 + '%');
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
    scrollTo({ top: 0 });
  });
}

/* الفصل: قسم واحد في كل مرة، والرابط يحدد القسم المفتوح */
const secs = [...document.querySelectorAll('.lesson')];
if (secs.length) {
  const ch = location.pathname.match(/(\d)(?:\.html)?$/)?.[1], main = document.getElementById('main'), after = document.querySelector('.next');
  const lessons = secs.filter(s => /^s\d+$/.test(s.id)), name = s => s.querySelector('h2').lastChild.textContent, tabs = [...document.querySelectorAll('.tabs a')];
  const el = (tag, cls, html) => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });
  const prog = el('div', 'sprog', '<p>راجعت من الفصل <b></b></p><span class="track"><i></i></span>');
  document.querySelector('.toc nav').prepend(prog);
  const dots = el('nav', 'dots', '<span></span><ol>' + lessons.map((s, i) => `<li><a href="#${s.id}" aria-label="الدرس ${i + 1}: ${name(s)}"></a></li>`).join('') + '</ol>');
  dots.setAttribute('aria-label', 'دروس الفصل');
  secs[0].before(dots);
  const pager = el('nav', 'pgr', '');
  pager.setAttribute('aria-label', 'التنقل بين الأقسام');
  after.before(pager);
  const progress = () => {
    const d = store.get('done', []);
    lessons.forEach(s => {
      const on = d.includes(ch + '#' + s.id);
      s.querySelector('.done').setAttribute('aria-pressed', on);
      document.querySelectorAll(`.toc a[href="#${s.id}"],.mtoc a[href="#${s.id}"],.dots a[href="#${s.id}"]`).forEach(a => a.parentNode.classList.toggle('dn', on));
    });
    const p = Math.round(lessons.filter(s => d.includes(ch + '#' + s.id)).length / lessons.length * 100) + '%';
    prog.querySelector('b').textContent = p; prog.style.setProperty('--p', p);
  };
  lessons.forEach(s => {
    const b = el('button', 'done', 'راجعته'), k = ch + '#' + s.id;
    b.type = 'button'; b.setAttribute('aria-label', 'راجعت درس ' + name(s));
    b.addEventListener('click', () => { const d = store.get('done', []); store.set('done', d.includes(k) ? d.filter(x => x !== k) : [...d, k]); progress(); });
    s.querySelector('.pg').append(b);
  });
  const show = move => {
    const cur = secs.find(s => '#' + s.id === location.hash) || secs.find(s => s.classList.contains('on')) || secs[0], i = secs.indexOf(cur), n = lessons.indexOf(cur), prev = secs[i - 1], nxt = secs[i + 1];
    secs.forEach(s => s.classList.toggle('on', s === cur));
    document.querySelectorAll('.toc a,.mtoc a').forEach(a => a.hash === '#' + cur.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    tabs.forEach((a, t) => (t ? a.hash === '#' + cur.id : n >= 0) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (n >= 0) { tabs[0].hash = cur.id; store.set('last', { u: `${ch}.html#${cur.id}`, t: name(cur) }); }
    dots.hidden = n < 0; dots.firstChild.textContent = `الدرس ${n + 1} من ${lessons.length}`;
    [...dots.lastChild.children].forEach((li, k) => { li.classList.toggle('on', k === n); k === n ? li.firstChild.setAttribute('aria-current', 'true') : li.firstChild.removeAttribute('aria-current'); });
    pager.innerHTML = (prev ? `<a class="pv" href="#${prev.id}"><small>السابق</small><b>${name(prev)}</b></a>` : '')
      + (nxt ? `<a class="nx" href="#${nxt.id}"><small>التالي</small><b>${name(nxt)}</b></a>` : `<a class="nx" href="${after.getAttribute('href')}"><small>${after.children[0].textContent}</small><b>${after.children[1].textContent}</b></a>`);
    if (move) { scrollTo({ top: 0, behavior: 'instant' }); const h = cur.querySelector('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  document.documentElement.classList.add('js');
  progress(); show(secs.some(s => '#' + s.id === location.hash));
  addEventListener('hashchange', () => { if (secs.some(s => '#' + s.id === location.hash)) show(true); });
}
document.querySelector('.mtoc')?.addEventListener('click', e => { if (e.target.closest('a')) e.currentTarget.open = false; });

/* الرئيسية: التقدم وآخر درس */
const stats = document.getElementById('stats');
if (stats) {
  const d = store.get('done', []), last = store.get('last', null), links = [...document.querySelectorAll('.chs li a')];
  const key = a => a.getAttribute('href').replace('.html', ''), read = links.filter(a => d.includes(key(a)));
  read.forEach(a => a.parentNode.classList.add('dn'));
  document.querySelectorAll('.chs article').forEach(a => {
    const all = a.querySelectorAll('li').length, n = a.querySelectorAll('li.dn').length, t = document.createElement('span');
    t.className = 'track'; t.innerHTML = '<i></i>'; t.style.setProperty('--p', n / all * 100 + '%');
    a.querySelector('header').after(t); a.classList.toggle('full', n === all);
  });
  const [p, c] = stats.querySelectorAll('dd');
  p.textContent = Math.round(read.length / links.length * 100) + '%'; c.textContent = `${read.length}/${links.length}`; stats.hidden = false;
  if (last) { const r = document.getElementById('resume'); r.href = last.u; r.querySelector('b').textContent = last.t; r.hidden = false; }
}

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
