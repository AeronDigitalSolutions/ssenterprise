const modal = document.getElementById('inquiry-modal');
const modalTitle = document.getElementById('modal-title');
const inquiryTopic = document.getElementById('inquiry-topic');
const inquiryForm = document.getElementById('inquiry-form');
const toast = document.getElementById('toast');
const navToggle = document.getElementById('nav-toggle');
const mobileNav = document.getElementById('mobile-nav');
const productGrid = document.getElementById('product-grid');
const filterTabs = document.querySelectorAll('.filter-tab');
const contactForm = document.getElementById('contact-form');

let toastTimer = null;
let modalCloseTimer = null;

// Staggered entrance observer
const revealElements = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08 }
);

revealElements.forEach((el) => observer.observe(el));

// Mobile nav toggle
if (navToggle && mobileNav) {
  navToggle.addEventListener('click', () => {
    const isHidden = mobileNav.hidden;
    mobileNav.hidden = !isHidden;
    navToggle.setAttribute('aria-expanded', String(isHidden));
  });
}

// Smooth Toast Entrance & Exit
function showToast(message) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;

  requestAnimationFrame(() => {
    toast.classList.add('is-visible');
  });

  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
    setTimeout(() => {
      toast.hidden = true;
    }, 300);
  }, 3200);
}

// Smooth Modal Entrance & Exit
function openModal(topic) {
  if (!modal) return;
  clearTimeout(modalCloseTimer);
  modalTitle.textContent = topic || 'Inquire Now';
  inquiryTopic.value = topic || 'General Inquiry';

  modal.hidden = false;
  modal.classList.remove('is-closing');
  modal.setAttribute('aria-hidden', 'false');

  requestAnimationFrame(() => {
    modal.classList.add('is-open');
  });
}

function closeModal() {
  if (!modal || modal.hidden || modal.classList.contains('is-closing')) return;

  modal.classList.remove('is-open');
  modal.classList.add('is-closing');
  modal.setAttribute('aria-hidden', 'true');

  modalCloseTimer = setTimeout(() => {
    modal.hidden = true;
    modal.classList.remove('is-closing');
  }, 280);
}

function bindInquiryTriggers(root = document) {
  root.querySelectorAll('[data-open-inquiry]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openModal(trigger.getAttribute('data-open-inquiry'));
    });
  });
}

bindInquiryTriggers();

document.querySelectorAll('[data-close-modal]').forEach((closer) => {
  closer.addEventListener('click', closeModal);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal && !modal.hidden) {
    closeModal();
  }
});

// Capture Modal Inquiry into SSEStore
if (inquiryForm) {
  inquiryForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const topic = inquiryTopic.value;
    const nameEl = document.getElementById('inquiry-name');
    const contactEl = document.getElementById('inquiry-contact');
    const notesEl = document.getElementById('inquiry-notes');

    if (window.SSEStore) {
      window.SSEStore.addInquiry({
        source: 'Product Modal',
        name: nameEl ? nameEl.value.trim() : '',
        company: '—',
        contact: contactEl ? contactEl.value.trim() : '',
        topic,
        message: notesEl ? notesEl.value.trim() : ''
      });
    }

    inquiryForm.reset();
    closeModal();
    showToast(`Inquiry captured for "${topic}". Viewable in Management Panel.`);
  });
}

// Capture Contact Us Form into SSEStore
if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = document.getElementById('contact-name')?.value.trim() || '';
    const company = document.getElementById('contact-company')?.value.trim() || '—';
    const contact = document.getElementById('contact-info')?.value.trim() || '';
    const topic = document.getElementById('contact-interest')?.value || 'General Inquiry';
    const message = document.getElementById('contact-message')?.value.trim() || '';

    if (window.SSEStore) {
      window.SSEStore.addInquiry({
        source: 'Contact Form',
        name,
        company,
        contact,
        topic,
        message
      });
    }

    contactForm.reset();
    showToast('Inquiry captured! Our team can now review it in the Management Panel.');
  });
}

const storeSearch = document.getElementById('store-search');
const storeCatSelect = document.getElementById('store-cat-select');
const catalogCount = document.getElementById('catalog-count');
const detailModal = document.getElementById('product-detail-modal');
let detailModalTimer = null;
let currentPartFilter = 'all';

function openDetailModal(groupId) {
  if (!detailModal || !window.SSEStore) return;
  const groups = window.SSEStore.getGroupedCatalog();
  const item = groups.find((g) => g.id === groupId || (g.variants || []).some((v) => v.id === groupId));
  if (!item) return;

  const variants = item.variants && item.variants.length ? item.variants : [item];
  const primary = variants[0];

  clearTimeout(detailModalTimer);
  document.getElementById('detail-img').src = item.image;
  document.getElementById('detail-img').alt = item.name;
  document.getElementById('detail-badge').textContent = variants.length > 1
    ? `${variants.length} VARIANTS · ${item.partType.toUpperCase()}`
    : `${primary.sku} · ${item.partType.toUpperCase()}`;
  document.getElementById('detail-title').textContent = item.name;
  document.getElementById('detail-cat').textContent = item.category;
  document.getElementById('detail-desc').textContent = item.description;

  const inquireBtn = document.getElementById('detail-inquire-btn');
  inquireBtn.onclick = () => {
    closeDetailModal();
    setTimeout(() => openModal(item.name), 220);
  };

  // Render Variants / Options section
  const variantsTitle = document.getElementById('detail-variants-title');
  const variantsList = document.getElementById('detail-variants-list');
  if (variantsTitle && variantsList) {
    variantsTitle.textContent = `Available Variants & Options (${variants.length})`;
    variantsList.innerHTML = variants.map((v) => `
      <div class="variant-chip-card">
        <div>
          <span class="subpart-row__sku">${v.sku}</span>
          <strong class="variant-chip-card__name">${v.variantLabel || v.name}</strong>
        </div>
        <button type="button" class="btn btn--primary btn--xs" data-inquire-variant="${v.name}">
          Inquire
        </button>
      </div>
    `).join('');

    variantsList.querySelectorAll('[data-inquire-variant]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const topic = btn.getAttribute('data-inquire-variant');
        closeDetailModal();
        setTimeout(() => openModal(topic), 220);
      });
    });
  }

  const related = window.SSEStore.getRelatedParts(primary);
  const subTitle = document.getElementById('detail-sub-title');
  const subList = document.getElementById('detail-sub-list');

  subTitle.textContent = item.partType === 'Main Part'
    ? `Compatible Sub-Parts & Spares (${related.length})`
    : `Compatible Main Burner Assemblies (${related.length})`;

  subList.innerHTML = related.map((sub) => `
    <div class="subpart-row">
      <img src="${sub.image}" alt="" class="subpart-row__img" />
      <div class="subpart-row__info">
        <span class="subpart-row__sku">${sub.sku} · ${sub.category}</span>
        <strong class="subpart-row__name">${sub.name}</strong>
      </div>
      <div class="subpart-row__actions">
        <button type="button" class="btn btn--outline btn--xs" data-inspect-sub="${sub.id}">View</button>
        <button type="button" class="btn btn--primary btn--xs" data-inquire-sub="${sub.name}">Inquire</button>
      </div>
    </div>
  `).join('');

  subList.querySelectorAll('[data-inspect-sub]').forEach((btn) => {
    btn.addEventListener('click', () => openDetailModal(btn.getAttribute('data-inspect-sub')));
  });

  subList.querySelectorAll('[data-inquire-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const topic = btn.getAttribute('data-inquire-sub');
      closeDetailModal();
      setTimeout(() => openModal(topic), 220);
    });
  });

  detailModal.hidden = false;
  detailModal.classList.remove('is-closing');
  detailModal.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => detailModal.classList.add('is-open'));
}

function closeDetailModal() {
  if (!detailModal || detailModal.hidden || detailModal.classList.contains('is-closing')) return;
  detailModal.classList.remove('is-open');
  detailModal.classList.add('is-closing');
  detailModal.setAttribute('aria-hidden', 'true');
  detailModalTimer = setTimeout(() => {
    detailModal.hidden = true;
    detailModal.classList.remove('is-closing');
  }, 280);
}

document.querySelectorAll('[data-close-detail-modal]').forEach((el) => {
  el.addEventListener('click', closeDetailModal);
});

function renderProducts() {
  if (!productGrid || !window.SSEStore) return;

  const q = (storeSearch?.value || '').trim().toLowerCase();
  const catFilter = storeCatSelect?.value || 'all';
  const groups = window.SSEStore.getGroupedCatalog();
  const totalRaw = window.SSEStore.getProducts(false).length;

  const items = groups.filter((item) => {
    if (currentPartFilter !== 'all' && item.partType !== currentPartFilter && item.category !== currentPartFilter) {
      return false;
    }
    if (catFilter !== 'all' && item.category !== catFilter) return false;
    if (!q) return true;
    const variantText = (item.variants || []).map((v) => `${v.name} ${v.sku}`).join(' ').toLowerCase();
    return (
      item.name.toLowerCase().includes(q) ||
      (item.sku || '').toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q) ||
      variantText.includes(q)
    );
  });

  if (catalogCount) {
    catalogCount.textContent = `Showing ${items.length} product groups (${totalRaw} total SKUs) — click any product to view variants & sub-parts`;
  }

  if (items.length === 0) {
    productGrid.innerHTML = `<p class="empty-state">No products match your search or filter.</p>`;
    return;
  }

  productGrid.innerHTML = items.map((item) => {
    const vCount = (item.variants || []).length;
    const variantPreview = vCount > 1
      ? item.variants.slice(0, 3).map((v) => `<span class="spec-chip">${v.variantLabel}</span>`).join('') + (vCount > 3 ? `<span class="spec-chip">+${vCount - 3} more</span>` : '')
      : (item.specs || []).map((spec) => `<span class="spec-chip">${spec}</span>`).join('');

    return `
      <article class="product-card product-card--clickable" data-product-id="${item.id}">
        <div class="product-card__media">
          <img src="${item.image}" alt="${item.name}" class="product-card__img" />
          <span class="card__badge card__badge--${item.accent || 'blue'}">${vCount > 1 ? `${vCount} VARIANTS` : (item.badge || 'SYSTEM')}</span>
        </div>
        <div class="product-card__body">
          <div class="product-card__meta-row">
            <span class="product-card__sku">${vCount > 1 ? `${vCount} Options` : (item.sku || '')}</span>
            <span class="product-card__cap">${item.category || ''}</span>
          </div>
          <h2 class="product-card__title">${item.name}</h2>
          <p class="product-card__desc">${item.description}</p>
          <div class="product-card__specs">${variantPreview}</div>
          <div class="product-card__actions">
            <button type="button" class="btn btn--outline btn--sm product-card__sub-btn" data-view-parts="${item.id}">
              ${vCount > 1 ? 'Select Variant' : 'View Sub-Parts'}
            </button>
            <button type="button" class="btn btn--primary btn--sm product-card__inq-btn" data-open-inquiry="${item.name}">
              Inquire Now
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  productGrid.querySelectorAll('.product-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-open-inquiry]')) return;
      openDetailModal(card.getAttribute('data-product-id'));
    });
  });

  bindInquiryTriggers(productGrid);
}

if (productGrid) {
  const params = new URLSearchParams(window.location.search);
  const initialCat = params.get('cat');
  if (initialCat === 'gas' && storeCatSelect) {
    storeCatSelect.value = 'Gas Train Core Units';
  } else if (initialCat === 'oil' && storeCatSelect) {
    storeCatSelect.value = 'Oil / Fuel Core Units';
  } else if (initialCat === 'spares') {
    currentPartFilter = 'Spare Part';
  }

  filterTabs.forEach((tab) => {
    const isMatch = tab.getAttribute('data-filter') === currentPartFilter;
    tab.classList.toggle('is-active', isMatch);
    tab.setAttribute('aria-selected', String(isMatch));

    tab.addEventListener('click', () => {
      currentPartFilter = tab.getAttribute('data-filter');
      filterTabs.forEach((t) => {
        const match = t === tab;
        t.classList.toggle('is-active', match);
        t.setAttribute('aria-selected', String(match));
      });
      renderProducts();
    });
  });

  if (storeSearch) storeSearch.addEventListener('input', renderProducts);
  if (storeCatSelect) storeCatSelect.addEventListener('change', renderProducts);

  renderProducts();
}
