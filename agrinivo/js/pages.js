const Pages = {},
  Init = {};

const crumb = (a) =>
  `<nav aria-label="breadcrumb">
  <ol class="breadcrumb">
    ${a
    .map((x, i) =>
      i == a.length - 1
        ? `<li class="breadcrumb-item active" aria-current="page">${x[0]}</li>`
        : `<li class="breadcrumb-item"><a href="${x[1]}">${x[0]}</a></li>`
    )
    .join('')}
  </ol>
</nav>`;

const heading = (t, s = '') =>
  `<div class="text-center mb-4">
  <h2>${t}</h2>
  ${s ? `<p class="text-muted">${s}</p>` : ''}
</div>`;

const summary = () => {
  const t = tot();
  return `<dl class="row mb-0">
    <dt class="col-7 fw-normal">Subtotal (${t.n} items)</dt>
    <dd class="col-5 text-end">${inr(t.s)}</dd>
    <dt class="col-7 fw-normal">Discount</dt>
    <dd class="col-5 text-end text-primary">− ${inr(t.d)}</dd>
    <dt class="col-7 fw-normal">Delivery charge</dt>
    <dd class="col-5 text-end">${t.dl ? inr(t.dl) : 'Free'}</dd>
    <dt class="col-7 fs-5 border-top pt-2">Total</dt>
    <dd class="col-5 text-end fs-5 fw-bold border-top pt-2">${inr(t.t)}</dd>
  </dl>`;
};

/* 1. HOME */
Pages.index = () =>
  `<section class="hero text-white">
  <div class="container py-5">
    <div class="row py-lg-5">
      <div class="col-lg-7">
        <span class="badge rounded-pill text-bg-light bg-opacity-25 mb-3">🌾 India’s trusted agriculture marketplace</span>
        <h1 class="display-4 fw-bold">Everything You Need for Better Farming</h1>
        <p class="lead">Quality seeds, fertilizers, farming tools and agricultural products — all in one place.</p>
        <a class="btn btn-accent btn-lg rounded-pill me-2 mb-2" href="shop.html">Shop Now</a>
        <a class="btn btn-outline-light btn-lg rounded-pill mb-2" href="categories.html">Explore Categories</a>
      </div>
    </div>
  </div>
</section>
<section class="container py-5">
  ${heading('Popular Categories', 'Find exactly what your farm needs.')}
  <div class="row row-cols-2 row-cols-md-4 g-4">${CATS.map(categoryCard).join('')}</div>
</section>
<section class="container pb-5">
  ${heading('Featured Products')}
  ${grid(P.slice(0, 8).map(productCard).join(''))}
</section>
<section class="container pb-5" id="offers">
  <div class="banner p-4 p-md-5 d-flex justify-content-between align-items-center flex-wrap gap-3">
    <div>
      <h2 class="mb-1">Special Offers for Farmers</h2>
      <p class="fs-5 mb-0">Up to 30% OFF on Selected Products</p>
    </div>
    <a class="btn btn-dark btn-lg rounded-pill" href="shop.html?sort=hi">Shop Offers</a>
  </div>
</section>
<section class="container pb-5">
  ${heading('Why Choose AgriNivo')}
  <div class="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
    ${[
    ['Quality Products', 'Certified brands, checked before dispatch.'],
    ['Trusted Sellers', 'Every seller is verified by our team.'],
    ['Secure Payments', 'UPI, cards and cash on delivery.'],
    ['Fast Delivery', 'Doorstep delivery in 3–5 days.']
  ]
    .map(
      (x) =>
        `<div class="col">
          <div class="card card-soft text-center p-4 h-100">
            <span class="icon-circle mx-auto mb-3 bg-primary text-white"><i class="bi bi-check2"></i></span>
            <h3 class="h5">${x[0]}</h3>
            <p class="text-muted mb-0">${x[1]}</p>
          </div>
        </div>`
    )
    .join('')}
  </div>
</section>
<section class="container pb-5" id="farmers">
  <div class="sell-box p-4 p-md-5 row align-items-center g-3 mx-0">
    <div class="col-md-9">
      <h2 class="text-white">Are You a Farmer or Agriculture Seller?</h2>
      <p class="mb-0">Sell your agricultural products directly through AgriNivo.</p>
    </div>
    <div class="col-md-3 text-md-end">
      <a class="btn btn-accent btn-lg rounded-pill" href="auth.html">Start Selling</a>
    </div>
  </div>
</section>
<section class="container pb-5">
  ${heading('What Our Customers Say')}
  <div class="row row-cols-1 row-cols-md-3 g-4">
    ${[
    [
      'Ramesh Patel',
      'Farmer, Gujarat',
      5,
      'The drip irrigation kit arrived in four days and setup was simple. My water use is down this season.'
    ],
    [
      'Sunita Devi',
      'Organic grower, Bihar',
      5,
      'Genuine vermicompost at a fair price. Solid packaging and the seller answered my questions quickly.'
    ],
    [
      'Arjun Singh',
      'Nursery owner, Punjab',
      4,
      'A good range of seeds with clear details. Cash on delivery made my first order easy.'
    ]
  ]
    .map(
      (x) =>
        `<div class="col">
          <div class="card card-soft p-4 h-100">
            <div class="d-flex align-items-center gap-3 mb-3">
              <span class="icon-circle" style="width:52px;height:52px;font-size:1.3rem"><i class="bi bi-person-fill"></i></span>
              <div><b>${x[0]}</b><br><small class="text-muted">${x[1]}</small></div>
            </div>
            <div class="mb-2">${stars(x[2])}</div>
            <p class="text-muted mb-0">“${x[3]}”</p>
          </div>
        </div>`
    )
    .join('')}
  </div>
</section>
<section class="newsletter py-5 text-center">
  <div class="container">
    <h2>Get Agriculture Updates &amp; Offers</h2>
    <p class="text-muted">Seasonal tips and exclusive deals, once a week.</p>
    <div class="d-flex gap-2 mx-auto text-start" style="max-width:480px">
      <div class="flex-grow-1">
        <label class="visually-hidden" for="nl">Email</label>
        <input class="form-control" id="nl" type="email" data-rule="email" placeholder="Enter your email">
        <div class="invalid-feedback"></div>
      </div>
      <button class="btn btn-primary rounded-pill px-4 align-self-start" data-sub>Subscribe</button>
    </div>
  </div>
</section>`;

/* About AgriNivo */
Pages.about = () =>
  `<div class="container py-5">
  <div class="row justify-content-center text-center mb-5">
    <div class="col-lg-9">
      <span class="badge rounded-pill text-bg-success mb-3">Rooted in farming</span>
      <h1 class="display-5 fw-bold">About AgriNivo</h1>
      <p class="lead text-muted">We bring farmers, trusted sellers and customers together, making it easier to find the supplies that help farms grow.</p>
    </div>
  </div>
  <section class="row align-items-stretch g-4 mb-5">
    <div class="col-lg-6 d-flex">
      <div class="card card-soft p-4 p-md-5 w-100 d-flex flex-column justify-content-between">
        <div>
          <span class="icon-circle mb-3"><i class="bi bi-people"></i></span>
          <h2 class="h3 mb-3">Built around farmers</h2>
          <p class="text-muted mb-0" style="line-height:1.7;">AgriNivo is an agriculture marketplace designed to help farmers discover quality seeds, fertilizers, tools, irrigation supplies and other farm essentials in one place. We feature sellers from across India and make product details and prices easy to compare.</p>
        </div>
      </div>
    </div>
    <div class="col-lg-6 d-flex">
      <div class="sell-box p-4 p-md-5 w-100 d-flex flex-column justify-content-between">
        <div>
          <span class="icon-circle mb-3 bg-white text-success"><i class="bi bi-shop"></i></span>
          <h2 class="h3 text-white mb-3">For farmers and sellers</h2>
          <p class="mb-0" style="line-height:1.7;">Farmers can browse supplies for their fields, while agricultural sellers can reach more customers and grow their business through India's trusted marketplace.</p>
        </div>
        <div class="pt-4">
          <a class="btn btn-accent rounded-pill px-4" href="auth.html">Start Selling &rarr;</a>
        </div>
      </div>
    </div>
  </section>
  <section class="mb-5">
    <div class="text-center mb-4">
      <h2>Offers for your farm</h2>
      <p class="text-muted">Look out for savings on selected products and seasonal essentials.</p>
    </div>
    <div class="banner p-4 p-md-5 d-flex justify-content-between align-items-center flex-wrap gap-3">
      <div>
        <span class="badge text-bg-light mb-2">Selected products</span>
        <h3 class="h2 mb-1">Save up to 30%</h3>
        <p class="fs-5 mb-0">Offers vary by product; check the current price and discount on each product listing.</p>
      </div>
      <a class="btn btn-dark btn-lg rounded-pill" href="shop.html?sort=hi">Browse Products</a>
    </div>
  </section>
  <section class="row row-cols-1 row-cols-md-3 g-4">
    <div class="col">
      <div class="card card-soft p-4 h-100">
        <i class="bi bi-patch-check text-primary fs-2 mb-3"></i>
        <h3 class="h5">Trusted sellers</h3>
        <p class="text-muted mb-0">We focus on connecting customers with verified agricultural sellers.</p>
      </div>
    </div>
    <div class="col">
      <div class="card card-soft p-4 h-100">
        <i class="bi bi-basket text-primary fs-2 mb-3"></i>
        <h3 class="h5">Farm essentials</h3>
        <p class="text-muted mb-0">Explore supplies across seeds, fertilizers, tools, irrigation and more.</p>
      </div>
    </div>
    <div class="col">
      <div class="card card-soft p-4 h-100">
        <i class="bi bi-truck text-primary fs-2 mb-3"></i>
        <h3 class="h5">Convenient shopping</h3>
        <p class="text-muted mb-0">Compare product details and shop for delivery to your farm or home.</p>
      </div>
    </div>
  </section>
</div>`;

/* 2. CONTACT */
Pages.contact = () =>
  `<div class="container py-5">
  <div class="row justify-content-center text-center mb-5">
    <div class="col-lg-8">
      <h1 class="display-5 fw-bold">Contact Us</h1>
      <p class="lead text-muted">Questions about products, orders or selling on AgriNivo? Get in touch with our support team.</p>
    </div>
  </div>
  <div class="row g-4">
    <div class="col-lg-5">
      <div class="card card-soft p-4 h-100">
        <h2 class="h4 mb-4">We’re here to help</h2>
        <p class="mb-3"><i class="bi bi-geo-alt-fill text-primary me-2"></i>Agri Hub, Ahmedabad, Gujarat 380015</p>
        <div class="d-flex flex-column gap-2 mb-3 align-items-start">
          <a class="contact-info-link" href="tel:+917859899943"><i class="bi bi-telephone-fill"></i> +91 78598 99943</a>
          <a class="contact-info-link" href="mailto:agrinivo@gmail.in"><i class="bi bi-envelope-fill"></i> agrinivo@gmail.in</a>
        </div>
        <p class="text-muted mb-0">For order help, include your order number when you contact us.</p>
        <div class="contact-map mt-4">
          <iframe title="Map showing AgriNivo in Ahmedabad" src="https://www.google.com/maps?q=Agri%20Hub%2C%20Ahmedabad%2C%20Gujarat%20380015&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
        </div>
        <a class="btn btn-outline-primary btn-sm rounded-pill mt-3 align-self-start" href="https://www.google.com/maps/search/?api=1&amp;query=Agri%20Hub%2C%20Ahmedabad%2C%20Gujarat%20380015" target="_blank" rel="noopener noreferrer">
          <i class="bi bi-geo-alt me-1"></i>Open in Google Maps
        </a>
      </div>
    </div>
    <div class="col-lg-7">
      <div class="card card-soft p-4">
        <h2 class="h4 mb-3">Send us a message</h2>
        <p class="text-muted">Fill in the form and we’ll be happy to help.</p>
        <div class="row">
          ${field('contact-name', 'Your name', 'text', 'req', 'col-md-6')}
          ${field('contact-email', 'Email address', 'email', 'email', 'col-md-6')}
          ${field('contact-subject', 'Subject', 'text', 'req', 'col-12')}
          <div class="mb-3 col-12">
            <label class="form-label" for="contact-message">Message</label>
            <textarea class="form-control" id="contact-message" rows="5" data-rule="req"></textarea>
            <div class="invalid-feedback"></div>
          </div>
        </div>
        <button class="btn btn-primary rounded-pill px-4" type="button" data-contact-submit>Send Message</button>
        <p class="small text-muted mt-3 mb-0">Your message is saved directly to the AgriNivo PostgreSQL database.</p>
        <div id="contact-db-messages" class="mt-4"></div>
      </div>
    </div>
  </div>
</div>`;

Init.contact = async () => {
  const box = document.getElementById('contact-db-messages');
  if (!box) return;
  try {
    const msgs = await apiFetch('/contact');
    if (!msgs.length) {
      box.innerHTML = '';
      return;
    }
    box.innerHTML = `
      <hr class="my-3">
      <h3 class="h6 fw-bold mb-3"><i class="bi bi-database-check text-success me-1"></i> Saved Messages in Database (${msgs.length})</h3>
      <div class="d-flex flex-column gap-2">
        ${msgs.map(m => `
          <div class="border rounded-3 p-3 bg-light">
            <div class="d-flex justify-content-between align-items-center mb-1">
              <strong class="small text-dark">${m.name} (${m.email})</strong>
              <span class="badge bg-success-subtle text-success">#${m.id}</span>
            </div>
            <div class="small fw-semibold text-primary">${m.subject}</div>
            <div class="small text-muted mt-1">${m.message}</div>
          </div>
        `).join('')}
      </div>`;
  } catch (err) {
    console.warn('Could not load contact messages:', err.message);
  }
};

/* 2. SHOP */
Pages.shop = () => {
  const sel = (id, k, o) =>
    `<div class="col-6 col-lg">
    <select class="form-select" id="${id}" data-f="${k}" aria-label="${id}">
      ${o.map((x) => `<option value="${x[0]}">${x[1]}</option>`).join('')}
    </select>
  </div>`;

  return `<div class="container py-4">
  ${crumb([['Home', 'index.html'], ['Shop']])}
  <div class="d-flex justify-content-between align-items-baseline flex-wrap">
    <h1>Agriculture Products</h1>
    <small class="text-muted" id="count"></small>
  </div>
  <div class="card card-soft p-3 mb-4">
    <div class="row g-2">
      <div class="col-12 col-lg-3">
        <div class="input-group">
          <span class="input-group-text bg-white"><i class="bi bi-search"></i></span>
          <input class="form-control" id="f-q" data-f="q" type="search" placeholder="Search products" aria-label="Search products">
        </div>
      </div>
      ${sel('f-c', 'c', [['', 'All categories'], ...CATS.map((c) => [c.n, c.n])])}
      ${sel('f-p', 'p', [['', 'Any price'], ['a', 'Under ₹200'], ['b', '₹200 – ₹500'], ['c', 'Above ₹500']])}
      ${sel('f-r', 'r', [['', 'Any rating'], ['4.5', '4.5★ &amp; up'], ['4', '4★ &amp; up']])}
      ${sel('f-s', 's', [['pop', 'Popular'], ['new', 'Newest'], ['lo', 'Price: Low to High'], ['hi', 'Price: High to Low']])}
    </div>
  </div>
  <div id="grid">
    ${grid(
    Array(8)
      .fill(
        '<div class="col"><div class="card card-soft p-3 placeholder-glow"><span class="placeholder col-12" style="height:140px"></span><span class="placeholder col-8 mt-3"></span><span class="placeholder col-5"></span></div></div>'
      )
      .join('')
  )}
  </div>
</div>`;
};

Init.shop = () => {
  const u = new URLSearchParams(location.search);
  const S = {
    q: '',
    c: u.get('cat') || '',
    p: '',
    r: '',
    s: u.get('sort') || 'pop'
  };
  $('#f-c').value = S.c;
  $('#f-s').value = S.s;

  if (u.get('wish')) {
    const h1 = document.querySelector('h1');
    if (h1) h1.innerHTML = 'My Wishlist <i class="bi bi-heart-fill text-danger fs-3 ms-1"></i>';
  }

  const PAGE_SIZE = 16;
  let visibleCount = PAGE_SIZE;
  let filteredList = [];

  const renderGrid = () => {
    const slice = filteredList.slice(0, visibleCount);
    const hasMore = visibleCount < filteredList.length;
    $('#count').textContent = filteredList.length + ' products';
    $('#grid').innerHTML = filteredList.length
      ? grid(slice.map(productCard).join('')) +
        (hasMore
          ? `<div class="text-center mt-4"><button type="button" class="btn btn-outline-primary rounded-pill px-4" id="btn-load-more">Load More (${filteredList.length - slice.length} remaining)</button></div>`
          : '')
      : `<div class="row w-100 justify-content-center">${u.get('wish')
        ? emptyState(
          'bi-heart',
          'Your Wishlist is Empty',
          'You have no items in your wishlist. Explore our products and add what you love!',
          '<a class="btn btn-primary rounded-pill px-4 mt-2" href="shop.html">Explore Products</a>'
        )
        : emptyState('bi-search', 'No products found', 'Try a different search or clear a filter.', '<a class="btn btn-primary rounded-pill" href="shop.html">Clear filters</a>')
      }</div>`;

    const loadMoreBtn = document.getElementById('btn-load-more');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        visibleCount += PAGE_SIZE;
        renderGrid();
      });
    }
  };

  const run = () => {
    visibleCount = PAGE_SIZE;
    filteredList = P.filter(
      (p) =>
        (!S.c || p.c == S.c) &&
        (!S.q || p.n.toLowerCase().includes(S.q.toLowerCase())) &&
        p.r >= (+S.r || 0) &&
        (!S.p || (S.p == 'a' ? p.p < 200 : S.p == 'b' ? p.p >= 200 && p.p <= 500 : p.p > 500)) &&
        (!u.get('wish') || wish.has(p.id))
    );

    filteredList.sort(
      {
        pop: (a, b) => b.r - a.r,
        new: (a, b) => b.id - a.id,
        lo: (a, b) => a.p - b.p,
        hi: (a, b) => b.p - a.p
      }[S.s]
    );

    renderGrid();
  };

  let searchTimer;
  $$('[data-f]').forEach((e) =>
    e.addEventListener('input', () => {
      S[e.dataset.f] = e.value;
      clearTimeout(searchTimer);
      if (e.dataset.f === 'q') {
        searchTimer = setTimeout(run, 150);
      } else {
        run();
      }
    })
  );
  run();
  if (u.get('focus')) $('#f-q').focus();
};

/* 3. PRODUCT DETAILS */
Pages.product = () => {
  const p = pr(+new URLSearchParams(location.search).get('id')) || P[0];
  const rel = P.filter((x) => x.id != p.id)
    .sort((a, b) => (b.c == p.c) - (a.c == p.c))
    .slice(0, 4);

  return `<div class="container py-4" data-id="${p.id}" data-stock="${p.k}">
  ${crumb([['Home', 'index.html'], ['Shop', 'shop.html'], [p.n]])}
  <div class="row g-4">
    <div class="col-md-6">
      <div id="main-img">${tile(p, 'big')}</div>
      <div class="d-flex gap-2 mt-3" id="product-thumbnails">
        ${[
      { img: p.img || `assets/images/products/${p.id}.jpg`, label: 'Front View', badge: 'Front' },
      { img: `assets/images/products/${p.id}_back.jpg`, label: 'Back & Specifications', badge: 'Back' },
      { img: `assets/images/products/${p.id}_use.jpg`, label: 'In-Use / Result', badge: 'Usage' }
    ].map((v, i) => `
          <button type="button" class="tile thumb position-relative border-0 ${i === 0 ? 'on' : ''}" style="--h:${p.h};aspect-ratio:1;width:76px;height:76px;padding:0;overflow:hidden;" data-thumb-img="${v.img}" aria-label="${v.label}" title="${v.label}">
            <img src="${v.img}" alt="${v.label}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;" onerror="this.onerror=null;this.src='assets/images/products/${p.id}.jpg'">
            <span class="thumb-badge">${v.badge}</span>
          </button>
        `).join('')}
      </div>
    </div>
    <div class="col-md-6">
      <h1>${p.n}</h1>
      <div>${stars(p.r)} <small class="text-muted">${p.r} (128 reviews)</small></div>
      <div class="my-3">
        <span class="fs-2 fw-bold">${inr(p.p)}</span>
        <s class="text-muted">${inr(p.m)}</s>
        <span class="badge text-bg-warning">${dis(p)}% OFF</span>
      </div>
      <p>
        ${p.k < 10
      ? `<span class="badge text-bg-danger">Only ${p.k} left</span>`
      : `<span class="badge text-bg-success">In stock</span> <small class="text-muted">${p.k} units available</small>`
    }
      </p>
      <p class="text-muted">${p.n} (${p.pk}) from verified suppliers. Quality-checked and packed securely for safe delivery to your farm or garden.</p>
      <div class="d-flex flex-wrap gap-2 align-items-center my-3">
        <div class="qty">
          <button data-q="-1" aria-label="Decrease">−</button>
          <b id="pq">1</b>
          <button data-q="1" aria-label="Increase">+</button>
        </div>
        <button class="btn btn-primary rounded-pill px-4" data-add-q><i class="bi bi-cart-plus"></i> Add to Cart</button>
        <button class="btn btn-accent rounded-pill px-4" data-buy>Buy Now</button>
        <button class="btn btn-outline-primary rounded-pill" data-pwish><i class="bi ${wish.has(p.id) ? 'bi-heart-fill' : 'bi-heart'}"></i> Wishlist</button>
      </div>
      <div class="card card-soft p-3 mb-3">
        <b><i class="bi bi-shop text-primary"></i> Green Valley Agro Traders <span class="badge text-bg-success">Verified</span></b>
        <small class="text-muted">Nashik, Maharashtra · 4.8★ seller rating · 1,240 orders</small>
      </div>
      <div class="card card-soft p-3">
        <b><i class="bi bi-truck text-primary"></i> Delivery</b>
        <small class="text-muted">3–5 business days · Free above ₹499 · Cash on delivery available · 7-day easy returns</small>
      </div>
    </div>
  </div>
  <div class="row g-4 mt-2">
    <!-- Specifications Column -->
    <div class="col-lg-4">
      <div class="card card-soft p-4 h-100">
        <h2 class="h5 fw-bold mb-3 text-dark"><i class="bi bi-list-check text-primary me-2"></i>Product Specifications</h2>
        <table class="table table-sm mb-0">
          ${[
      ['Category', p.c],
      ['Pack size', p.pk],
      ['Brand', 'AgriNivo Verified'],
      ['Purity / Grade', 'Grade 1 Certified'],
      ['Shelf life', '12 months'],
      ['Dispatch', 'Ships in 24 Hours'],
      ['Origin', 'India']
    ]
      .map((r) => `<tr><th class="fw-normal text-muted py-2">${r[0]}</th><td class="fw-medium text-dark py-2">${r[1]}</td></tr>`)
      .join('')}
        </table>
      </div>
    </div>

    <!-- Amazon / Flipkart Style Customer Ratings & Feedback Column -->
    <div class="col-lg-8">
      <div class="card card-soft p-4">
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3 border-bottom pb-3">
          <div>
            <h2 class="h5 fw-bold mb-1 text-dark">Customer Ratings &amp; Reviews</h2>
            <p class="text-muted small mb-0">Real feedback from verified farmers across India</p>
          </div>
          <button class="btn btn-primary rounded-pill px-3 py-2 fw-semibold btn-sm shadow-sm" type="button" id="btn-toggle-review">
            <i class="bi bi-pencil-square me-1"></i> Rate Product / Write Review
          </button>
        </div>

        <!-- Rating Overview & Progress Bars (Flipkart/Amazon style) -->
        <div class="row g-3 align-items-center mb-4">
          <div class="col-sm-5 text-center border-sm-end py-2">
            <div class="d-flex align-items-center justify-content-center gap-2 mb-1">
              <span class="rating-pill-large">★ ${p.r}</span>
              <span class="fs-5 fw-bold text-dark">Very Good</span>
            </div>
            <div class="text-muted small">1,428 Ratings &amp; 384 Reviews</div>
            <div class="mt-2 text-success small fw-semibold">
              <i class="bi bi-patch-check-fill me-1"></i> 94% of farmers recommend this
            </div>
          </div>
          <div class="col-sm-7">
            <div class="rating-bars">
              <div class="d-flex align-items-center gap-2 mb-1 small">
                <span style="min-width:35px;" class="fw-semibold">5 ★</span>
                <div class="progress flex-grow-1" style="height:7px;">
                  <div class="progress-bar bg-success" style="width:72%;"></div>
                </div>
                <span class="text-muted" style="min-width:35px;text-align:right;">72%</span>
              </div>
              <div class="d-flex align-items-center gap-2 mb-1 small">
                <span style="min-width:35px;" class="fw-semibold">4 ★</span>
                <div class="progress flex-grow-1" style="height:7px;">
                  <div class="progress-bar bg-primary" style="width:18%;"></div>
                </div>
                <span class="text-muted" style="min-width:35px;text-align:right;">18%</span>
              </div>
              <div class="d-flex align-items-center gap-2 mb-1 small">
                <span style="min-width:35px;" class="fw-semibold">3 ★</span>
                <div class="progress flex-grow-1" style="height:7px;">
                  <div class="progress-bar bg-info" style="width:6%;"></div>
                </div>
                <span class="text-muted" style="min-width:35px;text-align:right;">6%</span>
              </div>
              <div class="d-flex align-items-center gap-2 mb-1 small">
                <span style="min-width:35px;" class="fw-semibold">2 ★</span>
                <div class="progress flex-grow-1" style="height:7px;">
                  <div class="progress-bar bg-warning" style="width:2.5%;"></div>
                </div>
                <span class="text-muted" style="min-width:35px;text-align:right;">2.5%</span>
              </div>
              <div class="d-flex align-items-center gap-2 small">
                <span style="min-width:35px;" class="fw-semibold">1 ★</span>
                <div class="progress flex-grow-1" style="height:7px;">
                  <div class="progress-bar bg-danger" style="width:1.5%;"></div>
                </div>
                <span class="text-muted" style="min-width:35px;text-align:right;">1.5%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Write Review & Feedback Form (Expands upon clicking Rate Product) -->
        <div id="product-review-form" class="d-none bg-light p-3 p-md-4 rounded-3 border mb-4">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h5 class="fw-bold text-dark mb-0"><i class="bi bi-star-fill text-warning me-2"></i>Write a Customer Review</h5>
            <button type="button" class="btn-close" id="btn-close-review" aria-label="Close"></button>
          </div>
          
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label small fw-semibold text-muted mb-1">Select Overall Rating:</label>
              <div class="d-flex align-items-center gap-1 fs-4 text-warning" id="rating-star-picker">
                <i class="bi bi-star-fill star-interactive" data-star="1"></i>
                <i class="bi bi-star-fill star-interactive" data-star="2"></i>
                <i class="bi bi-star-fill star-interactive" data-star="3"></i>
                <i class="bi bi-star-fill star-interactive" data-star="4"></i>
                <i class="bi bi-star-fill star-interactive" data-star="5"></i>
                <span class="fs-6 fw-bold text-dark ms-2" id="star-rating-label">5.0 - Excellent</span>
              </div>
            </div>
            <div class="col-md-6">
              <label class="form-label small fw-semibold text-muted mb-1" for="rev-author">Your Name &amp; Location</label>
              <input type="text" class="form-control form-control-sm" id="rev-author" placeholder="e.g. Ramesh Patel, Junagadh" value="Dev Bhalani, Gujarat">
            </div>
            <div class="col-12">
              <label class="form-label small fw-semibold text-muted mb-1" for="rev-title">Review Title</label>
              <input type="text" class="form-control form-control-sm" id="rev-title" placeholder="e.g. Very good germination rate &amp; high crop yield!">
            </div>
            <div class="col-12">
              <label class="form-label small fw-semibold text-muted mb-1" for="rev-comment">Detailed Feedback / Experience</label>
              <textarea class="form-control form-control-sm" id="rev-comment" rows="3" placeholder="Share your experience with quality, packaging, delivery and results in your field..."></textarea>
            </div>
            <div class="col-12 d-flex gap-2">
              <button class="btn btn-success btn-sm rounded-pill px-4 fw-bold" type="button" id="btn-submit-review">Submit Feedback</button>
              <button class="btn btn-outline-secondary btn-sm rounded-pill px-3" type="button" id="btn-cancel-review">Cancel</button>
            </div>
          </div>
        </div>

        <!-- Verified Reviews List Container -->
        <div id="product-reviews-list" class="d-flex flex-column gap-3">
          <!-- Populated by Init.product -->
        </div>
      </div>
    </div>
  </div>
  <h2 class="mt-5 mb-3">Related Products</h2>
  ${grid(rel.map(productCard).join(''))}
</div>`;
};

Init.product = () => {
  const p = pr(+new URLSearchParams(location.search).get('id')) || P[0];
  const listEl = $('#product-reviews-list');
  if (!listEl) return;

  // Base pre-seeded reviews
  const defaultReviews = [
    {
      name: 'Ramesh Patel',
      loc: 'Junagadh, Gujarat',
      rating: 5,
      date: '14 Nov 2026',
      title: 'Excellent crop yield & fast germination!',
      text: 'Used this on my 3-acre farm this season. Germination was above 90% within 5 days. Quality is 100% genuine and packaging was completely moisture-proof.',
      helpful: 48
    },
    {
      name: 'Mohan Kumar',
      loc: 'Anand, Gujarat',
      rating: 5,
      date: '08 Nov 2026',
      title: 'Top quality agricultural supply',
      text: 'Arrived within 3 days. Clean packing with manufacturing date and batch number verified. Will order again for next harvest.',
      helpful: 31
    },
    {
      name: 'Priya Sharma',
      loc: 'Nashik, Maharashtra',
      rating: 4,
      date: '29 Oct 2026',
      title: 'Good value for money',
      text: 'Good product. Easy to apply and instructions were clear. Delivery was fast and cash on delivery worked smoothly.',
      helpful: 19
    },
    {
      name: 'Harpreet Singh',
      loc: 'Amritsar, Punjab',
      rating: 5,
      date: '19 Oct 2026',
      title: 'Certified original brand',
      text: 'Verified QR code on packet. Highly recommended for commercial farmers seeking certified farm inputs.',
      helpful: 42
    }
  ];

  const userReviews = Store.get('agri_reviews_' + p.id, []);
  const allReviews = [...userReviews, ...defaultReviews];

  const renderReviewItem = (r, idx) => `
    <div class="review-item-card" data-rev-idx="${idx}">
      <div class="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
        <div class="d-flex align-items-center gap-2">
          <span class="badge ${r.rating >= 4 ? 'bg-success' : r.rating === 3 ? 'bg-primary' : 'bg-warning'} px-2 py-1">★ ${r.rating}.0</span>
          <b class="text-dark fs-6">${r.title}</b>
        </div>
        <span class="certified-buyer-badge"><i class="bi bi-patch-check-fill text-success"></i> Certified Buyer</span>
      </div>
      <p class="text-secondary small mb-2" style="line-height:1.6;">${r.text}</p>
      <div class="d-flex justify-content-between align-items-center pt-2 border-top flex-wrap gap-2">
        <div class="small text-muted">
          <i class="bi bi-person-circle me-1"></i> <b>${r.name}</b> <span class="mx-1">·</span> ${r.loc} <span class="mx-1">·</span> <span>${r.date}</span>
        </div>
        <button class="helpful-btn" type="button" data-helpful-btn>
          <i class="bi bi-hand-thumbs-up me-1"></i> Helpful (<span class="helpful-count">${r.helpful}</span>)
        </button>
      </div>
    </div>
  `;

  listEl.innerHTML = allReviews.map(renderReviewItem).join('');

  // Interactive 5-star rating picker
  let selectedRating = 5;
  const ratingLabels = {
    1: '1.0 - Poor',
    2: '2.0 - Fair',
    3: '3.0 - Good',
    4: '4.0 - Very Good',
    5: '5.0 - Excellent'
  };

  const starPicker = $('#rating-star-picker');
  const starLabel = $('#star-rating-label');
  if (starPicker) {
    const starIcons = $$('.star-interactive', starPicker);
    starIcons.forEach(icon => {
      icon.addEventListener('click', () => {
        selectedRating = +icon.dataset.star;
        starIcons.forEach(si => {
          const val = +si.dataset.star;
          if (val <= selectedRating) {
            si.className = 'bi bi-star-fill star-interactive';
          } else {
            si.className = 'bi bi-star star-interactive text-muted';
          }
        });
        if (starLabel) starLabel.textContent = ratingLabels[selectedRating];
      });
    });
  }

  // Toggle Review Form
  const reviewForm = $('#product-review-form');
  const btnToggle = $('#btn-toggle-review');
  const btnClose = $('#btn-close-review');
  const btnCancel = $('#btn-cancel-review');

  if (btnToggle && reviewForm) {
    btnToggle.addEventListener('click', () => {
      reviewForm.classList.toggle('d-none');
      if (!reviewForm.classList.contains('d-none')) {
        $('#rev-title')?.focus();
      }
    });
  }
  if (btnClose && reviewForm) btnClose.addEventListener('click', () => reviewForm.classList.add('d-none'));
  if (btnCancel && reviewForm) btnCancel.addEventListener('click', () => reviewForm.classList.add('d-none'));

  // Submit Review Handler
  const btnSubmit = $('#btn-submit-review');
  if (btnSubmit) {
    btnSubmit.addEventListener('click', () => {
      const author = $('#rev-author')?.value.trim() || 'Verified Farmer';
      const title = $('#rev-title')?.value.trim();
      const comment = $('#rev-comment')?.value.trim();

      if (!title) {
        toast('Please enter a review headline', 'danger');
        $('#rev-title')?.focus();
        return;
      }
      if (!comment) {
        toast('Please enter your feedback comments', 'danger');
        $('#rev-comment')?.focus();
        return;
      }

      const newRev = {
        name: author.split(',')[0].trim(),
        loc: author.includes(',') ? author.split(',')[1].trim() : 'Gujarat',
        rating: selectedRating,
        date: 'Today',
        title: title,
        text: comment,
        helpful: 1
      };

      const existing = Store.get('agri_reviews_' + p.id, []);
      existing.unshift(newRev);
      Store.set('agri_reviews_' + p.id, existing);

      // Prepend to UI
      const tempDiv = document.createElement('div');
      tempDiv.innerHTML = renderReviewItem(newRev, 0);
      listEl.prepend(tempDiv.firstElementChild);

      // Reset and hide
      $('#rev-title').value = '';
      $('#rev-comment').value = '';
      reviewForm.classList.add('d-none');
      toast('Thank you! Your feedback & rating have been posted.', 'success');
    });
  }

  // Helpful Upvote Clicker
  listEl.addEventListener('click', e => {
    const btn = e.target.closest('[data-helpful-btn]');
    if (!btn || btn.classList.contains('voted')) return;
    const countSpan = btn.querySelector('.helpful-count');
    if (countSpan) {
      countSpan.textContent = +countSpan.textContent + 1;
      btn.classList.add('voted');
      toast('Thank you for voting this review helpful!', 'success');
    }
  });
};

/* 4. CATEGORIES */
Pages.categories = () =>
  `<div class="container py-4">
  ${crumb([['Home', 'index.html'], ['Categories']])}
  <h1>Browse by Category</h1>
  <div class="row row-cols-1 row-cols-lg-2 g-4">
    ${CATS.map(
    (c) =>
      `<div class="col">
        <div class="card card-soft p-3 h-100">
          <div class="d-flex align-items-center gap-3 mb-3">
            <span class="icon-circle ${c.cls || ''}" style="width:52px;height:52px;font-size:1.35rem">
              <i class="bi ${c.i}"></i>
            </span>
            <h2 class="h5 mb-0 flex-grow-1">${c.n}</h2>
            <a class="btn btn-primary btn-sm rounded-pill" href="shop.html?cat=${encodeURIComponent(c.n)}">View all</a>
          </div>
          <div class="d-flex flex-wrap gap-2">
            ${SUB[c.n]
        .map(
          (s) =>
            `<a class="badge rounded-pill text-bg-light border text-decoration-none py-2 px-3" href="shop.html?cat=${encodeURIComponent(c.n)}">→ ${s}</a>`
        )
        .join('')}
          </div>
        </div>
      </div>`
  ).join('')}
  </div>
</div>`;

/* 5. CART */
const cartHTML = () =>
  cart.length
    ? `<div class="row g-4">
    <div class="col-lg-8">
      ${cart
      .map((c) => {
        const p = pr(c.id);
        return `<div class="card card-soft p-3 mb-3">
          <div class="row align-items-center g-3">
            <div class="col-3 col-md-2">
              <div class="tile position-relative" style="--h:${p.h};border-radius:.8rem;font-size:2rem">${p.e}<img src="assets/images/products/${p.id}.jpg" alt="${p.n}" loading="lazy" onerror="this.remove()"></div>
            </div>
            <div class="col-9 col-md-5">
              <b>${p.n}</b><br>
              <small class="text-muted">${inr(p.p)} each</small>
            </div>
            <div class="col-7 col-md-3">
              <div class="qty">
                <button data-dec="${p.id}" aria-label="Decrease quantity">−</button>
                <b>${c.q}</b>
                <button data-inc="${p.id}" aria-label="Increase quantity">+</button>
              </div>
            </div>
            <div class="col-5 col-md-2 text-end">
              <b>${inr(p.p * c.q)}</b><br>
              <button class="btn btn-link btn-sm text-danger p-0" data-rm="${p.id}">Remove</button>
            </div>
          </div>
        </div>`;
      })
      .join('')}
    </div>
    <div class="col-lg-4">
      <div class="card card-soft p-3">
        <h2 class="h5">Order Summary</h2>
        ${summary()}
        <button type="button" class="btn btn-primary rounded-pill w-100 mt-3" onclick="if(!isLoggedIn()){toast('Please login first to place your order','warning');setTimeout(()=>{location.href='auth.html?redirect=checkout.html'},600);}else{location.href='checkout.html';}">Proceed to Checkout</button>
      </div>
    </div>
  </div>`
    : `<div class="row">${emptyState('bi-cart-x', 'Your cart is empty', 'Add seeds, tools or fertilizers to get started.', '<a class="btn btn-primary rounded-pill" href="shop.html">Start shopping</a>')}</div>`;

Pages.cart = () =>
  `<div class="container py-4">
  ${crumb([['Home', 'index.html'], ['Cart']])}
  <h1>Shopping Cart</h1>
  <div id="cart-root">${cartHTML()}</div>
</div>`;

Init.cart = () => {
  window.rerender = () => {
    $('#cart-root').innerHTML = cartHTML();
    save();
  };
};

/* 6. CHECKOUT */
const getDeliveryDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', weekday: 'short' });
};

Pages.checkout = () => {
  const p = Store.get('agri_profile') || {
    name: 'BHALANI DEV',
    type: 'HOME',
    address: 'Timbavadi, near bus stop, pushti studio store street, shreenathaji society, shreenathaji krupa, Roopam Complex, Pramukh Nagar',
    city: 'Junagadh',
    state: 'Gujarat',
    pincode: '362015',
    mobile: '7859899943',
    email: 'bhalanidev@example.com'
  };

  cart = cart.filter(c => c && P.some(p => p.id == c.id));
  if (!cart.length) {
    return `<div class="container py-5">
      ${crumb([['Home', 'index.html'], ['Cart', 'cart.html'], ['Checkout']])}
      <div class="row justify-content-center my-4">
        <div class="col-md-8 col-lg-6 text-center py-5">
          <div class="mb-3">
            <span class="icon-circle bg-light text-muted mx-auto" style="width:80px;height:80px;font-size:2.5rem;">
              <i class="bi bi-cart-x"></i>
            </span>
          </div>
          <h3 class="fw-bold text-dark mb-2">Your checkout cart is empty</h3>
          <p class="text-secondary mb-4">You have removed all items from your cart. Browse genuine agricultural seeds, fertilizers, and tools to place an order.</p>
          <a class="btn btn-primary rounded-pill px-4 py-2 shadow-sm" href="shop.html">
            <i class="bi bi-bag-plus me-1"></i> Start Shopping
          </a>
        </div>
      </div>
    </div>`;
  }

  const mrpTotal = cart.reduce((s, c) => { const prd = pr(c.id) || P[0]; return s + prd.m * c.q }, 0);
  const sellTotal = cart.reduce((s, c) => { const prd = pr(c.id) || P[0]; return s + prd.p * c.q }, 0);
  const fees = 10;
  const discountsTotal = mrpTotal - sellTotal;
  const totalPayable = sellTotal + fees;
  const savingsTotal = discountsTotal - fees;

  return `<div class="checkout-page-bg pb-5">
<div class="checkout-stepper-wrap py-3 mb-4">
  <div class="container">
    <div class="checkout-stepper">
      <div class="step-item completed" data-step-nav="1">
        <span class="step-circle"><i class="bi bi-check-lg"></i></span>
        <span class="step-label">Address</span>
      </div>
      <div class="step-connector active" id="connector-1-2"></div>
      <div class="step-item active" data-step-nav="2" id="step-nav-summary">
        <span class="step-circle">2</span>
        <span class="step-label">Order Summary</span>
      </div>
      <div class="step-connector" id="connector-2-3"></div>
      <div class="step-item" data-step-nav="3" id="step-nav-payment">
        <span class="step-circle">3</span>
        <span class="step-label">Payment</span>
      </div>
    </div>
  </div>
</div>

<div class="container">
  <div class="row g-4">
    <!-- Left column: Steps content -->
    <div class="col-lg-8">
      
      <!-- STEP 1: Address Card -->
      <div class="checkout-box p-3 p-md-4 mb-3" id="deliver-box">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <span class="deliver-heading text-uppercase">Deliver to:</span>
          <button class="btn btn-outline-change" type="button" id="btn-toggle-addr">Change</button>
        </div>
        
        <div id="addr-view">
          <div class="d-flex align-items-center gap-2 mb-1 flex-wrap">
            <span class="fw-bold text-dark fs-6" id="disp-name">${p.name || 'BHALANI DEV'}</span>
            <span class="badge-home" id="disp-type">${p.type || 'HOME'}</span>
          </div>
          <div class="text-secondary small mb-1" id="disp-addr" style="line-height:1.5;">
            ${p.address || 'Timbavadi, near bus stop, pushti studio store street, shreenathaji society, shreenathaji krupa, Roopam Complex, Pramukh Nagar'}, ${p.city || 'Junagadh'} ${p.pincode || '362015'}
          </div>
          <div class="text-dark small fw-medium" id="disp-mobile">
            ${p.mobile || '7859899943'}
          </div>
        </div>

        <!-- Editable Address Form (hidden initially) -->
        <div id="addr-form-wrap" class="d-none mt-3 pt-3 border-top">
          <h6 class="fw-bold mb-3 text-dark">Edit Delivery Address</h6>
          <div class="row g-2">
            <div class="col-md-6 mb-2">
              <label class="form-label small text-muted mb-1" for="n">Full Name</label>
              <input class="form-control form-control-sm" id="n" type="text" data-rule="req" value="${p.name || 'BHALANI DEV'}">
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-md-6 mb-2">
              <label class="form-label small text-muted mb-1" for="m">10-digit mobile number</label>
              <input class="form-control form-control-sm" id="m" type="tel" data-rule="tel" value="${p.mobile || '7859899943'}">
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-md-6 mb-2">
              <label class="form-label small text-muted mb-1" for="s">State</label>
              <select class="form-select form-select-sm" id="s" data-rule="req">
                <option value="">-- Select State --</option>
                ${Object.keys(STATES_DISTRICTS).map(st => `<option value="${st}" ${st == (p.state || 'Gujarat') ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-md-6 mb-2">
              <label class="form-label small text-muted mb-1" for="c">City / District</label>
              <select class="form-select form-select-sm" id="c" data-rule="req">
                ${((STATES_DISTRICTS[p.state || 'Gujarat']) || ['Junagadh']).map(ct => `<option value="${ct}" ${ct == (p.city || 'Junagadh') ? 'selected' : ''}>${ct}</option>`).join('')}
              </select>
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-md-6 mb-2">
              <label class="form-label small text-muted mb-1" for="z">Pincode</label>
              <input class="form-control form-control-sm" id="z" type="text" data-rule="pin" value="${p.pincode || '362015'}">
              <div class="invalid-feedback"></div>
            </div>
            <div class="col-md-6 mb-2">
              <label class="form-label small text-muted mb-1">Address Type</label>
              <div class="d-flex gap-3 mt-1">
                <label class="form-check-label small"><input type="radio" name="addr-type" value="HOME" ${p.type !== 'WORK' ? 'checked' : ''}> HOME</label>
                <label class="form-check-label small"><input type="radio" name="addr-type" value="WORK" ${p.type === 'WORK' ? 'checked' : ''}> WORK</label>
              </div>
            </div>
            <div class="col-12 mb-2">
              <label class="form-label small text-muted mb-1" for="a">Address (Area and Street)</label>
              <textarea class="form-control form-control-sm" id="a" rows="2" data-rule="req">${p.address || 'Timbavadi, near bus stop, pushti studio store street, shreenathaji society, shreenathaji krupa, Roopam Complex, Pramukh Nagar'}</textarea>
              <div class="invalid-feedback"></div>
            </div>
          </div>
          <div class="d-flex gap-2 mt-2">
            <button class="btn btn-primary btn-sm px-4 fw-bold text-white rounded-2" type="button" id="btn-save-address">SAVE AND DELIVER HERE</button>
            <button class="btn btn-light btn-sm px-3 text-secondary rounded-1" type="button" id="btn-cancel-address">CANCEL</button>
          </div>
        </div>
      </div>

      <!-- Hidden inputs for validation compatibility with main.js -->
      <div class="d-none">
        <input id="e" type="email" data-rule="email" value="${p.email || 'bhalanidev@example.com'}"><div class="invalid-feedback"></div>
        <input type="checkbox" id="alt-address">
      </div>

      <!-- STEP 2: Order Items Container -->
      <div id="section-order-summary">
        ${cart.map(c => {
    const item = pr(c.id) || P[0];
    const discountPct = Math.round((1 - item.p / item.m) * 100);
    return `<div class="checkout-box p-3 mb-3">
            <div class="row g-3">
              <div class="col-auto">
                <div class="position-relative" style="width:76px;height:76px;">
                  <img src="assets/images/products/${item.id}.jpg" alt="${item.n}" class="checkout-item-thumbnail" onerror="this.onerror=null;this.parentElement.innerHTML='<div class=\\'tile\\' style=\\'--h:${item.h};width:76px;height:76px;font-size:2rem;border-radius:4px;\\'>${item.e}</div>'">
                </div>
              </div>
              <div class="col">
                <h6 class="fw-bold mb-1 text-dark" style="font-size:0.96rem;">${item.n}</h6>
                <div class="text-secondary small mb-1">${item.pk || item.c}</div>
                <div class="d-flex align-items-center gap-2 mb-2">
                  <span class="rating-pill">★ ${item.r}</span>
                  <span class="text-secondary small">· (${item.k || 26})</span>
                </div>
                
                <div class="d-flex align-items-center flex-wrap gap-2 mb-2">
                  <div class="qty" style="transform: scale(0.85); transform-origin: left center;">
                    <button data-dec="${item.id}" aria-label="Decrease quantity">−</button>
                    <b>${c.q}</b>
                    <button data-inc="${item.id}" aria-label="Increase quantity">+</button>
                  </div>
                  <span class="discount-badge-green"><i class="bi bi-arrow-down-short"></i>${discountPct}%</span>
                  <s class="text-muted small">${inr(item.m * c.q)}</s>
                  <span class="fw-bold fs-6 text-dark">${inr(item.p * c.q)}</span>
                  <button class="btn btn-outline-danger btn-sm rounded-pill px-2 py-0 ms-2" data-rm="${item.id}" data-item-remove="${item.id}" style="font-size:0.75rem;" title="Remove item">
                    <i class="bi bi-trash3 me-1"></i>Remove
                  </button>
                </div>

                <div class="small text-dark mt-2">
                  Delivery by <span class="fw-semibold">${getDeliveryDate()}</span>
                </div>
              </div>
            </div>
          </div>`;
  }).join('')}

        <!-- Email ID required for delivery strip -->
        <div class="email-notice-card d-flex justify-content-between align-items-center mb-4">
          <div class="d-flex align-items-center gap-2">
            <i class="bi bi-file-earmark-text text-secondary fs-5"></i>
            <span class="small text-secondary" id="email-label-text">${p.email ? `Email for updates: <b>${p.email}</b>` : 'Email ID required for delivery'}</span>
          </div>
          <button class="btn btn-link btn-sm text-primary text-decoration-none fw-semibold p-0" type="button" id="btn-edit-email">${p.email ? 'Change' : 'Add Email'}</button>
        </div>

        <div id="email-form-box" class="d-none checkout-box p-3 mb-4">
          <label class="form-label small text-muted mb-1" for="checkout-user-email">Email Address</label>
          <div class="input-group input-group-sm" style="max-width:380px;">
            <input type="email" class="form-control" id="checkout-user-email" placeholder="name@example.com" value="${p.email || ''}">
            <button class="btn btn-primary" type="button" id="btn-save-email">Save</button>
          </div>
        </div>
      </div>

    </div>

    <!-- Right column: Price Details Sidebar -->
    <div class="col-lg-4">
      <div class="price-card mb-3">
        <div class="price-header text-uppercase">Price Details</div>
        <div class="p-3">
          <div class="price-line">
            <span>Selling Price</span>
            <span>${inr(mrpTotal)}</span>
          </div>
          <div class="price-line">
            <span>Fees <i class="bi bi-chevron-down small text-muted"></i></span>
            <span>${inr(fees)}</span>
          </div>
          <div class="price-line">
            <span>Discounts <i class="bi bi-chevron-down small text-muted"></i></span>
            <span class="text-success fw-semibold">− ${inr(discountsTotal)}</span>
          </div>
          <div class="price-line total">
            <span>Total Amount</span>
            <span>${inr(totalPayable)}</span>
          </div>

          <div class="savings-green-banner">
            <i class="bi bi-patch-check-fill text-success fs-5"></i>
            <span>You'll save ${inr(savingsTotal)} on this order!</span>
          </div>
        </div>
      </div>

      <!-- Action Card with Price & Continue (Matches Screenshot) -->
      <div class="checkout-box p-3 mb-3 d-flex justify-content-between align-items-center">
        <div>
          <div><s class="text-muted small">${inr(mrpTotal)}</s></div>
          <div class="d-flex align-items-center">
            <span class="fs-4 fw-bold text-dark">${inr(totalPayable)}</span>
            <i class="bi bi-info-circle text-muted ms-1 small" title="Total payable breakdown" style="cursor:pointer;"></i>
          </div>
        </div>
        <button class="btn btn-continue-checkout" style="width: auto; min-width: 170px; padding: 11px 28px;" type="button" id="btn-step-continue">Pay</button>
      </div>

      <div class="text-center small text-muted p-2">
        <i class="bi bi-shield-check text-success fs-5 me-1 align-middle"></i>
        <span>Safe and Secure Payments. 100% Authentic Products.</span>
      </div>
    </div>
  </div>
</div>
</div>`;
};

Init.checkout = () => {
  let currentStep = 2;

  const updateCityDropdown = (st, selCt) => {
    const cEl = $('#c');
    if (!cEl) return;
    const list = STATES_DISTRICTS[st] || [];
    if (list.length) {
      cEl.innerHTML = list.map(ct => `<option value="${ct}" ${ct === selCt ? 'selected' : ''}>${ct}</option>`).join('');
    } else {
      cEl.innerHTML = '<option value="">-- Select City / District --</option>';
    }
  };

  const stateSelect = $('#s');
  if (stateSelect) {
    stateSelect.addEventListener('change', () => {
      updateCityDropdown(stateSelect.value, '');
    });
  }

  const syncFormFields = () => {
    const p = Store.get('agri_profile', {
      name: 'BHALANI DEV',
      type: 'HOME',
      address: 'Timbavadi, near bus stop, pushti studio store street, shreenathaji society, shreenathaji krupa, Roopam Complex, Pramukh Nagar',
      city: 'Junagadh',
      state: 'Gujarat',
      pincode: '362015',
      mobile: '7859899943',
      email: 'bhalanidev@example.com'
    });
    if (!Store.get('agri_profile')) Store.set('agri_profile', p);
    const fill = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || '' };
    fill('n', p.name);
    fill('m', p.mobile);
    fill('z', p.pincode);
    fill('a', p.address);
    fill('e', p.email || 'bhalanidev@example.com');
    if (p.state && $('#s')) $('#s').value = p.state;
    updateCityDropdown(p.state || 'Gujarat', p.city || 'Junagadh');
  };
  syncFormFields();

  // Address edit toggle
  const btnToggleAddr = $('#btn-toggle-addr');
  const addrView = $('#addr-view');
  const addrForm = $('#addr-form-wrap');
  const btnCancelAddr = $('#btn-cancel-address') || $('#btn-cancel-addr');
  const btnSaveAddr = $('#btn-save-address');

  if (btnToggleAddr) {
    btnToggleAddr.addEventListener('click', () => {
      addrView.classList.toggle('d-none');
      addrForm.classList.toggle('d-none');
    });
  }
  if (btnCancelAddr) {
    btnCancelAddr.addEventListener('click', () => {
      addrForm.classList.add('d-none');
      addrView.classList.remove('d-none');
    });
  }
  if (btnSaveAddr) {
    btnSaveAddr.addEventListener('click', () => {
      if (!validate(['n', 'm', 'z', 'c', 'a', 's'])) {
        toast('Please fill all required address fields', 'danger');
        return;
      }
      const typeRadio = document.querySelector('input[name="addr-type"]:checked');
      const updatedProfile = {
        name: $('#n').value.trim(),
        mobile: $('#m').value.trim(),
        pincode: $('#z').value.trim(),
        city: $('#c').value.trim(),
        address: $('#a').value.trim(),
        state: $('#s').value,
        type: typeRadio ? typeRadio.value : 'HOME',
        email: $('#e') ? $('#e').value.trim() : ''
      };
      Store.set('agri_profile', updatedProfile);

      // Update display
      $('#disp-name').textContent = updatedProfile.name;
      $('#disp-type').textContent = updatedProfile.type;
      $('#disp-addr').textContent = `${updatedProfile.address}, ${updatedProfile.city}, ${updatedProfile.state} ${updatedProfile.pincode}`;
      $('#disp-mobile').textContent = updatedProfile.mobile;

      addrForm.classList.add('d-none');
      addrView.classList.remove('d-none');
      toast('Delivery address updated');
    });
  }

  // Email ID toggle & save
  const btnEditEmail = $('#btn-edit-email');
  const emailBox = $('#email-form-box');
  const btnSaveEmail = $('#btn-save-email');
  if (btnEditEmail) {
    btnEditEmail.addEventListener('click', () => {
      emailBox.classList.toggle('d-none');
    });
  }
  if (btnSaveEmail) {
    btnSaveEmail.addEventListener('click', () => {
      const emailVal = $('#checkout-user-email').value.trim();
      if (emailVal && !/^\S+@\S+\.\S+$/.test(emailVal)) {
        toast('Enter a valid email address', 'danger');
        return;
      }
      const p = Store.get('agri_profile', {});
      p.email = emailVal;
      Store.set('agri_profile', p);
      if ($('#e')) $('#e').value = emailVal;
      $('#email-label-text').innerHTML = emailVal ? `Email for updates: <b>${emailVal}</b>` : 'Email ID required for delivery';
      btnEditEmail.textContent = emailVal ? 'Change' : 'Add Email';
      emailBox.classList.add('d-none');
      toast('Email updated');
    });
  }

  window.rerender = () => location.reload();

  // Quantity dropdown and item removal
  $$('[data-item-qty]').forEach(sel => {
    sel.addEventListener('change', async e => {
      const id = +sel.dataset.itemQty, newQ = +sel.value;
      const c = cart.find(x => x.id == id);
      if (c) {
        c.q = newQ;
        save();
        if (sessionStorage.getItem('agrinivo_token')) {
          try {
            const items = await apiFetch('/cart');
            const found = items.find(i => i.product_id == id);
            if (found) {
              await apiFetch(`/cart/update/${found.id}`, {
                method: 'PUT',
                body: JSON.stringify({ quantity: newQ })
              });
            }
          } catch (_) {}
        }
        location.reload();
      }
    });
  });

  $$('[data-item-remove]').forEach(btn => {
    btn.addEventListener('click', async e => {
      const id = +btn.dataset.itemRemove;
      cart = cart.filter(x => x.id != id);
      save();
      if (sessionStorage.getItem('agrinivo_token')) {
        try {
          const items = await apiFetch('/cart');
          const found = items.find(i => i.product_id == id);
          if (found) await apiFetch(`/cart/remove/${found.id}`, { method: 'DELETE' });
        } catch (_) {}
      }
      toast('Item removed from cart');
      location.reload();
    });
  });

  // Continue button redirects to dedicated payment gateway page (requires login)
  const btnContinue = $('#btn-step-continue');
  if (btnContinue) {
    btnContinue.addEventListener('click', () => {
      if (!isLoggedIn()) {
        toast('Please login first to place your order', 'warning');
        setTimeout(() => { location.href = 'auth.html?redirect=checkout.html'; }, 700);
        return;
      }
      location.href = 'payment.html';
    });
  }

  // Stepper item clicks
  $$('[data-step-nav]').forEach(item => {
    item.addEventListener('click', () => {
      const targetStep = +item.dataset.stepNav;
      if (targetStep === 1) {
        if (addrForm.classList.contains('d-none')) {
          addrView.classList.add('d-none');
          addrForm.classList.remove('d-none');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (targetStep === 2) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (targetStep === 3) {
        if (!isLoggedIn()) {
          toast('Please login first to place your order', 'warning');
          setTimeout(() => { location.href = 'auth.html?redirect=checkout.html'; }, 700);
          return;
        }
        location.href = 'payment.html';
      }
    });
  });
};

/* 6B. DEDICATED PAYMENT GATEWAY PAGE */
Pages.payment = () => {
  const p = Store.get('agri_profile') || {
    name: 'BHALANI DEV',
    type: 'HOME',
    address: 'Timbavadi, near bus stop, pushti studio store street, shreenathaji society, shreenathaji krupa, Roopam Complex, Pramukh Nagar',
    city: 'Junagadh',
    state: 'Gujarat',
    pincode: '362015',
    mobile: '7859899943',
    email: 'bhalanidev@example.com'
  };

  cart = cart.filter(c => c && P.some(p => p.id == c.id));
  if (!cart.length) {
    return `<div class="container py-5">
      <div class="row justify-content-center my-4">
        <div class="col-md-8 col-lg-6 text-center py-5">
          <div class="mb-3">
            <span class="icon-circle bg-light text-muted mx-auto" style="width:80px;height:80px;font-size:2.5rem;">
              <i class="bi bi-cart-x"></i>
            </span>
          </div>
          <h3 class="fw-bold text-dark mb-2">No active order to pay for</h3>
          <p class="text-secondary mb-4">Your cart is currently empty. Please add items to your cart before proceeding to the payment gateway.</p>
          <a class="btn btn-primary rounded-pill px-4 py-2 shadow-sm" href="shop.html">
            <i class="bi bi-bag-plus me-1"></i> Explore Products
          </a>
        </div>
      </div>
    </div>`;
  }

  const mrpTotal = cart.reduce((s, c) => { const prd = pr(c.id) || P[0]; return s + prd.m * c.q }, 0);
  const sellTotal = cart.reduce((s, c) => { const prd = pr(c.id) || P[0]; return s + prd.p * c.q }, 0);
  const fees = 10;
  const discountsTotal = mrpTotal - sellTotal;
  const totalPayable = sellTotal + fees;
  const orderId = '#AGN-' + (10400 + Math.floor(Math.random() * 800));

  const numWords = (n) => {
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const num = Math.floor(n);
    if (!num) return 'Zero Rupees Only';
    const c = (x) => {
      if (x < 20) return a[x];
      if (x < 100) return b[Math.floor(x / 10)] + (x % 10 ? ' ' + a[x % 10] : '');
      if (x < 1000) return a[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' and ' + c(x % 100) : '');
      if (x < 100000) return c(Math.floor(x / 1000)) + ' Thousand' + (x % 1000 ? ' ' + c(x % 1000) : '');
      if (x < 10000000) return c(Math.floor(x / 100000)) + ' Lakh' + (x % 100000 ? ' ' + c(x % 100000) : '');
      return c(Math.floor(x / 10000000)) + ' Crore' + (x % 10000000 ? ' ' + c(x % 10000000) : '');
    };
    return c(num) + ' Rupees Only';
  };

  const invoiceNum = 'INV-AGN-2026-' + (Math.floor(100000 + Math.random() * 900000));
  const invoiceDate = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const baseTotal = Math.round((sellTotal / 1.05) * 100) / 100;
  const taxTotal = Math.round((sellTotal - baseTotal) * 100) / 100;
  const totalQty = cart.reduce((s, c) => s + c.q, 0);

  const invoiceItemsHTML = cart.map((c, idx) => {
    const prd = pr(c.id) || P[0];
    const itemTotal = prd.p * c.q;
    const itemBase = Math.round((itemTotal / 1.05) * 100) / 100;
    const itemTax = Math.round((itemTotal - itemBase) * 100) / 100;
    const hsn = (prd.c === 'Seeds' ? '12099900' : prd.c === 'Fertilizers' ? '31059090' : prd.c === 'Farming Tools' ? '82013000' : prd.c === 'Irrigation' ? '84248200' : prd.c === 'Pesticides' ? '38089910' : prd.c === 'Organic Products' ? '17011490' : '06029090');
    return `<tr>
      <td class="text-center text-muted">${idx + 1}</td>
      <td>
        <b class="text-dark">${prd.n}</b>
        <div class="text-muted small" style="font-size:0.75rem;">Pack Size: ${prd.pk} | Genuine AgriNivo Certified</div>
      </td>
      <td class="text-muted font-monospace small">${hsn}</td>
      <td class="text-center fw-bold">${c.q}</td>
      <td class="text-end">₹${itemBase.toFixed(2)}</td>
      <td class="text-end text-muted small">5% (₹${itemTax.toFixed(2)})</td>
      <td class="text-end fw-bold text-dark">₹${itemTotal.toFixed(2)}</td>
    </tr>`;
  }).join('');

  return `<div class="payment-page-bg py-4">
    <div class="container">
      
      <!-- Top Gateway Brand Strip -->
      <div class="d-flex justify-content-between align-items-center mb-3 px-2 flex-wrap gap-2">
        <a class="brand fs-4 fw-bold text-success text-decoration-none" href="index.html">
          <i class="bi bi-flower2"></i> Agri<span class="text-dark">Nivo</span> <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill fs-6 fw-normal ms-2"><i class="bi bi-shield-check"></i> 100% Secure Gateway</span>
        </a>
        <div class="d-flex align-items-center gap-3">
          <div class="text-end">
            <small class="text-muted d-block">Amount to Pay</small>
            <b class="fs-4 text-dark">${inr(totalPayable)}</b>
          </div>
          <a class="btn btn-outline-secondary btn-sm rounded-pill px-3" href="checkout.html"><i class="bi bi-arrow-left"></i> Cancel</a>
        </div>
      </div>

      <!-- Main Gateway Card -->
      <div class="gateway-container" id="gateway-main-card">
        
        <!-- Header -->
        <div class="gateway-header d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <div class="text-uppercase small fw-bold text-muted">Order Details</div>
            <div class="fw-bold text-dark fs-6">Order ID: <span class="text-primary">${orderId}</span> · ${cart.length} item(s)</div>
            <small class="text-muted">Delivering to: <b>${p.name}</b> (${p.city})</small>
          </div>
          <div class="d-flex align-items-center gap-2 text-secondary small">
            <i class="bi bi-lock-fill text-success fs-5"></i>
            <span>PCI-DSS Level 1 Compliant · 256-Bit SSL Encrypted</span>
          </div>
        </div>

        <!-- 2-Column Gateway Body -->
        <div class="row g-0">
          
          <!-- Left Menu: Payment Methods -->
          <div class="col-md-4 border-end bg-light">
            <div class="p-3 border-bottom text-uppercase small fw-bold text-secondary">Select Payment Option</div>
            <nav class="nav flex-column" id="gateway-nav">
              <div class="gateway-nav-item active" data-gw-tab="upi">
                <span><i class="bi bi-phone text-primary me-2"></i> UPI (Instant)</span>
                <span class="badge text-bg-success rounded-pill" style="font-size:0.7rem;">Fastest</span>
              </div>
              <div class="gateway-nav-item" data-gw-tab="card">
                <span><i class="bi bi-credit-card text-primary me-2"></i> Credit / Debit Card</span>
                <i class="bi bi-chevron-right small text-muted"></i>
              </div>
              <div class="gateway-nav-item" data-gw-tab="nb">
                <span><i class="bi bi-bank text-primary me-2"></i> Net Banking</span>
                <i class="bi bi-chevron-right small text-muted"></i>
              </div>
              <div class="gateway-nav-item" data-gw-tab="cod">
                <span><i class="bi bi-cash-coin text-primary me-2"></i> Cash on Delivery</span>
                <i class="bi bi-chevron-right small text-muted"></i>
              </div>
            </nav>
            <div class="p-3 text-muted small mt-4 border-top">
              <div class="d-flex align-items-center gap-2 mb-1">
                <i class="bi bi-patch-check-fill text-success fs-5"></i>
                <b class="text-dark">100% Buyer Protection</b>
              </div>
              <span>Safe payments powered by official banking partners.</span>
            </div>
          </div>

          <!-- Right Content: Payment Form Panel -->
          <div class="col-md-8 p-4">
            
            <!-- PANEL 1: UPI -->
            <div class="gateway-panel" id="gw-panel-upi">
              <h5 class="fw-bold mb-3 text-dark">Pay using UPI</h5>
              
              <div class="mb-3">
                <label class="form-label small fw-semibold text-secondary mb-2">Choose your preferred UPI App:</label>
                <div class="d-flex flex-wrap gap-2">
                  <button type="button" class="upi-app-pill selected" data-upi-app="gpay"><i class="bi bi-google text-danger"></i> Google Pay</button>
                  <button type="button" class="upi-app-pill" data-upi-app="phonepe"><i class="bi bi-app text-primary"></i> PhonePe</button>
                  <button type="button" class="upi-app-pill" data-upi-app="paytm"><i class="bi bi-wallet2 text-info"></i> Paytm</button>
                  <button type="button" class="upi-app-pill" data-upi-app="qr"><i class="bi bi-qr-code text-dark"></i> Scan QR Code</button>
                </div>
              </div>

              <!-- UPI ID Entry -->
              <div id="gw-upi-input-group" class="mb-4">
                <label class="form-label small text-muted mb-1" for="gw-user-upi-id">Enter UPI ID / VPA</label>
                <div class="input-group" style="max-width:380px;">
                  <input type="text" class="form-control" id="gw-user-upi-id" value="" placeholder="mobilenumber@okhdfcbank">
                  <button class="btn btn-outline-success" type="button" id="btn-gw-verify-upi">Verify</button>
                </div>
                <div class="small text-success mt-1 d-none" id="gw-upi-status"><i class="bi bi-check-circle-fill"></i> Verified</div>
              </div>

              <!-- QR Code view -->
              <div id="gw-upi-qr-display" class="d-none text-center my-4 p-3 bg-light rounded border">
                <div class="gateway-qr-box mb-2">
                  <i class="bi bi-qr-code display-3 text-success"></i>
                </div>
                <div class="fw-bold text-dark">Scan QR code using any UPI App to Pay</div>
                <div class="text-muted small">QR code expires in <span class="text-danger fw-bold" id="gw-qr-timer">09:59</span></div>
              </div>

              <button class="btn btn-primary w-100 py-3 fw-bold fs-6 rounded-2 text-white shadow-sm" data-trigger-pay="UPI">PAY ${inr(totalPayable)} VIA UPI</button>
            </div>

            <!-- PANEL 2: Cards -->
            <div class="gateway-panel d-none" id="gw-panel-card">
              <h5 class="fw-bold mb-3 text-dark">Credit / Debit / ATM Card</h5>
              
              <!-- Card Preview Mockup -->
              <div class="gateway-card-preview">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <i class="bi bi-credit-card-2-front fs-2"></i>
                  <span class="fs-5 fw-bold" id="gw-preview-brand">CARD</span>
                </div>
                <div class="fs-4 fw-bold letter-spacing mb-3" id="gw-preview-number" style="letter-spacing:3px;">•••• •••• •••• ••••</div>
                <div class="d-flex justify-content-between align-items-end">
                  <div>
                    <small class="opacity-75 d-block" style="font-size:0.7rem;">CARDHOLDER NAME</small>
                    <span class="fw-bold" id="gw-preview-name"></span>
                  </div>
                  <div>
                    <small class="opacity-75 d-block" style="font-size:0.7rem;">EXPIRES</small>
                    <span class="fw-bold" id="gw-preview-exp"></span>
                  </div>
                </div>
              </div>

              <div class="row g-2 mb-3">
                <div class="col-12">
                  <label class="form-label small text-muted mb-1" for="gw-card-no">Card Number</label>
                  <input type="text" class="form-control" id="gw-card-no" value="" maxlength="19" placeholder="xxxx xxxx xxxx xxxx">
                </div>
                <div class="col-6">
                  <label class="form-label small text-muted mb-1" for="gw-card-exp">Valid Thru</label>
                  <input type="text" class="form-control form-control-sm" id="gw-card-exp" value="" maxlength="5" placeholder="MM/YY">
                </div>
                <div class="col-6">
                  <label class="form-label small text-muted mb-1" for="gw-card-cvv">CVV</label>
                  <input type="password" class="form-control" id="gw-card-cvv" value="" maxlength="3" placeholder="•••">
                </div>
                <div class="col-12">
                  <label class="form-label small text-muted mb-1" for="gw-card-holder">Cardholder Name</label>
                  <input type="text" class="form-control" id="gw-card-holder" value="" placeholder="Card Holder Name">
                </div>
              </div>

              <button class="btn btn-primary w-100 py-3 fw-bold fs-6 rounded-2 text-white shadow-sm" data-trigger-pay="Card">PAY ${inr(totalPayable)} VIA CARD</button>
            </div>

            <!-- PANEL 3: Net Banking -->
            <div class="gateway-panel d-none" id="gw-panel-nb">
              <h5 class="fw-bold mb-3 text-dark">Net Banking</h5>
              
              <div class="mb-3">
                <label class="form-label small text-muted mb-1" for="gw-nb-bank">Select Bank</label>
                <select class="form-select" id="gw-nb-bank">
                  <option value="">-- Select Your Bank --</option>
                  <option value="SBI">State Bank of India (SBI)</option>
                  <option value="HDFC">HDFC Bank</option>
                  <option value="ICICI">ICICI Bank</option>
                  <option value="AXIS">Axis Bank</option>
                  <option value="KOTAK">Kotak Mahindra Bank</option>
                  <option value="BOB">Bank of Baroda</option>
                  <option value="PNB">Punjab National Bank</option>
                  <option value="CANARA">Canara Bank</option>
                  <option value="UNION">Union Bank of India</option>
                  <option value="INDUSIND">IndusInd Bank</option>
                  <option value="IDFC">IDFC FIRST Bank</option>
                  <option value="BOI">Bank of India</option>
                  <option value="CENTRAL">Central Bank of India</option>
                  <option value="YES">Yes Bank</option>
                  <option value="FEDERAL">Federal Bank</option>
                </select>
              </div>

              <div class="mb-3">
                <label class="form-label small text-muted mb-1" for="gw-nb-holder">Account Holder Name</label>
                <input type="text" class="form-control" id="gw-nb-holder" placeholder="Enter account holder name" value="">
              </div>

              <div class="row g-2 mb-3">
                <div class="col-md-6">
                  <label class="form-label small text-muted mb-1" for="gw-nb-acc">Bank Account Number</label>
                  <input type="text" class="form-control" id="gw-nb-acc" placeholder="Enter 9-18 digit account number" maxlength="18">
                </div>
                <div class="col-md-6">
                  <label class="form-label small text-muted mb-1" for="gw-nb-acc-confirm">Confirm Account Number</label>
                  <input type="password" class="form-control" id="gw-nb-acc-confirm" placeholder="Re-enter account number" maxlength="18">
                </div>
              </div>

              <div class="mb-4">
                <label class="form-label small text-muted mb-1" for="gw-nb-ifsc">IFSC Code</label>
                <input type="text" class="form-control text-uppercase" id="gw-nb-ifsc" placeholder="SBIN0001234" maxlength="11">
                <div class="form-text small text-muted">11-character alphanumeric code printed on your chequebook or passbook</div>
              </div>

              <button class="btn btn-primary w-100 py-3 fw-bold fs-6 rounded-2 text-white shadow-sm" data-trigger-pay="Net Banking">PAY ${inr(totalPayable)} VIA NET BANKING</button>
            </div>

            <!-- PANEL 4: Cash on Delivery -->
            <div class="gateway-panel d-none" id="gw-panel-cod">
              <h5 class="fw-bold mb-3 text-dark">Cash on Delivery (COD)</h5>
              <div class="alert alert-info py-3 px-3 small mb-4">
                <i class="bi bi-info-circle-fill me-1"></i> You can pay using cash or scan the delivery executive's UPI QR code at delivery.
              </div>

              <button class="btn btn-primary w-100 py-3 fw-bold fs-6 rounded-2 text-white shadow-sm" data-trigger-pay="Cash on Delivery">CONFIRM ORDER (CASH ON DELIVERY)</button>
            </div>

          </div>

        </div>

      </div>

      <!-- ORDER CONFIRMED & PROFESSIONAL TAX INVOICE SCREEN -->
      <div id="payment-success-card" class="d-none">
        
        <!-- Top Action Bar (hidden when printing) -->
        <div class="no-print text-center mb-4 py-3">
          <div class="d-inline-flex align-items-center gap-2 bg-success text-white px-4 py-2 rounded-pill shadow-sm mb-3">
            <i class="bi bi-patch-check-fill fs-4"></i>
            <span class="fw-bold fs-6">Payment Approved &amp; Order Placed Successfully! 🎉</span>
          </div>
          <p class="text-muted small mb-3">Order confirmation &amp; digital tax invoice sent to <b>${p.email}</b> and mobile <b>+91 ${p.mobile}</b>.</p>
          
          <div class="d-flex justify-content-center gap-2 flex-wrap">
            <button class="btn btn-success rounded-pill px-4 py-2 fw-semibold shadow-sm" id="btn-print-invoice">
              <i class="bi bi-file-earmark-pdf-fill me-1"></i> Download / Print Tax Invoice (PDF)
            </button>
            <a class="btn btn-outline-primary rounded-pill px-4 py-2" href="shop.html">
              <i class="bi bi-bag-plus me-1"></i> Continue Shopping
            </a>
            <a class="btn btn-outline-secondary rounded-pill px-4 py-2" href="index.html">
              <i class="bi bi-house me-1"></i> Back to Home
            </a>
          </div>
        </div>

        <!-- Professional Amazon / Flipkart Style Tax Invoice -->
        <div class="invoice-wrapper mb-5">
          <div class="invoice-box" id="printable-invoice">
            
            <!-- Invoice Header -->
            <div class="row align-items-center border-bottom pb-3 mb-3">
              <div class="col-6">
                <div class="d-flex align-items-center gap-2">
                  <i class="bi bi-flower2 text-success fs-1"></i>
                  <div>
                    <h3 class="fw-bold mb-0 text-success" style="letter-spacing:-0.5px;">Agri<span class="text-dark">Nivo</span></h3>
                    <small class="text-muted text-uppercase fw-semibold" style="letter-spacing:1px;font-size:0.72rem;">Agricultural Marketplace India</small>
                  </div>
                </div>
              </div>
              <div class="col-6 text-end">
                <h5 class="fw-bold text-uppercase mb-1 text-dark" style="letter-spacing:1px;">TAX INVOICE</h5>
                <span class="badge bg-secondary-subtle text-dark border px-2 py-1 small" style="font-size:0.72rem;">ORIGINAL FOR RECIPIENT</span>
                <div class="text-muted small mt-1">Invoice No: <b class="text-dark font-monospace">${invoiceNum}</b></div>
                <div class="text-muted small">Invoice Date: <b class="text-dark">${invoiceDate}</b></div>
              </div>
            </div>

            <!-- Seller & Buyer Address Grid -->
            <div class="row g-3 mb-3 py-2 border-bottom" style="font-size:0.85rem;">
              <div class="col-md-6 border-end-md pe-md-4">
                <div class="text-uppercase small fw-bold text-secondary mb-1" style="font-size:0.75rem;">Sold By:</div>
                <div class="fw-bold text-dark fs-6">AgriNivo Retail India Pvt. Ltd.</div>
                <div class="text-muted">Warehouse 4B, GIDC Agricultural Complex</div>
                <div class="text-muted">Junagadh, Gujarat - 362015, India</div>
                <div class="text-muted mt-1"><b>GSTIN:</b> 24AAACA1234F1Z8 &nbsp;|&nbsp; <b>PAN:</b> AAACA1234F</div>
                <div class="text-muted"><b>State / UT Code:</b> 24 (Gujarat)</div>
                <div class="text-muted"><b>Seed / Fertilizer Reg:</b> AGRI-GUJ-2024-88419</div>
              </div>
              <div class="col-md-6 ps-md-4">
                <div class="text-uppercase small fw-bold text-secondary mb-1" style="font-size:0.75rem;">Billing &amp; Shipping Details:</div>
                <div class="fw-bold text-dark fs-6">${p.name}</div>
                <div class="text-muted">${p.address}</div>
                <div class="text-muted">${p.city}, ${p.state || 'Gujarat'} - ${p.pincode}</div>
                <div class="text-muted mt-1"><b>Phone:</b> +91 ${p.mobile} &nbsp;|&nbsp; <b>Place of Supply:</b> Gujarat (24)</div>
                <div class="text-muted"><b>Order ID:</b> <span class="text-primary fw-bold font-monospace">${orderId}</span> &nbsp;|&nbsp; <b>Order Date:</b> ${invoiceDate}</div>
              </div>
            </div>

            <!-- Products Table -->
            <div class="table-responsive mb-3">
              <table class="table table-bordered table-sm align-middle invoice-table mb-0" style="font-size:0.84rem;">
                <thead>
                  <tr>
                    <th style="width:5%;" class="text-center">#</th>
                    <th>Product Description</th>
                    <th style="width:14%;" class="text-center">HSN/SAC</th>
                    <th style="width:8%;" class="text-center">Qty</th>
                    <th style="width:14%;" class="text-end">Gross Rate</th>
                    <th style="width:14%;" class="text-end">Tax (5% GST)</th>
                    <th style="width:15%;" class="text-end">Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${invoiceItemsHTML}
                </tbody>
                <tfoot class="table-light">
                  <tr class="fw-bold">
                    <td colspan="3" class="text-end">Total Taxable Value &amp; GST:</td>
                    <td class="text-center">${totalQty}</td>
                    <td class="text-end">₹${baseTotal.toFixed(2)}</td>
                    <td class="text-end">₹${taxTotal.toFixed(2)}</td>
                    <td class="text-end text-dark">₹${sellTotal.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <!-- Tax Breakup & Amount in Words Grid -->
            <div class="row g-3 mb-3 align-items-start" style="font-size:0.85rem;">
              <div class="col-md-7">
                <div class="p-3 bg-light rounded border mb-2">
                  <div class="small text-muted mb-1 fw-semibold text-uppercase" style="font-size:0.72rem;">Invoice Amount in Words:</div>
                  <div class="fw-bold text-dark text-capitalize" style="font-size:0.92rem;">${numWords(totalPayable)}</div>
                </div>
                <div class="small text-muted border rounded p-2 bg-light">
                  <div class="mb-1"><b>Payment Mode:</b> <span id="inv-pay-mode" class="fw-bold text-success">Prepaid Online Payment</span> (Payment Verified)</div>
                  <div><b>Warranty &amp; Returns:</b> Covered under AgriNivo 7-Day Genuine Quality &amp; Replacement Assurance.</div>
                </div>
              </div>
              <div class="col-md-5">
                <div class="border rounded p-3 bg-light">
                  <div class="d-flex justify-content-between mb-1">
                    <span class="text-muted">Taxable Subtotal:</span>
                    <span class="fw-medium">₹${baseTotal.toFixed(2)}</span>
                  </div>
                  <div class="d-flex justify-content-between mb-1">
                    <span class="text-muted">CGST (2.5%):</span>
                    <span class="fw-medium">₹${(taxTotal / 2).toFixed(2)}</span>
                  </div>
                  <div class="d-flex justify-content-between mb-1">
                    <span class="text-muted">SGST (2.5%):</span>
                    <span class="fw-medium">₹${(taxTotal / 2).toFixed(2)}</span>
                  </div>
                  <div class="d-flex justify-content-between mb-1">
                    <span class="text-muted">Shipping &amp; Delivery:</span>
                    <span class="text-success fw-bold">FREE</span>
                  </div>
                  <div class="d-flex justify-content-between mb-2">
                    <span class="text-muted">Platform Handling Fee:</span>
                    <span class="fw-medium">₹${fees.toFixed(2)}</span>
                  </div>
                  <div class="d-flex justify-content-between border-top pt-2 fs-6">
                    <b class="text-dark">Total Amount Paid:</b>
                    <b class="text-success fs-5">${inr(totalPayable)}</b>
                  </div>
                </div>
              </div>
            </div>

            <!-- Footer Seal, QR Code & Signatory -->
            <div class="row pt-3 border-top align-items-end text-muted small" style="font-size:0.8rem;">
              <div class="col-sm-7 mb-2 mb-sm-0">
                <div class="d-flex align-items-center gap-3">
                  <div class="border p-1 bg-white rounded text-center shadow-sm" style="width:64px;height:64px;">
                    <i class="bi bi-qr-code text-dark" style="font-size:2.5rem;line-height:1;"></i>
                  </div>
                  <div>
                    <b class="text-dark d-block">Digitally Verified E-Invoice</b>
                    <span class="text-muted" style="font-size:0.75rem;">Scan QR code with any UPI/Tax scanner to verify authenticity on GST registry.</span>
                    <div class="text-muted mt-1" style="font-size:0.72rem;">This is a computer-generated invoice and requires no physical signature.</div>
                  </div>
                </div>
              </div>
              <div class="col-sm-5 text-sm-end">
                <div class="text-center d-inline-block">
                  <div class="invoice-stamp mb-1">
                    <i class="bi bi-patch-check-fill"></i> Digitally Signed &amp; Authorized
                  </div>
                  <div class="fw-bold text-dark mt-1" style="font-size:0.82rem;">AgriNivo Retail India Pvt. Ltd.</div>
                  <small class="text-muted" style="font-size:0.72rem;">Authorized Signatory</small>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  </div>`;
};

Init.payment = () => {
  // Tab switching
  $$('[data-gw-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.gwTab;
      $$('[data-gw-tab]').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      $$('.gateway-panel').forEach(p => p.classList.add('d-none'));
      const activePanel = $('#gw-panel-' + target);
      if (activePanel) activePanel.classList.remove('d-none');
    });
  });

  // UPI app pills
  $$('[data-upi-app]').forEach(pill => {
    pill.addEventListener('click', () => {
      $$('[data-upi-app]').forEach(p => p.classList.remove('selected'));
      pill.classList.add('selected');
      const app = pill.dataset.upiApp;
      const qrBox = $('#gw-upi-qr-display'), idBox = $('#gw-upi-input-group');
      if (app === 'qr') {
        qrBox.classList.remove('d-none');
        idBox.classList.add('d-none');
      } else {
        qrBox.classList.add('d-none');
        idBox.classList.remove('d-none');
        const placeholderMap = {
          gpay: 'mobilenumber@okhdfcbank',
          phonepe: 'mobilenumber@ybl',
          paytm: 'mobilenumber@paytm'
        };
        const upiInput = $('#gw-user-upi-id');
        if (upiInput) {
          upiInput.placeholder = placeholderMap[app] || 'mobilenumber@upi';
          upiInput.value = ''; // No pre-filled value for Paytm, PhonePe or GPay - clean placeholder only
          upiInput.focus();
        }
        const upiStatus = $('#gw-upi-status');
        if (upiStatus) upiStatus.classList.add('d-none');
        const btnVerify = $('#btn-gw-verify-upi');
        if (btnVerify) {
          btnVerify.textContent = 'Verify';
          btnVerify.className = 'btn btn-outline-success';
        }
      }
    });
  });

  const upiInputField = $('#gw-user-upi-id');
  if (upiInputField) {
    upiInputField.addEventListener('input', () => {
      const upiStatus = $('#gw-upi-status');
      if (upiStatus) upiStatus.classList.add('d-none');
      const btnVerify = $('#btn-gw-verify-upi');
      if (btnVerify) {
        btnVerify.textContent = 'Verify';
        btnVerify.className = 'btn btn-outline-success';
      }
    });
  }

  // Verify UPI button
  const btnVerify = $('#btn-gw-verify-upi');
  if (btnVerify) {
    btnVerify.addEventListener('click', () => {
      const v = $('#gw-user-upi-id')?.value.trim();
      if (!v || !v.includes('@')) {
        toast('Please enter a valid UPI ID (e.g. username@upi)', 'danger');
        $('#gw-user-upi-id')?.focus();
        return;
      }
      btnVerify.innerHTML = '<span class="spinner-border spinner-border-sm"></span>';
      setTimeout(() => {
        btnVerify.textContent = 'Verified ✓';
        btnVerify.classList.replace('btn-outline-success', 'btn-success');
        const statusEl = $('#gw-upi-status');
        if (statusEl) {
          statusEl.innerHTML = `<i class="bi bi-check-circle-fill"></i> Verified: ${v.split('@')[0].toUpperCase()}`;
          statusEl.classList.remove('d-none');
        }
        toast('UPI ID verified successfully');
      }, 500);
    });
  }

  // Net banking bank select & auto-IFSC helper
  const nbBankSelect = $('#gw-nb-bank');
  const nbIfscInput = $('#gw-nb-ifsc');
  const ifscPrefixes = {
    SBI: 'SBIN0',
    HDFC: 'HDFC0',
    ICICI: 'ICIC0',
    AXIS: 'UTIB0',
    KOTAK: 'KKBK0',
    BOB: 'BARB0',
    PNB: 'PUNB0',
    CANARA: 'CNRB0',
    UNION: 'UBIN0',
    INDUSIND: 'INDB0',
    IDFC: 'IDFB0',
    BOI: 'BKID0',
    CENTRAL: 'CBIN0',
    YES: 'YESB0',
    FEDERAL: 'FDRL0'
  };

  if (nbBankSelect) {
    nbBankSelect.addEventListener('change', () => {
      const code = nbBankSelect.value;
      if (code && ifscPrefixes[code] && nbIfscInput && !nbIfscInput.value) {
        nbIfscInput.value = ifscPrefixes[code];
      }
    });
  }

  if (nbIfscInput) {
    nbIfscInput.addEventListener('input', () => {
      nbIfscInput.value = nbIfscInput.value.toUpperCase();
    });
  }

  // Card mockup interactive typing
  const cardNoInput = $('#gw-card-no'), cardNameInput = $('#gw-card-holder'), cardExpInput = $('#gw-card-exp');
  if (cardNoInput) {
    cardNoInput.addEventListener('input', () => {
      let val = cardNoInput.value.replace(/\D/g, '').substring(0, 16);
      cardNoInput.value = val.replace(/(\d{4})/g, '$1 ').trim();
      const prevNo = $('#gw-preview-number');
      if (prevNo) {
        prevNo.textContent = cardNoInput.value || '•••• •••• •••• ••••';
      }
      const brandEl = $('#gw-preview-brand');
      if (brandEl) {
        if (val.startsWith('4')) brandEl.textContent = 'VISA';
        else if (val.startsWith('5')) brandEl.textContent = 'MASTERCARD';
        else if (val.startsWith('6')) brandEl.textContent = 'RUPAY';
        else brandEl.textContent = 'CARD';
      }
    });
  }
  if (cardNameInput) {
    cardNameInput.addEventListener('input', () => {
      const prevName = $('#gw-preview-name');
      if (prevName) {
        prevName.textContent = cardNameInput.value.trim().toUpperCase() || '';
      }
    });
  }
  if (cardExpInput) {
    cardExpInput.addEventListener('input', () => {
      let v = cardExpInput.value.replace(/\D/g, '').substring(0, 4);
      if (v.length > 2) {
        cardExpInput.value = v.substring(0, 2) + '/' + v.substring(2);
      } else {
        cardExpInput.value = v;
      }
      const prevExp = $('#gw-preview-exp');
      if (prevExp) {
        prevExp.textContent = cardExpInput.value.trim() || '';
      }
    });
  }

  // Processing payment when any pay button is clicked
  $$('[data-trigger-pay]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!isLoggedIn()) {
        toast('Please login first to place your order', 'warning');
        setTimeout(() => { location.href = 'auth.html?redirect=payment.html'; }, 700);
        return;
      }
      const method = btn.dataset.triggerPay;

      if (method === 'Net Banking') {
        const bank = $('#gw-nb-bank')?.value;
        const holder = $('#gw-nb-holder')?.value?.trim();
        const acc = $('#gw-nb-acc')?.value?.trim();
        const accConfirm = $('#gw-nb-acc-confirm')?.value?.trim();
        const ifsc = $('#gw-nb-ifsc')?.value?.trim();

        if (!bank) {
          toast('Please select your bank from the dropdown', 'danger');
          $('#gw-nb-bank')?.focus();
          return;
        }
        if (!holder) {
          toast('Please enter the account holder name', 'danger');
          $('#gw-nb-holder')?.focus();
          return;
        }
        if (!acc || acc.length < 9) {
          toast('Please enter a valid bank account number (9-18 digits)', 'danger');
          $('#gw-nb-acc')?.focus();
          return;
        }
        if (accConfirm && acc !== accConfirm) {
          toast('Account numbers do not match', 'danger');
          $('#gw-nb-acc-confirm')?.focus();
          return;
        }
        if (!ifsc || ifsc.length < 8) {
          toast('Please enter a valid IFSC code (e.g. SBIN0001234)', 'danger');
          $('#gw-nb-ifsc')?.focus();
          return;
        }
      }
      const loader = document.createElement('div');
      loader.className = 'overlay-loader';
      loader.innerHTML = `<div class="text-center p-4"><div class="spinner-border text-success mb-3" style="width:3.5rem;height:3.5rem;" role="status"></div><h4 class="fw-bold text-dark mb-1">Connecting to Secure Payment Gateway...</h4><p class="text-secondary small mb-0">Processing ${method} authorization with your bank...</p></div>`;
      document.body.appendChild(loader);

      const mapMethod = (m) => {
        const s = (m || '').toLowerCase();
        if (s.includes('upi')) return 'UPI';
        if (s.includes('card')) return 'Card';
        if (s.includes('net')) return 'NetBanking';
        return 'COD';
      };

      (async () => {
        try {
          // Ensure PostgreSQL cart has all current items
          const dbCart = await apiFetch('/cart');
          for (const c of cart) {
            if (!dbCart.some(i => i.product_id == c.id)) {
              await apiFetch('/cart/add', {
                method: 'POST',
                body: JSON.stringify({ product_id: +c.id, quantity: +c.q })
              });
            }
          }

          loader.querySelector('h4').textContent = 'Creating Order & Verifying Payment...';
          const prof = Store.get('agri_profile', {});
          const uObj = JSON.parse(sessionStorage.getItem('agrinivo_user') || '{}');
          const order = await apiFetch('/orders/checkout', {
            method: 'POST',
            body: JSON.stringify({
              address: {
                full_name: prof.name || uObj.full_name || 'AgriNivo Customer',
                phone: prof.mobile || uObj.phone || '9876543210',
                street_address: prof.address || 'Main Farm Road, Near APMC Market',
                city: prof.city || 'Ahmedabad',
                state: prof.state || 'Gujarat',
                pincode: prof.pincode || '380015'
              }
            })
          });

          const payment = await apiFetch('/payments/process', {
            method: 'POST',
            body: JSON.stringify({
              order_id: order.id,
              payment_method: mapMethod(method)
            })
          });

          loader.remove();
          cart = [];
          save();
          $('#gateway-main-card').classList.add('d-none');
          $('#payment-success-card').classList.remove('d-none');
          const invMode = document.getElementById('inv-pay-mode');
          if (invMode) invMode.textContent = `${method} (${payment.transaction_id})`;
          const invOrder = document.getElementById('inv-order-id');
          if (invOrder) invOrder.textContent = order.order_number;
          window.scrollTo({ top: 0, behavior: 'smooth' });
          toast(`Order ${order.order_number} placed & payment saved!`, 'success');
        } catch (err) {
          loader.remove();
          toast(err.message || 'Payment / Order failed', 'danger');
        }
      })();
    });
  });

  // Handle print/download invoice button
  const printBtn = document.getElementById('btn-print-invoice');
  if (printBtn) {
    printBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.print();
    });
  }
};

/* 7. LOGIN / REGISTER */
Pages.auth = () => `
<style>
  .auth-card input.is-invalid,
  .auth-card .form-control.is-invalid,
  input[type="password"].is-invalid,
  .auth-pw-input.is-invalid {
    border-color: #dc3545 !important;
    background-image: none !important;
  }
  .auth-pw-btn {
    position: absolute !important;
    top: 0 !important;
    height: 42px !important;
    right: 8px !important;
    transform: none !important;
    z-index: 10 !important;
    background: transparent !important;
    border: none !important;
    color: #64748b !important;
    padding: 0 6px !important;
    cursor: pointer !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    line-height: 1 !important;
  }
</style>
<div class="auth-page-wrap d-flex align-items-center py-2" style="min-height:100vh;">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-md-10 col-lg-7 col-xl-6">
        <div class="auth-card p-3 p-md-4 d-flex flex-column justify-content-between w-100 shadow-sm border">

          <div class="d-flex justify-content-between align-items-center mb-2">
            <a href="index.html" class="text-decoration-none text-muted small fw-semibold"><i class="bi bi-arrow-left me-1"></i> Back to Store</a>
            <a class="brand fw-bold text-primary fs-4 text-decoration-none d-inline-flex align-items-center gap-1" href="index.html">
              <i class="bi bi-flower2"></i> Agri<span class="text-dark">Nivo</span>
            </a>
          </div>

          <!-- Segmented Pill Switcher -->
          <ul class="nav auth-nav-pills nav-fill mb-2" role="tablist">
            <li class="nav-item">
              <button class="nav-link active" data-bs-toggle="pill" data-bs-target="#t-login">
                <i class="bi bi-box-arrow-in-right me-1"></i> Sign In
              </button>
            </li>
            <li class="nav-item">
              <button class="nav-link" data-bs-toggle="pill" data-bs-target="#t-reg">
                <i class="bi bi-person-plus me-1"></i> Create Account
              </button>
            </li>
          </ul>

          <div class="tab-content flex-grow-1 d-flex flex-column justify-content-center">
            
            <!-- TAB 1: LOGIN -->
            <div class="tab-pane fade show active" id="t-login">
              <div class="mb-3">
                <h5 class="fw-bold text-dark mb-1">Welcome back!</h5>
                <p class="text-muted small mb-0">Sign in with your registered mobile or email to continue.</p>
              </div>

              <!-- Field 1: Email or Mobile -->
              <div class="auth-field-group">
                <label class="auth-field-label" for="li"><i class="bi bi-person text-success me-1"></i> Email or Mobile Number</label>
                <div class="auth-input-box">
                  <input class="form-control" id="li" type="text" data-rule="req" autocomplete="off" value="" placeholder="Enter email or 10-digit mobile">
                  <div class="invalid-feedback"></div>
                </div>
              </div>

              <!-- Field 2: Password with Reveal Button -->
              <div class="auth-field-group">
                <label class="auth-field-label" for="lp"><i class="bi bi-shield-lock text-success me-1"></i> Password</label>
                <div class="auth-input-box">
                  <input class="form-control auth-pw-input" id="lp" type="password" data-rule="req" autocomplete="new-password" value="" placeholder="Enter password">
                  <button type="button" class="auth-pw-btn" data-toggle-pw="lp" title="Show / Hide Password" tabindex="-1">
                    <i class="bi bi-eye fs-5"></i>
                  </button>
                  <div class="invalid-feedback"></div>
                </div>
              </div>

              <div class="d-flex justify-content-between align-items-center mb-3 mt-1">
                <div class="form-check">
                  <input class="form-check-input" type="checkbox" id="auth-agree-login" autocomplete="off">
                  <label class="form-check-label small text-muted" for="auth-agree-login" style="font-size:0.82rem;">
                    I agree to AgriNivo's <a href="#" class="text-success text-decoration-none">Terms</a>
                  </label>
                </div>
                <a href="#" class="small text-success fw-semibold text-decoration-none" style="font-size:0.82rem;" data-forgot>Forgot password?</a>
              </div>

              <button class="btn btn-auth-submit w-100 shadow-sm mb-3 py-2" data-login>
                Sign In to AgriNivo <i class="bi bi-arrow-right ms-1"></i>
              </button>

              <div class="text-center pt-3 border-top">
                <span class="text-muted small">New to AgriNivo?</span>
                <a href="#t-reg" class="text-success fw-bold small ms-1 text-decoration-none" data-switch-tab="t-reg">Create an account &rarr;</a>
              </div>
            </div>

            <!-- TAB 2: REGISTER (Compact No-Scroll 2-Column Grid) -->
            <div class="tab-pane fade" id="t-reg">
              <div class="row g-2">
                <!-- Full Name -->
                <div class="col-md-6">
                  <div class="auth-field-group mb-0">
                    <label class="auth-field-label mb-1" for="rn"><i class="bi bi-person text-success me-1"></i> Full Name</label>
                    <div class="auth-input-box">
                      <input class="form-control form-control-sm" id="rn" type="text" data-rule="req" placeholder="Enter full name">
                      <div class="invalid-feedback"></div>
                    </div>
                  </div>
                </div>

                <!-- Mobile -->
                <div class="col-md-6">
                  <div class="auth-field-group mb-0">
                    <label class="auth-field-label mb-1" for="rm"><i class="bi bi-phone text-success me-1"></i> Mobile Number</label>
                    <div class="auth-input-box">
                      <input class="form-control form-control-sm" id="rm" type="tel" data-rule="tel" placeholder="10-digit mobile">
                      <div class="invalid-feedback"></div>
                    </div>
                  </div>
                </div>

                <!-- Email Address -->
                <div class="col-md-6">
                  <div class="auth-field-group mb-0">
                    <label class="auth-field-label mb-1" for="re"><i class="bi bi-envelope text-success me-1"></i> Email Address</label>
                    <div class="auth-input-box">
                      <input class="form-control form-control-sm" id="re" type="email" data-rule="email" placeholder="name@example.com">
                      <div class="invalid-feedback"></div>
                    </div>
                  </div>
                </div>

                <!-- Address -->
                <div class="col-md-6">
                  <div class="auth-field-group mb-0">
                    <label class="auth-field-label mb-1" for="ra"><i class="bi bi-geo-alt text-success me-1"></i> Address / Village</label>
                    <div class="auth-input-box">
                      <input class="form-control form-control-sm" id="ra" type="text" data-rule="req" placeholder="House/Farm No., Street">
                      <div class="invalid-feedback"></div>
                    </div>
                  </div>
                </div>

                <!-- State, District/City, Pincode -->
                <div class="col-md-4">
                  <div class="auth-field-group mb-0">
                    <label class="auth-field-label mb-1" for="rstate">State</label>
                    <div class="auth-input-box">
                      <select class="form-select form-select-sm" id="rstate" data-rule="req">
                        <option value="">Select State</option>
                        ${Object.keys(STATES_DISTRICTS).map(st => `<option value="${st}">${st}</option>`).join('')}
                      </select>
                      <div class="invalid-feedback"></div>
                    </div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="auth-field-group mb-0">
                    <label class="auth-field-label mb-1" for="rcity">District / City</label>
                    <div class="auth-input-box">
                      <select class="form-select form-select-sm" id="rcity" data-rule="req">
                        <option value="">Select District</option>
                      </select>
                      <div class="invalid-feedback"></div>
                    </div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="auth-field-group mb-0">
                    <label class="auth-field-label mb-1" for="rz">Pincode</label>
                    <div class="auth-input-box">
                      <input class="form-control form-control-sm" id="rz" type="text" data-rule="pin" placeholder="Auto Pincode">
                      <div class="invalid-feedback"></div>
                    </div>
                  </div>
                </div>

                <!-- Password -->
                <div class="col-md-6">
                  <div class="auth-field-group mb-0">
                    <label class="auth-field-label mb-1" for="rp"><i class="bi bi-shield-lock text-success me-1"></i> Password</label>
                    <div class="auth-input-box">
                      <input class="form-control form-control-sm auth-pw-input" id="rp" type="password" data-rule="pw" placeholder="At least 6 chars">
                      <button type="button" class="auth-pw-btn" data-toggle-pw="rp" title="Show / Hide Password" tabindex="-1">
                        <i class="bi bi-eye fs-6"></i>
                      </button>
                      <div class="invalid-feedback"></div>
                    </div>
                  </div>
                </div>

                <!-- Confirm Password -->
                <div class="col-md-6">
                  <div class="auth-field-group mb-0">
                    <label class="auth-field-label mb-1" for="rc"><i class="bi bi-shield-check text-success me-1"></i> Confirm Password</label>
                    <div class="auth-input-box">
                      <input class="form-control form-control-sm auth-pw-input" id="rc" type="password" data-rule="match" placeholder="Re-enter password">
                      <button type="button" class="auth-pw-btn" data-toggle-pw="rc" title="Show / Hide Password" tabindex="-1">
                        <i class="bi bi-eye fs-6"></i>
                      </button>
                      <div class="invalid-feedback"></div>
                    </div>
                  </div>
                </div>

                <div class="col-12">
                  <div class="form-check my-0">
                    <input class="form-check-input" type="checkbox" id="auth-agree" autocomplete="off">
                    <label class="form-check-label small text-muted" for="auth-agree" style="font-size:0.75rem;">
                      I agree to AgriNivo's <a href="#" class="text-success text-decoration-none">Terms</a> &amp; <a href="#" class="text-success text-decoration-none">Privacy Policy</a>
                    </label>
                  </div>
                </div>

                <div class="col-12">
                  <button class="btn btn-auth-submit w-100 shadow-sm py-2" data-register>
                    Create AgriNivo Account <i class="bi bi-check-circle ms-1"></i>
                  </button>
                </div>

                <div class="col-12 text-center pt-1">
                  <span class="text-muted small">Already have an account?</span>
                  <a href="#t-login" class="text-success fw-bold small ms-1 text-decoration-none" data-switch-tab="t-login">Sign in &rarr;</a>
                </div>
              </div>
            </div>

          </div>

          <!-- Bottom Trust Badges -->
          <div class="text-center mt-2 pt-2 border-top text-muted small d-flex justify-content-center align-items-center gap-3" style="font-size:0.75rem;">
            <span><i class="bi bi-shield-fill-check text-success me-1"></i> 256-Bit SSL Encrypted</span>
            <span>&bull;</span>
            <span><i class="bi bi-lock-fill text-success me-1"></i> 100% Privacy Protected</span>
          </div>

        </div>
      </div>

    </div>
  </div>
</div>`;

Init.auth = () => {
  // Explicitly ensure agreement checkboxes are unchecked on initial page load
  const cLogin = document.getElementById('auth-agree-login');
  if (cLogin) { cLogin.checked = false; cLogin.classList.remove('is-invalid'); }
  const cReg = document.getElementById('auth-agree');
  if (cReg) { cReg.checked = false; cReg.classList.remove('is-invalid'); }

  // Clear browser autofill on login fields when opening auth page
  ['li', 'lp'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  setTimeout(() => {
    ['li', 'lp'].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.dataset.userTyped) el.value = '';
    });
  }, 150);
  document.getElementById('li')?.addEventListener('input', e => { e.target.dataset.userTyped = '1'; });
  document.getElementById('lp')?.addEventListener('input', e => { e.target.dataset.userTyped = '1'; });

  const urlParams = new URLSearchParams(location.search);
  if (urlParams.get('registered') === '1') {
    toast('Registration successful! Please log in.');
    const redir = urlParams.get('redirect');
    history.replaceState(null, '', redir ? `auth.html?redirect=${encodeURIComponent(redir)}` : 'auth.html');
  } else if (urlParams.get('redirect')) {
    const redirTarget = urlParams.get('redirect');
    const msg = (redirTarget === 'seller.html' || redirTarget === 'admin.html')
      ? 'Please sign in with your account to continue'
      : 'Please login to continue placing your order';
    toast(msg, 'warning');
  }
  if (new URLSearchParams(location.search).get('tab') === 'register' || new URLSearchParams(location.search).get('reg') === '1') {
    const regTabBtn = document.querySelector('button[data-bs-target="#t-reg"]');
    if (regTabBtn) bootstrap.Tab.getOrCreateInstance(regTabBtn).show();
  }

  // Register State -> District -> Auto Pincode
  const rState = document.getElementById('rstate');
  const rCity = document.getElementById('rcity');
  const rPin = document.getElementById('rz');
  if (rState && rCity) {
    rState.addEventListener('change', () => {
      const list = STATES_DISTRICTS[rState.value] || [];
      rCity.innerHTML = '<option value="">Select District</option>' +
        list.map(ct => `<option value="${ct}">${ct}</option>`).join('');
      if (rPin) rPin.value = '';
    });
    rCity.addEventListener('change', () => {
      if (rPin && typeof getDistrictPincode === 'function') {
        rPin.value = getDistrictPincode(rState.value, rCity.value);
        rPin.classList.remove('is-invalid');
      }
    });
  }

  // Password Reveal / Hide Toggles
  $$('[data-toggle-pw]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      const targetId = btn.dataset.togglePw;
      const input = document.getElementById(targetId);
      if (!input) return;
      const isPw = input.type === 'password';
      input.type = isPw ? 'text' : 'password';
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = isPw ? 'bi bi-eye-slash fs-5 text-success' : 'bi bi-eye fs-5 text-secondary';
      }
    });
  });

  // Switch tabs reliably when clicking links and reset checkboxes
  document.addEventListener('click', e => {
    const sw = e.target.closest('[data-switch-tab]');
    if (sw) {
      e.preventDefault();
      const targetId = sw.dataset.switchTab;
      const btn = document.querySelector(`button[data-bs-target="#${targetId}"]`);
      if (btn) {
        bootstrap.Tab.getOrCreateInstance(btn).show();
      }
      const al = document.getElementById('auth-agree-login');
      if (al) { al.checked = false; al.classList.remove('is-invalid'); }
      const ar = document.getElementById('auth-agree');
      if (ar) { ar.checked = false; ar.classList.remove('is-invalid'); }
    }
  });
};
