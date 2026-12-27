const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => fa(Math.round(n).toLocaleString('en-US'));
const toman = n => num(n) + ' تومان';
const latin = s => s.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g, '');
// Restaurants and cafés are "open": no price, the giver says how much. Everything else has one price.
const START = 2e6, LEAST = 1e5;
const price = it => it.open ? 'مبلغش با خودت' : toman(it.p);
const worth = g => item(g.it).open ? g.amt ?? START : item(g.it).p;
const host = it => it.open ? it.n : it.b;
const short = n => n && n % 1e6 === 0 ? `${fa(n / 1e6)} میلیون تومان` : toman(n);
const menu = it => it.r.map(([a, b]) => `<li><b>${a}</b><span>${typeof b === 'number' ? num(b) : b}</span></li>`).join('');
const I = {
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2v5M16 2v5"/>', pin: '<path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M16 4a4 4 0 0 1 0 8M18 14c3 1 4 4 4 7"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  undo: '<path d="M4 9h11a5 5 0 0 1 0 10h-4M4 9l5-5M4 9l5 5"/>', swap: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>', wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', star: '<path d="M12 2l3 7 7 .6-5.400 4.800 1.700 7.200L12 17.700 5.700 21.600l1.700-7.200L2 9.600 9 9z"/>', home: '<path d="M4 11l8-7 8 7v8a2 2 0 0 1-2 2h-3v-6H9v6H6a2 2 0 0 1-2-2z"/>', find: '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>', gift: '<path d="M5 11h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM3 7h18v4H3zM12 7v14M12 7C9 1 4 3 7 6c1 1 3 1 5 1zM12 7c3-6 8-4 5-1-1 1-3 1-5 1z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>', grid: '<path d="M4 4h6q1 0 1 1v6H6q-2 0-2-2zM14 4h4q2 0 2 2v5h-6zM4 14h7v6H5q-1 0-1-1zM14 14h6v4q0 2-2 2h-4z"/>',
  set: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>', fwd: '<path d="M9 5l7 7-7 7"/>', back: '<path d="M15 5l-7 7 7 7"/>', ok: '<path d="M4 13l5 5L20 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
};
const i = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const bow = '<svg class="bow" viewBox="0 0 200 110" aria-hidden="true"><path d="M92 62L56 108l-8-18-20 2 48-46zM108 62l36 46 8-18 20 2-48-46z" style="fill:var(--b2,var(--bow))"/><path d="M100 54C74 8 30-8 14 14S40 78 100 54zM100 54c26-46 70-62 86-40s-26 64-86 40z" style="fill:var(--b,var(--coral))"/><path d="M96 52C76 26 46 14 34 24s16 34 62 28zM104 52c20-26 50-38 62-28s-16 34-62 28z" style="fill:var(--b2,var(--bow))"/><rect x="82" y="36" width="36" height="34" rx="12" style="fill:var(--b,var(--coral))"/></svg>';
const logoMark = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 29V14C3 7 9 3 16 3h9q4 0 4 4v8c0 8-6 14-14 14z" fill="var(--coral)"/><path d="M14 3h5v26h-5zM3 14h26v5H3z" fill="var(--slate)"/></svg>';
const stars = n => `<span class="st" role="img" aria-label="${fa(n)} از ۵">${[1, 2, 3, 4, 5].map(k => i('star').replace('class="i"', `class="i${k > n ? ' o' : ''}"`)).join('')}</span>`;
const item = id => ITEMS.find(x => x.id === id) || ITEMS[0];
const first = c => ITEMS.find(x => x.c === c);

// Demo state. Starts mid-story so every page makes sense when opened on its own.
let st = { sort: '', more: false, opened: false, credit: 0, done: null, swap: '', day: '', q: '', sent: [{ it: 'b1', to: 'سارا', s: 'روزش رو انتخاب کرد' }, { it: 'r2', to: 'پدرام', s: 'هنوز بازش نکرده' }],
  gift: { it: 'w1', fn: 'نیلوفر', ln: 'احمدی', ph: '۰۹۱۲۰۰۰۰۰۰۰', from: 'آرش', m: 0, tx: null, amt: START, way: 'sms' },
  biz: { c: 'restaurant', name: 'رستوران باغ انار', pal: CAT.restaurant.pal } };
const WAYS = { sms: 'پیامک', wa: 'واتساپ', tg: 'تلگرام' };
const msg = g => g.tx ?? MSG[item(g.it).c][g.m].replace('{}', g.fn.trim() || '…');

// Header. On phones: logo on the home page, or back button + title on inner pages. On laptops: logo + links.
// late = the title appears only once the page's own heading has scrolled away.
const top_ = (o = {}) => `<header class="hd ${o.title ? 'in' : ''} ${o.late ? 'late' : ''}"><div class="w top"><a class="logo" href="#home">${logoMark}مهمون من باش</a>
  ${o.title ? (o.up ? `<a class="ib bk" href="#${o.up}" aria-label="برگشت">${i('fwd')}</a>` : '<span class="ib bk"></span>') + `<b class="ttl">${o.title}</b>` : ''}
  <nav aria-label="منوی بالا"><a href="#explore">تجربه‌ها</a><a href="#home-how">چطور کار می‌کنه</a><a href="#gifts">هدیه‌هام</a><a href="#business">همکاری با ما</a></nav>
  ${o.focus ? '<span class="ib"></span>' : `<a class="ib" href="#explore-find" aria-label="جستجو">${i('find')}</a>`}<a class="ib dk" href="#account" aria-label="حساب من">${i('user')}</a></div></header>`;
// Bottom menu, phones only.
const TABS = [['home', 'home', 'خانه'], ['explore', 'grid', 'تجربه‌ها'], ['gifts', 'gift', 'هدیه‌هام'], ['account', 'user', 'حساب من']];
const TAB_OF = { home: 'home', explore: 'explore', list: 'explore', gifts: 'gifts', account: 'account', settings: 'account', business: '' };
// The open tab's icon, drawn in the same colours as the pictures.
const COL = {
  home: '<path d="M4.500 11h15v8a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 19z" fill="var(--coral)"/><path d="M9.700 21.500V16a2.300 2.300 0 0 1 4.600 0v5.500z" fill="var(--slate)"/><path d="M3 11.800L12 4l9 7.800" fill="none" stroke="var(--slate)" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>',
  grid: '<rect x="3" y="3" width="8.300" height="8.300" rx="2.600" fill="var(--coral)"/><rect x="12.700" y="3" width="8.300" height="8.300" rx="2.600" fill="var(--slate)"/><rect x="3" y="12.700" width="8.300" height="8.300" rx="2.600" fill="var(--teal)"/><rect x="12.700" y="12.700" width="8.300" height="8.300" rx="2.600" fill="var(--sage)"/>',
  gift: '<path d="M4.500 11h15v8a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 19z" fill="var(--coral)"/><rect x="2.800" y="7.500" width="18.400" height="5" rx="1.600" fill="var(--bow)"/><path d="M10.500 7.500h3v14h-3z" fill="var(--slate)"/><path d="M12 7.300C10.800 3 5.600 1.700 6 5c.2 2 3.200 2.300 6 2.300zm0 0C13.200 3 18.400 1.700 18 5c-.2 2-3.200 2.300-6 2.300z" fill="none" stroke="var(--slate)" stroke-width="2" stroke-linejoin="round"/>',
  user: '<path d="M3.500 21.500c0-5 3.800-8 8.500-8s8.500 3 8.500 8z" fill="var(--slate)"/><circle cx="12" cy="7.500" r="4.700" fill="var(--coral)"/>'
};
const tabs = r => `<nav class="tabs" aria-label="منوی اصلی">${TABS.map(([h, ic, t]) => `<a href="#${h}" ${TAB_OF[r] === h ? 'aria-current="page"' : ''}><span>${i(ic)}<svg class="col" viewBox="0 0 24 24" aria-hidden="true">${COL[ic]}</svg></span>${t}</a>`).join('')}</nav>`;
const sign = `<div class="sign"><p>نسخه ${fa(VERSION.name)} (${fa(VERSION.build)})</p><p dir="ltr"><b>Designed by Mahi ♡</b></p></div>`;
const foot = `<footer><div class="w"><a class="logo" href="#home">${logoMark}مهمون من باش</a><a class="dk" href="#explore">تجربه‌ها</a><a href="#business">همکاری با ما</a><a class="dk" href="#account">حساب من</a></div><div class="w" style="margin-top:10px"><p class="note">اسم‌ها، قیمت‌ها، آدرس‌ها و نظرها نمونه‌ان.</p></div>${sign}</footer>`;
const card = it => { const n = ITEMS.filter(x => x.c === it.c).indexOf(it); return `<li><a class="it" href="#item-${it.id}"><div class="pic ${n === 2 ? 'flip' : ''}">${scene(it.c, n === 1 ? 4 : 0)}</div><div><p class="note">${it.b}، ${it.ci}</p><h3>${it.n}</h3>${it.dt ? `<p class="d">${i('cal')}${it.dt}</p>` : ''}<p class="${it.open ? 'note' : 'price'}">${price(it)}</p></div></a></li>`; };

function home() {
  const soon = ['w1', 'e1', 'h1', 's1', 't1', 'w3', 't3'].map(item);
  const steps = [['تجربه رو انتخاب کن', 'از یه رستوران خوب تا پرواز با پاراگلایدر.'], ['لینک هدیه‌شو شخصی‌سازی کن', 'اسمش رو بنویس و یه پیام براش بذار.'], ['هدیه‌ت می‌رسه دستش', 'پیامت رو با لینک هدیه براش می‌فرستیم. با پیامک، واتساپ یا تلگرام.'], ['دوست داشت، عوضش می‌کنه', 'با هر تجربه‌ی دیگه‌ای. اگه هم نخواد، پولش تو حسابش می‌مونه و تاریخ انقضا نداره.']];
  return `${top_()}<div class="hero w"><h1>این هدیه خاطره می‌شه!</h1><ul><li>یه تجربه انتخاب کن</li><li>مهمونش کن</li><li>لینک هدیه‌شو براش شخصی‌سازی کن</li></ul></div>
  <nav class="w cats" id="cats" aria-label="انتخاب تجربه">${Object.entries(CAT).map(([k, c]) => `<a href="#list-${k}"><span style="background:${c.bg}">${icon(k)}</span>${c.t}</a>`).join('')}</nav>
  <section class="sec"><div class="w"><h2>تجربه‌های پیش رو</h2></div><div class="rail" tabindex="0" aria-label="تجربه‌های پیش رو">${soon.map(it => `<a class="up" href="#item-${it.id}"><span class="pic">${scene(it.c)}</span><em>${it.dt}</em><b>${it.n}</b><small>${it.b}</small><span class="price">${price(it)}</span></a>`).join('')}</div></section>
  <section class="w how" id="how"><h2>چطور کار می‌کنه؟</h2><ol>${steps.map(([t, x]) => `<li><h3>${t}</h3><p>${x}</p></li>`).join('')}</ol></section>
  <section class="w sec"><div class="join"><h2>می‌خوای تو تجربه‌ها سهیم باشی؟</h2><p>برای همکاری، صفحه‌ی خودت رو شخصی‌سازی کن.</p><a class="btn" href="#business">همکاری با ما</a></div></section>${foot}`;
}

function list(c) {
  const k = CAT[c], L = ITEMS.filter(x => x.c === c);
  if (st.sort === 'p') L.sort((a, b) => a.p - b.p);
  return `${top_({ title: k.t, up: 'explore', late: 1 })}<div class="lh" style="background:${k.bg}"><div class="w"><h1>${k.t}</h1>${icon(c)}</div></div>
  <section class="w sec" style="padding-top:26px">${L[0].open ? '' : `<div class="sort"><button type="button" data-a="sort" data-v="" aria-pressed="${!st.sort}">همه</button><button type="button" data-a="sort" data-v="p" aria-pressed="${st.sort === 'p'}">اول ارزون‌ترها</button></div>`}<ul class="list">${L.map(card).join('')}</ul></section>${foot}`;
}

function experience(it, o = {}) {
  const k = CAT[it.c], p = PAL[o.pal || k.pal], own = esc(o.name ?? host(it)), go = `#gift-${it.id}`;
  const facts = [['cal', 'تاریخ', it.dt || 'هر روزی که بخواد'], ...(it.open ? [['clock', 'ساعت کار', it.du], ['gift', 'فرصت استفاده', 'تا ۶ ماه']] : [['users', 'برای', it.du], it.dt ? ['swap', 'روزش بهش نمی‌خوره؟', 'عوضش می‌کنه'] : ['clock', 'فرصت استفاده', 'تا ۶ ماه']]), ['undo', 'مهلت کنسل', k.cancel]];
  const R = st.more ? REVIEWS : REVIEWS.slice(0, 2);
  return `${top_({ title: it.n, up: 'list-' + it.c, late: 1 })}<article class="x" style="--c:${p.c};--on-action:${p.o};--k:${p.k};--t:${p.t};--b:${p.b};--e:${p.e};--d:${p.d}"><div class="xh"><div class="pic">${scene(it.c)}<svg class="wave" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34c160-46 300-38 470 0s330 46 480 8 190-38 250-30v120H0z" fill="${p.f}"/><path d="M0 60c160-46 300-38 470 0s330 46 480 8 190-38 250-30v100H0z" fill="${p.e}"/><path d="M0 86c160-46 300-38 470 0s330 46 480 8 190-38 250-30v80H0z" fill="${p.t}"/></svg></div><div class="tt"><div class="w">${it.open ? `<p class="who">${it.b}</p><h1 class="own">${own}</h1>` : `<p class="who own">${own}</p><h1>${it.n}</h1>`}<p>${it.d}</p></div></div></div>
  <div class="w"><ul class="facts">${facts.map(([a, b, c]) => `<li>${i(a)}<span><small>${b}</small><b>${c}</b></span></li>`).join('')}</ul></div>
  <div class="w sec cols"><div><section><h2>عکس و ویدئو</h2><div class="gal"><div>${scene(it.c, 1)}<button class="play" type="button" data-a="play" aria-label="پخش ویدئو">${i('play')}</button><span>ویدئوی کوتاه</span></div><div>${scene(it.c, 2)}</div><div>${scene(it.c, 3)}</div></div><p class="note" id="playnote" role="status"></p></section>
  <section><h2>${k.rows}</h2><ul class="rows">${menu(it)}</ul>${it.open ? '<p class="note">قیمت‌ها به تومانه.</p>' : ''}</section>
  <section><h2>نظر مهمون‌ها</h2><ul class="rev">${R.map(([n, s, t]) => `<li><b>${n}${stars(s)}</b><p>${t}</p></li>`).join('')}</ul>${st.more ? '' : `<button class="btn line" type="button" data-a="more" style="margin-top:14px">بیشتر</button>`}</section>
  <section><h2>کجاست؟</h2><p class="addr">${i('pin')}${it.ad}</p><div class="map" role="img" aria-label="نقشه‌ی نمونه، ${it.ad}">${STREETS}<b class="own">${own}</b><svg class="pin" viewBox="0 0 36 46" aria-hidden="true"><path d="M18 45C18 45 34 30 34 17.500a16 16 0 0 0-32 0C2 30 18 45 18 45z"/><circle cx="18" cy="17.500" r="6"/></svg><small>نقشه‌ی نمونه</small></div></section></div>
  <aside class="side"><div><p class="price">${price(it)}</p><p>${it.open ? 'منو رو ببین و بگو چقدر مهمونش می‌کنی.' : 'همه‌چیز توی همین قیمته.'}</p><a class="btn wide" href="${go}">هدیه بده</a><p class="note">تا ۶ ماه فرصت استفاده داره. اگه نخواست، می‌تونه عوضش کنه.</p></div></aside></div>
  <div class="stick"><span class="price">${price(it)}<small class="own">${own}</small></span><a class="btn" href="${go}">هدیه بده</a></div></article>${foot}`;
}

const what = g => { const it = item(g.it); return it.open ? `${short(worth(g))} مهمون ${it.n}` : `${it.n}، ${it.b}`; };
const invCard = g => `<div class="card"><div class="pic">${scene(item(g.it).c)}</div>${bow}<div><q id="pv">${esc(msg(g))}</q><p id="pg">${what(g)}</p><p id="pf">از طرف ${esc(g.from || '…')}</p></div></div>`;
// Only for restaurants and cafés: how much, with the priced menu right there.
const AMTS = [1e6, 2e6, 3e6, 5e6];
const amount = (it, g) => `<fieldset id="af"><legend>چقدر مهمونش می‌کنی؟</legend><div class="sort">${AMTS.map(n => `<button type="button" data-a="amt" data-v="${n}" aria-pressed="${worth(g) === n}">${fa(n / 1e6)} میلیون</button>`).join('')}</div><label for="am">یا خودت بنویس (تومان)<input id="am" type="text" inputmode="numeric" autocomplete="off" value="${num(worth(g))}" dir="ltr" style="text-align:right"></label><p class="note">هر چی خواست از منو سفارش می‌ده. اگه کمتر شد، بقیه‌ش تو حسابش می‌مونه.</p><details><summary>${icon(it.c)}منوی ${it.n}${i('back')}</summary><ul class="rows">${menu(it)}</ul></details></fieldset>`;
const showAmount = () => { const n = worth(st.gift); $('#gp').textContent = 'ادامه و پرداخت' + (n ? ' ' + toman(n) : ''); $('#pg').textContent = what(st.gift); $('#af').querySelectorAll('.sort button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === n)); };
function gift(id) {
  const g = st.gift;
  if (id && id !== g.it) { g.it = id; g.m = 0; g.tx = null; }
  const it = item(g.it), f = (id, l, v, t = 'text', x = '') => `<label for="${id}">${l}<input id="${id}" type="${t}" value="${esc(v)}" ${x}></label>`;
  return `${top_({ title: 'فرستادن هدیه', up: 'item-' + it.id, focus: 1 })}<div class="w two"><form class="f" id="gf" novalidate><p class="err" id="err" role="alert"></p><h1 class="big">این هدیه برای کیه؟</h1>
  <fieldset><legend>گیرنده</legend><div class="pair">${f('fn', 'اسم', g.fn)}${f('ln', 'فامیل', g.ln)}</div>${f('ph', 'شماره موبایل', g.ph, 'tel', 'inputmode="tel" dir="ltr" style="text-align:right"')}</fieldset>
  <fieldset id="wf"><legend>با چی براش بفرستیم؟</legend><div class="sort">${Object.entries(WAYS).map(([k, t]) => `<button type="button" data-a="way" data-v="${k}" aria-pressed="${g.way === k}">${t}</button>`).join('')}</div></fieldset>
  ${it.open ? amount(it, g) : ''}<fieldset><legend>پیامت</legend><div class="ms">${MSG[it.c].map((m, n) => `<button type="button" data-a="msg" data-v="${n}" aria-pressed="${g.tx === null && g.m === n}">${esc(m.replace('{}', g.fn.trim() || '…'))}</button>`).join('')}</div><label for="tx">یا خودت بنویس<textarea id="tx">${esc(msg(g))}</textarea></label>${f('from', 'اسم خودت', g.from)}</fieldset>
  <button class="btn wide" type="submit" id="gp">ادامه و پرداخت ${toman(worth(g))}</button></form>
  <aside>${invCard(g)}</aside></div>${foot}`;
}
function pay() {
  const g = st.gift, it = item(g.it);
  return `${top_({ title: 'پرداخت', up: 'gift', focus: 1 })}<div class="narrow"><h1 class="big">یه نگاه آخر</h1><div class="sum">${it.open ? `<div><span>مهمون</span><span>${it.n}</span></div>` : `<div><span>هدیه</span><span>${it.n}</span></div><div><span>از</span><span>${it.b}</span></div>`}<div><span>برای</span><span>${esc(g.fn + ' ' + g.ln)}</span></div><div><span>${it.open ? 'مبلغ هدیه' : 'جمع'}</span><span>${toman(worth(g))}</span></div></div><button class="btn wide" type="button" data-a="paid">پرداخت ${toman(worth(g))}</button><p class="note">این دمو پولی جابه‌جا نمی‌کنه. تو سایت واقعی، اینجا می‌ره به درگاه بانک.</p></div>`;
}
function sms() {
  const g = st.gift;
  return `${top_({ title: 'هدیه فرستاده شد', up: 'home', focus: 1 })}<div class="narrow"><div><h1 class="big">هدیه‌ت رسید!</h1><p class="lead">${esc(g.fn)} این پیام رو ${g.way === 'sms' ? 'با پیامک' : 'تو ' + WAYS[g.way]} می‌گیره. روی لینکش بزن تا ببینی چی می‌بینه.</p></div><div class="ph"><header>مهمون من باش</header><div class="b"><p>${esc(msg(g))}</p><p>از طرف ${esc(g.from)}</p><p>هدیه‌ت رو اینجا باز کن:</p><a href="#invite">mehmoon.example/n7k2</a></div></div></div>`;
}
function invite() {
  const g = st.gift, it = item(g.it);
  return `<div class="unwrap"><div class="w"><h1>${esc(g.fn)} جان، یه هدیه داری</h1><p>از طرف ${esc(g.from)}</p><div class="gift ${st.opened ? 'open' : ''}" id="gb">${scene(it.c)}<div class="p p1"></div><div class="p p2"></div><div class="p p3"></div><div class="p p4"></div>${bow}</div><button class="btn inv" type="button" data-a="open" id="ob" ${st.opened ? 'hidden' : ''}>بازش کن</button></div></div>
  <div class="narrow" id="after" ${st.opened ? '' : 'hidden'}><div><h2>${it.n}</h2><p>${it.b}، ${it.ci}</p><p class="lead">${esc(msg(g))}</p>${it.open ? `<div class="wallet paid"><p class="big">${short(worth(g))}</p><p>برات حساب شده. از منو هر چی دوست داری سفارش بده.</p><p class="note">اگه کمتر شد، بقیه‌ش می‌ره تو حسابت. اگه بیشتر شد، فقط فرقش رو می‌دی.</p></div>` : ''}<p><a class="go" href="#item-${it.id}">${it.open ? 'دیدن منو' : 'دیدن صفحه‌ی کامل'}</a></p></div>
  <div class="acts"><a href="#book">${i('cal')}<span>${it.dt ? `<b>قبوله، میام</b><small>${it.dt}، روزش ثابته</small>` : '<b>قبوله، روزش رو انتخاب می‌کنم</b><small>تا ۶ ماه فرصت داری</small>'}</span></a><a href="#swap">${i('swap')}<span><b>می‌خوام عوضش کنم</b><small>یه تجربه‌ی دیگه انتخاب کن، اختلافش حساب می‌شه</small></span></a><a href="#cancel">${i('undo')}<span><b>نمی‌خوامش</b><small>پولش می‌ره تو حسابت، هر وقت خواستی خرجش کن</small></span></a></div></div>`;
}
function book() {
  const it = item(st.gift.it);
  // Tours, workshops and flights run on one date: confirm it or swap the gift.
  if (it.dt) { st.day = it.dt; return `${top_({ title: 'قبول هدیه', up: 'invite', focus: 1 })}<div class="narrow"><h1 class="big">${it.dt} میای؟</h1><p>${it.n}، ${it.b}</p><p>روز این تجربه ثابته. اگه بهت نمی‌خوره، با یه تجربه‌ی دیگه عوضش کن.</p><button class="btn wide" type="button" data-a="book">آره، میام</button><a class="btn line wide" href="#swap">عوضش می‌کنم</a><p class="note">تا ${CAT[it.c].cancel} می‌تونی کنسلش کنی.</p></div>`; }
  const D = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long' });
  const days = [3, 4, 6, 9, 11].map(n => { const d = new Date(); d.setDate(d.getDate() + n); return D.formatToParts(d).filter(p => 'weekday day month'.includes(p.type)).sort((a, b) => 'weekday day month'.indexOf(a.type) - 'weekday day month'.indexOf(b.type)).map(p => p.value).join(' '); });
  if (!days.includes(st.day)) st.day = days[0];
  return `${top_({ title: 'انتخاب روز', up: 'invite', focus: 1 })}<div class="narrow"><h1 class="big">کِی می‌ری؟</h1><p>${it.n}، ${it.b}</p><div style="display:grid;gap:10px">${days.map((d, n) => `<label class="day" for="d${n}"><input type="radio" name="day" id="d${n}" value="${d}" ${d === st.day ? 'checked' : ''}>${d}</label>`).join('')}</div><p class="note">بعد از رزرو، تا ${CAT[it.c].cancel} می‌تونی کنسلش کنی.</p><button class="btn wide" type="button" data-a="book">رزرو کن</button></div>`;
}
function swapBar() {
  const pick = st.swap && item(st.swap), df = pick && !pick.open ? pick.p - worth(st.gift) : 0;
  return `<div class="stick" id="swbar"><span class="price">${pick ? (df > 0 ? `${toman(df)}<small>باید بدی</small>` : df < 0 ? `${toman(-df)}<small>می‌ره تو حسابت</small>` : pick.open ? `${toman(worth(st.gift))}<small>مهمون ${pick.n}</small>` : 'هم‌قیمته') : 'یکی رو انتخاب کن'}</span><button class="btn" type="button" data-a="swap" ${pick ? '' : 'disabled'}>${df > 0 ? 'پرداخت و تعویض' : 'عوضش کن'}</button></div>`;
}
function swap() {
  const cur = item(st.gift.it), has = worth(st.gift), pick = st.swap && item(st.swap);
  const lab = d => d > 0 ? `<span class="df up">${toman(d)}<br>باید بدی</span>` : d < 0 ? `<span class="df dn">${toman(-d)}<br>می‌ره تو حسابت</span>` : '<span class="df">هم‌قیمت</span>';
  return `${top_({ title: 'عوض کردن هدیه', up: 'invite', focus: 1 })}<div class="narrow" style="padding-bottom:30px"><h1 class="big">با چی عوضش می‌کنی؟</h1><p>هدیه‌ی الانت: ${cur.n}، ${toman(has)}</p><div class="sws" style="display:grid;gap:12px">${Object.entries(CAT).map(([k, c]) => `<details ${(pick ? pick.c : 'beauty') === k ? 'open' : ''}><summary>${icon(k)}${c.t}${i('back')}</summary>${ITEMS.filter(x => x.c === k && x.id !== cur.id).map(x => `<label class="opt" for="o-${x.id}"><input type="radio" name="sw" id="o-${x.id}" value="${x.id}" ${st.swap === x.id ? 'checked' : ''}><span><b>${x.n}</b><small>${x.open ? x.b + '، ' + x.ci : toman(x.p) + (x.dt ? '، ' + x.dt : '')}</small></span>${x.open ? '<span class="df">با همین مبلغ</span>' : lab(x.p - has)}</label>`).join('')}</details>`).join('')}</div></div>
${swapBar()}`;
}
function cancel() {
  const g = st.gift, it = item(g.it), f = (id, l, v = '', x = '') => `<label for="${id}">${l}<input id="${id}" type="text" value="${esc(v)}" ${x}></label>`;
  return `${top_({ title: 'نخواستن هدیه', up: 'invite', focus: 1 })}<div class="narrow"><div><h1 class="big">پولش می‌ره تو حسابت</h1><p class="lead">${toman(worth(g))}، بدون تاریخ انقضا. برای ساختن حساب این‌ها رو لازم داریم.</p></div><form class="f" id="cf" novalidate><fieldset><div class="pair">${f('cn', 'اسم', g.fn)}${f('cl', 'فامیل', g.ln)}</div>${f('cp', 'شماره موبایل', g.ph, 'inputmode="tel"')}${f('cc', 'کد ملی', '', 'inputmode="numeric" autocomplete="off" placeholder="تو دمو لازم نیست پر کنی"')}</fieldset><button class="btn wide" type="submit">ساختن حساب و گرفتن اعتبار</button><a class="btn line wide" href="#invite">برگشت به هدیه</a></form></div>`;
}
const account = () => `${top_({ title: 'حساب من' })}<div class="narrow"><h1 class="big dup">حساب من</h1><div class="wallet"><p>اعتبارت</p><p class="big">${toman(st.credit)}</p><p>${st.credit ? 'هر وقت خواستی باهاش یه تجربه بگیر. تاریخ انقضا نداره.' : 'اگه هدیه‌ای رو نخوای، پولش میاد اینجا.'}</p></div><div class="acts"><a href="#explore">${i('grid')}<span><b>دیدن تجربه‌ها</b><small>یکی رو برای خودت یا یه نفر دیگه انتخاب کن</small></span></a><a href="#gifts">${i('gift')}<span><b>هدیه‌هام</b><small>هدیه‌هایی که گرفتی و فرستادی</small></span></a><a href="#business">${i('users')}<span><b>همکاری با ما</b><small>می‌خوای تو تجربه‌ها سهیم باشی؟</small></span></a><a href="#settings">${i('set')}<span><b>تنظیمات</b><small>رنگ سایت رو عوض کن</small></span></a></div></div>${foot}`;
const done = () => { const d = st.done || { t: 'روزت رزرو شد', x: 'یه یادآوری هم برات میاد.' }; return `${top_()}<div class="narrow" style="text-align:center;justify-items:center"><div style="width:200px;height:200px">${icon(item(st.gift.it).c)}</div><h1 class="big">${d.t}</h1><p>${d.x}</p><a class="btn" href="${d.h || '#home'}">${d.b || 'برگشت به خانه'}</a></div>${foot}`; };

const norm = s => s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\s]+/g, '');
function found(q) {
  const L = ITEMS.filter(x => norm([x.n, x.b, x.ci, CAT[x.c].t].join(' ')).includes(norm(q)));
  return L.length ? `<ul class="list">${L.map(card).join('')}</ul>` : `<p class="none">چیزی با «${esc(q)}» پیدا نشد. اسم شهر یا نوع تجربه رو بنویس، مثلاً «شیراز» یا «ماساژ».</p>`;
}
const explore = () => `${top_({ title: 'تجربه‌ها' })}<div class="w" style="padding-block:14px 50px"><h1 class="big dup" style="margin:20px 0">تجربه‌ها</h1><label class="find" for="sq">${i('find')}<input id="sq" type="search" value="${esc(st.q)}" placeholder="شهر، رستوران، ماساژ…" autocomplete="off" aria-label="جستجوی تجربه"></label><div id="res">${found(st.q)}</div></div>${foot}`;
const grow = (it, a, b, h) => `<a class="gr" href="#${h}"><span class="pic">${scene(it.c, 4)}</span><span><b>${it.n}</b><small>${a}</small><em>${b}</em></span>${i('back')}</a>`;
const gifts = () => { const g = st.gift; return `${top_({ title: 'هدیه‌هام' })}<div class="narrow"><h1 class="big dup">هدیه‌هام</h1><section><h2>گرفتی</h2>${grow(item(g.it), `از طرف ${esc(g.from)}`, st.opened ? 'بازش کردی' : 'هنوز بازش نکردی', 'invite')}</section><section><h2>فرستادی</h2>${st.sent.map(s => grow(item(s.it), `برای ${esc(s.to)}`, s.s, 'item-' + s.it)).join('')}</section><a class="btn wide" href="#explore">یه هدیه‌ی دیگه بفرست</a></div>${foot}`; };

const pals = (act, set, on) => `<div class="pals">${Object.entries(set).map(([k, v]) => `<button type="button" data-a="${act}" data-v="${k}" aria-pressed="${on === k}"><span>${v.s.split(' ').map(c => `<i style="background:#${c}"></i>`).join('')}</span>${v.n}</button>`).join('')}</div>`;

// Colour of the whole site, chosen at #settings and remembered on this device. '' = the palette in tokens.css.
const LOOK = 'mehmoon-look', META = $('meta[name=theme-color]'), OWN = { n: 'اصلی', s: 'E8A17D F2C5A5 E8D9B9 A9BBA4 779C9B 465F66' };
const mix = (a, b, t) => '#' + [1, 3, 5].map(n => Math.round(parseInt(a.slice(n, n + 2), 16) * (1 - t) + parseInt(b.slice(n, n + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const tones = p => {
  const [coral, peach, sand, sage, teal] = p.w.split(' ').map(x => '#' + x), slate = p.k, light = (c, t) => mix('#ffffff', c, t);
  return { coral, peach, sand, sage, teal, slate, action: p.c, 'on-action': p.o, ink: p.d, soft: mix(p.d, '#ffffff', .22), page: light(p.t, .12), mist: light(p.t, .5), tile: p.t, line: light(p.e, .45), focus: slate, link: p.k, ribbon: light(p.t, .5), bow: mix(coral, p.d, .25) };
};
const TONES = Object.keys(tones(PAL.anar));
let look = '';
function setLook(k) {
  look = PAL[k] ? k : '';
  const root = document.documentElement.style, t = look && tones(PAL[look]);
  TONES.forEach(n => t ? root.setProperty('--' + n, t[n]) : root.removeProperty('--' + n));
  META.content = t ? t.peach : '#F2C5A5';
}
try { setLook(localStorage[LOOK]); } catch {}
const settings = () => `${top_({ title: 'تنظیمات', up: 'account' })}<div class="w look" style="padding-block:var(--s5) var(--s12)"><div><h1 class="big">رنگ سایت</h1><p class="lead">روی هر پالت بزن، کل سایت همون رنگی می‌شه.</p></div>
  <div class="cats">${['restaurant', 'cafe', 'hotel', 'thrill'].map(k => `<a href="#list-${k}"><span style="background:${CAT[k].bg}">${icon(k)}</span>${CAT[k].t}</a>`).join('')}</div>
  ${pals('look', { '': OWN, ...PAL }, look)}<a class="btn wide" href="#home">دیدن صفحه‌ی اول</a><p class="note">صفحه‌ی رستوران‌ها و بقیه‌ی همکارها رنگ خودشون رو دارن.</p></div>${foot}`;

// iPhone 17 Pro around the preview: buttons, status bar, Dynamic Island, home bar. The page inside scrolls.
const phone = page => `<div class="iph">${'<i></i>'.repeat(5)}<div class="scr"><div class="sbar" aria-hidden="true">9:41<span class="isl"></span><svg viewBox="0 0 78 14"><rect y="8.5" width="3.2" height="4.5" rx="1"/><rect x="5" y="6" width="3.2" height="7" rx="1"/><rect x="10" y="3.500" width="3.200" height="9.500" rx="1"/><rect x="15" y="1" width="3.2" height="12" rx="1"/><path d="M34 3.6c2.400 0 4.600.9 6.300 2.500l1.300-1.400A11 11 0 0 0 34 1.700a11 11 0 0 0-7.600 3l1.300 1.400A9 9 0 0 1 34 3.600zm0 4.200c1.300 0 2.500.5 3.400 1.300l1.300-1.400a7 7 0 0 0-9.400 0l1.300 1.400c.9-.8 2.100-1.300 3.400-1.300zm0 2.300c-.7 0-1.400.3-1.900.8l1.900 2 1.900-2c-.5-.5-1.200-.8-1.900-.8z"/><rect x="49.500" y="1" width="24" height="12" rx="3.800" fill="none" stroke="currentColor" opacity=".4"/><rect x="51.500" y="3" width="20" height="8" rx="2.200"/><path d="M75 5v4c.8-.3 1.400-1.100 1.400-2S75.800 5.300 75 5z" opacity=".5"/></svg></div><div id="preview"><div inert>${page}</div></div><span class="hm" aria-hidden="true"></span></div></div>`;
function business() {
  const b = st.biz;
  return `${top_({ title: 'همکاری با ما', up: 'account' })}<div class="w two"><div class="f"><div><h1 class="big">صفحه‌ی خودت رو بساز</h1><p class="lead">هر چی انتخاب کنی، همون لحظه تو پیش‌نمایش می‌بینی.</p></div>
  <fieldset><legend>کارت چیه؟</legend><label for="bn">اسم<input type="text" id="bn" value="${esc(b.name)}"></label><label for="bc">نوع کار<select id="bc">${Object.entries(CAT).map(([k, c]) => `<option value="${k}" ${k === b.c ? 'selected' : ''}>${c.t}</option>`).join('')}</select></label></fieldset>
  <fieldset><legend>پالت صفحه‌ی تو</legend>${pals('pal', PAL, b.pal)}</fieldset>
  <fieldset><legend>عکس، ویدئو و توضیحات</legend><p class="upload">اینجا عکس و ویدئوی کوتاهت رو می‌ذاری، ${first(b.c).open ? 'بعد منو با قیمت‌ها و آدرس' : 'بعد برنامه، قیمت، تاریخ و آدرس'}.</p></fieldset><button class="btn wide" type="button" data-a="join">فرستادن درخواست همکاری</button></div>
  <aside><div><h2 class="pvt">پیش‌نمایش</h2>${phone(experience(first(b.c), b))}</div></aside></div>${foot}`;
}

// Samsung's browser repaints light pages dark and gives sites no way to stop it, so offer Chrome there.
const TIP = 'mehmoon-tip', tipClosed = () => { try { return localStorage[TIP]; } catch { return st.tip; } };
const chromeLink = `intent://${location.host}${location.pathname}#Intent;scheme=${location.protocol.slice(0, -1)};package=com.android.chrome;end`;
const tip = () => /SamsungBrowser/.test(navigator.userAgent) && !tipClosed() ? `<div class="tip" id="tip"><p>رنگ‌ها تیره‌ان؟ مرورگرت عوضشون کرده.</p><a href="${chromeLink}">باز کردن تو کروم</a><button class="ib" type="button" data-a="tip" aria-label="بستن">${i('x')}</button></div>` : '';

const ROUTE = { home, explore, gifts, list, item: id => experience(item(id)), gift, pay, sms, invite, book, swap, cancel, account, done, business, design, settings };
const parse = () => { const [a, b] = location.hash.slice(1).split('-'); return ROUTE[a] ? [a, b] : ['home']; };
let cur = '', pos = {};
function draw(keep) {
  const [r, a] = parse(), key = r + (a || ''), y = site.scrollTop, pv = $('#preview')?.scrollTop, oldX = marker()?.getBoundingClientRect().left;
  const fresh = key !== cur, back = fresh && $('.hd .bk')?.hash === location.hash, wasTab = !!$('.tabs');
  if (fresh) pos[cur] = y;
  if (key !== cur && !keep) { st.more = false; st.sort = ''; if (r !== 'swap') st.swap = ''; }
  site.innerHTML = ROUTE[r](r === 'list' && !CAT[a] ? 'restaurant' : a);
  // Pages without a footer still end with the version and signature, above a sticky bar if there is one.
  if (!site.querySelector('footer')) { const bar = site.querySelector(':scope > .stick'); bar ? bar.insertAdjacentHTML('beforebegin', sign) : site.insertAdjacentHTML('beforeend', sign); }
  if (r in TAB_OF) { site.insertAdjacentHTML('beforeend', tabs(r)); $('.hd').insertAdjacentHTML('afterend', tip()); }
  site.scrollTop = keep || !fresh ? y : back ? pos[key] || 0 : 0;
  if (r === 'explore' && a) $('#sq').focus(); else if (fresh && cur) site.focus({ preventScroll: true });
  if (pv && keep) $('#preview').scrollTop = pv;
  const spot = r === 'home' && a && site.querySelector('#' + CSS.escape(a));
  if (fresh && !keep) { enter(back ? 'back' : r in TAB_OF && wasTab && r !== 'list' ? 'tab' : 'next'); reveal(); slideMarker(oldX); if (r === 'account') countUp($('.wallet .big'), st.credit); }
  if (spot) spot.scrollIntoView({ behavior: smooth });
  cur = key;
}
const go = h => { if (location.hash === '#' + h) draw(); else location.hash = h; };

const ACT = {
  sort: v => soft(() => { st.sort = v; draw(1); }),
  more: () => { st.more = true; draw(1); site.querySelectorAll('.rev li').forEach((el, n) => { if (n > 1) move(el, FX.rise, 560, { delay: (n - 2) * 80 }); }); },
  play: () => { $('#playnote').textContent = 'ویدئوی کسب‌وکار اینجا پخش می‌شه.'; },
  msg: v => { st.gift.m = +v; st.gift.tx = null; site.querySelectorAll('.ms button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $('#tx').value = $('#pv').textContent = msg(st.gift); move($('#pv'), FX.rise, 420); move($('#tx'), [{ opacity: .3 }, { opacity: 1 }], 420); },
  tip: () => { st.tip = 1; try { localStorage[TIP] = 1; } catch {} $('#tip').remove(); },
  way: v => { st.gift.way = v; site.querySelectorAll('#wf button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  amt: v => { st.gift.amt = +v; $('#am').value = num(+v); showAmount(); move($('#pg'), FX.rise, 300); },
  open: () => { st.opened = true; $('#gb').classList.add('open'); $('#ob').hidden = true; $('#after').hidden = false; petals($('#gb')); reveal(); setTimeout(() => $('#after') && site.scrollTo({ top: $('#after').offsetTop - site.clientHeight * .46, behavior: smooth }), calm ? 0 : 1000); },
  paid: () => { const g = st.gift; st.sent.unshift({ it: g.it, to: g.fn, s: 'هنوز بازش نکرده' }); go('sms'); },
  book: () => { st.done = { t: item(st.gift.it).dt ? 'جات رزرو شد' : 'روزت رزرو شد', x: `${st.day}، ${host(item(st.gift.it))} منتظرته.` }; go('done'); },
  swap: () => {
    const has = worth(st.gift), b = item(st.swap), d = b.open ? 0 : b.p - has;
    if (d < 0) st.credit -= d;
    st.gift.it = b.id; st.gift.m = 0; st.gift.tx = null; st.swap = ''; if (b.open) st.gift.amt = has;
    st.done = { t: 'هدیه‌ت عوض شد', x: `هدیه‌ی جدیدت: ${b.open ? `${toman(has)} مهمون ${b.n}` : `${b.n}، ${b.b}`}.${d < 0 ? ` ${toman(-d)} هم رفت تو حسابت.` : ''}`, h: '#book', b: b.dt ? 'قبول هدیه' : 'انتخاب روز' }; go('done');
  },
  pal: v => soft(() => { st.biz.pal = v; draw(1); }),
  look: v => soft(() => { setLook(v); try { localStorage[LOOK] = v; } catch {} draw(1); }),
  fx: k => move($('#fxbox svg'), FX[k], 360, { easing: k === 'pop' ? SPRING : EASE }),
  join: () => { st.done = { t: 'درخواستت رسید', x: 'بعد از تأیید، صفحه‌ت تو سایت دیده می‌شه.' }; go('done'); }
};
site.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a](b.dataset.v); });
site.addEventListener('input', e => {
  const t = e.target, g = st.gift;
  if (['fn', 'ln', 'ph', 'from'].includes(t.id)) g[t.id] = t.value;
  if (t.id === 'tx') { g.tx = t.value; site.querySelectorAll('.ms button').forEach(b => b.setAttribute('aria-pressed', false)); }
  if (t.id === 'fn') { site.querySelectorAll('.ms button').forEach((b, n) => { b.textContent = MSG[item(g.it).c][n].replace('{}', g.fn.trim() || '…'); }); if (g.tx === null) $('#tx').value = msg(g); }
  if (t.id === 'am') { const n = Math.min(+latin(t.value).replace(/\D/g, ''), 999e6); g.amt = n; t.value = n ? num(n) : ''; showAmount(); }
  if ($('#pv')) { $('#pv').textContent = msg(g); $('#pf').textContent = 'از طرف ' + (g.from || '…'); }
  if (t.id === 'sq') { st.q = t.value; $('#res').innerHTML = found(st.q); }
  if (t.name === 'day') st.day = t.value;
  if (t.name === 'sw') { st.swap = t.value; $('#swbar').outerHTML = swapBar(); move($('#swbar .price'), FX.rise, 380); }
  if (t.id === 'bn') { st.biz.name = t.value; $('#preview').querySelectorAll('.own').forEach(x => { x.textContent = t.value; }); }
  if (t.id === 'bc') { const c = t.value; soft(() => { st.biz = { c, name: host(first(c)), pal: CAT[c].pal }; draw(1); }); }
});
site.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'gf') {
    const g = st.gift, bad = !g.fn.trim() || !g.ln.trim() ? ['fn', 'اسم و فامیل گیرنده رو بنویس.'] : !/^09\d{9}$/.test(latin(g.ph)) ? ['ph', 'شماره موبایل باید ۱۱ رقم باشه و با ۰۹ شروع بشه.'] : item(g.it).open && worth(g) < LEAST ? ['am', 'مبلغ رو بنویس. حداقلش ۱۰۰ هزار تومانه.'] : !g.from.trim() ? ['from', 'اسم خودت رو بنویس تا بدونه هدیه از کیه.'] : null;
    if (bad) { const el = $('#' + bad[0]); (el.closest('.pair') || el.closest('label')).after($('#err')); $('#err').textContent = bad[1]; e.target.querySelectorAll('input').forEach(x => x.setAttribute('aria-invalid', x === el)); el.focus(); return; }
    st.opened = false; go('pay');
  } else { st.credit += worth(st.gift); st.done = { t: 'اعتبارت آماده‌ست', x: `${toman(worth(st.gift))} رفت تو حسابت.`, h: '#account', b: 'دیدن حساب' }; go('done'); }
});
// Tapping the tab you are already on glides back to the top.
site.addEventListener('click', e => {
  const t = e.target.closest('a[href^="#"]');
  if (!t || t.hash !== (location.hash || '#home')) return;
  e.preventDefault();
  const [r, id] = parse(), spot = r === 'home' && id && $('#' + CSS.escape(id));
  if (spot) spot.scrollIntoView({ behavior: smooth }); else site.scrollTo({ top: 0, behavior: smooth });
});
site.addEventListener('scroll', () => site.classList.toggle('moved', site.scrollTop > 8) & site.classList.toggle('deep', site.scrollTop > 330), { passive: true });
addEventListener('hashchange', () => draw());
document.body.insertAdjacentHTML('afterbegin', DEFS);
const start = d => { if (d && d.gift) st = { ...st, ...d }; draw(); };
const hot = self.claude?.hot;
hot?.snapshot?.(() => st);
hot?.ready ? hot.ready(start) : start(hot?.data);
