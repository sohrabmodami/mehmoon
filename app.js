const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => fa(Math.round(n).toLocaleString('en-US').replace(/,/g, '٬'));
const toman = n => num(n) + ' تومان';
const latin = s => s.replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s-]/g, '');
const price = it => (it.cap ? 'تا ' : '') + toman(it.p);
const I = {
  cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2v5M16 2v5"/>', pin: '<path d="M12 22s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-7 7-7s7 3 7 7M16 4a4 4 0 0 1 0 8M18 14c3 1 4 4 4 7"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  undo: '<path d="M4 9h11a5 5 0 0 1 0 10h-4M4 9l5-5M4 9l5 5"/>', swap: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>', wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h2"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', star: '<path d="M12 2l3 7 7 .6-5.400 4.800 1.700 7.200L12 17.700 5.700 21.600l1.700-7.200L2 9.600 9 9z"/>', home: '<path d="M4 11l8-7 8 7v8a2 2 0 0 1-2 2h-3v-6H9v6H6a2 2 0 0 1-2-2z"/>', find: '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>', gift: '<path d="M5 11h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM3 7h18v4H3zM12 7v14M12 7C9 1 4 3 7 6c1 1 3 1 5 1zM12 7c3-6 8-4 5-1-1 1-3 1-5 1z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>', grid: '<path d="M4 4h6q1 0 1 1v6H6q-2 0-2-2zM14 4h4q2 0 2 2v5h-6zM4 14h7v6H5q-1 0-1-1zM14 14h6v4q0 2-2 2h-4z"/>',
  fwd: '<path d="M9 5l7 7-7 7"/>', back: '<path d="M15 5l-7 7 7 7"/>', ok: '<path d="M4 13l5 5L20 6"/>'
};
const i = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const bow = '<svg class="bow" viewBox="0 0 200 110" aria-hidden="true"><path d="M92 62L56 108l-8-18-20 2 48-46zM108 62l36 46 8-18 20 2-48-46z" style="fill:var(--b2,#D98F8C)"/><path d="M100 54C74 8 30-8 14 14S40 78 100 54zM100 54c26-46 70-62 86-40s-26 64-86 40z" style="fill:var(--b,#F5C3BF)"/><path d="M96 52C76 26 46 14 34 24s16 34 62 28zM104 52c20-26 50-38 62-28s-16 34-62 28z" style="fill:var(--b2,#D98F8C)"/><rect x="82" y="36" width="36" height="34" rx="12" style="fill:var(--b,#F5C3BF)"/></svg>';
const logoMark = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 29V14C3 7 9 3 16 3h9q4 0 4 4v8c0 8-6 14-14 14z" fill="#F5C3BF"/><path d="M14 3h5v26h-5zM3 14h26v5H3z" fill="#C2264E"/></svg>';
const stars = n => `<span class="st" role="img" aria-label="${fa(n)} از ۵">${[1, 2, 3, 4, 5].map(k => i('star').replace('class="i"', `class="i${k > n ? ' o' : ''}"`)).join('')}</span>`;
const item = id => ITEMS.find(x => x.id === id) || ITEMS[0];
const first = c => ITEMS.find(x => x.c === c);

// Demo state. Starts mid-story so every page makes sense when opened on its own.
let st = { slogan: 0, sort: '', more: false, tpl: {}, opened: false, credit: 0, done: null, swap: '', day: '', q: '', sent: [{ it: 'b1', to: 'سارا', s: 'روزش رو انتخاب کرد' }, { it: 'r2', to: 'پدرام', s: 'هنوز بازش نکرده' }],
  gift: { it: 'w1', fn: 'نیلوفر', ln: 'احمدی', ph: '۰۹۱۲۰۰۰۰۰۰۰', from: 'آرش', m: 0, tx: null },
  biz: { c: 'restaurant', name: 'رستوران باغ انار', tpl: 'A', pal: 'anar' } };
const msg = g => g.tx ?? MSG[item(g.it).c][g.m].replace('{}', g.fn.trim() || '…');

// Header. On phones: logo on the home page, or back button + title on inner pages. On laptops: logo + links.
// late = the title appears only once the page's own heading has scrolled away.
const top_ = (o = {}) => `<header class="hd ${o.home ? 'hh' : ''} ${o.title ? 'in' : ''} ${o.late ? 'late' : ''}"><div class="w top"><a class="logo" href="#home">${logoMark}مهمون من باش</a>
  ${o.title ? (o.up ? `<a class="ib bk" href="#${o.up}" aria-label="برگشت">${i('fwd')}</a>` : '<span class="ib bk"></span>') + `<b class="ttl">${o.title}</b>` : ''}
  <nav aria-label="منوی بالا"><a href="#explore">تجربه‌ها</a><a href="#home-how">چطور کار می‌کنه</a><a href="#gifts">هدیه‌هام</a><a href="#business">کسب‌وکارها</a></nav>
  ${o.focus ? '<span class="ib"></span>' : `<a class="ib" href="#explore-find" aria-label="جستجو">${i('find')}</a>`}<a class="ib dk" href="#account" aria-label="حساب من">${i('user')}</a></div></header>`;
// Bottom menu, phones only.
const TABS = [['home', 'home', 'خانه'], ['explore', 'grid', 'تجربه‌ها'], ['gifts', 'gift', 'هدیه‌هام'], ['account', 'user', 'حساب من']];
const TAB_OF = { home: 'home', explore: 'explore', list: 'explore', gifts: 'gifts', account: 'account', business: '' };
const tabs = r => `<nav class="tabs" aria-label="منوی اصلی">${TABS.map(([h, ic, t]) => `<a href="#${h}" ${TAB_OF[r] === h ? 'aria-current="page"' : ''}><span>${i(ic)}</span>${t}</a>`).join('')}</nav>`;
const sign = `<div class="sign"><p>نسخه ${fa(VERSION.name)} (${fa(VERSION.build)})</p><p dir="ltr"><b>Designed by Mahi ♡</b></p></div>`;
const foot = `<footer><div class="w"><a class="logo" href="#home">${logoMark}مهمون من باش</a><a class="dk" href="#explore">تجربه‌ها</a><a href="#business">ثبت‌نام کسب‌وکار</a><a class="dk" href="#account">حساب من</a></div><div class="w" style="margin-top:10px"><p class="note" style="color:#D9A9A6">اسم‌ها، قیمت‌ها، آدرس‌ها و نظرها نمونه‌ان.</p></div>${sign}</footer>`;
const card = it => { const n = ITEMS.filter(x => x.c === it.c).indexOf(it); return `<li><a class="it" href="#item-${it.id}"><div class="pic ${n === 2 ? 'flip' : ''}">${scene(it.c, n === 1 ? 4 : 0)}</div><div><p class="note">${it.b}، ${it.ci}</p><h3>${it.n}</h3>${it.dt ? `<p class="d">${i('cal')}${it.dt}</p>` : ''}<p class="price">${price(it)}</p></div></a></li>`; };

function home() {
  const s = SLOGANS[st.slogan], q = ['thrill', 'hotel', 'restaurant', 'workshop'];
  const dated = ['w1', 'e1', 'h1', 't1', 'w3', 't3'].map(item);
  return `${top_({ home: 1 })}<div class="hero" data-s><div class="w in"><div><h1><span>${s[0]}</span><span>${s[1]}</span></h1><p>یه تجربه انتخاب کن، اسم و شماره‌ش رو بنویس. دعوتش رو ما براش پیامک می‌کنیم.</p><a class="btn inv" href="#explore">انتخاب هدیه</a></div>
    <div class="box"><div class="q">${q.map(k => `<a href="#list-${k}">${scene(k)}<b>${CAT[k].t}</b></a>`).join('')}</div>${bow}</div></div></div>
  <section class="w sec" data-s id="cats"><h2>به چی مهمونش می‌کنی؟</h2><div class="cats">${Object.entries(CAT).map(([k, c]) => `<a href="#list-${k}" style="background:${c.bg}">${icon(k)}${c.t}</a>`).join('')}</div></section>
  <section class="how sec" data-s id="how"><div class="w"><h2>چطور کار می‌کنه؟</h2><ol>
    <li><div>${icon('thrill')}</div><div><h3>تجربه رو انتخاب کن</h3><p>از شام دو نفره تا پرواز با پاراگلایدر.</p></div></li>
    <li><div><svg viewBox="0 0 120 100" aria-hidden="true"><path d="M8 14h104v62H40L18 94V76H8z" fill="#C2264E"/><path d="M26 34h68M26 48h68M26 62h40" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg></div><div><h3>براش پیام بنویس</h3><p>پیام آماده داریم، یا خودت بنویس.</p></div></li>
    <li><div><svg viewBox="0 0 100 120" aria-hidden="true"><rect x="16" y="4" width="68" height="112" rx="12" fill="#3A0918"/><rect x="22" y="14" width="56" height="88" rx="5" fill="#fff"/><rect x="30" y="34" width="40" height="34" fill="#F5C3BF"/><path d="M47 34h6v34h-6zM30 48h40v6H30z" fill="#C2264E"/><path d="M50 34c-8-14-20-8-14-2 4 3 10 2 14 2zM50 34c8-14 20-8 14-2-4 3-10 2-14 2z" fill="#C2264E"/><rect x="30" y="78" width="40" height="8" rx="4" fill="#EBD9D3"/></svg></div><div><h3>هدیه‌ش پیامک می‌شه</h3><p>خودش روزش رو انتخاب می‌کنه، یا با یه تجربه‌ی دیگه عوضش می‌کنه.</p></div></li></ol></div></section>
  <section class="sec" data-s><div class="w"><h2>تاریخ‌دارهای نزدیک</h2></div><div class="rail" tabindex="0" aria-label="تجربه‌های نزدیک">${dated.map(it => `<a class="dcard" href="#item-${it.id}">${scene(it.c)}<em>${it.dt}</em><div><h3>${it.n}</h3><p>${it.b}</p><p class="price">${price(it)}</p></div></a>`).join('')}</div></section>
  <section class="w" data-s style="padding-bottom:64px"><div class="biz"><div><h2>کسب‌وکار داری؟</h2><p>صفحه‌ی خودت رو بساز. قالب و رنگش رو انتخاب کن، عکس و قیمت بذار، و مهمون‌های تازه بگیر.</p><a class="btn inv" href="#business">ساختن صفحه</a></div><div class="minis" aria-hidden="true">${[['restaurant', 'anar'], ['beauty', 'gol'], ['hotel', 'darya']].map(([k, p]) => `<i style="--k:${PAL[p][0]}"><span style="display:block;height:62%">${scene(k)}</span><b></b><b></b></i>`).join('')}</div></div></section>${foot}`;
}

function list(c) {
  const k = CAT[c], L = ITEMS.filter(x => x.c === c);
  if (st.sort === 'p') L.sort((a, b) => a.p - b.p);
  return `${top_({ title: k.t, up: 'explore', late: 1 })}<div class="lh" data-s style="background:${k.bg}"><div class="w"><h1>${k.t}</h1>${icon(c)}</div></div>
  <section class="w sec" data-s style="padding-top:26px"><div class="sort"><button type="button" data-a="sort" data-v="" aria-pressed="${!st.sort}">همه</button><button type="button" data-a="sort" data-v="p" aria-pressed="${st.sort === 'p'}">اول ارزون‌ترها</button></div><ul class="list">${L.map(card).join('')}</ul></section>${foot}`;
}

function experience(it, o = {}) {
  const k = CAT[it.c], tpl = o.tpl || st.tpl[it.id] || k.tpl, p = PAL[o.pal || k.pal], who = esc(o.name ?? it.b), go = `#gift-${it.id}`;
  const facts = [['cal', 'تاریخ', it.dt || 'هر روزی که بخواد'], ['users', 'برای', it.du], ['clock', 'فرصت استفاده', 'تا ۶ ماه'], ['undo', 'مهلت کنسل', k.cancel]];
  const rows = it.r.map(([a, b]) => `<li><b>${a}</b> <span>${typeof b === 'number' ? num(b) : b}</span></li>`).join('');
  const buy = `<div class="buy"><a class="btn hb" href="${go}">هدیه بده</a><span class="price">${price(it)}</span></div>`;
  const text = `<p class="who">${who}</p><h1>${it.n}</h1><p>${it.d}</p>${buy}`;
  const wave = '<svg class="wave" viewBox="0 0 1200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70c160-60 300-50 470 0s330 60 480 10 190-50 250-40v90H0z" fill="#FFFAF4"/></svg>';
  const head = tpl === 'B' ? `<div class="w"><div class="pic">${scene(it.c)}</div><div class="tt">${text}</div></div>` : `<div class="pic">${scene(it.c)}${tpl === 'C' ? wave : ''}</div><div class="tt w">${text}</div>`;
  const R = st.more ? REVIEWS : REVIEWS.slice(0, 2);
  return `${top_({ title: it.n, up: 'list-' + it.c, late: 1 })}<article class="x t${tpl}" style="--c:${p[0]};--t:${p[1]};--d:${p[2]}"><div class="xh" data-s>${head}</div>
  <div class="w facts-w" data-s ${tpl === 'A' ? '' : 'style="padding-top:34px"'}><ul class="facts">${facts.map(([a, b, c]) => `<li>${i(a)}<span><small>${b}</small><b>${c}</b></span></li>`).join('')}</ul></div>
  <div class="w sec cols"><div><section data-s><h2>عکس و ویدئو</h2><div class="gal" style="margin-top:16px"><div>${scene(it.c, 1)}<button class="play" type="button" data-a="play" aria-label="پخش ویدئو">${i('play')}</button><span>ویدئوی کوتاه</span></div><div>${scene(it.c, 2)}</div><div>${scene(it.c, 3)}</div></div><p class="note" id="playnote" role="status"></p></section>
  <section data-s><h2>${k.rows}</h2><ul class="rows">${rows}</ul></section>
  <section data-s><h2>نظر مهمون‌ها</h2><ul class="rev">${R.map(([n, s, t]) => `<li><b>${n}${stars(s)}</b><p>${t}</p></li>`).join('')}</ul>${st.more ? '' : `<button class="btn line" type="button" data-a="more" style="margin-top:16px">بیشتر</button>`}</section>
  <section data-s><h2>کجاست؟</h2><p class="addr">${i('pin')}${it.ad}</p><div class="map"><div>${i('pin')}<p>نقشه‌ی واقعی اینجا میاد</p></div></div></section></div>
  <aside class="side"><div><p class="price">${price(it)}</p><p>${it.cap ? 'هر چی از منو بخواد، تا این سقف.' : 'همه‌چیز توی همین قیمته.'}</p><a class="btn wide" href="${go}">هدیه بده</a><p class="note">تا ۶ ماه فرصت استفاده داره. اگه نخواست، می‌تونه عوضش کنه.</p></div></aside></div>
  <div class="stick"><span class="price">${price(it)}<small>${who}</small></span><a class="btn" href="${go}">هدیه بده</a></div></article>${foot}`;
}

const invCard = g => `<div class="card"><div class="pic">${scene(item(g.it).c)}</div>${bow}<div><q id="pv">${esc(msg(g))}</q><p>${item(g.it).n}، ${item(g.it).b}</p><p id="pf">از طرف ${esc(g.from || '…')}</p></div></div>`;
function gift(id) {
  const g = st.gift;
  if (id && id !== g.it) { g.it = id; g.m = 0; g.tx = null; }
  const it = item(g.it), f = (id, l, v, t = 'text', x = '') => `<label for="${id}">${l}<input id="${id}" type="${t}" value="${esc(v)}" ${x}></label>`;
  return `${top_({ title: 'فرستادن هدیه', up: 'item-' + it.id, focus: 1 })}<div class="w two"><form class="f" id="gf" novalidate><h1 class="big">این هدیه برای کیه؟</h1>
  <fieldset data-s><legend>گیرنده</legend><div class="pair">${f('fn', 'اسم', g.fn)}${f('ln', 'فامیل', g.ln)}</div>${f('ph', 'شماره موبایل', g.ph, 'tel', 'inputmode="tel" dir="ltr" style="text-align:right"')}</fieldset>
  <fieldset data-s><legend>پیامت</legend><div class="ms">${MSG[it.c].map((m, n) => `<button type="button" data-a="msg" data-v="${n}" aria-pressed="${g.tx === null && g.m === n}">${esc(m.replace('{}', g.fn.trim() || '…'))}</button>`).join('')}</div><label for="tx">یا خودت بنویس<textarea id="tx">${esc(msg(g))}</textarea></label>${f('from', 'اسم خودت', g.from)}</fieldset>
  <p class="err" id="err" role="alert"></p><button class="btn wide" type="submit">ادامه و پرداخت ${toman(it.p)}</button></form>
  <aside data-s>${invCard(g)}</aside></div>${foot}`;
}
function pay() {
  const g = st.gift, it = item(g.it);
  return `${top_({ title: 'پرداخت', up: 'gift', focus: 1 })}<div class="narrow"><h1 class="big">یه نگاه آخر</h1><div class="sum" data-s><div><span>هدیه</span><span>${it.n}</span></div><div><span>از</span><span>${it.b}</span></div><div><span>برای</span><span>${esc(g.fn + ' ' + g.ln)}</span></div><div><span>جمع</span><span>${toman(it.p)}</span></div></div><button class="btn wide" type="button" data-a="paid">پرداخت ${toman(it.p)}</button><p class="note">این دمو پولی جابه‌جا نمی‌کنه. تو سایت واقعی، اینجا می‌ره به درگاه بانک.</p></div>`;
}
function sms() {
  const g = st.gift;
  return `${top_({ title: 'هدیه فرستاده شد', up: 'home', focus: 1 })}<div class="narrow"><div><h1 class="big">هدیه‌ت رسید!</h1><p class="lead">${esc(g.fn)} این پیامک رو می‌گیره. روی لینکش بزن تا ببینی چی می‌بینه.</p></div><div class="ph" data-s><header>مهمون من باش</header><div class="b"><p>${esc(msg(g))}</p><p>از طرف ${esc(g.from)}</p><p>هدیه‌ت رو اینجا باز کن:</p><a href="#invite">mehmoon.example/n7k2</a></div></div></div>`;
}
function invite() {
  const g = st.gift, it = item(g.it);
  return `<div class="unwrap" data-s><div class="w"><h1>${esc(g.fn)} جان، یه هدیه داری</h1><p>از طرف ${esc(g.from)}</p><div class="gift ${st.opened ? 'open' : ''}" id="gb">${scene(it.c)}<div class="p p1"></div><div class="p p2"></div><div class="p p3"></div><div class="p p4"></div>${bow}</div><button class="btn inv" type="button" data-a="open" id="ob" ${st.opened ? 'hidden' : ''}>بازش کن</button></div></div>
  <div class="narrow" id="after" ${st.opened ? '' : 'hidden'}><div data-s><h2>${it.n}</h2><p>${it.b}، ${it.ci}</p><p class="lead">${esc(msg(g))}</p><p style="margin-top:8px"><a href="#item-${it.id}" style="text-decoration:underline;font-weight:700;color:var(--anar)">دیدن صفحه‌ی کامل</a></p></div>
  <div class="acts" data-s><a href="#book">${i('cal')}<span><b>قبوله، روزش رو انتخاب می‌کنم</b><small>تا ۶ ماه فرصت داری</small></span></a><a href="#swap">${i('swap')}<span><b>می‌خوام عوضش کنم</b><small>یه تجربه‌ی دیگه انتخاب کن، اختلافش حساب می‌شه</small></span></a><a href="#cancel">${i('undo')}<span><b>نمی‌خوامش</b><small>پولش می‌ره تو حسابت، هر وقت خواستی خرجش کن</small></span></a></div></div>`;
}
function book() {
  const it = item(st.gift.it), D = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long' });
  const days = it.dt ? [it.dt] : [3, 4, 6, 9, 11].map(n => { const d = new Date(); d.setDate(d.getDate() + n); return D.formatToParts(d).filter(p => 'weekday day month'.includes(p.type)).sort((a, b) => 'weekday day month'.indexOf(a.type) - 'weekday day month'.indexOf(b.type)).map(p => p.value).join(' '); });
  if (!days.includes(st.day)) st.day = days[0];
  return `${top_({ title: 'انتخاب روز', up: 'invite', focus: 1 })}<div class="narrow"><h1 class="big">کِی می‌ری؟</h1><p>${it.n}، ${it.b}</p><div data-s style="display:grid;gap:10px">${days.map((d, n) => `<label class="day" for="d${n}"><input type="radio" name="day" id="d${n}" value="${d}" ${d === st.day ? 'checked' : ''}>${d}</label>`).join('')}</div><p class="note">بعد از رزرو، تا ${CAT[it.c].cancel} می‌تونی کنسلش کنی.</p><button class="btn wide" type="button" data-a="book">رزرو کن</button></div>`;
}
function swapBar() {
  const cur = item(st.gift.it), pick = st.swap && item(st.swap), df = pick ? pick.p - cur.p : 0;
  return `<div class="stick" id="swbar"><span class="price">${pick ? (df > 0 ? `${toman(df)}<small>باید بدی</small>` : df < 0 ? `${toman(-df)}<small>می‌ره تو حسابت</small>` : 'هم‌قیمته') : 'یکی رو انتخاب کن'}</span><button class="btn" type="button" data-a="swap" ${pick ? '' : 'disabled style="opacity:.45"'}>${df > 0 ? 'پرداخت و تعویض' : 'عوضش کن'}</button></div>`;
}
function swap() {
  const cur = item(st.gift.it), pick = st.swap && item(st.swap);
  const lab = d => d > 0 ? `<span class="df up">${toman(d)}<br>باید بدی</span>` : d < 0 ? `<span class="df dn">${toman(-d)}<br>می‌ره تو حسابت</span>` : '<span class="df">هم‌قیمت</span>';
  return `${top_({ title: 'عوض کردن هدیه', up: 'invite', focus: 1 })}<div class="narrow" style="padding-bottom:30px"><h1 class="big">با چی عوضش می‌کنی؟</h1><p>هدیه‌ی الانت: ${cur.n}، ${toman(cur.p)}</p><div class="sws" data-s style="display:grid;gap:12px">${Object.entries(CAT).map(([k, c]) => `<details ${(pick ? pick.c : 'beauty') === k ? 'open' : ''}><summary>${icon(k)}${c.t}${i('back')}</summary>${ITEMS.filter(x => x.c === k && x.id !== cur.id).map(x => `<label class="opt" for="o-${x.id}"><input type="radio" name="sw" id="o-${x.id}" value="${x.id}" ${st.swap === x.id ? 'checked' : ''}><span><b>${x.n}</b><small>${toman(x.p)}${x.dt ? '، ' + x.dt : ''}</small></span>${lab(x.p - cur.p)}</label>`).join('')}</details>`).join('')}</div></div>
${swapBar()}`;
}
function cancel() {
  const g = st.gift, it = item(g.it), f = (id, l, v = '', x = '') => `<label for="${id}">${l}<input id="${id}" type="text" value="${esc(v)}" ${x}></label>`;
  return `${top_({ title: 'نخواستن هدیه', up: 'invite', focus: 1 })}<div class="narrow"><div><h1 class="big">پولش می‌ره تو حسابت</h1><p class="lead">${toman(it.p)}، بدون تاریخ انقضا. برای ساختن حساب این‌ها رو لازم داریم.</p></div><form class="f" id="cf" novalidate><fieldset data-s><div class="pair">${f('cn', 'اسم', g.fn)}${f('cl', 'فامیل', g.ln)}</div>${f('cp', 'شماره موبایل', g.ph, 'inputmode="tel"')}${f('cc', 'کد ملی', '', 'inputmode="numeric" autocomplete="off" placeholder="تو دمو لازم نیست پر کنی"')}</fieldset><button class="btn wide" type="submit">ساختن حساب و گرفتن اعتبار</button><a class="btn line wide" href="#invite">برگشت به هدیه</a></form></div>`;
}
const account = () => `${top_({ title: 'حساب من' })}<div class="narrow"><h1 class="big dup">حساب من</h1><div class="wallet" data-s><p>اعتبارت</p><p class="big">${toman(st.credit)}</p><p>${st.credit ? 'هر وقت خواستی باهاش یه تجربه بگیر. تاریخ انقضا نداره.' : 'اگه هدیه‌ای رو نخوای، پولش میاد اینجا.'}</p></div><div class="acts"><a href="#explore">${i('grid')}<span><b>دیدن تجربه‌ها</b><small>یکی رو برای خودت یا یه نفر دیگه انتخاب کن</small></span></a><a href="#gifts">${i('gift')}<span><b>هدیه‌هام</b><small>هدیه‌هایی که گرفتی و فرستادی</small></span></a><a href="#business">${i('users')}<span><b>کسب‌وکار داری؟</b><small>صفحه‌ی خودت رو بساز</small></span></a></div></div>${foot}`;
const done = () => { const d = st.done || { t: 'روزت رزرو شد', x: 'یه پیامک یادآوری هم برات میاد.' }; return `${top_()}<div class="narrow" style="text-align:center;justify-items:center"><div style="width:200px;height:200px">${icon(item(st.gift.it).c)}</div><h1 class="big">${d.t}</h1><p>${d.x}</p><a class="btn" href="${d.h || '#home'}">${d.b || 'برگشت به خانه'}</a></div>${foot}`; };

const norm = s => s.replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\s]+/g, '');
function found(q) {
  if (!norm(q)) return `<div class="cats">${Object.entries(CAT).map(([k, c]) => `<a href="#list-${k}" style="background:${c.bg}">${icon(k)}${c.t}</a>`).join('')}</div>`;
  const L = ITEMS.filter(x => norm([x.n, x.b, x.ci, CAT[x.c].t].join(' ')).includes(norm(q)));
  return L.length ? `<ul class="list">${L.map(card).join('')}</ul>` : `<p class="none">چیزی با «${esc(q)}» پیدا نشد. اسم شهر یا نوع تجربه رو بنویس، مثلاً «شیراز» یا «ماساژ».</p>`;
}
const explore = () => `${top_({ title: 'تجربه‌ها' })}<div class="w" style="padding-block:14px 50px"><h1 class="big dup" style="margin:20px 0">تجربه‌ها</h1><label class="find" for="sq" data-s>${i('find')}<input id="sq" type="search" value="${esc(st.q)}" placeholder="شهر، رستوران، ماساژ…" autocomplete="off" aria-label="جستجوی تجربه"></label><div id="res" data-s>${found(st.q)}</div></div>${foot}`;
const grow = (it, a, b, h) => `<a class="gr" href="#${h}"><span class="pic">${scene(it.c, 4)}</span><span><b>${it.n}</b><small>${a}</small><em>${b}</em></span>${i('back')}</a>`;
const gifts = () => { const g = st.gift; return `${top_({ title: 'هدیه‌هام' })}<div class="narrow"><h1 class="big dup">هدیه‌هام</h1><section data-s><h2>گرفتی</h2>${grow(item(g.it), `از طرف ${esc(g.from)}`, st.opened ? 'بازش کردی' : 'هنوز بازش نکردی', 'invite')}</section><section data-s><h2>فرستادی</h2>${st.sent.map(s => grow(item(s.it), `برای ${esc(s.to)}`, s.s, 'item-' + s.it)).join('')}</section><a class="btn wide" href="#explore">یه هدیه‌ی دیگه بفرست</a></div>${foot}`; };

const thumb = t => ({
  A: `<span class="th" style="background:var(--d)"><span style="position:absolute;inset:0 0 34%">${scene(st.biz.c)}</span><svg style="position:absolute;inset:0" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M12 74h44v6H12zM12 86h76v3H12z" fill="#fff"/></svg></span>`,
  B: `<span class="th" style="background:var(--t)"><span style="position:absolute;inset:8px 14% 40px;border-radius:30px 8px 30px 0;overflow:hidden">${scene(st.biz.c)}</span><svg style="position:absolute;inset:0" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M14 72h50v6H14zM14 85h72v3H14z" style="fill:var(--c)"/></svg></span>`,
  C: `<span class="th"><span style="position:absolute;inset:0 0 40%">${scene(st.biz.c)}</span><svg style="position:absolute;inset:0" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 58c30-16 40 8 60 0s30-8 40-2v44H0z" fill="#FFFAF4"/><path d="M26 74h48v6H26zM18 87h64v3H18z" style="fill:var(--c)"/></svg></span>`
})[t];
const TN = { A: 'تمام‌عکس', B: 'برگ', C: 'موج' };
function business() {
  const b = st.biz, p = PAL[b.pal];
  return `${top_({ title: 'ثبت‌نام کسب‌وکار', up: 'account' })}<div class="w two"><div class="f"><div><h1 class="big">صفحه‌ی خودت رو بساز</h1><p class="lead">هر چی انتخاب کنی، همون لحظه تو پیش‌نمایش می‌بینی.</p></div>
  <fieldset data-s><legend>کسب‌وکارت</legend><label for="bn">اسم<input type="text" id="bn" value="${esc(b.name)}"></label><label for="bc">نوع کار<select id="bc">${Object.entries(CAT).map(([k, c]) => `<option value="${k}" ${k === b.c ? 'selected' : ''}>${c.t}</option>`).join('')}</select></label></fieldset>
  <fieldset data-s style="--c:${p[0]};--t:${p[1]};--d:${p[2]}"><legend>قالب</legend><div class="tpls">${['A', 'B', 'C'].map(t => `<button type="button" data-a="tpl" data-v="${t}" aria-pressed="${b.tpl === t}">${thumb(t)}${TN[t]}</button>`).join('')}</div></fieldset>
  <fieldset data-s><legend>رنگ</legend><div class="sw">${Object.entries(PAL).map(([k, v]) => `<button type="button" data-a="pal" data-v="${k}" style="--k:${v[0]}" aria-label="${v[3]}" aria-pressed="${b.pal === k}"></button>`).join('')}</div></fieldset>
  <fieldset data-s><legend>عکس، ویدئو و توضیحات</legend><p class="upload">اینجا عکس و ویدئوی کوتاهت رو می‌ذاری، بعد منو یا برنامه، قیمت، تاریخ و آدرس.</p></fieldset><button class="btn wide" type="button" data-a="join">ثبت‌نام و فرستادن برای تأیید</button></div>
  <aside><div><h2 style="font-size:21px;margin-bottom:16px;text-align:center">پیش‌نمایش</h2><div id="preview"><div inert>${experience(first(b.c), b)}</div></div></div></aside></div>${foot}`;
}

const PAGES = [['home', 'خانه'], ['explore', 'تجربه‌ها'], ['list-restaurant', 'لیست رستوران‌ها'], ['item-r1', 'صفحه‌ی رستوران'], ['item-h1', 'صفحه‌ی هتل'], ['item-t1', 'صفحه‌ی تور'], ['item-b1', 'صفحه‌ی زیبایی'], ['item-w1', 'صفحه‌ی ورکشاپ'], ['item-p1', 'صفحه‌ی عکاسی'], ['item-c1', 'صفحه‌ی کارواش'], ['item-e1', 'صفحه‌ی هیجان‌انگیز'], ['gift', 'فرستادن هدیه'], ['pay', 'پرداخت'], ['sms', 'پیامک گیرنده'], ['invite', 'باز کردن هدیه'], ['book', 'انتخاب روز'], ['swap', 'عوض کردن هدیه'], ['cancel', 'نخواستن هدیه'], ['gifts', 'هدیه‌هام'], ['account', 'حساب من'], ['business', 'ثبت‌نام کسب‌وکار']];
const ROUTE = { home, explore, gifts, list, item: id => experience(item(id)), gift, pay, sms, invite, book, swap, cancel, account, done, business };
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
  if (r in TAB_OF) site.insertAdjacentHTML('beforeend', tabs(r));
  site.scrollTop = keep || !fresh ? y : back ? pos[key] || 0 : 0;
  if (r === 'explore' && a) $('#sq').focus();
  if (pv && keep) $('#preview').scrollTop = pv;
  const spot = r === 'home' && a && site.querySelector('#' + CSS.escape(a));
  if (fresh && !keep) { enter(back ? 'back' : r in TAB_OF && wasTab && r !== 'list' ? 'tab' : 'next'); reveal(); slideMarker(oldX); if (r === 'account') countUp($('.wallet .big'), st.credit); }
  pickSlow();
  if (spot) spot.scrollIntoView({ behavior: smooth });
  cur = key;
  const h = ['home', 'gift', 'explore'].includes(r) ? r : a ? `${r}-${a}` : r;
  $('#jump').innerHTML = PAGES.concat(PAGES.some(p => p[0] === h) ? [] : [[h, r === 'list' ? 'لیست ' + CAT[a].t : r === 'item' ? item(a).n : 'پایان']]).map(([v, t]) => `<option value="${v}" ${v === h ? 'selected' : ''}>${t}</option>`).join('');
  $('#alt').hidden = r !== 'home' && r !== 'item';
  $('#alt').textContent = r === 'home' ? 'شعار بعدی' : 'قالب بعدی';
}
const go = h => { if (location.hash === '#' + h) draw(); else location.hash = h; };

const ACT = {
  sort: v => soft(() => { st.sort = v; draw(1); }),
  more: () => { st.more = true; draw(1); site.querySelectorAll('.rev li').forEach((el, n) => { if (n > 1) move(el, FX.rise, 560, { delay: (n - 2) * 80 }); }); },
  play: () => { $('#playnote').textContent = 'ویدئوی کسب‌وکار اینجا پخش می‌شه.'; },
  msg: v => { st.gift.m = +v; st.gift.tx = null; site.querySelectorAll('.ms button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); $('#tx').value = $('#pv').textContent = msg(st.gift); move($('#pv'), FX.rise, 420); move($('#tx'), [{ opacity: .3 }, { opacity: 1 }], 420); },
  open: () => { st.opened = true; $('#gb').classList.add('open'); $('#ob').hidden = true; $('#after').hidden = false; petals($('#gb')); reveal(); setTimeout(() => $('#after') && site.scrollTo({ top: $('#after').offsetTop - site.clientHeight * .46, behavior: smooth }), calm ? 0 : 1000); },
  paid: () => { const g = st.gift; st.sent.unshift({ it: g.it, to: g.fn, s: 'هنوز بازش نکرده' }); go('sms'); },
  book: () => { st.done = { t: 'روزت رزرو شد', x: `${st.day}، ${item(st.gift.it).b} منتظرته.` }; go('done'); },
  swap: () => {
    const a = item(st.gift.it), b = item(st.swap), d = b.p - a.p;
    if (d < 0) st.credit -= d;
    st.gift.it = b.id; st.gift.m = 0; st.gift.tx = null; st.swap = '';
    st.done = { t: 'هدیه‌ت عوض شد', x: `هدیه‌ی جدیدت: ${b.n}، ${b.b}.${d < 0 ? ` ${toman(-d)} هم رفت تو حسابت.` : ''}`, h: '#book', b: 'انتخاب روز' }; go('done');
  },
  tpl: v => soft(() => { st.biz.tpl = v; draw(1); }), pal: v => soft(() => { st.biz.pal = v; draw(1); }),
  join: () => { st.done = { t: 'درخواستت رسید', x: 'بعد از تأیید، صفحه‌ت تو سایت دیده می‌شه.' }; go('done'); }
};
site.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) ACT[b.dataset.a](b.dataset.v); });
site.addEventListener('input', e => {
  const t = e.target, g = st.gift;
  if (['fn', 'ln', 'ph', 'from'].includes(t.id)) g[t.id] = t.value;
  if (t.id === 'tx') { g.tx = t.value; site.querySelectorAll('.ms button').forEach(b => b.setAttribute('aria-pressed', false)); }
  if (t.id === 'fn') { site.querySelectorAll('.ms button').forEach((b, n) => { b.textContent = MSG[item(g.it).c][n].replace('{}', g.fn.trim() || '…'); }); if (g.tx === null) $('#tx').value = msg(g); }
  if ($('#pv')) { $('#pv').textContent = msg(g); $('#pf').textContent = 'از طرف ' + (g.from || '…'); }
  if (t.id === 'sq') { st.q = t.value; $('#res').innerHTML = found(st.q); }
  if (t.name === 'day') st.day = t.value;
  if (t.name === 'sw') { st.swap = t.value; $('#swbar').outerHTML = swapBar(); move($('#swbar .price'), FX.rise, 380); }
  if (t.id === 'bn') { st.biz.name = t.value; $('#preview').querySelectorAll('.who,.stick small').forEach(x => { x.textContent = t.value; }); }
  if (t.id === 'bc') { const c = t.value; soft(() => { st.biz = { c, name: first(c).b, tpl: CAT[c].tpl, pal: CAT[c].pal }; draw(1); }); }
});
site.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'gf') {
    const g = st.gift, bad = !g.fn.trim() || !g.ln.trim() ? ['fn', 'اسم و فامیل گیرنده رو بنویس.'] : !/^09\d{9}$/.test(latin(g.ph)) ? ['ph', 'شماره موبایل باید ۱۱ رقم باشه و با ۰۹ شروع بشه.'] : !g.from.trim() ? ['from', 'اسم خودت رو بنویس تا بدونه هدیه از کیه.'] : null;
    if (bad) { $('#err').textContent = bad[1]; $('#' + bad[0]).focus(); return; }
    st.opened = false; go('pay');
  } else { st.credit += item(st.gift.it).p; st.done = { t: 'اعتبارت آماده‌ست', x: `${toman(item(st.gift.it).p)} رفت تو حسابت.`, h: '#account', b: 'دیدن حساب' }; go('done'); }
});
$('#jump').addEventListener('change', e => go(e.target.value));
$('#alt').addEventListener('click', () => soft(() => { const [r, a] = parse(); if (r === 'home') { st.slogan = (st.slogan + 1) % SLOGANS.length; } else { const it = item(a), n = st.tpl[it.id] || CAT[it.c].tpl; st.tpl[it.id] = { A: 'B', B: 'C', C: 'A' }[n]; } draw(1); site.scrollTop = 0; }));
// Tapping the tab you are already on glides back to the top.
site.addEventListener('click', e => {
  const t = e.target.closest('a[href^="#"]');
  if (!t || t.hash !== (location.hash || '#home')) return;
  e.preventDefault();
  const [r, id] = parse(), spot = r === 'home' && id && $('#' + CSS.escape(id));
  if (spot) spot.scrollIntoView({ behavior: smooth }); else site.scrollTo({ top: 0, behavior: smooth });
});
$('#nums').addEventListener('click', e => e.currentTarget.setAttribute('aria-pressed', site.classList.toggle('nums')));
const frame = on => { $('#stage').classList.toggle('phone', on); $('#frame').textContent = on ? 'نمای لپ‌تاپ' : 'نمای گوشی'; };
$('#frame').addEventListener('click', () => frame(!$('#stage').classList.contains('phone')));
// Adding ?show to the address gives the clean version for visitors: no numbers, no tools, full laptop layout.
const show = new URLSearchParams(location.search).has('show');
document.body.classList.toggle('show', show);
if (show) site.classList.remove('nums');
frame(!show && innerWidth > 760); // phones come first, so laptops open on the phone view
const tools = on => { document.body.classList.toggle('tools', on); $('#tools').setAttribute('aria-expanded', on); };
$('#tools').addEventListener('click', () => tools(!document.body.classList.contains('tools')));
$('#jump').addEventListener('change', () => tools(false));
site.addEventListener('scroll', () => site.classList.toggle('moved', site.scrollTop > 8) & site.classList.toggle('deep', site.scrollTop > 330), { passive: true });
addEventListener('hashchange', () => draw());
document.body.insertAdjacentHTML('afterbegin', DEFS);
const start = d => { if (d && d.gift) st = { ...st, ...d }; draw(); };
const hot = self.claude?.hot;
hot?.snapshot?.(() => st);
hot?.ready ? hot.ready(start) : start(hot?.data);
