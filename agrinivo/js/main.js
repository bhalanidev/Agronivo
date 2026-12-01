/* Bootstraps each page: mounts navbar/footer, page content, and global event handlers */
const page = document.body.dataset.page;
const isDash = page === 'seller' || page === 'admin';
const isGateway = page === 'payment' || page === 'auth';

$('#app').innerHTML =
  (isDash || isGateway ? '' : navbar(page)) +
  `<main>${Pages[page]()}</main>` +
  (isDash || isGateway ? '' : footer());

if (Init[page]) {
  Init[page]();
}
save();

if (!isDash && isLoggedIn() && typeof syncUserCartWishFromDB === 'function') {
  syncUserCartWishFromDB().then((changed) => {
    if (changed && ['index', 'shop', 'product', 'cart', 'checkout', 'payment'].includes(page)) {
      const mainEl = document.querySelector('#app main');
      if (mainEl) {
        mainEl.innerHTML = Pages[page]();
        if (Init[page]) Init[page]();
        save();
      }
    }
  });
}

// Sync live approved products from PostgreSQL so Seller/Admin changes appear immediately on Storefront
if (!isDash && ['index', 'shop', 'categories', 'product', 'cart', 'checkout', 'payment'].includes(page)) {
  fetch('/api/products?limit=200')
    .then(r => (r.ok ? r.json() : null))
    .then(rows => {
      if (!Array.isArray(rows) || !rows.length) return;
      const emojiMap = {
        Seeds: '🌱',
        Fertilizers: '🧪',
        Pesticides: '🌿',
        'Farming Tools': '🛠️',
        Irrigation: '💧',
        'Organic Products': '🪴',
        Gardening: '🌻',
        'Planting Materials': '🌳'
      };
      const oldSig = JSON.stringify(P.map(x => [x.id, x.n, x.c, x.p, x.m, x.k, x.img]));
      P = rows.map(r => {
        const prev = P.find(x => x.id === r.id);
        return {
          id: r.id,
          n: r.name,
          c: r.category_name || 'Seeds',
          e: prev?.e || emojiMap[r.category_name] || '🌾',
          p: r.discount_price,
          m: r.price,
          r: prev?.r || 4.6,
          k: r.stock,
          h: prev?.h || 90,
          pk: r.unit || '1 unit',
          img: r.image_main || `assets/images/products/${r.id}.jpg`,
          d: r.description || ''
        };
      });
      const newSig = JSON.stringify(P.map(x => [x.id, x.n, x.c, x.p, x.m, x.k, x.img]));
      if (oldSig !== newSig) {
        const mainEl = document.querySelector('#app main');
        if (mainEl) {
          mainEl.innerHTML = Pages[page]();
          if (Init[page]) Init[page]();
          save();
        }
      }
    })
    .catch(() => {});
}

const qtyOf = () => +$('#pq').textContent;
const pid = () => +$('[data-id]').dataset.id;

document.addEventListener('click', (e) => {
  const fbBtn = e.target.closest('[data-open-feedback]');
  if (fbBtn) {
    e.preventDefault();
    modal(
      'Share Your Feedback 🌾',
      `<div class="p-1">
        <p class="text-secondary small mb-3">Your feedback helps us make AgriNivo better for thousands of farmers across India.</p>
        <div class="mb-3">
          <label class="form-label small fw-semibold text-muted mb-1">How would you rate your overall experience?</label>
          <div class="d-flex align-items-center gap-2 fs-3 text-warning mb-1" id="site-fb-stars" style="cursor:pointer;">
            <i class="bi bi-star-fill star-interactive" data-fb-star="1"></i>
            <i class="bi bi-star-fill star-interactive" data-fb-star="2"></i>
            <i class="bi bi-star-fill star-interactive" data-fb-star="3"></i>
            <i class="bi bi-star-fill star-interactive" data-fb-star="4"></i>
            <i class="bi bi-star-fill star-interactive" data-fb-star="5"></i>
            <span class="fs-6 fw-bold text-dark ms-1" id="site-fb-star-text">5.0 - Excellent</span>
          </div>
        </div>
        <div class="mb-3">
          <label class="form-label small fw-semibold text-muted mb-1" for="site-fb-category">Feedback Topic</label>
          <select class="form-select form-select-sm" id="site-fb-category">
            <option>Overall Shopping Experience</option>
            <option>Product Variety & Pricing</option>
            <option>Delivery Speed & Packaging</option>
            <option>Payments & Checkout</option>
            <option>Suggestion / Feature Request</option>
          </select>
        </div>
        <div class="mb-3">
          <label class="form-label small fw-semibold text-muted mb-1" for="site-fb-comment">Your Comments / Suggestions</label>
          <textarea class="form-control form-control-sm" id="site-fb-comment" rows="3" placeholder="Tell us what you loved or what we could improve..."></textarea>
        </div>
        <div class="mb-3">
          <label class="form-label small fw-semibold text-muted mb-1" for="site-fb-name">Your Name (Optional)</label>
          <input type="text" class="form-control form-control-sm" id="site-fb-name" placeholder="e.g. Ramesh Patel" value="Dev Bhalani">
        </div>
        <button class="btn btn-success w-100 rounded-pill py-2 fw-bold" id="btn-submit-site-feedback" type="button">
          Submit Feedback
        </button>
      </div>`
    );

    let fbRating = 5;
    const starLabels = {
      1: '1.0 - Poor',
      2: '2.0 - Fair',
      3: '3.0 - Good',
      4: '4.0 - Very Good',
      5: '5.0 - Excellent'
    };
    const starBox = $('#site-fb-stars');
    if (starBox) {
      const stars = $$('.star-interactive', starBox);
      stars.forEach((s) => {
        s.addEventListener('click', () => {
          fbRating = +s.dataset.fbStar;
          stars.forEach((si) => {
            si.className =
              +si.dataset.fbStar <= fbRating
                ? 'bi bi-star-fill star-interactive'
                : 'bi bi-star star-interactive text-muted';
          });
          const textEl = $('#site-fb-star-text');
          if (textEl) textEl.textContent = starLabels[fbRating];
        });
      });
    }

    $('#btn-submit-site-feedback')?.addEventListener('click', () => {
      const cat = $('#site-fb-category')?.value;
      const comment = $('#site-fb-comment')?.value.trim();
      const name = $('#site-fb-name')?.value.trim() || 'Valued Farmer';

      if (!comment) {
        toast('Please enter a brief comment or suggestion', 'danger');
        $('#site-fb-comment')?.focus();
        return;
      }

      const fbData = Store.get('agri_site_feedback', []);
      fbData.push({
        name,
        category: cat,
        rating: fbRating,
        comment,
        date: new Date().toISOString()
      });
      Store.set('agri_site_feedback', fbData);

      const m = bootstrap.Modal.getInstance($('#modal-root .modal'));
      if (m) m.hide();
      toast('Thank you for your valuable feedback! We appreciate your support.', 'success');
    });
    return;
  }

  const checkoutLink = e.target.closest('a[href="checkout.html"]');
  if (checkoutLink && !isLoggedIn()) {
    e.preventDefault();
    toast('Please login first to place your order', 'warning');
    setTimeout(() => { location.href = 'auth.html?redirect=checkout.html'; }, 700);
    return;
  }

  const t = e.target.closest(
    '[data-add],[data-wish],[data-demo],[data-sub],[data-contact-submit],[data-inc],[data-dec],[data-rm],[data-q],[data-add-q],[data-buy],[data-pwish],[data-thumb],[data-place],[data-login],[data-register],[data-forgot],[data-logout]'
  );
  if (!t) return;
  const d = t.dataset;

  if (d.add != null) {
    addToCart(+d.add);
  } else if (d.wish != null) {
    const on = toggleWish(+d.wish);
    t.innerHTML = `<i class="bi ${on ? 'bi-heart-fill text-danger' : 'bi-heart'}"></i>`;
    const isWishPage = new URLSearchParams(location.search).get('wish') === '1';
    if (!on && isWishPage) {
      const col = t.closest('.col');
      if (col) {
        col.style.transition = 'all 0.28s ease';
        col.style.opacity = '0';
        col.style.transform = 'scale(0.88)';
        setTimeout(() => {
          col.remove();
          const gridEl = $('#grid');
          const remainingCols = gridEl ? $$('.col', gridEl) : [];
          const countEl = $('#count');
          if (countEl) {
            countEl.textContent = `${remainingCols.length} product${remainingCols.length === 1 ? '' : 's'}`;
          }
          if (gridEl && remainingCols.length === 0) {
            gridEl.innerHTML = `<div class="row w-100 justify-content-center">${emptyState(
              'bi-heart',
              'Your Wishlist is Empty',
              'You have no items in your wishlist. Explore our products and add what you love!',
              '<a class="btn btn-primary rounded-pill px-4 mt-2" href="shop.html">Explore Products</a>'
            )}</div>`;
          }
        }, 260);
      }
    }
  } else if (d.demo != null) {
    if (d.demo !== 'Logout') {
      e.preventDefault();
      if (d.demo !== 'Dashboard') {
        toast(d.demo + ' is not part of this demo', 'warning');
      }
    }
  } else if (d.sub != null) {
    if (validate(['nl'])) {
      toast('Subscribed! Check your inbox.');
      $('#nl').value = '';
    }
  } else if (d.contactSubmit != null) {
    if (validate(['contact-name', 'contact-email', 'contact-subject', 'contact-message'])) {
      const btn = e.target.closest('[data-contact-submit]');
      if (btn) btn.disabled = true;
      apiFetch('/contact', {
        method: 'POST',
        body: JSON.stringify({
          name: $('#contact-name').value.trim(),
          email: $('#contact-email').value.trim(),
          subject: $('#contact-subject').value.trim(),
          message: $('#contact-message').value.trim()
        })
      })
        .then((res) => {
          toast(res.message || 'Message sent successfully!', 'success');
          ['contact-name', 'contact-email', 'contact-subject', 'contact-message'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.value = '';
          });
          if (typeof Init.contact === 'function') Init.contact();
        })
        .catch((err) => toast(err.message || 'Failed to send message', 'danger'))
        .finally(() => {
          if (btn) btn.disabled = false;
        });
    } else {
      toast('Please fix the highlighted fields', 'danger');
    }
  } else if (d.inc != null || d.dec != null) {
    const prodId = +(d.inc ?? d.dec);
    const x = cart.find((c) => c.id == prodId);
    if (x) {
      x.q = Math.max(1, x.q + (d.inc != null ? 1 : -1));
      save();
      rerender();
      if (sessionStorage.getItem('agrinivo_token')) {
        apiFetch('/cart')
          .then((items) => {
            const found = items.find((i) => i.product_id == prodId);
            if (found) {
              return apiFetch(`/cart/update/${found.id}`, {
                method: 'PUT',
                body: JSON.stringify({ quantity: x.q })
              });
            }
          })
          .catch(() => {});
      }
    }
  } else if (d.rm != null) {
    const prodId = +d.rm;
    cart = cart.filter((c) => c.id != prodId);
    save();
    toast('Item removed from cart');
    rerender();
    if (sessionStorage.getItem('agrinivo_token')) {
      apiFetch('/cart')
        .then((items) => {
          const found = items.find((i) => i.product_id == prodId);
          if (found) return apiFetch(`/cart/remove/${found.id}`, { method: 'DELETE' });
        })
        .catch(() => {});
    }
  } else if (d.q != null) {
    $('#pq').textContent = Math.min(+$('[data-stock]').dataset.stock, Math.max(1, qtyOf() + +d.q));
  } else if (d.addQ != null) {
    addToCart(pid(), qtyOf());
  } else if (d.buy != null) {
    addToCart(pid(), qtyOf());
    if (!isLoggedIn()) {
      toast('Please login first to place your order', 'warning');
      setTimeout(() => { location.href = 'auth.html?redirect=checkout.html'; }, 700);
    } else {
      location.href = 'checkout.html';
    }
  } else if (d.pwish != null) {
    const on = toggleWish(pid());
    t.innerHTML = `<i class="bi ${on ? 'bi-heart-fill' : 'bi-heart'}"></i> Wishlist`;
  } else if (d.thumb != null) {
    $('#main-img .tile').firstChild.nodeValue = d.thumb;
  } else if (d.place != null) {
    if (!isLoggedIn()) {
      toast('Please login first to place your order', 'warning');
      setTimeout(() => { location.href = 'auth.html?redirect=checkout.html'; }, 700);
      return;
    }
    if (!cart.length) return toast('Your cart is empty', 'danger');
    if (!validate(['n', 'm', 'e', 'a', 'c', 's', 'z'])) {
      return toast('Please fix the highlighted fields', 'danger');
    }

    t.disabled = true;
    t.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Processing Secure Payment…';

    setTimeout(() => {
      if (!$('#alt-address')?.checked) {
        Store.set('agri_profile', {
          name: $('#n').value.trim(),
          email: $('#e').value.trim(),
          mobile: $('#m').value.trim(),
          address: $('#a').value.trim(),
          city: $('#c').value.trim(),
          state: $('#s').value,
          pincode: $('#z').value.trim()
        });
      }
      cart = [];
      save();
      modal(
        'Payment Successful! 🎉',
        `<div class="text-center py-2"><i class="bi bi-patch-check-fill text-success display-3 mb-2"></i><h4 class="fw-bold mt-2 text-dark">Payment Verified &amp; Order Placed</h4><p class="text-secondary small mb-2">Transaction ID: <b class="text-dark">TXN_${Math.random().toString(36).substring(2, 10).toUpperCase()}</b></p><p class="text-muted small">Thank you! Your order <b>#AGN-${10000 + Math.floor(Math.random() * 90000)}</b> is confirmed. An invoice and tracking link have been sent to your mobile and email.</p><a class="btn btn-primary rounded-pill px-4 mt-2" href="shop.html">Continue Shopping</a></div>`
      );
    }, 900);
  } else if (d.login != null) {
    const agreeLogin = $('#auth-agree-login') || $('#auth-remember');
    if (agreeLogin && !agreeLogin.checked) {
      agreeLogin.classList.add('is-invalid');
      return toast("Please agree to AgriNivo's Terms to sign in", 'danger');
    }
    agreeLogin?.classList.remove('is-invalid');

    if (validate(['li', 'lp'])) {
      const email = $('#li').value.trim();
      const password = $('#lp').value;
      const loginBtn = e.target.closest('[data-login]');
      if (loginBtn) loginBtn.disabled = true;

      fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.detail || 'Invalid email or password');
          return data;
        })
        .then((data) => {
          sessionStorage.setItem('agrinivo_token', data.access_token);
          sessionStorage.setItem('agrinivo_user', JSON.stringify(data.user));
          Store.set('agri_user', {
            loggedIn: true,
            user: data.user.email,
            name: data.user.full_name,
            role: data.user.role
          });
          if (data.user.default_address) {
            const da = data.user.default_address;
            Store.set('agri_profile', {
              name: da.full_name || data.user.full_name,
              email: data.user.email,
              mobile: da.phone || data.user.phone || '',
              address: da.street_address || '',
              city: da.city || '',
              state: da.state || '',
              pincode: da.pincode || ''
            });
          } else {
            Store.set('agri_profile', {
              name: data.user.full_name,
              email: data.user.email,
              mobile: data.user.phone || ''
            });
          }
          toast(`Welcome back, ${data.user.full_name}!`);
          const redirect = new URLSearchParams(location.search).get('redirect');
          let target = 'index.html';
          if (data.user.role === 'admin') {
            target = 'admin.html';
          } else if (data.user.role === 'seller') {
            target = 'seller.html';
          } else if (redirect && /^[a-zA-Z0-9_-]+\.html$/.test(redirect)) {
            target = redirect;
          }
          setTimeout(() => (location.href = target), 600);
        })
        .catch((err) => {
          toast(err.message || 'Login failed', 'danger');
        })
        .finally(() => {
          if (loginBtn) loginBtn.disabled = false;
        });
    } else {
      toast('Please fix the highlighted fields', 'danger');
    }
  } else if (d.register != null) {
    const agreeReg = $('#auth-agree');
    if (agreeReg && !agreeReg.checked) {
      agreeReg.classList.add('is-invalid');
      return toast("Please agree to AgriNivo's Terms & Privacy Policy to register", 'danger');
    }
    agreeReg?.classList.remove('is-invalid');

    if (validate(['rn', 're', 'rm', 'rp', 'rc', 'ra', 'rcity', 'rstate', 'rz'])) {
      const full_name = $('#rn').value.trim();
      const email = $('#re').value.trim();
      const phone = $('#rm').value.trim();
      const password = $('#rp').value;
      const role = $('#reg-role')?.value || 'user';
      const street_address = $('#ra').value.trim();
      const city = $('#rcity').value.trim();
      const state = $('#rstate').value.trim();
      const pincode = $('#rz').value.trim();
      const regBtn = e.target.closest('[data-register]');
      if (regBtn) regBtn.disabled = true;

      fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name, email, phone, password, role, street_address, city, state, pincode })
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.detail || 'Registration failed');
          return data;
        })
        .then(() => {
          const cur = Store.get('agri_profile', {});
          Store.set('agri_profile', {
            ...cur,
            name: full_name,
            email,
            mobile: phone,
            address: street_address,
            city,
            state,
            pincode
          });
          const redirect = new URLSearchParams(location.search).get('redirect');
          const nextUrl = redirect ? `auth.html?registered=1&redirect=${encodeURIComponent(redirect)}` : 'auth.html?registered=1';
          location.href = nextUrl;
        })
        .catch((err) => {
          toast(err.message || 'Registration failed', 'danger');
        })
        .finally(() => {
          if (regBtn) regBtn.disabled = false;
        });
    } else {
      toast('Please fix the highlighted fields', 'danger');
    }
  } else if (d.logout != null) {
    sessionStorage.clear();
    localStorage.removeItem('agri_cart');
    localStorage.removeItem('agri_wish');
    localStorage.removeItem('agri_profile');
    Store.set('agri_user', null);
    cart = [];
    wish = new Set();
    toast('Logged out successfully');
    setTimeout(() => location.reload(), 600);
  } else if (d.forgot != null) {
    e.preventDefault();
    toast('If the account exists, a reset link is on its way.');
  }
});

document.addEventListener('change', (e) => {
  if (e.target.matches('#auth-agree, #auth-agree-login, #auth-remember')) {
    if (e.target.checked) e.target.classList.remove('is-invalid');
  }
});
