/**
 * AgriNivo Admin Panel - Connected to FastAPI + PostgreSQL
 */

let farmers = [];
let customers = [];
let allUsers = [];
let categories = [];
let subcategories = [];
let products = [];
let orders = [];
let payments = [];
let reviews = [];
let commissionsData = { commission_rate_percent: 10, total_commission: 0, by_seller: [] };
let editingProductId = null;

async function authFetch(url, options = {}) {
  const token = sessionStorage.getItem('agrinivo_token');
  if (!token) {
    location.href = 'auth.html?redirect=admin.html';
    throw new Error('Unauthorized');
  }
  const headers = { ...(options.headers || {}), Authorization: 'Bearer ' + token };
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, { ...options, headers });
  if (res.status === 401 || res.status === 403) {
    sessionStorage.removeItem('agrinivo_token');
    sessionStorage.removeItem('agrinivo_user');
    location.href = 'auth.html?redirect=admin.html';
    throw new Error('Session expired');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.detail || 'Request failed');
  return data;
}

async function loadAdminData() {
  try {
    const [stats, usersList, catsList, prodsList, ordersList, paymentsList, commRes] = await Promise.all([
      authFetch('/api/admin/stats'),
      authFetch('/api/admin/users'),
      fetch('/api/categories').then(r => r.json()),
      authFetch('/api/admin/products'),
      authFetch('/api/admin/orders'),
      authFetch('/api/admin/payments'),
      authFetch('/api/admin/commissions'),
    ]);
    commissionsData = commRes || { commission_rate_percent: 10, total_commission: 0, by_seller: [] };

    allUsers = usersList || [];
    farmers = allUsers
      .filter(u => u.role === 'seller')
      .map(u => ({
        id: u.id,
        name: u.full_name,
        mobile: u.phone || '—',
        email: u.email,
        location: u.store_name || 'Seller',
        role: u.role,
        orders: 0,
        status: u.is_active ? 'Active' : 'Inactive',
      }));
    customers = allUsers
      .filter(u => u.role === 'user')
      .map(u => ({
        id: u.id,
        name: u.full_name,
        mobile: u.phone || '—',
        email: u.email,
        role: u.role,
        orders: 0,
        spent: '—',
        status: u.is_active ? 'Active' : 'Inactive',
      }));

    categories = (catsList || []).map(c => ({
      id: c.id,
      icon: '🌱',
      name: c.name,
      desc: c.description || '',
      products: (prodsList || []).filter(p => p.category_id === c.id).length,
      status: 'Active',
    }));

    products = (prodsList || []).map(p => ({
      id: p.id,
      seller_id: p.seller_id,
      seller_name: p.seller_name || 'Seller #' + p.seller_id,
      category_id: p.category_id,
      category: p.category_name || 'General',
      name: p.name,
      description: p.description || '',
      price: p.discount_price,
      mrp: p.price,
      stock: p.stock,
      unit: p.unit || 'kg',
      rating: 4.7,
      is_approved: p.is_approved,
      status: p.is_approved ? 'Active' : 'Pending',
      img: p.image_main || 'assets/images/products/1.jpg',
    }));

    orders = (ordersList || []).map(o => ({
      id: o.id,
      order_number: o.order_number,
      customer: o.customer,
      items: `${o.items_count} item(s)`,
      amount: '₹' + Number(o.total_amount || 0).toLocaleString('en-IN'),
      payment: o.payment_status || 'Pending',
      status: o.order_status || 'Pending',
      date: o.created_at ? new Date(o.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
    }));

    payments = (paymentsList || []).map(p => ({
      pid: p.pid || ('PAY-' + p.id),
      oid: p.oid,
      customer: p.customer,
      amount: '₹' + Number(p.amount || 0).toLocaleString('en-IN'),
      method: p.method || 'UPI',
      txn: p.txn || '—',
      status: p.status || 'Pending',
      date: p.paid_at ? new Date(p.paid_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
    }));

    // Update Dashboard KPI cards
    const statVals = document.querySelectorAll('#page-dashboard .stat-val');
    if (statVals.length >= 5) {
      statVals[0].textContent = stats.total_sellers ?? farmers.length;
      statVals[1].textContent = stats.total_users ?? customers.length;
      statVals[2].textContent = stats.total_products ?? products.length;
      statVals[3].textContent = stats.total_orders ?? orders.length;
      statVals[4].textContent = '₹' + Number(stats.platform_revenue || 0).toLocaleString('en-IN');
    }

    populateCategoryDropdowns();
    renderFarmers();
    renderCustomers();
    renderCategories();
    renderProducts();
    renderOrders();
    renderPayments();
    updateCommissionChartAndSummary();
  } catch (err) {
    console.error('Admin load error:', err);
    toast(err.message || 'Failed to load admin data', 'error');
  }
}

// =========================================================================
// PAGE NAVIGATION
// =========================================================================
const pageTitles = {
  dashboard:    ['Admin Dashboard',    'Real-time overview & statistics for AgriNivo.'],
  farmers:      ['Farmer Management',  'View, add and manage registered farmers.'],
  customers:    ['Customer Management','Manage customer records.'],
  categories:   ['Category Management','Manage product categories.'],
  subcategories:['Subcategory Management','Manage subcategories linked to parent categories.'],
  products:     ['Product Management', 'Manage product catalog, inventory & pricing.'],
  orders:       ['Order Management',   'Track and manage customer orders.'],
  payments:     ['Payment Management', 'Monitor all payment transactions.'],
  reviews:      ['Review Management',  'Moderate and approve customer reviews.'],
  reports:      ['Reports & Analytics','Detailed business analytics & performance.'],
  settings:     ['Settings',           'Manage admin profile & store configuration.'],
};

function showPage(page) {
  document.querySelectorAll('[id^="page-"]').forEach(el => el.style.display = 'none');
  const target = document.getElementById('page-' + page);
  if (target) target.style.display = 'block';

  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  if (event && event.currentTarget) event.currentTarget.classList.add('active');

  const titles = pageTitles[page] || [page, ''];
  document.getElementById('topbar-title').textContent = titles[0];
  document.getElementById('topbar-sub').textContent = titles[1];

  closeSidebar();

  if (page === 'farmers')       renderFarmers();
  if (page === 'customers')     renderCustomers();
  if (page === 'categories')    renderCategories();
  if (page === 'subcategories') renderSubcategories();
  if (page === 'products')      renderProducts();
  if (page === 'orders')        renderOrders();
  if (page === 'payments')      renderPayments();
  if (page === 'reviews')       renderReviews();
  if (page === 'reports')       initReportCharts();
}

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('sidebarOverlay');
  sb.classList.toggle('mobile-open');
  ov.classList.toggle('show');
}

function closeSidebar() {
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('sidebarOverlay');
  if (sb) sb.classList.remove('mobile-open');
  if (ov) ov.classList.remove('show');
}

// =========================================================================
// MODALS & TOAST
// =========================================================================
function openModal(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.remove('open');
    document.body.style.overflow = '';
  }
}

document.querySelectorAll('.modal-overlay').forEach(ov => {
  ov.addEventListener('click', e => { if (e.target === ov) closeModal(ov.id); });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(ov => closeModal(ov.id));
  }
});

function confirmDelete(msg, onConfirm) {
  document.getElementById('confirm-msg').textContent = msg || 'Are you sure you want to delete this record?';
  openModal('modal-confirm');
  document.getElementById('confirm-yes-btn').onclick = function() {
    closeModal('modal-confirm');
    if (typeof onConfirm === 'function') onConfirm();
  };
}

function toast(msg, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const icons = { success: 'bi-check-circle-fill', error: 'bi-x-circle-fill', warning: 'bi-exclamation-circle-fill' };
  const colors = { success: '#2e7d32', error: '#dc2626', warning: '#f59e0b' };
  const t = document.createElement('div');
  t.className = `toast-item ${type !== 'success' ? type : ''}`;
  t.style.borderColor = colors[type] || colors.success;
  t.innerHTML = `<i class="bi ${icons[type] || icons.success} toast-icon" style="color:${colors[type] || colors.success}"></i> ${msg}`;
  container.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(50px)';
    t.style.transition = '.3s';
    setTimeout(() => t.remove(), 300);
  }, 3500);
}

// =========================================================================
// UI HELPERS (Badges, Stars, Buttons, Pagination)
// =========================================================================
function statusBadge(s) {
  const map = {
    'Active':'badge-green', 'Inactive':'badge-gray',
    'Delivered':'badge-green', 'Shipped':'badge-blue', 'Pending':'badge-yellow',
    'Confirmed':'badge-cyan', 'Cancelled':'badge-red',
    'Paid':'badge-green', 'Failed':'badge-red', 'Refunded':'badge-purple',
    'Approved':'badge-green', 'In Stock':'badge-green', 'Low Stock':'badge-yellow', 'Out of Stock':'badge-red'
  };
  return `<span class="badge ${map[s] || 'badge-gray'}">${s}</span>`;
}

function stars(r) {
  let s = '';
  for (let i = 1; i <= 5; i++) s += `<i class="bi bi-star${i <= Math.round(r) ? '-fill' : ''}"></i>`;
  return `<span class="stars">${s}</span> <small>${r}</small>`;
}

function stockBadge(n) {
  if (n === 0) return statusBadge('Out of Stock');
  if (n < 30) return statusBadge('Low Stock');
  return statusBadge('In Stock');
}

function actionBtns(editFn, deleteFn) {
  return `<div style="display:flex;gap:5px">
    <button class="btn btn-icon btn-sm" onclick="${editFn}" title="Edit"><i class="bi bi-pencil"></i></button>
    <button class="btn btn-icon btn-sm" style="background:#fee2e2;color:#dc2626" onclick="${deleteFn}" title="Delete"><i class="bi bi-trash3"></i></button>
  </div>`;
}

function renderPagination(containerId, totalPages, currentPage, onPage) {
  const c = document.getElementById(containerId);
  if (!c) return;
  if (totalPages <= 1) { c.innerHTML = ''; return; }
  c.innerHTML = `<span class="page-info">Page ${currentPage} of ${totalPages}</span>`;
  const prev = document.createElement('button');
  prev.className = 'page-btn';
  prev.innerHTML = '<i class="bi bi-chevron-left"></i>';
  prev.onclick = () => { if (currentPage > 1) onPage(currentPage - 1); };
  c.appendChild(prev);

  for (let i = 1; i <= Math.min(totalPages, 5); i++) {
    const b = document.createElement('button');
    b.className = 'page-btn' + (i === currentPage ? ' active' : '');
    b.textContent = i;
    b.onclick = (() => { const p = i; return () => onPage(p); })();
    c.appendChild(b);
  }

  const next = document.createElement('button');
  next.className = 'page-btn';
  next.innerHTML = '<i class="bi bi-chevron-right"></i>';
  next.onclick = () => { if (currentPage < totalPages) onPage(currentPage + 1); };
  c.appendChild(next);
}

function filterTable(tableId, searchId) {
  const q = document.getElementById(searchId)?.value?.toLowerCase() || '';
  const rows = document.querySelectorAll(`#${tableId} tbody tr`);
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

function switchTab(tabId) {
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  if (event && event.currentTarget) event.currentTarget.classList.add('active');
}

// =========================================================================
// TABLE RENDERERS (Clean Static Display)
// =========================================================================
let farmerPage = 1; const farmerPerPage = 6;
function renderFarmers() {
  const tbody = document.getElementById('farmers-tbody');
  const start = (farmerPage - 1) * farmerPerPage, end = start + farmerPerPage;
  const slice = farmers.slice(start, end);
  tbody.innerHTML = slice.map(f => `
    <tr>
      <td><strong>${f.id}</strong></td>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div style="width:32px;height:32px;border-radius:50%;background:var(--accent-pale);display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700;color:var(--accent)">
            ${f.name ? f.name[0] : 'F'}
          </div>
          <strong>${f.name}</strong>
        </div>
      </td>
      <td>${f.mobile}</td>
      <td><small>${f.email || '—'}</small></td>
      <td><small><i class="bi bi-geo-alt text-muted"></i> ${f.location || '—'}</small></td>
      <td><strong>${f.orders || 0}</strong></td>
      <td>${statusBadge(f.status)}</td>
      <td>
        <div style="display:flex;gap:5px">
          <button class="btn btn-icon btn-sm" onclick="toggleUserActive(${f.id})" title="Toggle Active"><i class="bi bi-power"></i></button>
          <button class="btn btn-icon btn-sm" onclick="changeUserRolePrompt(${f.id}, '${f.role}')" title="Change Role"><i class="bi bi-person-gear"></i></button>
          <button class="btn btn-icon btn-sm" style="background:#fee2e2;color:#dc2626" onclick="deleteAdminUser(${f.id})" title="Delete"><i class="bi bi-trash3"></i></button>
        </div>
      </td>
    </tr>`).join('');
  renderPagination('farmers-pagination', Math.ceil(farmers.length / farmerPerPage), farmerPage, p => { farmerPage = p; renderFarmers(); });
}

let custPage = 1; const custPerPage = 6;
function renderCustomers() {
  const tbody = document.getElementById('customers-tbody');
  if (!tbody) return;
  const start = (custPage - 1) * custPerPage, end = start + custPerPage;
  const slice = customers.slice(start, end);
  tbody.innerHTML = slice.map(c => `
    <tr>
      <td><strong>#${c.id}</strong></td>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div style="width:32px;height:32px;border-radius:50%;background:#dbeafe;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:700;color:#1d4ed8">
            ${c.name ? c.name[0] : 'C'}
          </div>
          <strong>${c.name}</strong>
        </div>
      </td>
      <td>${c.mobile}</td>
      <td><small>${c.email || '—'}</small></td>
      <td><strong>${c.orders || 0}</strong></td>
      <td>${c.spent || '₹0'}</td>
      <td>${statusBadge(c.status)}</td>
      <td>
        <div style="display:flex;gap:5px">
          <button class="btn btn-icon btn-sm" onclick="toggleUserActive(${c.id})" title="Toggle Active"><i class="bi bi-power"></i></button>
          <button class="btn btn-icon btn-sm" onclick="changeUserRolePrompt(${c.id}, '${c.role}')" title="Change Role"><i class="bi bi-person-gear"></i></button>
          <button class="btn btn-icon btn-sm" style="background:#fee2e2;color:#dc2626" onclick="deleteAdminUser(${c.id})" title="Delete"><i class="bi bi-trash3"></i></button>
        </div>
      </td>
    </tr>`).join('');
  renderPagination('customers-pagination', Math.ceil(customers.length / custPerPage), custPage, p => { custPage = p; renderCustomers(); });
}

function renderCategories() {
  const tbody = document.getElementById('categories-tbody');
  if (!tbody) return;
  tbody.innerHTML = categories.map(c => `
    <tr>
      <td>${c.id}</td>
      <td style="font-size:1.4rem">${c.icon || '📦'}</td>
      <td><strong>${c.name}</strong></td>
      <td><small>${c.desc || '—'}</small></td>
      <td>${(c.products || 0).toLocaleString()}</td>
      <td>${statusBadge(c.status)}</td>
      <td>
        <button class="btn btn-icon btn-sm" style="background:#fee2e2;color:#dc2626" onclick="deleteAdminCategory(${c.id})" title="Delete"><i class="bi bi-trash3"></i></button>
      </td>
    </tr>`).join('');
}

function renderSubcategories() {
  populateCategoryDropdowns();
  const tbody = document.getElementById('subcategories-tbody');
  tbody.innerHTML = subcategories.map(s => `
    <tr>
      <td>${s.id}</td>
      <td><strong>${s.name}</strong></td>
      <td><span class="badge badge-green">${s.parent}</span></td>
      <td><small>${s.desc || '—'}</small></td>
      <td>${s.products || 0}</td>
      <td>${statusBadge(s.status)}</td>
      <td>${actionBtns(`toast('Edit subcategory ready')`, `toast('Delete subcategory ready', 'warning')`)}</td>
    </tr>`).join('');
}

let prodPage = 1; const prodPerPage = 8;
function renderProducts() {
  populateCategoryDropdowns();
  const tbody = document.getElementById('products-tbody');
  const start = (prodPage - 1) * prodPerPage, end = start + prodPerPage;
  const slice = products.slice(start, end);
  tbody.innerHTML = slice.map(p => `
    <tr>
      <td>
        <img src="${p.img || 'assets/images/products/1.jpg'}" alt="${p.name}" 
          style="width:40px;height:40px;border-radius:8px;object-fit:cover;border:1px solid var(--border)"
          onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22><rect width=%2240%22 height=%2240%22 fill=%22%23e8f5e9%22/><text x=%2250%%22 y=%2255%%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-size=%2218%22>📦</text></svg>'">
      </td>
      <td><strong>${p.name}</strong></td>
      <td><span class="badge badge-green">${p.category}</span></td>
      <td><strong>₹${p.price}</strong></td>
      <td><s style="color:var(--text-muted);font-size:.8rem">₹${p.mrp}</s></td>
      <td>${stockBadge(p.stock)} <small style="color:var(--text-muted)">(${p.stock})</small></td>
      <td>${stars(p.rating || 4.5)}</td>
      <td>${statusBadge(p.status)}</td>
      <td>
        <div style="display:flex;gap:5px">
          <button class="btn btn-icon btn-sm" onclick="toggleApproveProduct(${p.id}, ${!p.is_approved})" title="${p.is_approved ? 'Hide' : 'Approve'}" style="background:${p.is_approved ? '#fef3c7' : '#dcfce7'};color:${p.is_approved ? '#b45309' : '#15803d'}"><i class="bi bi-${p.is_approved ? 'eye-slash' : 'check2'}"></i></button>
          <button class="btn btn-icon btn-sm" onclick="openEditAdminProduct(${p.id})" title="Edit"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-icon btn-sm" style="background:#fee2e2;color:#dc2626" onclick="deleteAdminProduct(${p.id})" title="Delete"><i class="bi bi-trash3"></i></button>
        </div>
      </td>
    </tr>`).join('');
  renderPagination('products-pagination', Math.ceil(products.length / prodPerPage), prodPage, p => { prodPage = p; renderProducts(); });
}

let orderPage = 1; const orderPerPage = 6;
function renderOrders() {
  const tbody = document.getElementById('orders-tbody');
  if (!tbody) return;
  const start = (orderPage - 1) * orderPerPage, end = start + orderPerPage;
  const slice = orders.slice(start, end);
  tbody.innerHTML = slice.map(o => `
    <tr>
      <td><strong>${o.order_number || o.id}</strong></td>
      <td>${o.customer}</td>
      <td><small>${o.items}</small></td>
      <td><strong>${o.amount}</strong></td>
      <td>${statusBadge(o.payment === 'Paid' ? 'Paid' : o.payment === 'Failed' ? 'Failed' : 'Pending')}</td>
      <td>${statusBadge(o.status)}</td>
      <td><small>${o.date}</small></td>
      <td><button class="btn btn-icon btn-sm" onclick="viewOrder(${o.id})" title="View"><i class="bi bi-eye"></i></button></td>
    </tr>`).join('');
  renderPagination('orders-pagination', Math.ceil(orders.length / orderPerPage), orderPage, p => { orderPage = p; renderOrders(); });
}

function viewOrder(id) {
  const o = orders.find(x => x.id === id);
  if (!o) return;
  document.getElementById('order-detail-body').innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:16px">
      <div><div class="form-label">Order ID</div><strong>${o.order_number || o.id}</strong></div>
      <div><div class="form-label">Date</div><strong>${o.date}</strong></div>
      <div><div class="form-label">Customer</div><strong>${o.customer}</strong></div>
      <div><div class="form-label">Items</div><strong>${o.items}</strong></div>
      <div><div class="form-label">Amount</div><strong style="color:var(--accent);font-size:1.1rem">${o.amount}</strong></div>
      <div><div class="form-label">Payment</div>${statusBadge(o.payment === 'Paid' ? 'Paid' : o.payment === 'Failed' ? 'Failed' : 'Pending')}</div>
    </div>
    <div class="form-label">Order Status</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">
      ${['Pending', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map(s => `
        <button class="btn btn-sm ${o.status === s ? 'btn-primary' : 'btn-secondary'}" onclick="updateAdminOrderStatus(${o.id}, '${s}')">${s}</button>
      `).join('')}
    </div>`;
  openModal('modal-view-order');
}

let payPage = 1; const payPerPage = 6;
function renderPayments() {
  const tbody = document.getElementById('payments-tbody');
  const start = (payPage - 1) * payPerPage, end = start + payPerPage;
  const slice = payments.slice(start, end);
  tbody.innerHTML = slice.map(p => `
    <tr>
      <td><strong>${p.pid}</strong></td>
      <td>${p.oid}</td>
      <td>${p.customer}</td>
      <td><strong>${p.amount}</strong></td>
      <td><span class="badge badge-gray">${p.method}</span></td>
      <td><small style="font-family:monospace">${p.txn}</small></td>
      <td>${statusBadge(p.status)}</td>
      <td><small>${p.date}</small></td>
    </tr>`).join('');
  renderPagination('payments-pagination', Math.ceil(payments.length / payPerPage), payPage, p => { payPage = p; renderPayments(); });
}

let revPage = 1; const revPerPage = 6;
function renderReviews() {
  const tbody = document.getElementById('reviews-tbody');
  const start = (revPage - 1) * revPerPage, end = start + revPerPage;
  const slice = reviews.slice(start, end);
  tbody.innerHTML = slice.map(r => `
    <tr>
      <td><strong>${r.customer}</strong></td>
      <td><small>${r.product}</small></td>
      <td>${stars(r.rating)}</td>
      <td><small style="max-width:200px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${r.review}</small></td>
      <td><small>${r.date}</small></td>
      <td>${statusBadge(r.status)}</td>
      <td>
        <div style="display:flex;gap:5px">
          ${r.status === 'Pending' ? `<button class="btn btn-icon btn-sm" onclick="toast('Review approved')" title="Approve" style="background:#dcfce7;color:#15803d"><i class="bi bi-check2"></i></button>` : ''}
          <button class="btn btn-icon btn-sm" style="background:#fee2e2;color:#dc2626" onclick="toast('Delete ready for manual wiring', 'warning')" title="Delete"><i class="bi bi-trash3"></i></button>
        </div>
      </td>
    </tr>`).join('');
  renderPagination('reviews-pagination', Math.ceil(reviews.length / revPerPage), revPage, p => { revPage = p; renderReviews(); });
}

function populateCategoryDropdowns() {
  const catNames = categories.map(c => c.name);
  ['sub-parent', 'sub-cat-filter', 'prod-cat-filter'].forEach(id => {
    const sel = document.getElementById(id);
    if (!sel) return;
    const first = sel.options[0]?.value === '' ? sel.options[0].text : '';
    sel.innerHTML = (first ? `<option value="">${first}</option>` : '') +
      catNames.map(n => `<option value="${n}">${n}</option>`).join('');
  });
  const pCat = document.getElementById('p-category');
  if (pCat && categories.length) {
    pCat.innerHTML = categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  }
}

async function addFarmer() {
  const full_name = document.getElementById('f-name')?.value.trim();
  const phone = document.getElementById('f-mobile')?.value.trim() || '';
  const email = document.getElementById('f-email')?.value.trim();
  const store_name = document.getElementById('f-location')?.value.trim() || '';
  const is_active = (document.getElementById('f-status')?.value || 'Active') === 'Active';
  if (!full_name || !email) return toast('Name and Email are required', 'error');
  try {
    await authFetch('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        full_name,
        email,
        phone,
        password: 'password123',
        role: 'seller',
        store_name,
        is_active
      })
    });
    closeModal('modal-add-farmer');
    toast('Seller added to PostgreSQL!');
    await loadAdminData();
  } catch (err) {
    toast(err.message || 'Failed to add seller', 'error');
  }
}

async function addCustomer() {
  const full_name = document.getElementById('c-name')?.value.trim();
  const phone = document.getElementById('c-mobile')?.value.trim() || '';
  const email = document.getElementById('c-email')?.value.trim();
  const is_active = (document.getElementById('c-status')?.value || 'Active') === 'Active';
  if (!full_name || !email) return toast('Name and Email are required', 'error');
  try {
    await authFetch('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify({
        full_name,
        email,
        phone,
        password: 'password123',
        role: 'user',
        is_active
      })
    });
    closeModal('modal-add-customer');
    toast('Customer added to PostgreSQL!');
    await loadAdminData();
  } catch (err) {
    toast(err.message || 'Failed to add customer', 'error');
  }
}

async function toggleUserActive(id) {
  try {
    await authFetch(`/api/admin/users/${id}/toggle-active`, { method: 'PATCH' });
    toast('User status updated in PostgreSQL!');
    await loadAdminData();
  } catch (err) {
    toast(err.message || 'Failed to toggle user', 'error');
  }
}

async function changeUserRolePrompt(id, currentRole) {
  const nextRole = prompt(`Enter new role (user / seller / admin):`, currentRole);
  if (!nextRole || !['user', 'seller', 'admin'].includes(nextRole.trim().toLowerCase())) return;
  try {
    await authFetch(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role: nextRole.trim().toLowerCase() })
    });
    toast(`Role updated to ${nextRole}!`);
    await loadAdminData();
  } catch (err) {
    toast(err.message || 'Failed to update role', 'error');
  }
}

function deleteAdminUser(id) {
  confirmDelete('Delete this user from PostgreSQL?', async () => {
    try {
      await authFetch(`/api/admin/users/${id}`, { method: 'DELETE' });
      toast('User deleted from PostgreSQL!');
      await loadAdminData();
    } catch (err) {
      toast(err.message || 'Failed to delete user', 'error');
    }
  });
}

async function addCategory() {
  const name = document.getElementById('cat-name')?.value.trim();
  const description = document.getElementById('cat-desc')?.value.trim() || '';
  if (!name) return toast('Category name is required', 'error');
  try {
    await authFetch('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description })
    });
    closeModal('modal-add-category');
    document.getElementById('cat-name').value = '';
    toast('Category added to PostgreSQL!');
    await loadAdminData();
  } catch (err) {
    toast(err.message || 'Failed to add category', 'error');
  }
}

function deleteAdminCategory(id) {
  confirmDelete('Delete this category from PostgreSQL?', async () => {
    try {
      await authFetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
      toast('Category deleted from PostgreSQL!');
      await loadAdminData();
    } catch (err) {
      toast(err.message || 'Failed to delete category', 'error');
    }
  });
}

function addSubcategory() { toast('Subcategory saved.'); closeModal('modal-add-subcat'); }

function openEditAdminProduct(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  editingProductId = id;
  document.getElementById('p-name').value = p.name;
  document.getElementById('p-category').value = String(p.category_id);
  document.getElementById('p-price').value = p.price;
  document.getElementById('p-mrp').value = p.mrp;
  document.getElementById('p-stock').value = p.stock;
  if (document.getElementById('p-img')) document.getElementById('p-img').value = p.img || '';
  if (document.getElementById('p-status')) document.getElementById('p-status').value = p.is_approved ? 'Active' : 'Inactive';
  openModal('modal-add-product');
}

async function addProduct() {
  const name = document.getElementById('p-name')?.value.trim();
  const category_id = parseInt(document.getElementById('p-category')?.value, 10) || (categories[0]?.id || 1);
  const discount_price = parseFloat(document.getElementById('p-price')?.value) || 0;
  const price = parseFloat(document.getElementById('p-mrp')?.value) || discount_price;
  const stock = parseInt(document.getElementById('p-stock')?.value, 10) || 0;
  const unit = document.getElementById('p-unit')?.value || 'kg';
  const image_main = document.getElementById('p-img')?.value.trim() || 'assets/images/products/1.jpg';
  const is_approved = (document.getElementById('p-status')?.value || 'Active') === 'Active';

  if (!name || discount_price <= 0) return toast('Product name and price are required', 'error');
  try {
    if (editingProductId) {
      await authFetch(`/api/admin/products/${editingProductId}`, {
        method: 'PUT',
        body: JSON.stringify({ name, category_id, price, discount_price, stock, unit, image_main, is_approved })
      });
      toast('Product updated in PostgreSQL!');
    } else {
      await authFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify({ name, category_id, price, discount_price, stock, unit, image_main })
      });
      toast('Product added to PostgreSQL!');
    }
    editingProductId = null;
    closeModal('modal-add-product');
    await loadAdminData();
  } catch (err) {
    toast(err.message || 'Failed to save product', 'error');
  }
}

async function toggleApproveProduct(id, approve) {
  try {
    await authFetch(`/api/admin/products/${id}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ is_approved: approve })
    });
    toast(approve ? 'Product approved!' : 'Product hidden from storefront');
    await loadAdminData();
  } catch (err) {
    toast(err.message || 'Failed to update approval', 'error');
  }
}

function deleteAdminProduct(id) {
  confirmDelete('Delete this product from PostgreSQL?', async () => {
    try {
      await authFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      toast('Product deleted from PostgreSQL!');
      await loadAdminData();
    } catch (err) {
      toast(err.message || 'Failed to delete product', 'error');
    }
  });
}

async function updateAdminOrderStatus(id, status) {
  try {
    await authFetch(`/api/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ order_status: status })
    });
    closeModal('modal-view-order');
    toast(`Order status updated to ${status}!`);
    await loadAdminData();
  } catch (err) {
    toast(err.message || 'Failed to update order status', 'error');
  }
}

// =========================================================================
// CHARTS (Chart.js)
// =========================================================================
let salesChart, revenueChart, reportSalesChart, reportCatChart;

function initDashboardCharts() {
  if (salesChart) return;

  const salesCtx = document.getElementById('salesChart');
  if (salesCtx) {
    salesChart = new Chart(salesCtx, {
      type: 'line',
      data: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          label: 'Sales (₹)',
          data: [42000, 58000, 51000, 74000, 68000, 91000, 83000],
          borderColor: '#2e7d32',
          backgroundColor: 'rgba(46,125,50,0.10)',
          fill: true,
          tension: 0.4,
          pointBackgroundColor: '#2e7d32',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ` ₹${ctx.parsed.y.toLocaleString('en-IN')}` } }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#e8f5e9' },
            ticks: { callback: v => '₹' + v / 1000 + 'k', font: { size: 11 } }
          },
          x: { grid: { display: false }, ticks: { font: { size: 11 } } }
        }
      }
    });
  }

  const revCtx = document.getElementById('revenueChart');
  if (revCtx) {
    const revTitle = revCtx.closest('.card')?.querySelector('.card-title');
    if (revTitle) revTitle.innerHTML = '<i class="bi bi-bar-chart-fill"></i> Admin Commission by Seller (&#8377;)';
    const bySeller = commissionsData.by_seller || [];
    const labels = bySeller.length ? bySeller.map(s => s.seller_name) : ['No Sellers'];
    const values = bySeller.length ? bySeller.map(s => s.admin_commission) : [0];

    revenueChart = new Chart(revCtx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Admin Commission (₹)',
          data: values,
          backgroundColor: '#2e7d32',
          borderRadius: 6,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ` Commission: ₹${Number(ctx.parsed.y || 0).toLocaleString('en-IN')}` } }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: '#e8f5e9' },
            ticks: { callback: v => '₹' + Number(v).toLocaleString('en-IN'), font: { size: 10 } }
          },
          x: { grid: { display: false }, ticks: { font: { size: 10 } } }
        }
      }
    });
  }
}

function updateCommissionChartAndSummary() {
  const bySeller = commissionsData.by_seller || [];
  if (revenueChart) {
    revenueChart.data.labels = bySeller.length ? bySeller.map(s => s.seller_name) : ['No Sellers'];
    revenueChart.data.datasets[0].data = bySeller.length ? bySeller.map(s => s.admin_commission) : [0];
    revenueChart.update();
  }
  const pagePay = document.getElementById('page-payments');
  if (pagePay) {
    let box = document.getElementById('admin-commission-breakdown');
    if (!box) {
      box = document.createElement('div');
      box.id = 'admin-commission-breakdown';
      box.className = 'card mt-4';
      pagePay.appendChild(box);
    }
    box.innerHTML = `
      <div class="card-header" style="display:flex;justify-content:space-between;align-items:center;">
        <h3 class="card-title"><i class="bi bi-percent"></i> Admin Commission by Seller (${commissionsData.commission_rate_percent || 10}%)</h3>
        <strong style="color:var(--accent);font-size:1rem;">Total Commission: ₹${Number(commissionsData.total_commission || 0).toLocaleString('en-IN')}</strong>
      </div>
      <div class="table-responsive">
        <table class="app-table">
          <thead>
            <tr>
              <th>Seller</th>
              <th>Email</th>
              <th>Orders</th>
              <th>Gross Sales</th>
              <th>Admin Commission (10%)</th>
              <th>Seller Payout (90%)</th>
            </tr>
          </thead>
          <tbody>
            ${bySeller.length ? bySeller.map(s => `
              <tr>
                <td><strong>${s.seller_name}</strong></td>
                <td><small>${s.seller_email}</small></td>
                <td>${s.orders_count}</td>
                <td>₹${Number(s.gross_sales).toLocaleString('en-IN')}</td>
                <td><strong style="color:var(--accent)">₹${Number(s.admin_commission).toLocaleString('en-IN')}</strong></td>
                <td>₹${Number(s.seller_payout).toLocaleString('en-IN')}</td>
              </tr>`).join('') : '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:16px;">No seller commissions yet.</td></tr>'}
          </tbody>
        </table>
      </div>`;
  }
}

function initReportCharts() {
  if (reportSalesChart) return;
  const c1 = document.getElementById('reportSalesChart');
  if (c1) {
    reportSalesChart = new Chart(c1, {
      type: 'line',
      data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [{
          label: 'Sales (₹L)',
          data: [18, 22, 19, 28, 31, 25, 34, 38, 42, 36, 44, 41],
          borderColor: '#2e7d32',
          backgroundColor: 'rgba(46,125,50,.1)',
          fill: true,
          tension: .4,
          pointBackgroundColor: '#2e7d32',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ' ₹' + c.parsed.y + 'L' } } },
        scales: {
          y: { beginAtZero: true, grid: { color: '#e8f5e9' }, ticks: { callback: v => '₹' + v + 'L', font: { size: 10 } } },
          x: { grid: { display: false }, ticks: { font: { size: 10 } } }
        }
      }
    });
  }

  const c2 = document.getElementById('reportCatChart');
  if (c2) {
    reportCatChart = new Chart(c2, {
      type: 'doughnut',
      data: {
        labels: ['Seeds', 'Fertilizers', 'Pesticides', 'Equipment', 'Irrigation', 'Tools', 'Organic', 'Saplings'],
        datasets: [{
          data: [35, 22, 12, 10, 8, 6, 5, 2],
          backgroundColor: ['#1b5e20', '#2e7d32', '#388e3c', '#43a047', '#4caf50', '#66bb6a', '#81c784', '#a5d6a7'],
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { position: 'right', labels: { font: { size: 11 }, boxWidth: 12 } } }
      }
    });
  }
}

// =========================================================================
// ADMIN LOGIN / REGISTER GATE
// =========================================================================
const adminAccounts = [
  { name: 'Admin User', email: 'admin@agrinivo.in', pw: 'admin123' }
];

function switchAdminAuthTab(tab) {
  const errEl = document.getElementById('admin-auth-error');
  if (errEl) errEl.style.display = 'none';
  document.getElementById('admin-tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('admin-tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('admin-login-form').style.display = tab === 'login' ? 'block' : 'none';
  document.getElementById('admin-register-form').style.display = tab === 'register' ? 'block' : 'none';
}

function showAdminAuthError(msg) {
  const errEl = document.getElementById('admin-auth-error');
  if (!errEl) return;
  errEl.textContent = msg;
  errEl.style.display = 'block';
}

function unlockAdminDashboard(adminObj) {
  document.getElementById('admin-auth-gate').style.display = 'none';
  const wrap = document.getElementById('admin-wrap');
  wrap.hidden = false;
  wrap.style.display = 'flex';
  const nameEl = document.getElementById('admin-sidebar-name');
  const avatarEl = document.getElementById('admin-sidebar-avatar');
  if (nameEl) nameEl.textContent = adminObj.name || 'Admin User';
  if (avatarEl) avatarEl.textContent = (adminObj.name || 'A')[0].toUpperCase();
  setTimeout(initDashboardCharts, 100);
  loadAdminData();
}

function handleAdminLogin(e) {
  e.preventDefault();
  const email = document.getElementById('admin-login-email').value.trim().toLowerCase();
  const pw = document.getElementById('admin-login-pw').value;
  const user = adminAccounts.find(a => a.email.toLowerCase() === email && a.pw === pw);
  if (!user) {
    showAdminAuthError('Invalid email or password. Try admin@agrinivo.in / admin123 or register first.');
    return;
  }
  unlockAdminDashboard(user);
  toast('Welcome back, ' + user.name + '!');
}

function handleAdminRegister(e) {
  e.preventDefault();
  const name = document.getElementById('admin-reg-name').value.trim();
  const email = document.getElementById('admin-reg-email').value.trim().toLowerCase();
  const pw = document.getElementById('admin-reg-pw').value;
  const cpw = document.getElementById('admin-reg-cpw').value;
  if (pw !== cpw) {
    showAdminAuthError('Passwords do not match.');
    return;
  }
  if (adminAccounts.some(a => a.email.toLowerCase() === email)) {
    showAdminAuthError('An admin account with this email already exists. Please login.');
    return;
  }
  const newAdmin = { name, email, pw };
  adminAccounts.push(newAdmin);
  unlockAdminDashboard(newAdmin);
  toast('Admin account created! Welcome, ' + name + '!');
}

function backToStore(e) {
  if (e) e.preventDefault();
  sessionStorage.removeItem('agrinivo_token');
  sessionStorage.removeItem('agrinivo_user');
  sessionStorage.removeItem('agrinivo_token');
  sessionStorage.removeItem('agrinivo_user');
  localStorage.removeItem('agri_user');
  location.href = 'index.html';
}

function handleAdminLogout() {
  closeSidebar();
  sessionStorage.removeItem('agrinivo_token');
  sessionStorage.removeItem('agrinivo_user');
  localStorage.removeItem('agri_user');
  location.href = 'auth.html';
}

// =========================================================================
// INITIALIZATION
// =========================================================================
document.addEventListener('DOMContentLoaded', async function() {
  const token = sessionStorage.getItem('agrinivo_token');
  if (!token) {
    location.href = 'auth.html?redirect=admin.html';
    return;
  }
  try {
    const res = await fetch('/api/auth/me', {
      headers: { 'Authorization': 'Bearer ' + token }
    });
    if (!res.ok) throw new Error('Unauthorized');
    const user = await res.json();
    if (user.role !== 'admin') {
      location.href = user.role === 'seller' ? 'seller.html' : 'index.html';
      return;
    }
    sessionStorage.setItem('agrinivo_user', JSON.stringify(user));
    unlockAdminDashboard({
      name: user.full_name,
      email: user.email
    });
  } catch (err) {
    sessionStorage.removeItem('agrinivo_token');
    sessionStorage.removeItem('agrinivo_user');
    location.href = 'auth.html?redirect=admin.html';
  }
});
