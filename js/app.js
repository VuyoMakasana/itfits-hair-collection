/* itFits Hair Collection — site logic (routing, catalogue, WhatsApp ordering).
   Settings live in js/config.js and products in js/products.js. */
{
const C = window.ITFITS_CONFIG || {};
const P = window.ITFITS_PRODUCTS || [];
const view = document.getElementById('view');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => 'R' + Number(n).toLocaleString('en-ZA').replace(/[  ]/g, ' ');
const byId = id => P.find(p => p.id === id);
const hair = () => P.filter(p => p.category === 'hair');
const kicks = () => P.filter(p => p.category === 'sneakers');

/* ---------- Icons ---------- */
const I = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>'
};

/* ---------- WhatsApp ---------- */
const waNumber = String(C.whatsappNumber || '').replace(/\D/g, '');
const productUrl = p => C.siteUrl ? C.siteUrl.replace(/\/+$/, '') + '/#product-' + p.id : '';
const waHref = text => waNumber ? 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(text) : '#contact';
const waAttrs = text => waNumber ? `href="${esc(waHref(text))}" target="_blank" rel="noopener"` : 'href="#contact"';
const GENERAL_MSG = "Hi itFits Hair Collection! I'd like some help with an order.";

function orderMessage(p, sel = {}, extras = {}) {
  const lines = [];
  const url = productUrl(p);
  if (p.category === 'sneakers') {
    lines.push(`Hi itFits Hair Collection! I'd like to order the ${p.name} (${p.colour}).`);
    lines.push(`Size: ${extras.size ? extras.size : 'please let me know which sizes are available'}.`);
    lines.push('Price: please confirm.');
  } else {
    lines.push(`Hi itFits Hair Collection! I'm interested in ordering the ${p.name}.`);
    if (p.options && p.options.length) {
      p.options.forEach(o => lines.push(`${o.label}: ${sel[o.key] || "I'd like help choosing"}.`));
    } else lines.push("Length: please advise what's available.");
    (p.addOns || []).forEach(a => { if (extras[a.key]) lines.push(`${a.label}: yes (+${money(a.price)}).`); });
    const pr = priceFor(p, sel, extras);
    lines.push(`Price: ${pr != null ? money(pr) : (minPrice(p) != null ? 'from ' + money(minPrice(p)) : 'please confirm')}.`);
  }
  lines.push('Please assist me with my order.');
  return lines.join(' ') + (url ? '\n' + url : '');
}

/* ---------- Pricing ---------- */
const minPrice = p => (p.variants && p.variants.length) ? Math.min(...p.variants.map(v => v.price)) : null;
function priceFor(p, sel, extras = {}) {
  if (!p.options || !p.options.length) return null;
  const v = p.variants.find(v => p.options.every(o => v[o.key] === sel[o.key]));
  if (!v) return null;
  return v.price + (p.addOns || []).reduce((s, a) => s + (extras[a.key] ? a.price : 0), 0);
}
const lengthsOf = p => {
  const o = (p.options || []).find(o => o.key === 'length');
  return o ? o.values.filter(v => p.variants.some(x => x.length === v)) : [];
};
const metaLine = p => p.category === 'sneakers' ? `${p.brand} · ${p.colour}` :
  `${p.texture} · ${lengthsOf(p).length ? lengthsOf(p)[0] + '–' + lengthsOf(p).at(-1) : 'Lengths on request'}`;
const priceHTML = p => minPrice(p) != null ? `<span class="price">From ${money(minPrice(p))}</span>` : '<span class="price req">Price on request</span>';

/* ---------- Pieces ---------- */
const img = (file, alt, { sm = false, cls = '', eager = false } = {}) =>
  `<div class="ph ${cls}"><img src="images/${esc(sm ? file.replace('.webp', '-sm.webp') : file)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;

const card = p => `
  <article class="card">
    <a class="img" href="#product-${esc(p.id)}" aria-label="${esc(p.name)}" style="position:relative;display:block">
      ${p.isNew ? '<span class="tag">New</span>' : ''}${img(p.images[0], p.name + (p.colour ? ' — ' + p.colour : ''), { sm: true })}
    </a>
    <h3><a href="#product-${esc(p.id)}">${esc(p.name)}</a></h3>
    <p class="meta">${esc(metaLine(p))}</p>
    ${priceHTML(p)}
    <div class="card-actions">
      <a class="btn ghost" href="#product-${esc(p.id)}">View product</a>
      <a class="btn" ${waAttrs(orderMessage(p))}>${I.chat}Order</a>
    </div>
  </article>`;

const emptyState = (title, body, btn) => `<div class="empty"><h3>${title}</h3><p class="note">${body}</p>${btn || ''}</div>`;

/* ---------- Views ---------- */
function home() {
  const feat = P.filter(p => p.featured), fresh = P.filter(p => p.isNew);
  return `
  <section class="hero">
    <div class="hero-copy">
      <p class="kicker">itFits Hair Collection</p>
      <h1 class="h-xl">Beauty that <em class="it">fits</em> your style.</h1>
      <p class="lede">Discover beautiful hair and statement sneakers, thoughtfully selected to complement your confidence, individuality and style.</p>
      <div class="ctas">
        <a class="btn" href="#hair" data-jump="cats">Explore the collection</a>
        <a class="btn ghost" href="#founder">Meet the founder</a>
      </div>
      <p class="est">Est. ${esc(C.established || '2024')} · South Africa</p>
    </div>
    <div class="hero-art">
      ${img('founder-hero.webp', 'Sinekamva Sgwanda, founder of itFits Hair Collection', { cls: 'arch', eager: true })}
      <p class="hero-cap"><b>Sinekamva Sgwanda</b> &nbsp;·&nbsp; Founder</p>
    </div>
  </section>

  <section class="band" id="cats" style="padding-left:0;padding-right:0">
    <div class="cats">
      <a class="cat" href="#hair">${img('hair-curly-lifestyle.webp', 'A curly unit from the itFits Hair Collection')}
        <div class="cat-copy"><p class="kicker" style="color:var(--blush)">Collection one</p><h2>The Hair Collection</h2><p>Your beauty. Your confidence. Your crown.</p><span class="btn light">Shop hair</span></div></a>
      <a class="cat" href="#sneakers">${img('sneaker-nb-beige.webp', 'New Balance 9060 sneakers in beige and brown')}
        <div class="cat-copy"><p class="kicker" style="color:var(--blush)">Collection two</p><h2>The Sneaker Collection</h2><p>Every step deserves a statement.</p><span class="btn light">Shop sneakers</span></div></a>
    </div>
  </section>

  <section class="band" style="padding-top:0"><div class="wrap">
    <div class="shead"><div><p class="kicker">Featured</p><h2 class="h-l">Pieces we love right now</h2></div><a class="link" href="#hair">View all hair</a></div>
    <div class="grid">${feat.map(card).join('')}</div>
  </div></section>

  <section class="band" style="background:var(--white)"><div class="wrap">
    <div class="shead"><div><p class="kicker">Just landed</p><h2 class="h-l">New arrivals</h2><p class="lede">The newest additions to itFits — fresh sneakers to complete your look.</p></div>
      <div class="rail-nav"><button class="circ" data-rail="-1" aria-label="Previous">${I.left}</button><button class="circ" data-rail="1" aria-label="Next">${I.right}</button></div></div>
    ${fresh.length ? `<div class="rail" id="rail">${fresh.map(card).join('')}</div>` : emptyState('New pieces are on their way', 'Check back soon, or ask us on WhatsApp what is arriving next.')}
  </div></section>

  <section class="band statement"><div class="wrap">
    <div class="rule"></div>
    <blockquote>“Your style tells your story. Whether it’s the hair that makes you feel <em>unstoppable</em> or the sneakers that complete your look, itFits celebrates the confidence that comes from feeling like yourself.”</blockquote>
  </div></section>

  <section class="band"><div class="wrap split">
    <div class="frame">${img('founder-portrait.webp', 'Portrait of Sinekamva Sgwanda')}</div>
    <div>
      <p class="kicker">Meet the founder</p>
      <h2 class="h-l">Sinekamva Sgwanda</h2>
      <p class="lede" style="margin:24px 0 18px">“Every beautiful brand begins with a passion, and for me, that passion has always been entrepreneurship and making people feel good about themselves.”</p>
      <p style="color:var(--mute);max-width:52ch">Helping women feel beautiful, confident and comfortable in their own skin is what itFits is built on — now with sneakers alongside hair, celebrating personal style in all its forms.</p>
      <a class="btn ghost" href="#founder" style="margin-top:16px">Read her story</a>
    </div>
  </div></section>

  ${orderBand()}`;
}

const orderBand = () => `
  <section class="band order"><div class="wrap">
    <p class="kicker" style="color:var(--nude)">Ordering</p>
    <h2 class="h-l">Order in a single message.</h2>
    <ul class="steps">
      <li><b>Choose your piece</b><span>Pick your hair texture, lace size and length, or tell us your sneaker size.</span></li>
      <li><b>Send it on WhatsApp</b><span>Tap “Order via WhatsApp” and your order details are written for you.</span></li>
      <li><b>We confirm with you</b><span>We reply to confirm availability, your final price and payment details.</span></li>
    </ul>
    <a class="btn light" ${waAttrs(GENERAL_MSG)}>${I.chat}Chat on WhatsApp</a>
  </div></section>`;

/* Hair catalogue state */
const HS = { texture: 'All', length: 'Any', sort: 'featured' };
function hairPage() {
  const textures = ['All', ...new Set(hair().map(p => p.texture))];
  const lens = [...new Set(hair().flatMap(lengthsOf))].sort((a, b) => parseInt(a) - parseInt(b));
  return `
  <section class="banner hair">
    ${img('hair-curly-1.webp', 'Curly unit on lace, from the itFits Hair Collection', { eager: true })}
    <div class="banner-copy">
      <p class="kicker">The Hair Collection</p>
      <h1 class="h-xl">Your beauty. Your confidence. Your <em class="it">crown.</em></h1>
      <p class="lede">Straight, bone straight and curly hair, from a sleek 8" bob to 30" of length. Every piece is priced by length, so you know exactly where you stand before you message us.</p>
    </div>
  </section>
  <section class="band"><div class="wrap">
    <div class="filters" role="group" aria-label="Filter hair">
      <div class="chips">${textures.map(t => `<button class="chip" data-tex="${esc(t)}" aria-pressed="${HS.texture === t}">${esc(t)}</button>`).join('')}</div>
      <label class="sel">Length <select id="fLen"><option>Any</option>${lens.map(l => `<option ${HS.length === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
      <label class="sel">Sort <select id="fSort">
        <option value="featured" ${HS.sort === 'featured' ? 'selected' : ''}>Featured</option>
        <option value="asc" ${HS.sort === 'asc' ? 'selected' : ''}>Price: low to high</option>
        <option value="desc" ${HS.sort === 'desc' ? 'selected' : ''}>Price: high to low</option></select></label>
      <span class="count" id="hCount" aria-live="polite"></span>
    </div>
    <div id="hGrid"></div>
    <p class="note" style="margin-top:40px">Prices follow the itFits price list and start from the shortest length. Colour can be added to Straight Hair for R350. Availability is confirmed on WhatsApp.</p>
  </div></section>
  ${orderBand()}`;
}
function drawHair() {
  let list = hair().filter(p => (HS.texture === 'All' || p.texture === HS.texture) && (HS.length === 'Any' || lengthsOf(p).includes(HS.length)));
  const pr = p => {
    if (HS.length !== 'Any') { const ps = p.variants.filter(v => v.length === HS.length).map(v => v.price); return ps.length ? Math.min(...ps) : null; }
    return minPrice(p);
  };
  if (HS.sort !== 'featured') list = [...list].sort((a, b) => (pr(a) ?? Infinity) - (pr(b) ?? Infinity)).sort((a, b) => (pr(a) == null) - (pr(b) == null));
  if (HS.sort === 'desc') { const priced = list.filter(p => pr(p) != null).reverse(); list = [...priced, ...list.filter(p => pr(p) == null)]; }
  $('#hCount').textContent = `${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;
  $('#hGrid').innerHTML = list.length ? `<div class="grid">${list.map(card).join('')}</div>` :
    emptyState('No pieces match', 'Try another texture or length, or ask us on WhatsApp — we may be able to source it.', '<button class="btn ghost" id="hReset">Clear filters</button>');
  hydrate($('#hGrid'));
  $$('.chip[data-tex]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tex === HS.texture));
}

const KS = { brand: 'All' };
function sneakerPage() {
  const brands = ['All', ...new Set(kicks().map(p => p.brand))];
  return `
  <section class="banner kicks">
    ${img('sneaker-boxes.webp', 'Nike and New Balance sneaker boxes', { eager: true })}
    <div class="banner-copy">
      <p class="kicker">The Sneaker Collection</p>
      <h1 class="h-xl">Every step deserves a statement.</h1>
      <p class="lede">Nike and New Balance silhouettes, chosen to finish the look. Tell us your size on WhatsApp and we’ll confirm availability and price before you pay.</p>
    </div>
  </section>
  <section class="band page-kicks"><div class="wrap">
    <div class="filters" role="group" aria-label="Filter sneakers">
      <div class="chips">${brands.map(b => `<button class="chip" data-brand="${esc(b)}" aria-pressed="${KS.brand === b}">${esc(b)}</button>`).join('')}</div>
      <span class="count" id="kCount" aria-live="polite"></span>
    </div>
    <div id="kGrid"></div>
    <p class="note" style="margin-top:40px">Sizes and prices change with each delivery, so we confirm both with you on WhatsApp.</p>
  </div></section>
  ${orderBand()}`;
}
function drawKicks() {
  const list = kicks().filter(p => KS.brand === 'All' || p.brand === KS.brand);
  $('#kCount').textContent = `${list.length} ${list.length === 1 ? 'style' : 'styles'}`;
  $('#kGrid').innerHTML = list.length ? `<div class="grid">${list.map(card).join('')}</div>` : emptyState('No styles here yet', 'Ask us on WhatsApp what is arriving next.');
  hydrate($('#kGrid'));
  $$('.chip[data-brand]').forEach(b => b.setAttribute('aria-pressed', b.dataset.brand === KS.brand));
}

function newPage() {
  const list = P.filter(p => p.isNew);
  return `
  <section class="band"><div class="wrap">
    <div class="shead"><div><p class="kicker">Just landed</p><h1 class="h-xl">New Arrivals</h1><p class="lede">The latest pieces to arrive at itFits. Stock moves quickly — message us to secure your size.</p></div></div>
    ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : emptyState('New pieces are on their way', 'Check back soon, or ask us on WhatsApp what is arriving next.', `<a class="btn ghost" href="#hair">Shop hair</a>`)}
  </div></section>
  ${orderBand()}`;
}

function founderPage() {
  return `
  <section class="band"><div class="wrap f-hero">
    <div>
      <p class="kicker">About the Founder</p>
      <h1 class="h-xl">Meet the <em class="it">Founder</em></h1>
      <p class="h-m" style="margin-top:28px;font-family:var(--serif)">Sinekamva Sgwanda</p>
      <p class="note" style="margin-top:8px">Founder of itFits Hair Collection</p>
    </div>
    <div class="frame">${img('founder-portrait.webp', 'Sinekamva Sgwanda, founder of itFits Hair Collection', { eager: true })}</div>
  </div></section>

  <section class="band" style="background:var(--white)"><div class="story">
    <p>Every beautiful brand begins with a passion, and for me, that passion has always been entrepreneurship and making people feel good about themselves.</p>
    <p>My name is Sinekamva Sgwanda, founder of itFits Hair Collection. I am a passionate small business owner who believes in the beauty of building something meaningful from the ground up.</p>
    <p>My love for business comes from more than just selling. I genuinely enjoy connecting with people, discovering products and bringing things to others that make them feel confident and happy.</p>
    <p>One of the biggest inspirations behind starting my hair business was my love for beauty and the confidence that beautiful hair can bring.</p>
    <p class="pull">I believe that good hair does more than enhance our appearance; it can transform how a woman feels about herself.</p>
    <p>Helping women feel beautiful, confident and comfortable in their own skin is something that means a lot to me.</p>
    <p>As itFits has grown to include sneakers alongside hair, the vision has become even bigger: celebrating personal style in all its forms.</p>
    <p>Through itFits Hair Collection, I want every customer to find something that makes them feel good, look good and express who they are.</p>
    <p>This business is built on passion, purpose and the belief that confidence is always in style.</p>
    <p>Thank you for being part of my journey and supporting my dream.</p>
  </div></section>

  <section class="band"><div class="wrap split">
    ${img('founder-hero.webp', 'Sinekamva Sgwanda smiling outdoors')}
    <div>
      <p class="closing" style="text-align:left">“Thank you for choosing itFits. Your confidence is our inspiration.”</p>
      <p class="sig">— Sinekamva</p>
      <div class="ctas" style="margin-top:36px"><a class="btn" href="#hair">Shop hair</a><a class="btn ghost" href="#sneakers">Shop sneakers</a></div>
    </div>
  </div></section>`;
}

function contactPage() {
  const socials = [['Instagram', C.instagram], ['Facebook', C.facebook], ['TikTok', C.tiktok]].filter(s => s[1]);
  return `
  <section class="band"><div class="wrap contact">
    <div>
      <p class="kicker">Contact</p>
      <h1 class="h-xl">Let’s find your <em class="it">fit.</em></h1>
      <p class="lede" style="margin-top:24px">Questions about lengths, lace sizes, colour or sneaker sizes? Send us a message — we’re happy to help you choose.</p>
      <dl class="dl">
        <div><dt>Hair</dt><dd>Choose your texture, lace size and length on any product page, then tap “Order via WhatsApp”.</dd></div>
        <div><dt>Sneakers</dt><dd>Add your size on the product page and we’ll confirm availability and price.</dd></div>
        <div><dt>Payment</dt><dd>Payment and delivery details are confirmed with you directly on WhatsApp.</dd></div>
      </dl>
    </div>
    <div class="cbox">
      <p class="kicker">WhatsApp</p>
      ${waNumber ? `<p class="num">${esc(C.whatsappDisplay || '+' + waNumber)}</p>
      <a class="btn block" ${waAttrs(GENERAL_MSG)}>${I.chat}Message us on WhatsApp</a>
      <p class="note" style="margin-top:14px">Opens WhatsApp with a message ready to send.</p>`
      : '<p class="num">Coming soon</p><p class="note">Our WhatsApp ordering line will be listed here shortly.</p>'}
      ${socials.length ? `<p class="kicker" style="margin-top:40px">Follow</p><p>${socials.map(([n, u]) => `<a class="link" style="margin-right:22px" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('')}</p>` : ''}
    </div>
  </div></section>`;
}

/* Product detail */
let PD = null; // { p, sel, extras }
function productPage(p) {
  const sel = {};
  PD = { p, sel, extras: {} };
  (p.options || []).forEach(o => sel[o.key] = null);
  settle();
  const isHair = p.category === 'hair';
  const back = isHair ? ['#hair', 'Hair Collection'] : ['#sneakers', 'Sneakers'];
  const related = P.filter(x => x.category === p.category && x.id !== p.id).slice(0, 3);
  const details = isHair ? p.details : [['Brand', p.brand], ['Colour', p.colour], ['Sizes', 'Confirmed on WhatsApp'], ['Price', 'On request']];
  return `
  <section class="band${isHair ? '' : ' page-kicks'}" style="padding-top:clamp(28px,4vw,56px)"><div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a><span>/</span><a href="${back[0]}">${back[1]}</a><span>/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <div class="pdp">
      <div class="gal" id="gal" tabindex="0" aria-label="Product photos">
        <div class="gal-main" id="galMain">${p.images.map((f, i) => img(f, `${p.name}${p.colour ? ' — ' + p.colour : ''}, photo ${i + 1} of ${p.images.length}`, { eager: i === 0 })).join('')}</div>
        ${p.images.length > 1 ? `<div class="gal-bar">
          <div class="thumbs">${p.images.map((f, i) => `<button data-g="${i}" aria-label="Show photo ${i + 1}" aria-current="${i === 0}"><img src="images/${esc(f.replace('.webp', '-sm.webp'))}" alt="" loading="lazy"></button>`).join('')}</div>
          <button class="circ" data-gstep="-1" aria-label="Previous photo">${I.left}</button><button class="circ" data-gstep="1" aria-label="Next photo">${I.right}</button></div>` : ''}
      </div>
      <div class="info">
        <p class="kicker">${isHair ? esc(p.texture) : esc(p.brand)}</p>
        <h1>${esc(p.name)}</h1>
        ${!isHair ? `<p class="meta" style="font-size:16px">${esc(p.colour)}</p>` : ''}
        <span id="pdPrice"></span>
        <p style="color:var(--mute);margin-top:18px">${esc(p.description)}</p>
        <div id="pdOpts"></div>
        ${(p.addOns || []).map(a => `<label class="addon"><input type="checkbox" data-addon="${esc(a.key)}"> ${esc(a.label)} <span class="note">+${money(a.price)}</span></label>`).join('')}
        ${!isHair ? `<label class="field">Your size (optional)<input id="pdSize" inputmode="text" autocomplete="off" placeholder="e.g. UK 5" maxlength="20"></label>` : ''}
        <div class="buy"><a class="btn block" id="pdBuy">${I.chat}Order via WhatsApp</a></div>
        <p class="note">Your order details are added to the message for you. ${isHair ? 'We confirm availability and payment on WhatsApp.' : 'We confirm availability and price on WhatsApp.'}</p>
        <dl class="dl">${details.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${priceTable(p)}
      </div>
    </div>
  </div></section>
  ${related.length ? `<section class="band" style="padding-top:0"><div class="wrap">
    <div class="shead"><h2 class="h-l">You may also like</h2><a class="link" href="${back[0]}">View all</a></div>
    <div class="grid">${related.map(card).join('')}</div></div></section>` : ''}`;
}
function settle() { // keep selections valid; lengths depend on earlier choices
  const { p, sel } = PD;
  (p.options || []).forEach((o, i) => {
    const prior = p.options.slice(0, i);
    const avail = o.values.filter(v => p.variants.some(x => x[o.key] === v && prior.every(q => x[q.key] === sel[q.key])));
    o._avail = avail;
    if (!avail.includes(sel[o.key])) sel[o.key] = avail[0] ?? null;
  });
}
function drawPD() {
  const { p, sel, extras } = PD;
  settle();
  $('#pdOpts').innerHTML = (p.options || []).map(o => `
    <fieldset class="opt"><legend>${esc(o.label)}: <b>${esc(sel[o.key] || '')}</b></legend>
      <div class="chips">${o.values.map(v => `<button class="chip" data-opt="${esc(o.key)}" data-v="${esc(v)}" aria-pressed="${sel[o.key] === v}" ${o._avail.includes(v) ? '' : 'disabled'}>${esc(v)}</button>`).join('')}</div>
    </fieldset>`).join('');
  const pr = priceFor(p, sel, extras);
  $('#pdPrice').innerHTML = pr != null ? `<span class="price">${money(pr)}</span>` : '<span class="price req">Price on request</span>';
  const size = $('#pdSize') ? $('#pdSize').value.trim() : '';
  const buy = $('#pdBuy');
  buy.href = waHref(orderMessage(p, sel, { ...extras, size }));
  if (waNumber) { buy.target = '_blank'; buy.rel = 'noopener'; }
  $$('tr[data-row]').forEach(r => r.classList.toggle('on', r.dataset.row === sel.length));
}
function priceTable(p) {
  if (!p.options || p.options.length !== 2) return '';
  const [col, row] = p.options;
  const cell = (c, r) => { const v = p.variants.find(x => x[col.key] === c && x[row.key] === r); return v ? money(v.price) : '—'; };
  return `<div class="ptable"><h2>Full price list</h2><div class="scroll"><table>
    <thead><tr><th>${esc(row.label)}</th>${col.values.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
    <tbody>${row.values.map(r => `<tr data-row="${esc(r)}"><td>${esc(r)}</td>${col.values.map(c => `<td>${cell(c, r)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>${(p.addOns || []).map(a => `<p class="note" style="margin-top:10px">${esc(a.label)}: +${money(a.price)}</p>`).join('')}</div>`;
}
function galGo(i) {
  const m = $('#galMain'); if (!m) return;
  const n = m.children.length; i = (i + n) % n;
  m.scrollTo({ left: m.clientWidth * i, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
const galIdx = () => { const m = $('#galMain'); return m ? Math.round(m.scrollLeft / Math.max(1, m.clientWidth)) : 0; };

/* ---------- Router ---------- */
const DESC = 'Premium hair and statement sneakers from itFits Hair Collection, ordered on WhatsApp.';
const ROUTES = {
  home: [home, 'itFits Hair Collection — Beauty that fits your style', DESC],
  hair: [hairPage, 'Hair Collection — itFits', 'Straight, bone straight and curly hair from itFits, priced by length from 8" to 30". Order on WhatsApp.'],
  sneakers: [sneakerPage, 'Sneaker Collection — itFits', 'Nike and New Balance sneakers from itFits. Every step deserves a statement. Order on WhatsApp.'],
  new: [newPage, 'New Arrivals — itFits', 'The newest pieces at itFits Hair Collection.'],
  founder: [founderPage, 'Meet the Founder, Sinekamva Sgwanda — itFits', 'The story of Sinekamva Sgwanda, founder of itFits Hair Collection.'],
  contact: [contactPage, 'Contact — itFits Hair Collection', 'Order and ask questions on WhatsApp.']
};
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'home';
  let key = h, html, title, desc;
  if (h.startsWith('product-') && byId(h.slice(8))) {
    const p = byId(h.slice(8)); key = p.category === 'hair' ? 'hair' : 'sneakers';
    html = productPage(p); title = `${p.name}${p.colour ? ' — ' + p.colour : ''} — itFits`; desc = p.summary;
  } else {
    const r = ROUTES[h] || ROUTES.home; key = ROUTES[h] ? h : 'home';
    html = r[0](); title = r[1]; desc = r[2];
  }
  document.title = title;
  $('meta[name=description]').setAttribute('content', desc);
  view.classList.remove('enter'); void view.offsetWidth;
  view.innerHTML = html; view.classList.add('enter');
  $$('[data-r]').forEach(a => a.dataset.r === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  closeMenu();
  window.scrollTo({ top: 0, behavior: 'instant' });
  view.focus({ preventScroll: true });
  if ($('#hGrid')) drawHair();
  if ($('#kGrid')) drawKicks();
  if ($('#pdOpts')) drawPD();
  hydrate(view);
}
function hydrate(root) {
  $$('.ph img', root).forEach(im => {
    if (im.complete && im.naturalWidth) im.classList.add('loaded');
    else { im.addEventListener('load', () => im.classList.add('loaded'), { once: true }); im.addEventListener('error', () => im.classList.add('loaded'), { once: true }); }
  });
}

/* ---------- Events ---------- */
document.addEventListener('click', e => {
  const t = e.target.closest('button, a'); if (!t) return;
  if (t.dataset.jump) { const el = document.getElementById(t.dataset.jump); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth' }); } }
  else if (t.dataset.tex) { HS.texture = t.dataset.tex; drawHair(); }
  else if (t.id === 'hReset') { HS.texture = 'All'; HS.length = 'Any'; HS.sort = 'featured'; $('#fLen').value = 'Any'; $('#fSort').value = 'featured'; drawHair(); }
  else if (t.dataset.brand) { KS.brand = t.dataset.brand; drawKicks(); }
  else if (t.dataset.opt) { PD.sel[t.dataset.opt] = t.dataset.v; drawPD(); }
  else if (t.dataset.g) galGo(+t.dataset.g);
  else if (t.dataset.gstep) galGo(galIdx() + +t.dataset.gstep);
  else if (t.dataset.rail) { const r = $('#rail'); if (r) r.scrollBy({ left: +t.dataset.rail * (r.firstElementChild?.offsetWidth || 300) * 1.05, behavior: 'smooth' }); }
});
document.addEventListener('change', e => {
  if (e.target.id === 'fLen') { HS.length = e.target.value; drawHair(); }
  if (e.target.id === 'fSort') { HS.sort = e.target.value; drawHair(); }
  if (e.target.dataset.addon) { PD.extras[e.target.dataset.addon] = e.target.checked; drawPD(); }
});
document.addEventListener('input', e => { if (e.target.id === 'pdSize') drawPD(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenu();
  if (document.activeElement && document.activeElement.id === 'gal' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); galGo(galIdx() + (e.key === 'ArrowRight' ? 1 : -1)); }
});
document.addEventListener('scroll', e => {
  if (e.target.id === 'galMain') { const i = galIdx(); $$('.thumbs button').forEach((b, j) => b.setAttribute('aria-current', i === j)); }
}, true);

/* Menu */
const sheet = $('#sheet'), menuBtn = $('#menuBtn');
function openMenu() { sheet.classList.add('open'); menuBtn.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; setTimeout(() => $('#menuClose').focus(), 50); }
function closeMenu() { if (!sheet.classList.contains('open')) return; sheet.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; }
menuBtn.addEventListener('click', openMenu);
$('#menuClose').addEventListener('click', closeMenu);
sheet.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });

/* Header + back to top */
const hdr = $('#hdr'), top = $('#toTop');
const onScroll = () => { hdr.classList.toggle('scrolled', scrollY > 8); top.classList.toggle('show', scrollY > 700); };
addEventListener('scroll', onScroll, { passive: true }); onScroll();
top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

/* Global WhatsApp links, socials, copyright */
$$('.js-wa').forEach(a => { a.href = waHref(GENERAL_MSG); if (!waNumber) { a.removeAttribute('target'); } });
const soc = $('#socials');
[['Instagram', C.instagram], ['Facebook', C.facebook], ['TikTok', C.tiktok]].filter(s => s[1]).forEach(([n, u]) => {
  const li = document.createElement('li'), a = document.createElement('a');
  a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n; li.append(a); soc.append(li);
});
$('#copy').textContent = `© ${new Date().getFullYear()} itFits Hair Collection · Est. ${C.established || '2024'}`;

addEventListener('hashchange', route);
route();
}
