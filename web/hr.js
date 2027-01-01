(function () {
  const HR_STORAGE_KEY = 'sse_enterprise_hr_v1';

  const GRADE_HIKE = {
    'A+': 0.15,
    'A': 0.10,
    'B': 0.06,
    'C': 0.03
  };

  const DEFAULT_CATEGORIES = [
    {
      id: 'cat-g1',
      code: 'G-1',
      name: 'Senior Combustion Engineer',
      baseAnnual: 720000,
      monthlyOffs: 5,
      description: 'Boiler commissioning, dual-fuel retrofits & plant supervision'
    },
    {
      id: 'cat-g2',
      code: 'G-2',
      name: 'Field Service Technician',
      baseAnnual: 420000,
      monthlyOffs: 4,
      description: 'On-site burner tuning, nozzle calibration & emergency support'
    },
    {
      id: 'cat-g3',
      code: 'G-3',
      name: 'Workshop & Assembly Staff',
      baseAnnual: 300000,
      monthlyOffs: 4,
      description: 'Gas train fabrication, spare parts kitting & bench testing'
    },
    {
      id: 'cat-g4',
      code: 'G-4',
      name: 'Sales & Office Operations',
      baseAnnual: 360000,
      monthlyOffs: 4,
      description: 'Quotations, client inquiries, inventory & billing coordination'
    }
  ];

  const DEFAULT_EMPLOYEES = [
    {
      id: 'EMP-101',
      name: 'Rohan Deshmukh',
      role: 'Lead Combustion Engineer',
      contact: '+91 98220 11402',
      joined: '2022-04-12',
      categoryId: 'cat-g1',
      grade: 'A+',
      requestedAnnual: 780000,
      approvedAnnual: 750000,
      offsAllowed: 5,
      offsTaken: 2
    },
    {
      id: 'EMP-102',
      name: 'Amitabh Verma',
      role: 'Senior Burner Technician',
      contact: '+91 97650 88219',
      joined: '2023-08-01',
      categoryId: 'cat-g2',
      grade: 'A',
      requestedAnnual: 450000,
      approvedAnnual: 432000,
      offsAllowed: 4,
      offsTaken: 3
    },
    {
      id: 'EMP-103',
      name: 'Neha Kulkarni',
      role: 'Operations & Accounts Executive',
      contact: 'neha@ssenterprise.in',
      joined: '2024-02-15',
      categoryId: 'cat-g4',
      grade: 'B',
      requestedAnnual: 384000,
      approvedAnnual: 360000,
      offsAllowed: 4,
      offsTaken: 1
    },
    {
      id: 'EMP-104',
      name: 'Suresh Yadav',
      role: 'Workshop Assembly Fitter',
      contact: '+91 91450 22310',
      joined: '2025-01-10',
      categoryId: 'cat-g3',
      grade: 'B',
      requestedAnnual: 312000,
      approvedAnnual: 300000,
      offsAllowed: 4,
      offsTaken: 4
    }
  ];

  function loadHR() {
    try {
      const raw = window.localStorage.getItem(HR_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.categories) && Array.isArray(parsed.employees)) {
          if (!Array.isArray(parsed.slips)) parsed.slips = [];
          return parsed;
        }
      }
    } catch (_) {
      // Fallback
    }
    const init = {
      categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
      employees: JSON.parse(JSON.stringify(DEFAULT_EMPLOYEES)),
      slips: [],
      nextEmpNum: 105
    };
    saveHR(init);
    return init;
  }

  function saveHR(data) {
    try {
      window.localStorage.setItem(HR_STORAGE_KEY, JSON.stringify(data));
    } catch (_) {
      // Ignore
    }
  }

  function formatINR(val) {
    return '₹' + Math.round(Number(val || 0)).toLocaleString('en-IN');
  }

  // Elements
  const kpiGrid = document.getElementById('hr-kpi-grid');
  const hrTabs = document.querySelectorAll('[data-hr-tab]');
  const hrPanels = {
    employees: document.getElementById('hr-panel-employees'),
    categories: document.getElementById('hr-panel-categories'),
    appraisal: document.getElementById('hr-panel-appraisal'),
    slips: document.getElementById('hr-panel-slips')
  };

  const empSearch = document.getElementById('emp-search');
  const empCatFilter = document.getElementById('emp-cat-filter');
  const empTbody = document.getElementById('employees-tbody');
  const catGrid = document.getElementById('categories-grid');
  const appraisalTbody = document.getElementById('appraisal-tbody');

  const slipEmp = document.getElementById('slip-emp');
  const slipMonth = document.getElementById('slip-month');
  const slipOffsTaken = document.getElementById('slip-offs-taken');
  const slipBonus = document.getElementById('slip-bonus');
  const slipForm = document.getElementById('slip-form');
  const payslipPreview = document.getElementById('payslip-preview');
  const slipHistoryList = document.getElementById('slip-history-list');

  const empModal = document.getElementById('emp-modal');
  const empForm = document.getElementById('emp-form');
  const catModal = document.getElementById('cat-modal');
  const catForm = document.getElementById('cat-form');

  let empModalTimer = null;
  let catModalTimer = null;

  function getCategoryMap(state) {
    const map = {};
    state.categories.forEach((c) => { map[c.id] = c; });
    return map;
  }

  function computeSlipNumbers(emp, offsTaken, bonus) {
    const monthlyGross = Number(emp.approvedAnnual || 0) / 12;
    const basic = monthlyGross * 0.50;
    const hra = monthlyGross * 0.25;
    const conveyance = monthlyGross * 0.15;
    const special = monthlyGross * 0.10;
    const totalEarnings = monthlyGross + Number(bonus || 0);

    const extraUnpaidOffs = Math.max(0, Number(offsTaken || 0) - Number(emp.offsAllowed || 0));
    const perDay = monthlyGross / 30;
    const leaveDeduction = extraUnpaidOffs * perDay;
    const pf = basic * 0.12;
    const profTax = monthlyGross >= 15000 ? 200 : 0;
    const totalDeductions = pf + profTax + leaveDeduction;
    const netPay = Math.max(0, totalEarnings - totalDeductions);

    return {
      monthlyGross,
      basic,
      hra,
      conveyance,
      special,
      bonus: Number(bonus || 0),
      totalEarnings,
      extraUnpaidOffs,
      leaveDeduction,
      pf,
      profTax,
      totalDeductions,
      netPay
    };
  }

  function renderKPIs(state) {
    const annualPayroll = state.employees.reduce((s, e) => s + Number(e.approvedAnnual || 0), 0);
    const monthlyPayroll = annualPayroll / 12;
    const avgOffs = state.employees.length
      ? (state.employees.reduce((s, e) => s + Number(e.offsAllowed || 0), 0) / state.employees.length).toFixed(1)
      : 0;

    kpiGrid.innerHTML = `
      <div class="kpi-card">
        <span class="kpi-card__label">ONBOARDED STAFF</span>
        <span class="kpi-card__value">${state.employees.length}</span>
        <span class="kpi-card__sub">${state.categories.length} grading categories</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">MONTHLY PAYROLL</span>
        <span class="kpi-card__value text-blue">${formatINR(monthlyPayroll)}</span>
        <span class="kpi-card__sub">Gross monthly commitment</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">ANNUAL PAYROLL (CTC)</span>
        <span class="kpi-card__value">${formatINR(annualPayroll)}</span>
        <span class="kpi-card__sub">Yearly salary budget</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-card__label">AVG PAID OFFS / MO</span>
        <span class="kpi-card__value text-amber">${avgOffs}</span>
        <span class="kpi-card__sub">${state.slips.length} salary slips saved</span>
      </div>
    `;
  }

  function populateCategoryDropdowns(state) {
    const opts = state.categories.map((c) => `<option value="${c.id}">${c.code} — ${c.name}</option>`).join('');
    document.getElementById('emp-category').innerHTML = opts;

    const currentFilter = empCatFilter.value || 'all';
    empCatFilter.innerHTML = `<option value="all">All Categories</option>` + opts;
    empCatFilter.value = currentFilter;
  }

  function renderEmployees(state) {
    const catMap = getCategoryMap(state);
    const q = (empSearch.value || '').trim().toLowerCase();
    const catFilter = empCatFilter.value;

    const list = state.employees.filter((e) => {
      if (catFilter !== 'all' && e.categoryId !== catFilter) return false;
      if (!q) return true;
      const catName = (catMap[e.categoryId]?.name || '').toLowerCase();
      return (
        e.id.toLowerCase().includes(q) ||
        e.name.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });

    if (list.length === 0) {
      empTbody.innerHTML = `<tr><td colspan="8" class="table-empty">No employees match your filter.</td></tr>`;
      return;
    }

    empTbody.innerHTML = list.map((e) => {
      const cat = catMap[e.categoryId];
      const remaining = Number(e.offsAllowed || 0) - Number(e.offsTaken || 0);
      const offCls = remaining < 0 ? 'status-pill--danger' : remaining === 0 ? 'status-pill--warn' : 'status-pill--ok';
      return `
        <tr>
          <td class="mono">${e.id}</td>
          <td>
            <strong>${e.name}</strong>
            <div class="muted">${e.role} · ${e.contact}</div>
          </td>
          <td>
            <strong>${cat ? `${cat.code} · ${cat.name}` : 'Unassigned'}</strong>
            <div class="muted">Joined ${e.joined}</div>
          </td>
          <td>
            <div>${formatINR(e.requestedAnnual)}/yr</div>
            <div class="muted">${formatINR(e.requestedAnnual / 12)}/mo</div>
          </td>
          <td>
            <strong class="text-blue">${formatINR(e.approvedAnnual)}/yr</strong>
            <div class="muted">${formatINR(e.approvedAnnual / 12)}/mo</div>
          </td>
          <td>
            <div class="qty-control">
              <button type="button" class="qty-btn" data-off-id="${e.id}" data-off-delta="-1">−</button>
              <span class="qty-val">${e.offsTaken}/${e.offsAllowed}</span>
              <button type="button" class="qty-btn" data-off-id="${e.id}" data-off-delta="1">+</button>
            </div>
            <div style="margin-top:4px;"><span class="status-pill ${offCls}">${remaining >= 0 ? `${remaining} left` : `${Math.abs(remaining)} unpaid`}</span></div>
          </td>
          <td><span class="grade-badge grade-badge--${e.grade === 'A+' ? 'aplus' : e.grade.toLowerCase()}">Grade ${e.grade}</span></td>
          <td>
            <div class="row-actions">
              <button type="button" class="btn btn--outline btn--xs" data-emp-slip="${e.id}">Slip</button>
              <button type="button" class="btn btn--outline btn--xs" data-edit-emp="${e.id}">Edit</button>
              <button type="button" class="btn btn--danger btn--xs" data-del-emp="${e.id}">Remove</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    empTbody.querySelectorAll('[data-off-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = loadHR();
        const emp = s.employees.find((x) => x.id === btn.getAttribute('data-off-id'));
        if (!emp) return;
        emp.offsTaken = Math.max(0, Number(emp.offsTaken || 0) + Number(btn.getAttribute('data-off-delta')));
        saveHR(s);
        renderAll();
      });
    });

    empTbody.querySelectorAll('[data-edit-emp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = loadHR();
        const emp = s.employees.find((x) => x.id === btn.getAttribute('data-edit-emp'));
        if (emp) openEmpModal(emp);
      });
    });

    empTbody.querySelectorAll('[data-emp-slip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-emp-slip');
        switchHRTab('slips');
        slipEmp.value = id;
        syncSlipInputsFromEmp();
        renderPayslipPreview();
      });
    });

    empTbody.querySelectorAll('[data-del-emp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = loadHR();
        s.employees = s.employees.filter((x) => x.id !== btn.getAttribute('data-del-emp'));
        saveHR(s);
        renderAll();
        if (typeof showToast === 'function') showToast('Employee removed.');
      });
    });
  }

  function renderCategories(state) {
    catGrid.innerHTML = state.categories.map((cat) => {
      const count = state.employees.filter((e) => e.categoryId === cat.id).length;
      return `
        <article class="dash-card">
          <div class="dash-card__head">
            <div>
              <span class="section__eyebrow">${cat.code} · ${count} STAFF</span>
              <h3 class="dash-card__title">${cat.name}</h3>
            </div>
            <div class="row-actions">
              <button type="button" class="btn btn--outline btn--xs" data-edit-cat="${cat.id}">Edit</button>
              <button type="button" class="btn btn--danger btn--xs" data-del-cat="${cat.id}">Delete</button>
            </div>
          </div>
          <p class="muted" style="margin: 0 0 14px;">${cat.description || 'Standard employee grade'}</p>
          <div class="cat-metrics">
            <div>
              <span class="muted">Base Annual CTC</span>
              <strong>${formatINR(cat.baseAnnual)} / yr</strong>
            </div>
            <div>
              <span class="muted">Monthly Gross</span>
              <strong class="text-blue">${formatINR(cat.baseAnnual / 12)} / mo</strong>
            </div>
            <div>
              <span class="muted">Paid Offs / Month</span>
              <strong class="text-amber">${cat.monthlyOffs} offs</strong>
            </div>
          </div>
        </article>
      `;
    }).join('');

    catGrid.querySelectorAll('[data-edit-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = loadHR();
        const cat = s.categories.find((c) => c.id === btn.getAttribute('data-edit-cat'));
        if (cat) openCatModal(cat);
      });
    });

    catGrid.querySelectorAll('[data-del-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = loadHR();
        const id = btn.getAttribute('data-del-cat');
        if (s.categories.length <= 1) {
          if (typeof showToast === 'function') showToast('At least one category must remain.');
          return;
        }
        s.categories = s.categories.filter((c) => c.id !== id);
        saveHR(s);
        renderAll();
        if (typeof showToast === 'function') showToast('Category deleted.');
      });
    });
  }

  function renderAppraisal(state) {
    const catMap = getCategoryMap(state);
    appraisalTbody.innerHTML = state.employees.map((e) => {
      const cat = catMap[e.categoryId];
      const hike = GRADE_HIKE[e.grade] ?? 0.06;
      const decidedAnnual = Math.round(Number(e.approvedAnnual || 0) * (1 + hike));
      return `
        <tr>
          <td>
            <strong>${e.name}</strong>
            <div class="muted">${e.id} · ${e.role}</div>
          </td>
          <td>${cat ? `${cat.code} (${cat.name})` : '—'}</td>
          <td>${formatINR(e.requestedAnnual)}/yr</td>
          <td>${formatINR(e.approvedAnnual)}/yr</td>
          <td>
            <select class="field__input inq-status-select" data-app-grade="${e.id}">
              ${['A+', 'A', 'B', 'C'].map((g) => `<option value="${g}" ${e.grade === g ? 'selected' : ''}>Grade ${g} (+${Math.round(GRADE_HIKE[g] * 100)}%)</option>`).join('')}
            </select>
          </td>
          <td><strong class="text-blue">${formatINR(decidedAnnual)}/yr</strong></td>
          <td>${formatINR(decidedAnnual / 12)}/mo</td>
          <td>
            <button type="button" class="btn btn--primary btn--xs" data-apply-hike="${e.id}" data-new-annual="${decidedAnnual}">
              Apply Revision
            </button>
          </td>
        </tr>
      `;
    }).join('');

    appraisalTbody.querySelectorAll('[data-app-grade]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const s = loadHR();
        const emp = s.employees.find((x) => x.id === sel.getAttribute('data-app-grade'));
        if (!emp) return;
        emp.grade = sel.value;
        saveHR(s);
        renderAll();
      });
    });

    appraisalTbody.querySelectorAll('[data-apply-hike]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = loadHR();
        const emp = s.employees.find((x) => x.id === btn.getAttribute('data-apply-hike'));
        if (!emp) return;
        emp.approvedAnnual = Number(btn.getAttribute('data-new-annual'));
        saveHR(s);
        renderAll();
        if (typeof showToast === 'function') showToast(`Updated ${emp.name}'s annual salary to ${formatINR(emp.approvedAnnual)}.`);
      });
    });
  }

  function populateSlipSelect(state) {
    const prev = slipEmp.value;
    slipEmp.innerHTML = state.employees.map((e) => `<option value="${e.id}">${e.id} — ${e.name}</option>`).join('');
    if (prev && state.employees.some((e) => e.id === prev)) {
      slipEmp.value = prev;
    }
    if (!slipMonth.value) {
      slipMonth.value = new Date().toISOString().slice(0, 7);
    }
  }

  function syncSlipInputsFromEmp() {
    const s = loadHR();
    const emp = s.employees.find((e) => e.id === slipEmp.value);
    if (emp) {
      slipOffsTaken.value = emp.offsTaken || 0;
    }
  }

  function renderPayslipPreview() {
    const s = loadHR();
    const emp = s.employees.find((e) => e.id === slipEmp.value) || s.employees[0];
    if (!emp) {
      payslipPreview.innerHTML = `<p class="muted">Onboard an employee to generate a salary slip.</p>`;
      return;
    }
    const cat = getCategoryMap(s)[emp.categoryId];
    const calc = computeSlipNumbers(emp, slipOffsTaken.value, slipBonus.value);
    const monthStr = slipMonth.value || new Date().toISOString().slice(0, 7);

    payslipPreview.innerHTML = `
      <div class="payslip__header">
        <div>
          <strong class="payslip__brand">SS Enterprise</strong>
          <div class="payslip__sub">Gas &amp; Oil Burners • Since 1998</div>
        </div>
        <div style="text-align: right;">
          <span class="payslip__tag">SALARY SLIP</span>
          <div class="payslip__sub">Period: ${monthStr}</div>
        </div>
      </div>

      <div class="payslip__emp-grid">
        <div><span>Employee:</span> <strong>${emp.name} (${emp.id})</strong></div>
        <div><span>Category / Grade:</span> <strong>${cat ? `${cat.code} — ${cat.name}` : '—'} (Grade ${emp.grade})</strong></div>
        <div><span>Designation:</span> <strong>${emp.role}</strong></div>
        <div><span>Monthly Offs:</span> <strong>${slipOffsTaken.value} taken / ${emp.offsAllowed} allowed (${calc.extraUnpaidOffs} unpaid)</strong></div>
      </div>

      <div class="payslip__cols">
        <div>
          <h4 class="payslip__col-title">Earnings</h4>
          <div class="payslip__line"><span>Basic Salary (50%)</span><span>${formatINR(calc.basic)}</span></div>
          <div class="payslip__line"><span>HRA (25%)</span><span>${formatINR(calc.hra)}</span></div>
          <div class="payslip__line"><span>Field &amp; Conveyance (15%)</span><span>${formatINR(calc.conveyance)}</span></div>
          <div class="payslip__line"><span>Special Allowance (10%)</span><span>${formatINR(calc.special)}</span></div>
          <div class="payslip__line"><span>Bonus / Incentive</span><span>${formatINR(calc.bonus)}</span></div>
          <div class="payslip__total"><span>Total Earnings</span><span>${formatINR(calc.totalEarnings)}</span></div>
        </div>

        <div>
          <h4 class="payslip__col-title">Deductions</h4>
          <div class="payslip__line"><span>Provident Fund (EPF 12%)</span><span>${formatINR(calc.pf)}</span></div>
          <div class="payslip__line"><span>Professional Tax</span><span>${formatINR(calc.profTax)}</span></div>
          <div class="payslip__line"><span>Unpaid Offs (${calc.extraUnpaidOffs} days)</span><span>${formatINR(calc.leaveDeduction)}</span></div>
          <div class="payslip__total"><span>Total Deductions</span><span>${formatINR(calc.totalDeductions)}</span></div>
        </div>
      </div>

      <div class="payslip__net">
        <div>
          <span>NET PAYABLE SALARY</span>
          <div class="payslip__sub">Annualized CTC: ${formatINR(emp.approvedAnnual)} / yr</div>
        </div>
        <strong class="payslip__net-val">${formatINR(calc.netPay)}</strong>
      </div>
    `;
  }

  function renderSlipHistory(state) {
    if (!state.slips.length) {
      slipHistoryList.innerHTML = `<p class="muted">No saved slips yet. Click "Save &amp; Record Slip" to archive one.</p>`;
      return;
    }
    slipHistoryList.innerHTML = state.slips.map((sl) => `
      <div class="alert-row">
        <div>
          <strong>${sl.empName} (${sl.month})</strong>
          <div class="muted">${sl.empId} · Net: ${formatINR(sl.netPay)} · Offs: ${sl.offsTaken}/${sl.offsAllowed}</div>
        </div>
        <span class="status-pill status-pill--ok">Recorded</span>
      </div>
    `).join('');
  }

  function switchHRTab(key) {
    hrTabs.forEach((t) => {
      const match = t.getAttribute('data-hr-tab') === key;
      t.classList.toggle('is-active', match);
      t.setAttribute('aria-selected', String(match));
    });
    Object.entries(hrPanels).forEach(([k, el]) => {
      if (el) el.hidden = k !== key;
    });
  }

  function openEmpModal(emp = null) {
    clearTimeout(empModalTimer);
    const s = loadHR();
    populateCategoryDropdowns(s);

    document.getElementById('emp-modal-title').textContent = emp ? `Edit ${emp.name}` : 'Onboard New Employee';
    document.getElementById('emp-id').value = emp ? emp.id : '';
    document.getElementById('emp-name').value = emp ? emp.name : '';
    document.getElementById('emp-role').value = emp ? emp.role : '';
    document.getElementById('emp-contact').value = emp ? emp.contact : '';
    document.getElementById('emp-joined').value = emp ? emp.joined : new Date().toISOString().slice(0, 10);
    document.getElementById('emp-category').value = emp ? emp.categoryId : (s.categories[0]?.id || '');
    document.getElementById('emp-grade').value = emp ? emp.grade : 'B';
    document.getElementById('emp-requested').value = emp ? emp.requestedAnnual : (s.categories[0]?.baseAnnual || 420000);
    document.getElementById('emp-approved').value = emp ? emp.approvedAnnual : (s.categories[0]?.baseAnnual || 420000);
    document.getElementById('emp-offs-allowed').value = emp ? emp.offsAllowed : (s.categories[0]?.monthlyOffs ?? 4);
    document.getElementById('emp-offs-taken').value = emp ? emp.offsTaken : 0;

    empModal.hidden = false;
    empModal.classList.remove('is-closing');
    empModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => empModal.classList.add('is-open'));
  }

  function closeEmpModal() {
    if (empModal.hidden || empModal.classList.contains('is-closing')) return;
    empModal.classList.remove('is-open');
    empModal.classList.add('is-closing');
    empModal.setAttribute('aria-hidden', 'true');
    empModalTimer = setTimeout(() => {
      empModal.hidden = true;
      empModal.classList.remove('is-closing');
    }, 280);
  }

  function openCatModal(cat = null) {
    clearTimeout(catModalTimer);
    document.getElementById('cat-modal-title').textContent = cat ? `Edit ${cat.name}` : 'Create Employee Category';
    document.getElementById('cat-id').value = cat ? cat.id : '';
    document.getElementById('cat-code').value = cat ? cat.code : '';
    document.getElementById('cat-name').value = cat ? cat.name : '';
    document.getElementById('cat-base-annual').value = cat ? cat.baseAnnual : 400000;
    document.getElementById('cat-offs').value = cat ? cat.monthlyOffs : 4;
    document.getElementById('cat-desc').value = cat ? cat.description || '' : '';

    catModal.hidden = false;
    catModal.classList.remove('is-closing');
    catModal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => catModal.classList.add('is-open'));
  }

  function closeCatModal() {
    if (catModal.hidden || catModal.classList.contains('is-closing')) return;
    catModal.classList.remove('is-open');
    catModal.classList.add('is-closing');
    catModal.setAttribute('aria-hidden', 'true');
    catModalTimer = setTimeout(() => {
      catModal.hidden = true;
      catModal.classList.remove('is-closing');
    }, 280);
  }

  // Event listeners
  hrTabs.forEach((tab) => {
    tab.addEventListener('click', () => switchHRTab(tab.getAttribute('data-hr-tab')));
  });

  empSearch.addEventListener('input', () => renderEmployees(loadHR()));
  empCatFilter.addEventListener('change', () => renderEmployees(loadHR()));

  document.getElementById('open-onboard-btn').addEventListener('click', () => openEmpModal(null));
  document.getElementById('open-onboard-btn-2').addEventListener('click', () => openEmpModal(null));
  document.querySelectorAll('[data-close-emp-modal]').forEach((el) => el.addEventListener('click', closeEmpModal));

  document.getElementById('open-category-btn').addEventListener('click', () => openCatModal(null));
  document.getElementById('open-category-btn-2').addEventListener('click', () => openCatModal(null));
  document.querySelectorAll('[data-close-cat-modal]').forEach((el) => el.addEventListener('click', closeCatModal));

  // Auto-fill base salary & offs when selecting category during new onboarding
  document.getElementById('emp-category').addEventListener('change', (e) => {
    if (document.getElementById('emp-id').value) return;
    const s = loadHR();
    const cat = s.categories.find((c) => c.id === e.target.value);
    if (cat) {
      document.getElementById('emp-approved').value = cat.baseAnnual;
      document.getElementById('emp-offs-allowed').value = cat.monthlyOffs;
    }
  });

  empForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = loadHR();
    const existingId = document.getElementById('emp-id').value;
    const id = existingId || `EMP-${s.nextEmpNum++}`;

    const record = {
      id,
      name: document.getElementById('emp-name').value.trim(),
      role: document.getElementById('emp-role').value.trim(),
      contact: document.getElementById('emp-contact').value.trim(),
      joined: document.getElementById('emp-joined').value,
      categoryId: document.getElementById('emp-category').value,
      grade: document.getElementById('emp-grade').value,
      requestedAnnual: Number(document.getElementById('emp-requested').value || 0),
      approvedAnnual: Number(document.getElementById('emp-approved').value || 0),
      offsAllowed: Number(document.getElementById('emp-offs-allowed').value || 0),
      offsTaken: Number(document.getElementById('emp-offs-taken').value || 0)
    };

    const idx = s.employees.findIndex((x) => x.id === id);
    if (idx >= 0) s.employees[idx] = record;
    else s.employees.unshift(record);

    saveHR(s);
    closeEmpModal();
    renderAll();
    if (typeof showToast === 'function') showToast(`Saved employee ${record.name} (${record.id}).`);
  });

  catForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = loadHR();
    const existingId = document.getElementById('cat-id').value;
    const id = existingId || `cat-${Date.now()}`;

    const record = {
      id,
      code: document.getElementById('cat-code').value.trim(),
      name: document.getElementById('cat-name').value.trim(),
      baseAnnual: Number(document.getElementById('cat-base-annual').value || 0),
      monthlyOffs: Number(document.getElementById('cat-offs').value || 0),
      description: document.getElementById('cat-desc').value.trim()
    };

    const idx = s.categories.findIndex((c) => c.id === id);
    if (idx >= 0) s.categories[idx] = record;
    else s.categories.push(record);

    saveHR(s);
    closeCatModal();
    renderAll();
    if (typeof showToast === 'function') showToast(`Saved category "${record.name}".`);
  });

  slipEmp.addEventListener('change', () => {
    syncSlipInputsFromEmp();
    renderPayslipPreview();
  });
  slipMonth.addEventListener('change', renderPayslipPreview);
  slipOffsTaken.addEventListener('input', renderPayslipPreview);
  slipBonus.addEventListener('input', renderPayslipPreview);

  slipForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const s = loadHR();
    const emp = s.employees.find((x) => x.id === slipEmp.value);
    if (!emp) return;
    const calc = computeSlipNumbers(emp, slipOffsTaken.value, slipBonus.value);
    s.slips.unshift({
      empId: emp.id,
      empName: emp.name,
      month: slipMonth.value,
      offsTaken: Number(slipOffsTaken.value || 0),
      offsAllowed: emp.offsAllowed,
      netPay: calc.netPay
    });
    saveHR(s);
    renderAll();
    if (typeof showToast === 'function') showToast(`Salary slip recorded for ${emp.name} (${slipMonth.value}).`);
  });

  document.getElementById('print-slip-btn').addEventListener('click', () => window.print());

  document.getElementById('hr-reset-btn').addEventListener('click', () => {
    const fresh = {
      categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
      employees: JSON.parse(JSON.stringify(DEFAULT_EMPLOYEES)),
      slips: [],
      nextEmpNum: 105
    };
    saveHR(fresh);
    renderAll();
    if (typeof showToast === 'function') showToast('HR demo data restored.');
  });

  function renderAll() {
    const state = loadHR();
    renderKPIs(state);
    populateCategoryDropdowns(state);
    renderEmployees(state);
    renderCategories(state);
    renderAppraisal(state);
    populateSlipSelect(state);
    renderPayslipPreview();
    renderSlipHistory(state);
  }

  renderAll();
  syncSlipInputsFromEmp();
  renderPayslipPreview();
})();
