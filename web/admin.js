(function () {
  if (!window.SSEStore) return;

  const VIEW_META = {
    dashboard: { crumb: 'SS ENTERPRISE / OVERVIEW', title: 'Executive Dashboard' },
    inventory: { crumb: 'SS ENTERPRISE / OPERATIONS', title: 'Inventory & Stock Management' },
    products: { crumb: 'SS ENTERPRISE / OPERATIONS', title: 'Storefront Product Listing' },
    inquiries: { crumb: 'SS ENTERPRISE / OPERATIONS', title: 'Query Capture & Lead Desk' },
    hr: { crumb: 'SS ENTERPRISE / PEOPLE', title: 'HR, Grading & Payroll' },
    vendors: { crumb: 'SS ENTERPRISE / SUPPLY CHAIN', title: 'Vendors & Import Orders' },
    service: { crumb: 'SS ENTERPRISE / ENGINEERING', title: 'Service & Tuning Logs' },
    procurement: { crumb: 'SS ENTERPRISE / SUPPLY CHAIN', title: 'Reorder Queue' }
  };

  const sidebar = document.getElementById('admin-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');
  const sidebarOpenBtn = document.getElementById('sidebar-open');
  const sidebarCloseBtn = document.getElementById('sidebar-close');
  const viewBreadcrumb = document.getElementById('view-breadcrumb');
  const viewTitle = document.getElementById('view-title');
  const navItems = document.querySelectorAll('[data-view]');
  const views = {
    dashboard: document.getElementById('view-dashboard'),
    inventory: document.getElementById('view-inventory'),
    products: document.getElementById('view-products'),
    inquiries: document.getElementById('view-inquiries'),
    hr: document.getElementById('view-hr'),
    vendors: document.getElementById('view-vendors'),
    service: document.getElementById('view-service'),
    procurement: document.getElementById('view-procurement')
  };

  const navAlertCount = document.getElementById('nav-alert-count');
  const navInqCount = document.getElementById('nav-inq-count');
  const navImpCount = document.getElementById('nav-imp-count');
  const kpiGrid = document.getElementById('kpi-grid');
  const dashStockHealth = document.getElementById('dash-stock-health');
  const dashAlertsList = document.getElementById('dash-alerts-list');
  const dashRecentInquiries = document.getElementById('dash-recent-inquiries');

  const invSearch = document.getElementById('inv-search');
  const invStatusFilter = document.getElementById('inv-status-filter');
  const invTbody = document.getElementById('inventory-tbody');

  const prodSearch = document.getElementById('prod-search');
  const prodCatFilter = document.getElementById('prod-cat-filter');
  const prodTbody = document.getElementById('products-tbody');

  const inqSearch = document.getElementById('inq-search');
  const inqStatusFilter = document.getElementById('inq-status-filter');
  const inqList = document.getElementById('inquiries-list');

  const srvSearch = document.getElementById('srv-search');
  const srvTbody = document.getElementById('service-tbody');
  const procTbody = document.getElementById('procurement-tbody');

  // Vendor & Import elements
  const vendorKpiGrid = document.getElementById('vendor-kpi-grid');
  const vndSearch = document.getElementById('vnd-search');
  const vndCatFilter = document.getElementById('vnd-cat-filter');
  const vndTbody = document.getElementById('vendors-tbody');
  const impTbody = document.getElementById('import-orders-tbody');
  const vndModal = document.getElementById('vendor-modal');
  const vndModalTitle = document.getElementById('vendor-modal-title');
  const vndForm = document.getElementById('vendor-form');
  const impModal = document.getElementById('import-modal');
  const impForm = document.getElementById('import-form');
  let vndModalTimer = null;
  let impModalTimer = null;

  const prodModal = document.getElementById('product-modal');
  const prodModalTitle = document.getElementById('product-modal-title');
  const prodForm = document.getElementById('product-form');

  const srvModal = document.getElementById('service-modal');
  const srvForm = document.getElementById('service-form');

  let prodModalTimer = null;
  let srvModalTimer = null;

  function formatINR(num) {
    return '₹' + Number(num || 0).toLocaleString('en-IN');
  }

  function getStockStatus(p) {
    if (p.stock <= 0) return { key: 'out', label: 'Out of Stock', cls: 'status-pill--danger' };
    if (p.stock <= p.minStock) return { key: 'low', label: 'Low Stock', cls: 'status-pill--warn' };
    return { key: 'in', label: 'In Stock', cls: 'status-pill--ok' };
  }

  function switchView(viewKey) {
    if (!views[viewKey]) return;
    navItems.forEach((btn) => btn.classList.toggle('is-active', btn.getAttribute('data-view') === viewKey));
    Object.entries(views).forEach(([k, el]) => {
      if (el) el.hidden = k !== viewKey;
    });
    const meta = VIEW_META[viewKey];
    if (meta) {
      viewBreadcrumb.textContent = meta.crumb;
      viewTitle.textContent = meta.title;
    }
    closeSidebar();
  }

  function openSidebar() {
    sidebar.classList.add('is-open');
    sidebarBackdrop.hidden = false;
  }

  function closeSidebar() {
    sidebar.classList.remove('is-open');
    sidebarBackdrop.hidden = true;
  }

  function renderDashboard() {
    const products = window.SSEStore.getProducts(true);
    const inquiries = window.SSEStore.getInquiries();
    const services = window.SSEStore.getServiceLogs();

    const totalUnits = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);
    const totalValuation = products.reduce((sum, p) => sum + Number(p.stock || 0) * Number(p.price || 0), 0);
    const alerts = products.filter((p) => p.stock <= p.minStock);
    const newInqs = inquiries.filter((i) => i.status === 'New');
    const scheduledSrv = services.filter((s) => s.status === 'Scheduled').length;
    const pendingImports = window.SSEStore.getImportOrders().filter((o) => o.status !== 'Received').length;

    navAlertCount.textContent = String(alerts.length);
    navInqCount.textContent = String(inquiries.length);
    if (navImpCount) navImpCount.textContent = String(pendingImports);

    kpiGrid.innerHTML = `
      <div class="kpi-card">
        <span class="kpi-card__label">INVENTORY VALUATION</span>
        <span class="kpi-card__value">${formatINR(totalValuation)}</span>
        <span class="kpi-card__sub">${totalUnits} units across ${products.length} SKUs</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">REORDER ALERTS</span>
        <span class="kpi-card__value ${alerts.length > 0 ? 'text-amber' : ''}">${alerts.length}</span>
        <span class="kpi-card__sub">Low or out-of-stock items</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">CAPTURED QUERIES</span>
        <span class="kpi-card__value text-blue">${inquiries.length}</span>
        <span class="kpi-card__sub">${newInqs.length} new awaiting quote</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">FIELD SERVICE JOBS</span>
        <span class="kpi-card__value">${services.length}</span>
        <span class="kpi-card__sub">${scheduledSrv} scheduled upcoming</span>
      </div>
    `;

    // Category stock breakdown (Main Parts vs Spare Parts + Top Groups)
    const cats = [
      { match: (p) => p.partType === 'Main Part', label: 'Main Parts (Assemblies, Gas Train, Oil, Controls)', cls: 'bar-fill--blue' },
      { match: (p) => p.partType === 'Spare Part', label: 'Spare Parts (Valves, Nozzles, Ignition, Sensors)', cls: 'bar-fill--amber' },
      { match: (p) => p.category === 'Burner Assemblies', label: 'Burner Assemblies', cls: 'bar-fill--gold' }
    ];
    const maxUnits = Math.max(1, totalUnits);
    dashStockHealth.innerHTML = cats.map((c) => {
      const catItems = products.filter(c.match);
      const units = catItems.reduce((s, p) => s + Number(p.stock || 0), 0);
      const val = catItems.reduce((s, p) => s + Number(p.stock || 0) * Number(p.price || 0), 0);
      const pct = Math.round((units / maxUnits) * 100);
      return `
        <div class="health-row">
          <div class="health-row__top">
            <span>${c.label}</span>
            <span class="muted">${catItems.length} SKUs · ${units} units · ${formatINR(val)}</span>
          </div>
          <div class="bar-track"><div class="bar-fill ${c.cls}" style="width: ${pct}%;"></div></div>
        </div>
      `;
    }).join('');

    // Alerts list
    if (alerts.length === 0) {
      dashAlertsList.innerHTML = `<p class="muted" style="margin: 12px 0;">All SKUs are above minimum stock levels.</p>`;
    } else {
      dashAlertsList.innerHTML = alerts.map((p) => {
        const st = getStockStatus(p);
        return `
          <div class="alert-row">
            <div>
              <strong>${p.name}</strong>
              <div class="muted">${p.sku} · ${p.location} · Stock: ${p.stock}/${p.minStock}</div>
            </div>
            <button type="button" class="btn btn--outline btn--xs" data-quick-restock="${p.id}">+5 Restock</button>
          </div>
        `;
      }).join('');

      dashAlertsList.querySelectorAll('[data-quick-restock]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.SSEStore.adjustStock(btn.getAttribute('data-quick-restock'), 5);
          renderAll();
          if (typeof showToast === 'function') showToast('Restocked +5 units.');
        });
      });
    }

    // Recent Inquiries
    const recent = inquiries.slice(0, 4);
    if (recent.length === 0) {
      dashRecentInquiries.innerHTML = `<p class="muted">No captured inquiries yet.</p>`;
    } else {
      dashRecentInquiries.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Source</th>
                <th>Interest</th>
                <th>Status</th>
                <th>Captured</th>
              </tr>
            </thead>
            <tbody>
              ${recent.map((i) => `
                <tr>
                  <td class="mono">${i.id}</td>
                  <td><strong>${i.name}</strong> <span class="muted">${i.company !== '—' ? `(${i.company})` : ''}</span></td>
                  <td><span class="inq-source">${i.source}</span></td>
                  <td>${i.topic}</td>
                  <td><span class="status-pill ${i.status === 'New' ? 'status-pill--warn' : 'status-pill--ok'}">${i.status}</span></td>
                  <td class="muted">${i.createdAt}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    }
  }

  function renderInventory() {
    const q = (invSearch.value || '').trim().toLowerCase();
    const statusFilter = invStatusFilter.value;
    const products = window.SSEStore.getProducts(true).filter((p) => {
      const st = getStockStatus(p);
      if (statusFilter !== 'all' && st.key !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.location || '').toLowerCase().includes(q) ||
        (p.supplier || '').toLowerCase().includes(q)
      );
    });

    if (products.length === 0) {
      invTbody.innerHTML = `<tr><td colspan="9" class="table-empty">No matching inventory records.</td></tr>`;
      return;
    }

    invTbody.innerHTML = products.map((p) => {
      const st = getStockStatus(p);
      return `
        <tr>
          <td class="mono">${p.sku || '—'}</td>
          <td>
            <strong>${p.name}</strong>
            <div class="muted">${p.supplier || 'SS Precision Works'}</div>
          </td>
          <td>${p.location || '—'}</td>
          <td>${formatINR(p.price)}</td>
          <td><strong>${formatINR(Number(p.price || 0) * Number(p.stock || 0))}</strong></td>
          <td>
            <div class="qty-control">
              <button type="button" class="qty-btn" data-qty-id="${p.id}" data-delta="-1" aria-label="Decrease stock">−</button>
              <span class="qty-val">${p.stock}</span>
              <button type="button" class="qty-btn" data-qty-id="${p.id}" data-delta="1" aria-label="Increase stock">+</button>
            </div>
          </td>
          <td>${p.minStock}</td>
          <td><span class="status-pill ${st.cls}">${st.label}</span></td>
          <td class="muted">${p.updatedAt || '—'}</td>
        </tr>
      `;
    }).join('');

    invTbody.querySelectorAll('.qty-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SSEStore.adjustStock(btn.getAttribute('data-qty-id'), Number(btn.getAttribute('data-delta')));
        renderAll();
      });
    });
  }

  function renderProductListing() {
    const q = (prodSearch.value || '').trim().toLowerCase();
    const cat = prodCatFilter.value;
    const products = window.SSEStore.getProducts(true).filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
    });

    if (products.length === 0) {
      prodTbody.innerHTML = `<tr><td colspan="6" class="table-empty">No products match your filter.</td></tr>`;
      return;
    }

    prodTbody.innerHTML = products.map((p) => `
      <tr>
        <td>
          <div class="table-item">
            <img src="${p.image}" alt="" class="table-thumb" />
            <div>
              <strong>${p.name}</strong>
              <div class="muted">${p.badge || p.category.toUpperCase()}</div>
            </div>
          </div>
        </td>
        <td class="mono">${p.sku || '—'}</td>
        <td>${p.capacity || '—'}</td>
        <td>${formatINR(p.price)}</td>
        <td>
          <button type="button" class="status-pill ${p.active !== false ? 'status-pill--ok' : 'status-pill--muted'}" data-toggle-active="${p.id}">
            ${p.active !== false ? 'Active' : 'Hidden'}
          </button>
        </td>
        <td>
          <div class="row-actions">
            <button type="button" class="btn btn--outline btn--xs" data-edit-prod="${p.id}">Edit</button>
            <button type="button" class="btn btn--danger btn--xs" data-del-prod="${p.id}">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');

    prodTbody.querySelectorAll('[data-toggle-active]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = window.SSEStore.getProducts(true).find((p) => p.id === btn.getAttribute('data-toggle-active'));
        if (!prod) return;
        window.SSEStore.upsertProduct({ ...prod, active: prod.active === false });
        renderAll();
        if (typeof showToast === 'function') showToast(`"${prod.name}" visibility updated.`);
      });
    });

    prodTbody.querySelectorAll('[data-edit-prod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = window.SSEStore.getProducts(true).find((p) => p.id === btn.getAttribute('data-edit-prod'));
        if (prod) openProductModal(prod);
      });
    });

    prodTbody.querySelectorAll('[data-del-prod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SSEStore.deleteProduct(btn.getAttribute('data-del-prod'));
        renderAll();
        if (typeof showToast === 'function') showToast('Product removed.');
      });
    });
  }

  function renderInquiries() {
    const q = (inqSearch.value || '').trim().toLowerCase();
    const status = inqStatusFilter.value;
    const inquiries = window.SSEStore.getInquiries().filter((i) => {
      if (status !== 'all' && i.status !== status) return false;
      if (!q) return true;
      return (
        i.id.toLowerCase().includes(q) ||
        i.name.toLowerCase().includes(q) ||
        (i.company || '').toLowerCase().includes(q) ||
        (i.contact || '').toLowerCase().includes(q) ||
        (i.topic || '').toLowerCase().includes(q) ||
        (i.message || '').toLowerCase().includes(q)
      );
    });

    if (inquiries.length === 0) {
      inqList.innerHTML = `<div class="empty-state">No captured inquiries match your filter.</div>`;
      return;
    }

    inqList.innerHTML = inquiries.map((inq) => `
      <article class="inq-card">
        <div class="inq-card__top">
          <div class="inq-card__id-group">
            <span class="mono inq-id">${inq.id}</span>
            <span class="inq-source">${inq.source}</span>
            <span class="muted">${inq.createdAt}</span>
          </div>
          <div class="inq-card__controls">
            <select class="field__input inq-status-select" data-inq-priority="${inq.id}" aria-label="Priority">
              ${['Normal', 'High', 'Urgent'].map((pr) => `<option value="${pr}" ${(inq.priority || 'Normal') === pr ? 'selected' : ''}>${pr}</option>`).join('')}
            </select>
            <select class="field__input inq-status-select" data-inq-assign="${inq.id}" aria-label="Assigned to">
              ${['Unassigned', 'Praveen Jaiswal', 'Diya Jaiswal', 'Field Team'].map((a) => `<option value="${a}" ${(inq.assignedTo || 'Unassigned') === a ? 'selected' : ''}>${a}</option>`).join('')}
            </select>
            <select class="field__input inq-status-select" data-inq-status="${inq.id}" aria-label="Status">
              ${['New', 'In Progress', 'Quoted', 'Closed'].map((s) => `<option value="${s}" ${inq.status === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <button type="button" class="btn btn--danger btn--xs" data-del-inq="${inq.id}">Delete</button>
          </div>
        </div>

        <div class="inq-card__meta">
          <div><span class="muted">Customer:</span> <strong>${inq.name}</strong> ${inq.company && inq.company !== '—' ? `(${inq.company})` : ''}</div>
          <div><span class="muted">Contact:</span> <strong>${inq.contact}</strong></div>
          <div><span class="muted">Interest:</span> <strong class="text-blue">${inq.topic}</strong></div>
        </div>

        ${inq.message ? `<p class="inq-card__msg">${inq.message}</p>` : ''}

        <div class="inq-card__notes">
          <input type="text" class="field__input" placeholder="Add quotation # or internal follow-up note..." value="${inq.notes || ''}" data-inq-note="${inq.id}" />
        </div>
      </article>
    `).join('');

    inqList.querySelectorAll('[data-inq-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        window.SSEStore.updateInquiry(sel.getAttribute('data-inq-status'), { status: sel.value });
        renderDashboard();
        if (typeof showToast === 'function') showToast(`Status updated to ${sel.value}.`);
      });
    });

    inqList.querySelectorAll('[data-inq-priority]').forEach((sel) => {
      sel.addEventListener('change', () => {
        window.SSEStore.updateInquiry(sel.getAttribute('data-inq-priority'), { priority: sel.value });
        if (typeof showToast === 'function') showToast(`Priority set to ${sel.value}.`);
      });
    });

    inqList.querySelectorAll('[data-inq-assign]').forEach((sel) => {
      sel.addEventListener('change', () => {
        window.SSEStore.updateInquiry(sel.getAttribute('data-inq-assign'), { assignedTo: sel.value });
        if (typeof showToast === 'function') showToast(`Assigned to ${sel.value}.`);
      });
    });

    inqList.querySelectorAll('[data-inq-note]').forEach((input) => {
      input.addEventListener('change', () => {
        window.SSEStore.updateInquiry(input.getAttribute('data-inq-note'), { notes: input.value.trim() });
        if (typeof showToast === 'function') showToast('Follow-up note saved.');
      });
    });

    inqList.querySelectorAll('[data-del-inq]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SSEStore.deleteInquiry(btn.getAttribute('data-del-inq'));
        renderAll();
        if (typeof showToast === 'function') showToast('Inquiry deleted.');
      });
    });
  }

  function renderServiceLogs() {
    const q = (srvSearch.value || '').trim().toLowerCase();
    const logs = window.SSEStore.getServiceLogs().filter((s) => {
      if (!q) return true;
      return (
        s.client.toLowerCase().includes(q) ||
        s.burner.toLowerCase().includes(q) ||
        s.technician.toLowerCase().includes(q) ||
        s.serviceType.toLowerCase().includes(q)
      );
    });

    if (logs.length === 0) {
      srvTbody.innerHTML = `<tr><td colspan="8" class="table-empty">No service logs found.</td></tr>`;
      return;
    }

    srvTbody.innerHTML = logs.map((s) => `
      <tr>
        <td class="mono">${s.id}</td>
        <td>
          <strong>${s.client}</strong>
          <div class="muted">${s.notes || ''}</div>
        </td>
        <td>${s.burner}</td>
        <td>${s.serviceType}</td>
        <td>${s.technician}</td>
        <td>
          <div>${s.date}</div>
          <div class="muted">Due: ${s.nextDue}</div>
        </td>
        <td>
          <button type="button" class="status-pill ${s.status === 'Completed' ? 'status-pill--ok' : 'status-pill--warn'}" data-toggle-srv="${s.id}">
            ${s.status}
          </button>
        </td>
        <td>
          <button type="button" class="btn btn--danger btn--xs" data-del-srv="${s.id}">Delete</button>
        </td>
      </tr>
    `).join('');

    srvTbody.querySelectorAll('[data-toggle-srv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const log = window.SSEStore.getServiceLogs().find((x) => x.id === btn.getAttribute('data-toggle-srv'));
        if (!log) return;
        const next = log.status === 'Completed' ? 'Scheduled' : 'Completed';
        window.SSEStore.updateServiceLog(log.id, { status: next });
        renderAll();
      });
    });

    srvTbody.querySelectorAll('[data-del-srv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.SSEStore.deleteServiceLog(btn.getAttribute('data-del-srv'));
        renderAll();
        if (typeof showToast === 'function') showToast('Service log removed.');
      });
    });
  }

  function renderProcurement() {
    const products = window.SSEStore.getProducts(true);
    procTbody.innerHTML = products.map((p) => {
      const st = getStockStatus(p);
      return `
        <tr>
          <td class="mono">${p.sku}</td>
          <td><strong>${p.name}</strong></td>
          <td>${p.supplier || 'SS Precision Works'}</td>
          <td><strong>${p.stock}</strong></td>
          <td>${p.minStock}</td>
          <td><span class="status-pill ${st.cls}">${st.label}</span></td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn btn--outline btn--xs" data-restock-id="${p.id}" data-restock-amt="5">+5 Units</button>
              <button type="button" class="btn btn--primary btn--xs" data-restock-id="${p.id}" data-restock-amt="10">+10 Units</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    procTbody.querySelectorAll('[data-restock-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const amt = Number(btn.getAttribute('data-restock-amt'));
        window.SSEStore.adjustStock(btn.getAttribute('data-restock-id'), amt);
        renderAll();
        if (typeof showToast === 'function') showToast(`Added +${amt} units to inventory.`);
      });
    });
  }

  function openProductModal(product = null) {
    clearTimeout(prodModalTimer);
    prodModalTitle.textContent = product ? `Edit ${product.name}` : 'Add Product';
    document.getElementById('prod-id').value = product ? product.id : '';
    document.getElementById('prod-name').value = product ? product.name : '';
    document.getElementById('prod-sku').value = product ? product.sku || '' : '';
    document.getElementById('prod-category').value = product ? product.category : 'Burner Assemblies';
    document.getElementById('prod-badge').value = product ? product.badge || '' : 'MAIN PART';
    document.getElementById('prod-capacity').value = product ? product.capacity || '' : '';
    document.getElementById('prod-price').value = product ? product.price || 0 : 50000;
    document.getElementById('prod-stock').value = product ? product.stock || 0 : 10;
    document.getElementById('prod-min-stock').value = product ? product.minStock || 0 : 4;
    document.getElementById('prod-location').value = product ? product.location || '' : '';
    document.getElementById('prod-supplier').value = product ? product.supplier || '' : 'SS Precision Works';
    document.getElementById('prod-image').value = product ? product.image : 'assets/card_gas_burner.jpg';
    document.getElementById('prod-specs').value = product ? (product.specs || []).join(', ') : '';
    document.getElementById('prod-desc').value = product ? product.description || '' : '';
    document.getElementById('prod-active').checked = product ? product.active !== false : true;

    prodModal.hidden = false;
    prodModal.classList.remove('is-closing');
    prodModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => prodModal.classList.add('is-open'));
  }

  function closeProductModal() {
    if (prodModal.hidden || prodModal.classList.contains('is-closing')) return;
    prodModal.classList.remove('is-open');
    prodModal.classList.add('is-closing');
    prodModal.setAttribute('aria-hidden', 'true');
    prodModalTimer = setTimeout(() => {
      prodModal.hidden = true;
      prodModal.classList.remove('is-closing');
    }, 280);
  }

  function openServiceModal() {
    clearTimeout(srvModalTimer);
    document.getElementById('srv-date').value = new Date().toISOString().slice(0, 10);
    srvModal.hidden = false;
    srvModal.classList.remove('is-closing');
    srvModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => srvModal.classList.add('is-open'));
  }

  function closeServiceModal() {
    if (srvModal.hidden || srvModal.classList.contains('is-closing')) return;
    srvModal.classList.remove('is-open');
    srvModal.classList.add('is-closing');
    srvModal.setAttribute('aria-hidden', 'true');
    srvModalTimer = setTimeout(() => {
      srvModal.hidden = true;
      srvModal.classList.remove('is-closing');
    }, 280);
  }

  function downloadCSV(filename, headers, rows) {
    const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Bind navigation & jump buttons
  navItems.forEach((btn) => btn.addEventListener('click', () => switchView(btn.getAttribute('data-view'))));
  document.querySelectorAll('[data-jump-view]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.getAttribute('data-jump-view')));
  });

  if (sidebarOpenBtn) sidebarOpenBtn.addEventListener('click', openSidebar);
  if (sidebarCloseBtn) sidebarCloseBtn.addEventListener('click', closeSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener('click', closeSidebar);

  invSearch.addEventListener('input', renderInventory);
  invStatusFilter.addEventListener('change', renderInventory);
  prodSearch.addEventListener('input', renderProductListing);
  prodCatFilter.addEventListener('change', renderProductListing);
  inqSearch.addEventListener('input', renderInquiries);
  inqStatusFilter.addEventListener('change', renderInquiries);
  srvSearch.addEventListener('input', renderServiceLogs);

  document.getElementById('open-add-product').addEventListener('click', () => openProductModal(null));
  document.getElementById('open-add-product-2').addEventListener('click', () => openProductModal(null));
  document.querySelectorAll('[data-close-product-modal]').forEach((el) => el.addEventListener('click', closeProductModal));

  document.getElementById('open-add-service').addEventListener('click', openServiceModal);
  document.getElementById('open-add-service-2').addEventListener('click', openServiceModal);
  document.querySelectorAll('[data-close-service-modal]').forEach((el) => el.addEventListener('click', closeServiceModal));

  prodForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const idVal = document.getElementById('prod-id').value;
    const cat = document.getElementById('prod-category').value;
    const specsRaw = document.getElementById('prod-specs').value;
    const isMain = ['Burner Assemblies', 'Gas Train Core Units', 'Oil / Fuel Core Units', 'Control & Drive Core Units'].includes(cat);

    const record = {
      id: idVal || `prod-${Date.now()}`,
      name: document.getElementById('prod-name').value.trim(),
      sku: document.getElementById('prod-sku').value.trim(),
      partType: isMain ? 'Main Part' : 'Spare Part',
      category: cat,
      accent: cat.includes('Oil') || cat.includes('Nozzles') || cat.includes('Ignition') ? 'amber' : 'blue',
      badge: document.getElementById('prod-badge').value.trim() || (isMain ? 'MAIN PART' : 'SPARE PART'),
      capacity: document.getElementById('prod-capacity').value.trim(),
      price: Number(document.getElementById('prod-price').value || 0),
      stock: Number(document.getElementById('prod-stock').value || 0),
      minStock: Number(document.getElementById('prod-min-stock').value || 0),
      location: document.getElementById('prod-location').value.trim(),
      supplier: document.getElementById('prod-supplier').value.trim(),
      image: document.getElementById('prod-image').value,
      specs: specsRaw ? specsRaw.split(',').map((s) => s.trim()).filter(Boolean) : [],
      description: document.getElementById('prod-desc').value.trim(),
      active: document.getElementById('prod-active').checked
    };

    window.SSEStore.upsertProduct(record);
    closeProductModal();
    renderAll();
    if (typeof showToast === 'function') showToast(`Saved "${record.name}".`);
  });

  srvForm.addEventListener('submit', (e) => {
    e.preventDefault();
    window.SSEStore.addServiceLog({
      client: document.getElementById('srv-client').value.trim(),
      burner: document.getElementById('srv-burner').value.trim(),
      technician: document.getElementById('srv-tech').value,
      serviceType: document.getElementById('srv-type').value.trim(),
      date: document.getElementById('srv-date').value,
      nextDue: document.getElementById('srv-next').value || '—',
      notes: document.getElementById('srv-notes').value.trim(),
      status: 'Scheduled'
    });
    srvForm.reset();
    closeServiceModal();
    renderAll();
    switchView('service');
    if (typeof showToast === 'function') showToast('Service visit logged.');
  });

  document.getElementById('export-inv-csv').addEventListener('click', () => {
    const products = window.SSEStore.getProducts(true);
    downloadCSV(
      'ss-enterprise-inventory.csv',
      ['SKU', 'Name', 'Category', 'Supplier', 'Location', 'Price', 'Stock', 'Min Stock', 'Updated'],
      products.map((p) => [p.sku, p.name, p.category, p.supplier, p.location, p.price, p.stock, p.minStock, p.updatedAt])
    );
  });

  document.getElementById('export-inq-csv').addEventListener('click', () => {
    const inquiries = window.SSEStore.getInquiries();
    downloadCSV(
      'ss-enterprise-inquiries.csv',
      ['ID', 'Date', 'Source', 'Priority', 'Assigned To', 'Name', 'Company', 'Contact', 'Topic', 'Status', 'Message', 'Notes'],
      inquiries.map((i) => [i.id, i.createdAt, i.source, i.priority, i.assignedTo, i.name, i.company, i.contact, i.topic, i.status, i.message, i.notes])
    );
  });

  document.getElementById('reset-demo-btn').addEventListener('click', () => {
    window.SSEStore.resetDefaults();
    renderAll();
    if (typeof showToast === 'function') showToast('Demo data restored.');
  });

  if (vndSearch) vndSearch.addEventListener('input', renderVendorsAndImports);
  if (vndCatFilter) vndCatFilter.addEventListener('change', renderVendorsAndImports);

  const openVndCatBtn = document.getElementById('open-vnd-cat-btn');
  if (openVndCatBtn) {
    openVndCatBtn.addEventListener('click', () => {
      const name = window.prompt('Enter new Vendor Category name:');
      if (name && name.trim()) {
        window.SSEStore.addVendorCategory(name.trim());
        renderVendorsAndImports();
        if (typeof showToast === 'function') showToast(`Added vendor category "${name.trim()}".`);
      }
    });
  }

  const openRegVnd = document.getElementById('open-register-vendor');
  if (openRegVnd) openRegVnd.addEventListener('click', () => openVendorModal(null));
  document.querySelectorAll('[data-close-vendor-modal]').forEach((el) => el.addEventListener('click', closeVendorModal));

  const openImpBtn = document.getElementById('open-import-order');
  if (openImpBtn) openImpBtn.addEventListener('click', openImportModal);
  document.querySelectorAll('[data-close-import-modal]').forEach((el) => el.addEventListener('click', closeImportModal));

  if (vndForm) {
    vndForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const phone = document.getElementById('vnd-phone').value.trim();
      const email = document.getElementById('vnd-email').value.trim();
      const record = {
        id: document.getElementById('vnd-id').value || '',
        name: document.getElementById('vnd-name').value.trim(),
        category: document.getElementById('vnd-category').value,
        contactPerson: document.getElementById('vnd-person').value.trim(),
        phone,
        email,
        contact: email ? `${phone} / ${email}` : phone,
        country: document.getElementById('vnd-country').value.trim(),
        gst: document.getElementById('vnd-gst').value.trim(),
        leadDays: Number(document.getElementById('vnd-lead').value || 7),
        terms: document.getElementById('vnd-terms').value.trim(),
        status: document.getElementById('vnd-status').value,
        productTypes: document.getElementById('vnd-products').value.trim()
      };
      window.SSEStore.upsertVendor(record);
      closeVendorModal();
      renderAll();
      if (typeof showToast === 'function') showToast(`Saved vendor "${record.name}".`);
    });
  }

  if (impForm) {
    impForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const order = window.SSEStore.addImportOrder({
        vendorId: document.getElementById('imp-vendor').value,
        productId: document.getElementById('imp-product').value,
        qty: Number(document.getElementById('imp-qty').value || 1),
        unitCost: Number(document.getElementById('imp-cost').value || 0),
        orderType: document.getElementById('imp-type').value,
        expectedDate: document.getElementById('imp-eta').value || '—',
        status: document.getElementById('imp-status').value,
        notes: document.getElementById('imp-notes').value.trim()
      });
      impForm.reset();
      closeImportModal();
      renderAll();
      if (typeof showToast === 'function') {
        showToast(order.stockSynced
          ? `Order ${order.id} received & +${order.qty} units added to Inventory!`
          : `Import request ${order.id} created.`);
      }
    });
  }

  const exportVndCsv = document.getElementById('export-vnd-csv');
  if (exportVndCsv) {
    exportVndCsv.addEventListener('click', () => {
      const vendors = window.SSEStore.getVendors();
      downloadCSV(
        'ss-enterprise-vendors.csv',
        ['ID', 'Name', 'Category', 'Contact Person', 'Phone', 'Email', 'Country', 'Lead Days', 'Terms', 'Products Supplied', 'Status'],
        vendors.map((v) => [
          v.id,
          v.name,
          v.category,
          v.contactPerson,
          v.phone || (v.contact ? v.contact.split('/')[0].trim() : ''),
          v.email || (v.contact && v.contact.includes('/') ? v.contact.split('/')[1].trim() : ''),
          v.country,
          v.leadDays,
          v.terms,
          v.productTypes,
          v.status
        ])
      );
    });
  }

  function renderVendorsAndImports() {
    if (!vndTbody || !impTbody) return;
    const categories = window.SSEStore.getVendorCategories();
    const vendors = window.SSEStore.getVendors();
    const orders = window.SSEStore.getImportOrders();
    const products = window.SSEStore.getProducts(true);

    const vMap = {};
    vendors.forEach((v) => { vMap[v.id] = v; });
    const pMap = {};
    products.forEach((p) => { pMap[p.id] = p; });

    // Populate vendor category dropdowns
    const prevCat = vndCatFilter.value || 'all';
    const catOpts = categories.map((c) => `<option value="${c}">${c}</option>`).join('');
    vndCatFilter.innerHTML = `<option value="all">All Vendor Categories</option>` + catOpts;
    vndCatFilter.value = prevCat;
    document.getElementById('vnd-category').innerHTML = catOpts;

    // Populate import modal selects
    document.getElementById('imp-vendor').innerHTML = vendors.map((v) => `<option value="${v.id}">${v.name} (${v.category})</option>`).join('');
    document.getElementById('imp-product').innerHTML = products.map((p) => `<option value="${p.id}">${p.sku} — ${p.name} (Stock: ${p.stock})</option>`).join('');

    // Vendor KPIs
    const pendingOrders = orders.filter((o) => o.status !== 'Received');
    const syncedOrders = orders.filter((o) => o.stockSynced);
    const totalImportVal = orders.reduce((s, o) => s + Number(o.qty || 0) * Number(o.unitCost || 0), 0);

    vendorKpiGrid.innerHTML = `
      <div class="kpi-card">
        <span class="kpi-card__label">REGISTERED VENDORS</span>
        <span class="kpi-card__value">${vendors.length}</span>
        <span class="kpi-card__sub">${categories.length} vendor categories</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">OPEN IMPORT / POs</span>
        <span class="kpi-card__value text-amber">${pendingOrders.length}</span>
        <span class="kpi-card__sub">Awaiting arrival &amp; sync</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">INVENTORY SYNCED</span>
        <span class="kpi-card__value text-blue">${syncedOrders.length}</span>
        <span class="kpi-card__sub">Received &amp; added to stock</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">PROCUREMENT VALUE</span>
        <span class="kpi-card__value">${formatINR(totalImportVal)}</span>
        <span class="kpi-card__sub">Total PO &amp; import value</span>
      </div>
    `;

    // Render Import Orders
    if (orders.length === 0) {
      impTbody.innerHTML = `<tr><td colspan="9" class="table-empty">No import or purchase requests yet.</td></tr>`;
    } else {
      impTbody.innerHTML = orders.map((o) => {
        const v = vMap[o.vendorId];
        const p = pMap[o.productId];
        const total = Number(o.qty || 0) * Number(o.unitCost || 0);
        return `
          <tr>
            <td class="mono">${o.id}</td>
            <td><strong>${v ? v.name : o.vendorId}</strong></td>
            <td>
              <strong>${p ? p.name : o.productId}</strong>
              <div class="muted">${p ? p.sku : ''} ${o.notes ? `· ${o.notes}` : ''}</div>
            </td>
            <td><strong>${o.qty}</strong></td>
            <td>${formatINR(total)}</td>
            <td>
              <div>${o.orderType}</div>
              <div class="muted">ETA: ${o.expectedDate}</div>
            </td>
            <td>
              <select class="field__input inq-status-select" data-imp-status="${o.id}" aria-label="Order status">
                ${['Requested', 'In Transit', 'Customs', 'Received'].map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`).join('')}
              </select>
            </td>
            <td>
              ${o.stockSynced
                ? `<span class="status-pill status-pill--ok">Synced (+${o.qty})</span>`
                : `<button type="button" class="btn btn--primary btn--xs" data-receive-imp="${o.id}">Mark Received &amp; Sync</button>`}
            </td>
            <td>
              <button type="button" class="btn btn--danger btn--xs" data-del-imp="${o.id}">Delete</button>
            </td>
          </tr>
        `;
      }).join('');

      impTbody.querySelectorAll('[data-imp-status]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const res = window.SSEStore.updateImportOrderStatus(sel.getAttribute('data-imp-status'), sel.value);
          renderAll();
          if (res && res.syncedNow && typeof showToast === 'function') {
            showToast(`Order marked Received — +${res.order.qty} units added to Inventory!`);
          } else if (typeof showToast === 'function') {
            showToast(`Order status updated to ${sel.value}.`);
          }
        });
      });

      impTbody.querySelectorAll('[data-receive-imp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const res = window.SSEStore.updateImportOrderStatus(btn.getAttribute('data-receive-imp'), 'Received');
          renderAll();
          if (res && res.syncedNow && typeof showToast === 'function') {
            showToast(`Received! +${res.order.qty} units automatically added to Inventory.`);
          }
        });
      });

      impTbody.querySelectorAll('[data-del-imp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.SSEStore.deleteImportOrder(btn.getAttribute('data-del-imp'));
          renderAll();
          if (typeof showToast === 'function') showToast('Import request deleted.');
        });
      });
    }

    // Render Registered Vendors
    const q = (vndSearch.value || '').trim().toLowerCase();
    const catFilter = vndCatFilter.value;
    const filteredVendors = vendors.filter((v) => {
      if (catFilter !== 'all' && v.category !== catFilter) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.id.toLowerCase().includes(q) ||
        (v.phone || '').toLowerCase().includes(q) ||
        (v.email || '').toLowerCase().includes(q) ||
        (v.contactPerson || '').toLowerCase().includes(q) ||
        (v.productTypes || '').toLowerCase().includes(q)
      );
    });

    if (filteredVendors.length === 0) {
      vndTbody.innerHTML = `<tr><td colspan="8" class="table-empty">No vendors match your filter.</td></tr>`;
    } else {
      vndTbody.innerHTML = filteredVendors.map((v) => {
        const phone = v.phone || (v.contact ? v.contact.split('/')[0].trim() : '—');
        const email = v.email || (v.contact && v.contact.includes('/') ? v.contact.split('/')[1].trim() : '');
        return `
          <tr>
            <td class="mono">${v.id}</td>
            <td>
              <strong>${v.name}</strong>
              <div class="muted">${v.contactPerson}${email ? ` · ${email}` : ''}</div>
              <div class="muted">${v.country || ''} ${v.gst ? `· Tax: ${v.gst}` : ''}</div>
            </td>
            <td class="mono" style="white-space: nowrap;">
              <a href="tel:${phone.replace(/[^+\d]/g, '')}" class="text-blue" style="text-decoration: none; font-weight: 600;">${phone}</a>
            </td>
            <td>${v.category}</td>
            <td>${v.productTypes}</td>
            <td>
              <div>${v.leadDays} days lead</div>
              <div class="muted">${v.terms}</div>
            </td>
            <td><span class="status-pill ${v.status === 'On Hold' ? 'status-pill--warn' : 'status-pill--ok'}">${v.status}</span></td>
            <td>
              <div class="row-actions">
                <button type="button" class="btn btn--outline btn--xs" data-edit-vnd="${v.id}">Edit</button>
                <button type="button" class="btn btn--danger btn--xs" data-del-vnd="${v.id}">Remove</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      vndTbody.querySelectorAll('[data-edit-vnd]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const v = window.SSEStore.getVendors().find((x) => x.id === btn.getAttribute('data-edit-vnd'));
          if (v) openVendorModal(v);
        });
      });

      vndTbody.querySelectorAll('[data-del-vnd]').forEach((btn) => {
        btn.addEventListener('click', () => {
          window.SSEStore.deleteVendor(btn.getAttribute('data-del-vnd'));
          renderAll();
          if (typeof showToast === 'function') showToast('Vendor removed.');
        });
      });
    }
  }

  function openVendorModal(vendor = null) {
    clearTimeout(vndModalTimer);
    vndModalTitle.textContent = vendor ? `Edit ${vendor.name}` : 'Register New Vendor';
    document.getElementById('vnd-id').value = vendor ? vendor.id : '';
    document.getElementById('vnd-name').value = vendor ? vendor.name : '';
    document.getElementById('vnd-category').value = vendor ? vendor.category : (window.SSEStore.getVendorCategories()[0] || '');
    document.getElementById('vnd-person').value = vendor ? vendor.contactPerson || '' : '';
    document.getElementById('vnd-phone').value = vendor ? (vendor.phone || (vendor.contact ? vendor.contact.split('/')[0].trim() : '')) : '';
    document.getElementById('vnd-email').value = vendor ? (vendor.email || (vendor.contact && vendor.contact.includes('/') ? vendor.contact.split('/')[1].trim() : '')) : '';
    document.getElementById('vnd-country').value = vendor ? vendor.country || '' : 'India (Domestic)';
    document.getElementById('vnd-gst').value = vendor ? vendor.gst || '' : '';
    document.getElementById('vnd-lead').value = vendor ? vendor.leadDays || 7 : 7;
    document.getElementById('vnd-terms').value = vendor ? vendor.terms || 'Net 30' : 'Net 30';
    document.getElementById('vnd-status').value = vendor ? vendor.status || 'Approved' : 'Approved';
    document.getElementById('vnd-products').value = vendor ? vendor.productTypes || '' : '';

    vndModal.hidden = false;
    vndModal.classList.remove('is-closing');
    vndModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => vndModal.classList.add('is-open'));
  }

  function closeVendorModal() {
    if (vndModal.hidden || vndModal.classList.contains('is-closing')) return;
    vndModal.classList.remove('is-open');
    vndModal.classList.add('is-closing');
    vndModal.setAttribute('aria-hidden', 'true');
    vndModalTimer = setTimeout(() => {
      vndModal.hidden = true;
      vndModal.classList.remove('is-closing');
    }, 280);
  }

  function openImportModal() {
    clearTimeout(impModalTimer);
    impModal.hidden = false;
    impModal.classList.remove('is-closing');
    impModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => impModal.classList.add('is-open'));
  }

  function closeImportModal() {
    if (impModal.hidden || impModal.classList.contains('is-closing')) return;
    impModal.classList.remove('is-open');
    impModal.classList.add('is-closing');
    impModal.setAttribute('aria-hidden', 'true');
    impModalTimer = setTimeout(() => {
      impModal.hidden = true;
      impModal.classList.remove('is-closing');
    }, 280);
  }

  function renderAll() {
    renderDashboard();
    renderInventory();
    renderProductListing();
    renderInquiries();
    renderVendorsAndImports();
    renderServiceLogs();
    renderProcurement();
  }

  renderAll();
})();
