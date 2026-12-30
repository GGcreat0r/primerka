// ПОВЕДЕНИЕ. Собирает сайт из данных (data.js) и того, что ввёл человек.
{
const $ = (id) => document.getElementById(id);
// Всё, что ввёл человек, превращаем в обычный текст, чтобы через название нельзя было подсунуть код
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const money = (n) => n.toLocaleString('ru-RU') + ' ₽';

const st = { t: 'dent', n: '', c: '', g: 'Екатеринбург', p: '+7 900 000-00-00', view: 'desk' };
const pick = { help: 0, works: [0, 1], service: 0, day: 0, slot: 0 };
let client = false;

/* ---------- Цвет: следим, чтобы текст всегда читался ---------- */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const mix = (a, b, k) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * k));
function palette(c) {
  const ink = '#15181E';
  const on = contrast(c, '#FFFFFF') >= 4.5 || contrast(c, '#FFFFFF') > contrast(c, ink) ? '#FFFFFF' : ink;
  let text = c;
  while (contrast(text, '#F1F1EF') < 4.6) text = mix(text, '#000000', 0.08);
  return { '--a': c, '--on': on, '--at': text, '--deep': mix(c, '#000000', 0.18), '--soft': mix(c, '#FFFFFF', 0.88) };
}

/* ---------- Картинки, нарисованы кодом ---------- */
const art = {
  dent: `<svg viewBox="0 0 480 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="480" height="440" fill="var(--a)"/><circle cx="392" cy="70" r="190" fill="var(--deep)" opacity=".55"/>
    <defs><clipPath id="ID"><path d="M240 104C206 74 122 66 108 144C97 212 132 240 146 294C157 340 161 392 191 392C223 392 213 300 240 300C267 300 257 392 289 392C319 392 323 340 334 294C348 240 383 212 372 144C358 66 274 74 240 104Z"/></clipPath></defs>
    <ellipse cx="240" cy="404" rx="128" ry="14" fill="var(--deep)"/>
    <g clip-path="url(#ID)"><rect width="480" height="440" fill="#fff"/><path d="M300 60C340 150 300 250 262 300L330 420H420V40Z" fill="var(--soft)"/><path d="M146 160C146 126 168 112 192 114" fill="none" stroke="var(--soft)" stroke-width="18" stroke-linecap="round"/></g>
    <g fill="#fff"><path d="M404 96q5 31 36 36q-31 5-36 36q-5-31-36-36q31-5 36-36Z"/><path d="M76 250q4 21 25 25q-21 4-25 25q-4-21-25-25q21-4 25-25Z"/></g></svg>`,
  auto: `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <rect width="640" height="400" fill="var(--a)"/><path d="M24 306H616V356H24Z" fill="var(--deep)" opacity=".45"/>
    <rect y="356" width="640" height="44" fill="#15181E"/>
    <g fill="#15181E"><rect x="36" y="40" width="26" height="320"/><rect x="578" y="40" width="26" height="320"/><rect x="24" y="346" width="50" height="14"/><rect x="566" y="346" width="50" height="14"/><rect x="60" y="262" width="150" height="12"/><rect x="430" y="262" width="150" height="12"/></g>
    <path d="M84 222C86 188 112 178 154 172L208 120C220 109 232 104 250 104H378C398 104 410 109 424 121L474 170C532 177 562 190 566 224V244C566 250 562 254 556 254H94C88 254 84 250 84 244Z" fill="#fff"/>
    <path d="M84 222H566V244C566 250 562 254 556 254H94C88 254 84 250 84 244Z" fill="#D9DCE0"/>
    <path d="M220 170L250 134C254 129 258 127 265 127H308V170ZM324 127H374C384 127 391 130 398 136L434 170H324Z" fill="#15181E"/><path d="M250 134L236 170H256L280 127H265C258 127 254 129 250 134Z" fill="#fff" opacity=".25"/>
    <path d="M316 176V240" stroke="#B9BDC4" stroke-width="3"/><rect x="334" y="186" width="26" height="6" rx="3" fill="#9A9FA8"/><path d="M540 196h24v16h-18Z" fill="#FFD75E"/><path d="M86 200h18v14H84Z" fill="#E33B2E"/>
    <g fill="#15181E"><circle cx="176" cy="252" r="42"/><circle cx="472" cy="252" r="42"/></g><g fill="#D9DCE0"><circle cx="176" cy="252" r="23"/><circle cx="472" cy="252" r="23"/></g><g fill="#15181E"><circle cx="176" cy="252" r="7"/><circle cx="472" cy="252" r="7"/></g></svg>`,
  salon: `<svg viewBox="0 0 420 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="420" height="520" fill="var(--a)"/><circle cx="286" cy="176" r="112" fill="var(--soft)"/><path d="M0 400H420V520H0Z" fill="var(--deep)"/>
    <g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M206 372C200 270 176 190 118 118"/><path d="M212 372C220 280 250 220 306 178"/><path d="M208 372C210 300 204 180 220 92"/></g>
    <g fill="#fff"><ellipse cx="112" cy="106" rx="19" ry="40" transform="rotate(-34 112 106)"/><ellipse cx="128" cy="186" rx="15" ry="34" transform="rotate(-72 128 186)"/><ellipse cx="186" cy="176" rx="15" ry="34" transform="rotate(24 186 176)"/><ellipse cx="160" cy="262" rx="14" ry="32" transform="rotate(-66 160 262)"/><ellipse cx="222" cy="78" rx="18" ry="40" transform="rotate(8 222 78)"/><ellipse cx="248" cy="154" rx="14" ry="32" transform="rotate(52 248 154)"/></g>
    <g fill="var(--deep)"><ellipse cx="320" cy="166" rx="18" ry="38" transform="rotate(56 320 166)"/><ellipse cx="256" cy="206" rx="14" ry="32" transform="rotate(4 256 206)"/><ellipse cx="282" cy="236" rx="14" ry="32" transform="rotate(78 282 236)"/></g>
    <path d="M160 360H256C262 392 284 404 284 436C284 470 256 480 208 480C160 480 132 470 132 436C132 404 154 392 160 360Z" fill="#fff"/><path d="M226 360H256C262 392 284 404 284 436C284 470 256 480 208 480C246 464 240 410 226 360Z" fill="var(--soft)"/></svg>`
};

/* ---------- Полезный блок каждой ниши ---------- */
const days = () => [1, 2, 3, 4].map((k) => {
  const d = new Date(); d.setDate(d.getDate() + k);
  return { short: d.toLocaleDateString('ru-RU', { weekday: 'short' }), num: d.getDate(), full: d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }) };
});
const on = (yes) => `aria-pressed="${yes ? 'true' : 'false'}"`;

const tools = {
  dent(d) {
    const h = d.help[pick.help];
    return `<div class="chips">${d.help.map((x, i) => `<button type="button" data-do="help" data-i="${i}" ${on(i === pick.help)}>${x.q}</button>`).join('')}</div>
      <div class="answer"><h3>${h.a}</h3><dl><div><dt>Стоимость</dt><dd>${h.price}</dd></div><div><dt>Займёт</dt><dd>${h.time}</dd></div></dl>
      ${h.warn ? `<p class="warn">${h.warn}</p>` : ''}<button type="button" class="cta" data-do="lead">Записаться</button></div>`;
  },
  auto(d) {
    const sum = pick.works.reduce((s, i) => s + d.works[i][1], 0);
    return `<div class="sheet">${d.works.map((w, i) => `<button type="button" data-do="work" data-i="${i}" ${on(pick.works.includes(i))}><i></i><span>${w[0]}</span><b>${money(w[1])}</b></button>`).join('')}
      <div class="total"><span>Работа, без запчастей</span><strong>${money(sum)}</strong></div>
      <button type="button" class="cta" data-do="lead" ${sum ? '' : 'disabled'}>${sum ? 'Записаться с этим списком' : 'Отметьте хотя бы одну работу'}</button></div>`;
  },
  salon(d) {
    const dd = days();
    return `<div class="book"><div class="serv">${d.services.map((s, i) => `<button type="button" data-do="service" data-i="${i}" ${on(i === pick.service)}><span>${s[0]}</span><small>${s[2]}</small><b>${s[1]}</b></button>`).join('')}</div>
      <div class="when"><div class="days">${dd.map((x, i) => `<button type="button" data-do="day" data-i="${i}" ${on(i === pick.day)}><small>${x.short}</small>${x.num}</button>`).join('')}</div>
      <div class="slots">${d.slots.map((s, i) => `<button type="button" data-do="slot" data-i="${i}" ${on(i === pick.slot)} ${s[0] === '-' ? 'disabled' : ''}>${s.replace('-', '')}</button>`).join('')}</div>
      <button type="button" class="cta" data-do="lead">Записаться на ${dd[pick.day].full}, ${d.slots[pick.slot]}</button></div></div>`;
  }
};

/* ---------- Сборка сайта ---------- */
let uid = 0;
function siteHTML() {
  const d = NICHES[st.t], name = esc(st.n || d.name), city = esc(st.g), phone = esc(st.p);
  const picture = art[st.t].replaceAll('ID', 'clip' + (++uid));
  const list = d.steps
    ? `<ol class="steps">${d.steps.map((s) => `<li><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('')}</ol>`
    : `<dl class="prices">${d.list.map((r) => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl>`;
  return `<div class="site s-${st.t}">
    <header><strong>${name}</strong><nav><a href="#" data-go="tool">${d.ask.replace('?', '')}</a><a href="#" data-go="list">${d.listTitle}</a><a href="#" data-go="end">Контакты</a></nav><a class="call" href="#" data-do="call">${phone}</a></header>
    <section class="hero"><div class="say"><h2>${d.title}</h2><p>${d.lead}</p><div class="acts"><button type="button" class="cta" data-go="tool">${d.button}</button><span>${city ? city + '. ' : ''}${d.hours}</span></div></div><div class="pic">${picture}</div></section>
    <section class="tool" data-sec="tool"><h2>${d.ask}</h2><div class="live">${tools[st.t](d)}</div></section>
    <section class="more" data-sec="list"><h2>${d.listTitle}</h2>${list}</section>
    <section class="end" data-sec="end"><h2>${name}</h2><p>${city ? city + ', ' : ''}ул. Примерная, 1<br>${d.hours}</p><a class="big" href="#" data-do="call">${phone}</a></section>
  </div>`;
}

// Старый сайт для сравнения: широкая страница, ужатая под телефон
function oldHTML() {
  const d = NICHES[st.t], name = esc(st.n || d.name);
  const items = (d.list || d.works).map((r) => r[0]).concat(['О компании', 'Вакансии', 'Контакты']);
  return `<div class="oldsite"><div class="top"><b>${name}</b><span>${esc(st.g)}, ул. Примерная, 1<br>Тел.: ${esc(st.p)}</span></div>
    <div class="menu">Главная &nbsp;|&nbsp; О нас &nbsp;|&nbsp; Услуги &nbsp;|&nbsp; Прайс-лист &nbsp;|&nbsp; Фотогалерея &nbsp;|&nbsp; Отзывы &nbsp;|&nbsp; Контакты</div>
    <div class="cols"><ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul><div><h3>Добро пожаловать на наш сайт!</h3>
    ${'<p>Наша компания рада приветствовать вас на страницах нашего официального сайта. Мы оказываем широкий спектр услуг по доступным ценам. Индивидуальный подход к каждому клиенту и высокое качество обслуживания.</p>'.repeat(3)}
    <div class="banner">АКЦИЯ! Подробности по телефону</div>${'<p>Прайс-лист можно скачать в разделе «Прайс-лист». По всем вопросам обращайтесь по телефону в рабочее время. Администрация сайта.</p>'.repeat(5)}</div>
    <ul><li>Новости</li><li>Погода</li><li>Курс валют</li><li>Опрос</li><li>Счётчик</li></ul></div></div>`;
}

/* ---------- Показ ---------- */
function paint(where) {
  for (const [k, v] of Object.entries(palette(st.c))) where.style.setProperty(k, v);
}
function show(animate) {
  paint(document.documentElement);
  if (client) {
    $('client').innerHTML = siteHTML() + `<section class="offer"><h2>Понравилось?</h2><p>Это пример для «${esc(st.n || NICHES[st.t].name)}». Поставим ваши услуги, цены и фото.</p><button class="main want" type="button">Хочу такой сайт</button></section>`;
    $('clientnote').textContent = 'Пример сайта, не официальный. Цены вымышлены.';
    document.title = 'Пример сайта: ' + (st.n || NICHES[st.t].name);
    return;
  }
  const top = $('scroll').scrollTop;
  $('scroll').innerHTML = siteHTML();
  $('scroll').scrollTop = animate ? 0 : top;
  if (animate) { $('win').classList.remove('morph'); void $('win').offsetWidth; $('win').classList.add('morph'); }
  $('after').innerHTML = siteHTML();
  $('before').innerHTML = oldHTML();
  $('name').placeholder = NICHES[st.t].name;
  document.querySelectorAll('#tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.t === st.t));
  document.querySelectorAll('#colors button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === st.c));
  $('own').value = st.c;
}
// Подгоняем окно предпросмотра под свободное место
function fit() {
  if (client) return;
  const box = $('stage'), small = innerWidth < 860;
  const view = small ? 'phone' : st.view;
  const pad = small ? 16 : Math.max(28, box.clientWidth * 0.05);
  const w = view === 'phone' ? 375 : 1180;
  const room = box.clientWidth - pad * 2;
  const h = small ? Math.min(640, innerHeight * 0.76) : Math.max(460, Math.min(820, innerHeight - 170));
  const k = Math.min(1, room / w);
  $('win').style.width = w * k + 'px';
  $('win').style.height = h + 'px';
  $('win').dataset.view = view;
  Object.assign($('scroll').style, { width: w + 'px', height: h / k + 'px', transform: `scale(${k})` });
  document.querySelectorAll('#device button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
}

/* ---------- Окно с заявкой ---------- */
function box(title, text, msg) {
  $('box-title').textContent = title;
  $('box-text').textContent = text;
  $('box-msg').textContent = msg || '';
  $('box-msg').hidden = !msg;
  $('box').showModal();
}
function lead() {
  const d = NICHES[st.t];
  let what;
  if (st.t === 'dent') what = d.help[pick.help].q + '\n' + d.help[pick.help].a;
  if (st.t === 'auto') what = pick.works.map((i) => '• ' + d.works[i][0]).join('\n') + '\nИтого: ' + money(pick.works.reduce((s, i) => s + d.works[i][1], 0));
  if (st.t === 'salon') what = d.services[pick.service][0] + '\n' + days()[pick.day].full + ', ' + d.slots[pick.slot];
  box('Такая заявка придёт владельцу', 'На готовом сайте клиент оставит имя и телефон, а вы получите сообщение. Сейчас ничего не отправлено.', 'Новая заявка: ' + (st.n || d.name) + '\n' + what + '\nКлиент: Анна, +7 900 000-00-00');
}

/* ---------- Нажатия ---------- */
// Обновляем только полезный блок, чтобы страница не прыгала
function refresh(root) {
  root.querySelector('.live').innerHTML = tools[st.t](NICHES[st.t]);
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do],[data-go],.want');
  if (!b) return;
  if (b.classList.contains('want')) {
    if (TELEGRAM) {
      // Чат откроется с готовым текстом и ссылкой на собранный вариант
      const text = 'Здравствуйте! Хочу такой сайт: ' + (st.n || NICHES[st.t].name) + '\n' + variant();
      open('https://t.me/' + TELEGRAM + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    }
    else box('Здесь откроется Telegram', 'Ник впишем перед публикацией, и кнопка заработает.');
    return;
  }
  e.preventDefault();
  const root = b.closest('.site');
  if (b.dataset.go) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = root.querySelector(`[data-sec="${b.dataset.go}"]`);
    if (client) target.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
    else $('scroll').scrollTo({ top: target.offsetTop, behavior: calm ? 'auto' : 'smooth' });
    return;
  }
  const i = Number(b.dataset.i), act = b.dataset.do;
  if (act === 'lead') return lead();
  if (act === 'call') return box('Здесь начнётся звонок', 'На телефоне клиента эта кнопка сразу наберёт ваш номер.');
  if (act === 'work') pick.works = pick.works.includes(i) ? pick.works.filter((x) => x !== i) : [...pick.works, i].sort();
  else pick[act] = i;
  refresh(root);
  root.querySelector(`[data-do="${act}"][data-i="${i}"]`)?.focus({ preventScroll: true });
});
$('box-ok').onclick = () => $('box').close();
$('box').onclick = (e) => { if (e.target === $('box')) $('box').close(); };

/* ---------- Панель настроек ---------- */
$('tabs').innerHTML = Object.entries(NICHES).map(([k, d]) => `<button type="button" data-t="${k}">${d.tab}</button>`).join('');
$('colors').innerHTML = COLORS.map((c, i) => `<button type="button" data-c="${c}" style="background:${c}" aria-label="Цвет ${i + 1}"></button>`).join('') + '<label class="own"><input type="color" id="own" aria-label="Свой цвет" title="Свой цвет"></label>';
$('controls').onsubmit = (e) => e.preventDefault();
let ownColor = false;
$('tabs').onclick = (e) => {
  const t = e.target.dataset.t;
  if (!t || t === st.t) return;
  st.t = t;
  if (!ownColor) st.c = NICHES[t].color;
  show(true);
};
$('colors').onclick = (e) => { if (e.target.dataset.c) { st.c = e.target.dataset.c; ownColor = true; show(); } };
$('own').oninput = (e) => { st.c = e.target.value; ownColor = true; show(); };
for (const [id, key] of [['name', 'n'], ['city', 'g'], ['phone', 'p']]) $(id).oninput = (e) => { st[key] = e.target.value.trim(); show(); };
$('device').onclick = (e) => { if (e.target.dataset.view) { st.view = e.target.dataset.view; $('scroll').scrollTop = 0; fit(); } };
$('slide').oninput = (e) => $('cmp').style.setProperty('--x', e.target.value + '%');
addEventListener('resize', fit);

/* ---------- Ссылка на готовый вариант ---------- */
// Настройки лежат после # и не уходят на сервер
function variant() {
  const q = new URLSearchParams({ t: st.t, n: st.n || NICHES[st.t].name, c: st.c.slice(1), g: st.g, p: st.p });
  return location.href.split('#')[0] + '#' + q;
}
$('copy').onclick = async () => {
  const link = variant();
  try { await navigator.clipboard.writeText(link); $('copied').textContent = 'Ссылка скопирована. По ней сразу откроется этот вариант.'; }
  catch { $('copied').textContent = link; }
};
function read() {
  const q = new URLSearchParams(location.hash.slice(1));
  client = Object.hasOwn(NICHES, q.get('t') || '');
  if (client) {
    st.t = q.get('t');
    st.n = (q.get('n') || '').slice(0, 28);
    st.g = (q.get('g') ?? st.g).slice(0, 24);
    st.p = (q.get('p') || st.p).slice(0, 20);
    st.c = /^[0-9a-f]{6}$/i.test(q.get('c') || '') ? '#' + q.get('c') : NICHES[st.t].color;
    ownColor = true;
  } else if (!st.c) st.c = NICHES[st.t].color;
  $('tool').hidden = client;
  $('client').hidden = $('clientbar').hidden = !client;
  $('name').value = st.n; $('city').value = st.g; $('phone').value = st.p;
  show(); fit();
}
$('edit').onclick = () => { history.replaceState(null, '', location.pathname + location.search); document.title = 'Примерка сайта'; $('client').innerHTML = ''; read(); scrollTo(0, 0); };
addEventListener('hashchange', read);
read();
}
