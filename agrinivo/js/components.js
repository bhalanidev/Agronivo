const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const inr = (n) => '₹' + n.toLocaleString('en-IN');

const Store = {
  get(k, d) {
    try {
      const v = JSON.parse(localStorage.getItem(k));
      return v == null ? d : v;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  }
};

const isLoggedIn = () => Boolean(sessionStorage.getItem('agrinivo_token'));

async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = sessionStorage.getItem('agrinivo_token');
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch('/api' + path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    sessionStorage.removeItem('agrinivo_token');
    sessionStorage.removeItem('agrinivo_user');
    Store.set('agri_user', null);
  }
  if (!res.ok) throw new Error(data.detail || 'Request failed');
  return data;
}

const getUserStorageKey = () => {
  try {
    const u = JSON.parse(sessionStorage.getItem('agrinivo_user') || 'null');
    return u && u.id ? `u_${u.id}` : 'guest';
  } catch {
    return 'guest';
  }
};

const SessionStore = {
  get(k, d) {
    try {
      const v = JSON.parse(sessionStorage.getItem(k));
      return v == null ? d : v;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      sessionStorage.setItem(k, JSON.stringify(v));
    } catch {}
  }
};

// Clear legacy shared localStorage cart/wish so different users never share data
try {
  localStorage.removeItem('agri_cart');
  localStorage.removeItem('agri_wish');
} catch {}

const _ukey = getUserStorageKey();
let cart = SessionStore.get(`agri_cart_${_ukey}`, []).filter((c) => c && c.id != 13 && P.some((p) => p.id == c.id));
let wish = new Set(SessionStore.get(`agri_wish_${_ukey}`, []));
SessionStore.set(`agri_cart_${_ukey}`, cart);

const pr = (id) => P.find((p) => p.id == id);
const dis = (p) => Math.round((1 - p.p / p.m) * 100);
const stars = (r) =>
  `<span class="stars" aria-label="Rated ${r} out of 5">${'★'.repeat(Math.round(r))}${'☆'.repeat(5 - Math.round(r))}</span>`;

const tot = () => {
  let s = 0,
    d = 0,
    n = 0;
  cart.forEach((c) => {
    const p = pr(c.id);
    if (!p) return;
    s += p.m * c.q;
    d += (p.m - p.p) * c.q;
    n += c.q;
  });
  const dl = n && s - d < 499 ? 49 : 0;
  return { s, d, n, dl, t: s - d + dl };
};

function save() {
  const k = getUserStorageKey();
  SessionStore.set(`agri_cart_${k}`, cart);
  SessionStore.set(`agri_wish_${k}`, [...wish]);
  const t = tot();
  $$('[data-cart]').forEach((b) => {
    b.textContent = t.n;
    b.hidden = !t.n;
  });
  $$('[data-wishcount]').forEach((b) => {
    b.textContent = wish.size;
    b.hidden = !wish.size;
  });
}

async function syncUserCartWishFromDB() {
  if (!isLoggedIn()) return false;
  try {
    const [dbCart, dbWish] = await Promise.all([
      apiFetch('/cart'),
      apiFetch('/wishlist')
    ]);
    const nextCart = (dbCart || []).map((i) => ({ id: i.product_id, q: i.quantity }));
    const nextWish = (dbWish || []).map((w) => w.id);
    const changed =
      JSON.stringify(cart) !== JSON.stringify(nextCart) ||
      JSON.stringify([...wish].sort()) !== JSON.stringify([...nextWish].sort());
    cart = nextCart;
    wish = new Set(nextWish);
    save();
    return changed;
  } catch (err) {
    console.warn('User cart/wish sync:', err.message);
    return false;
  }
}

function addToCart(id, q = 1) {
  const x = cart.find((c) => c.id == id);
  x ? (x.q += q) : cart.push({ id, q });
  save();
  toast(`${pr(id).n} added to cart`);
  if (sessionStorage.getItem('agrinivo_token')) {
    apiFetch('/cart/add', {
      method: 'POST',
      body: JSON.stringify({ product_id: +id, quantity: +q })
    }).catch((err) => console.warn('Cart sync:', err.message));
  }
}

function toggleWish(id) {
  wish.has(id) ? wish.delete(id) : wish.add(id);
  save();
  toast(wish.has(id) ? 'Saved to wishlist' : 'Removed from wishlist');
  if (sessionStorage.getItem('agrinivo_token')) {
    apiFetch('/wishlist/toggle/' + id, { method: 'POST' }).catch((err) => console.warn('Wishlist sync:', err.message));
  }
  return wish.has(id);
}

/* Alerts & modals */
function toast(m, t = 'primary') {
  const e = document.createElement('div');
  e.className = `toast align-items-center text-bg-${t} border-0`;
  e.setAttribute('role', 'alert');
  e.innerHTML = `<div class="d-flex"><div class="toast-body">${m}</div><button class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>`;
  $('#toasts').append(e);
  new bootstrap.Toast(e, { delay: 2800 }).show();
  e.addEventListener('hidden.bs.toast', () => e.remove());
}

function modal(title, body) {
  const r = $('#modal-root');
  r.innerHTML = `<div class="modal fade" tabindex="-1"><div class="modal-dialog modal-dialog-centered"><div class="modal-content card-soft"><div class="modal-header"><h2 class="modal-title h5">${title}</h2><button class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div><div class="modal-body">${body}</div></div></div></div>`;
  new bootstrap.Modal(r.firstElementChild).show();
}

/* Forms */
const field = (id, label, type = 'text', rule = 'req', col = '', ph = '') =>
  `<div class="mb-3 ${col}"><label class="form-label" for="${id}">${label}</label><input class="form-control" id="${id}" type="${type}" data-rule="${rule}" placeholder="${ph}"><div class="invalid-feedback"></div></div>`;

function validate(ids) {
  let ok = true;
  ids.forEach((id) => {
    const e = document.getElementById(id);
    if (!e) return;
    const v = e.value.trim(),
      r = e.dataset.rule;
    let m = '';
    if (!v) m = 'This field is required';
    else if (r == 'email' && !/^\S+@\S+\.\S+$/.test(v)) m = 'Enter a valid email, like name@example.com';
    else if (r == 'tel' && !/^[6-9]\d{9}$/.test(v)) m = 'Enter a valid 10-digit mobile number';
    else if (r == 'pin' && !/^\d{6}$/.test(v)) m = 'Enter a valid 6-digit pincode';
    else if (r == 'pw' && v.length < 6) m = 'Use at least 6 characters';
    else if (r == 'match' && v !== $('#rp')?.value) m = 'Passwords do not match';

    e.classList.toggle('is-invalid', !!m);
    const fb =
      e.parentElement?.querySelector('.invalid-feedback') ||
      (e.nextElementSibling?.classList.contains('invalid-feedback') ? e.nextElementSibling : null);
    if (fb) fb.textContent = m;
    else if (e.nextElementSibling) e.nextElementSibling.textContent = m;
    if (m) ok = false;
  });
  return ok;
}

const emptyState = (icon, title, text, btn = '') =>
  `<div class="col-12 text-center py-5 text-muted"><i class="bi ${icon} display-3"></i><h2 class="h5 mt-3 text-body">${title}</h2><p>${text}</p>${btn}</div>`;

/* Navbar & footer */
const navbar = (a) =>
  `<div class="topbar text-center py-2">🌱 Quality Agriculture Products | Trusted Sellers | Fast Delivery</div>
<nav class="navbar navbar-expand-lg bg-white sticky-top border-bottom">
  <div class="container">
    <a class="navbar-brand brand fw-bold text-primary fs-4" href="index.html">
      <i class="bi bi-flower2"></i> Agri<span class="text-dark">Nivo</span>
    </a>
    <div class="d-flex order-lg-3 align-items-center gap-3">
      <a class="text-dark" href="shop.html?focus=1" aria-label="Search"><i class="bi bi-search"></i></a>
      <a class="text-dark position-relative" href="shop.html?wish=1" aria-label="Wishlist">
        <i class="bi bi-heart"></i>
        <span class="badge rounded-pill text-bg-warning position-absolute top-0 start-100 translate-middle" data-wishcount hidden></span>
      </a>
      <a class="text-dark position-relative" href="cart.html" aria-label="Cart">
        <i class="bi bi-cart3"></i>
        <span class="badge rounded-pill text-bg-warning position-absolute top-0 start-100 translate-middle" data-cart hidden></span>
      </a>
      ${isLoggedIn()
        ? `<button type="button" class="btn btn-outline-primary btn-sm rounded-pill px-3" data-logout><i class="bi bi-box-arrow-right me-1"></i>Logout</button>`
        : `<a class="btn btn-primary btn-sm rounded-pill px-3" href="auth.html">Login / Register</a>`
      }
      <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nv" aria-label="Menu">
        <span class="navbar-toggler-icon"></span>
      </button>
    </div>
    <div class="collapse navbar-collapse" id="nv">
      <ul class="navbar-nav mx-lg-auto">
        ${[
          ['Home', 'index.html', 'index'],
          ['Shop', 'shop.html', 'shop'],
          ['Categories', 'categories.html', 'categories'],
          ['About Us', 'about.html', 'about'],
          ['Contact Us', 'contact.html', 'contact']
        ]
          .map(
            (l) =>
              `<li class="nav-item"><a class="nav-link ${l[2] == a ? 'active fw-bold text-primary' : ''}" href="${l[1]}">${l[0]}</a></li>`
          )
          .join('')}
      </ul>
    </div>
  </div>
</nav>`;

const footer = () =>
  `<footer class="site-footer pt-5 pb-3 mt-5">
  <div class="container">
    <div class="row g-4">
      <div class="col-lg-4">
        <a class="brand fs-4 fw-bold text-white" href="index.html"><i class="bi bi-flower2"></i> AgriNivo</a>
        <p class="mt-2">AgriNivo connects farmers and customers with quality seeds, fertilizers, tools and farm supplies from verified sellers across India.</p>
        <div class="d-flex gap-2">
          ${[
            ['facebook', '#1877F2'],
            ['twitter-x', '#000000'],
            ['instagram', '#E4405F'],
            ['youtube', '#FF0000']
          ]
            .map(
              ([i, c]) =>
                `<a class="icon-circle" style="width:38px;height:38px;font-size:1rem;color:${c};transition:none;" href="#" aria-label="${i}"><i class="bi bi-${i}"></i></a>`
            )
            .join('')}
        </div>
      </div>
      <div class="col-6 col-lg-2">
        <h5>Quick Links</h5>
        <ul class="list-unstyled">
          <li><a href="index.html">Home</a></li>
          <li><a href="shop.html">Shop</a></li>
          <li><a href="about.html">About Us</a></li>
          <li><a href="contact.html">Contact Us</a></li>
        </ul>
      </div>
      <div class="col-6 col-lg-2">
        <h5>Categories</h5>
        <ul class="list-unstyled">
          ${CATS.slice(0, 5)
            .map((c) => `<li><a href="shop.html?cat=${encodeURIComponent(c.n)}">${c.n}</a></li>`)
            .join('')}
        </ul>
      </div>
      <div class="col-6 col-lg-2">
        <h5>Support</h5>
        <ul class="list-unstyled">
          <li><a href="contact.html">Help Center</a></li>
          <li><a href="contact.html">Shipping &amp; Returns</a></li>
          <li><a href="cart.html">Track Order</a></li>
          <li><a href="contact.html">FAQs</a></li>
          <li><a href="#" data-open-feedback>Feedback &amp; Suggestions</a></li>
        </ul>
      </div>
      <div class="col-6 col-lg-2">
        <h5>Contact</h5>
        <p class="small">
          📍 Agri Hub, Ahmedabad, Gujarat 380015<br>
          📞 +91 78598 99943<br>
          ✉️ agrinivo@gmail.in
        </p>
        <a href="contact.html">Contact Us</a>
      </div>
    </div>
    <hr class="border-secondary">
    <div class="d-flex justify-content-between flex-wrap gap-2 small">
      <span>© 2026 AgriNivo. All rights reserved.</span>
      <span>
        <a class="me-3" href="#">Privacy Policy</a>
        <a href="#">Terms &amp; Conditions</a>
      </span>
    </div>
  </div>
  <button class="floating-feedback-btn shadow" type="button" data-open-feedback aria-label="Share Feedback">
    <i class="bi bi-chat-square-heart-fill text-warning"></i> Feedback
  </button>
</footer>`;

/* Cards */
const tile = (p, c = '') =>
  `<div class="tile position-relative ${c}" style="--h:${p.h}">${p.e}<img src="${p.img || `assets/images/products/${p.id}.jpg`}" alt="${p.n}" loading="lazy" decoding="async" onerror="this.remove()"></div>`;

const productCard = (p) =>
  `<div class="col">
  <article class="card card-soft hover-lift h-100 position-relative">
    <a href="product.html?id=${p.id}" aria-label="${p.n}">${tile(p)}</a>
    <span class="badge text-bg-warning position-absolute top-0 start-0 m-2">${dis(p)}% OFF</span>
    <button class="btn btn-light rounded-circle position-absolute top-0 end-0 m-2 shadow-sm" data-wish="${p.id}" aria-label="Toggle wishlist">
      <i class="bi ${wish.has(p.id) ? 'bi-heart-fill text-danger' : 'bi-heart'}"></i>
    </button>
    <div class="card-body d-flex flex-column">
      <small class="text-muted">${p.c}</small>
      <h3 class="h6 mt-1"><a class="text-body text-decoration-none" href="product.html?id=${p.id}">${p.n}</a></h3>
      <div>${stars(p.r)} <small>${p.r}</small></div>
      <div class="my-2"><b class="fs-5">${inr(p.p)}</b> <s class="text-muted small">${inr(p.m)}</s></div>
      <button class="btn btn-primary btn-sm rounded-pill mt-auto" data-add="${p.id}"><i class="bi bi-cart-plus"></i> Add to Cart</button>
    </div>
  </article>
</div>`;

const categoryCard = (c) =>
  `<div class="col">
  <a class="card card-soft hover-lift text-center text-decoration-none text-body h-100 p-4" href="shop.html?cat=${encodeURIComponent(c.n)}">
    <span class="icon-circle ${c.cls || ''} mx-auto mb-3" style="width:58px;height:58px;font-size:1.45rem">
      <i class="bi ${c.i}"></i>
    </span>
    <h3 class="h6">${c.n}</h3>
    <span class="btn btn-outline-primary btn-sm rounded-pill mt-auto">Explore</span>
  </a>
</div>`;

const grid = (h) => `<div class="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">${h}</div>`;
