(() => {
  "use strict";

  const STORAGE_KEY = "atelier_mini_cart_v1";
  const FREE_SHIPPING_THRESHOLD = 75;
  const STANDARD_SHIPPING_FEE = 7.99;

  const PROMO_CODES = {
    MINI10: { type: "percent", value: 10, minSubtotal: 0, label: "10% off" },
    SAVE20: { type: "percent", value: 20, minSubtotal: 80, label: "20% off orders $80+" },
    FREESHIP: { type: "shipping", value: 0, minSubtotal: 0, label: "Free shipping" }
  };

  const PRODUCTS = [
    {
      id: "ceramic-mug",
      name: "Speckled Ceramic Mug",
      category: "Kitchen",
      price: 22.0,
      stock: 8,
      badge: "Bestseller",
      description: "Hand-glazed stoneware mug, 320 ml capacity with heat-retaining walls.",
      color: "#c25934",
      icon: "mug"
    },
    {
      id: "desk-lamp",
      name: "Minimalist Brass Lamp",
      category: "Workspace",
      price: 68.0,
      stock: 5,
      badge: "New",
      description: "Dimmable warm-LED task lamp with weighted matte base and swivel arm.",
      color: "#a87e2d",
      icon: "lamp"
    },
    {
      id: "canvas-tote",
      name: "Heavyweight Canvas Tote",
      category: "Carry",
      price: 34.0,
      stock: 12,
      badge: null,
      description: "16 oz organic cotton canvas with reinforced handles and interior pocket.",
      color: "#3b5b4f",
      icon: "tote"
    },
    {
      id: "mech-notebook",
      name: "Dot-Grid Hardcover Notebook",
      category: "Workspace",
      price: 18.5,
      stock: 15,
      badge: null,
      description: "192 lay-flat pages of 120 gsm fountain-pen friendly ivory paper.",
      color: "#2c4666",
      icon: "notebook"
    },
    {
      id: "insulated-flask",
      name: "Matte Insulated Flask",
      category: "Carry",
      price: 29.0,
      stock: 9,
      badge: "Popular",
      description: "Double-wall stainless steel keeps drinks cold 24h or hot 12h.",
      color: "#434852",
      icon: "flask"
    },
    {
      id: "wireless-speaker",
      name: "Pocket Acoustic Speaker",
      category: "Tech",
      price: 54.0,
      stock: 4,
      badge: "Limited",
      description: "Compact anodized aluminum Bluetooth speaker with 14-hour battery life.",
      color: "#734b3c",
      icon: "speaker"
    },
    {
      id: "espresso-kettle",
      name: "Gooseneck Pour Kettle",
      category: "Kitchen",
      price: 46.0,
      stock: 6,
      badge: null,
      description: "Precision spout control for pour-over coffee and loose-leaf tea.",
      color: "#26262a",
      icon: "kettle"
    },
    {
      id: "usb-hub",
      name: "Braided USB-C Dock",
      category: "Tech",
      price: 39.0,
      stock: 10,
      badge: null,
      description: "4-in-1 aluminum hub with 100W pass-through charging and 4K HDMI.",
      color: "#4d596b",
      icon: "hub"
    }
  ];

  // State
  const state = {
    cart: {}, // { [productId]: quantity }
    promoCode: null,
    activeCategory: "All",
    searchQuery: "",
    sortBy: "featured"
  };

  // DOM References
  const els = {
    productGrid: document.getElementById("productGrid"),
    emptyCatalog: document.getElementById("emptyCatalog"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    categoryTabs: document.getElementById("categoryTabs"),
    searchInput: document.getElementById("searchInput"),
    sortSelect: document.getElementById("sortSelect"),
    openCartBtn: document.getElementById("openCartBtn"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    cartBackdrop: document.getElementById("cartBackdrop"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartCountBadge: document.getElementById("cartCountBadge"),
    drawerItemSummary: document.getElementById("drawerItemSummary"),
    shippingText: document.getElementById("shippingText"),
    shippingProgressBar: document.getElementById("shippingProgressBar"),
    cartItemsContainer: document.getElementById("cartItemsContainer"),
    drawerFooter: document.getElementById("drawerFooter"),
    promoForm: document.getElementById("promoForm"),
    promoInput: document.getElementById("promoInput"),
    promoFeedback: document.getElementById("promoFeedback"),
    subtotalValue: document.getElementById("subtotalValue"),
    discountRow: document.getElementById("discountRow"),
    appliedPromoLabel: document.getElementById("appliedPromoLabel"),
    discountValue: document.getElementById("discountValue"),
    shippingValue: document.getElementById("shippingValue"),
    totalValue: document.getElementById("totalValue"),
    clearCartBtn: document.getElementById("clearCartBtn"),
    checkoutBtn: document.getElementById("checkoutBtn"),
    checkoutModal: document.getElementById("checkoutModal"),
    checkoutSummaryText: document.getElementById("checkoutSummaryText"),
    orderReceipt: document.getElementById("orderReceipt"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    toastContainer: document.getElementById("toastContainer")
  };

  // Helpers
  function formatMoney(amount) {
    return `$${amount.toFixed(2)}`;
  }

  function getProductById(id) {
    return PRODUCTS.find((p) => p.id === id);
  }

  function getProductSvg(iconName, color) {
    const stroke = color || "#18181b";
    const icons = {
      mug: `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M16 22h24v20a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10V22z" fill="#fff"/>
        <path d="M40 26h5a5 5 0 0 1 0 10h-5"/>
        <path d="M23 14c0-2 2-3 2-5M31 14c0-2 2-3 2-5"/>
      </svg>`,
      lamp: `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 50h20M32 50V26"/>
        <path d="M20 26h24l-5-12H25l-5 12z" fill="#fff"/>
        <path d="M27 30h10"/>
      </svg>`,
      tote: `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="16" y="22" width="32" height="30" rx="3" fill="#fff"/>
        <path d="M24 22v-4a8 8 0 0 1 16 0v4"/>
        <path d="M25 32h14"/>
      </svg>`,
      notebook: `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="18" y="12" width="28" height="40" rx="3" fill="#fff"/>
        <path d="M24 12v40M30 24h10M30 31h8"/>
      </svg>`,
      flask: `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="24" y="12" width="16" height="7" rx="2" fill="#fff"/>
        <path d="M24 19l-3 6v23a4 4 0 0 0 4 4h14a4 4 0 0 0 4-4V25l-3-6H24z" fill="#fff"/>
        <path d="M21 32h22"/>
      </svg>`,
      speaker: `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="16" y="16" width="32" height="32" rx="6" fill="#fff"/>
        <circle cx="32" cy="34" r="8"/>
        <circle cx="32" cy="34" r="2.5" fill="${stroke}"/>
        <circle cx="32" cy="21" r="1.5" fill="${stroke}"/>
      </svg>`,
      kettle: `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 26h20l3 22H17l3-22z" fill="#fff"/>
        <path d="M24 26c0-4 12-4 12 0M28 20h4"/>
        <path d="M40 30h6a4 4 0 0 1 0 12h-4"/>
        <path d="M18 42c-6 0-6-10-10-12"/>
      </svg>`,
      hub: `<svg viewBox="0 0 64 64" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <rect x="14" y="26" width="30" height="14" rx="4" fill="#fff"/>
        <path d="M44 33h7a4 4 0 0 1 4 4v8"/>
        <path d="M21 33h4M29 33h4M37 33h2"/>
      </svg>`
    };
    return icons[iconName] || icons.mug;
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 2300);
  }

  // Persistence
  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cart: state.cart,
          promoCode: state.promoCode
        })
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.cart === "object") {
        for (const [id, qty] of Object.entries(parsed.cart)) {
          const product = getProductById(id);
          const validQty = Number(qty);
          if (product && Number.isInteger(validQty) && validQty > 0) {
            state.cart[id] = Math.min(validQty, product.stock);
          }
        }
      }
      if (parsed && typeof parsed.promoCode === "string" && PROMO_CODES[parsed.promoCode]) {
        state.promoCode = parsed.promoCode;
      }
    } catch {
      // Ignore malformed stored state
    }
  }

  // Cart Calculations
  function getCartEntries() {
    return Object.entries(state.cart)
      .map(([id, qty]) => {
        const product = getProductById(id);
        return product ? { product, qty } : null;
      })
      .filter(Boolean);
  }

  function calculateTotals() {
    const entries = getCartEntries();
    const itemCount = entries.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = entries.reduce((sum, item) => sum + item.product.price * item.qty, 0);

    let discount = 0;
    let activePromo = state.promoCode ? PROMO_CODES[state.promoCode] : null;
    if (activePromo && subtotal < activePromo.minSubtotal) {
      activePromo = null;
    }

    if (activePromo && activePromo.type === "percent") {
      discount = subtotal * (activePromo.value / 100);
    }

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const qualifiesFreeShipping =
      subtotal === 0 ||
      discountedSubtotal >= FREE_SHIPPING_THRESHOLD ||
      (activePromo && activePromo.type === "shipping");

    const shipping = qualifiesFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
    const total = discountedSubtotal + shipping;

    return {
      entries,
      itemCount,
      subtotal,
      discount,
      discountedSubtotal,
      shipping,
      total,
      activePromo
    };
  }

  // Cart Mutations
  function addToCart(productId) {
    const product = getProductById(productId);
    if (!product) return;

    const currentQty = state.cart[productId] || 0;
    if (currentQty >= product.stock) {
      showToast(`Max stock reached for ${product.name}`);
      return;
    }

    state.cart[productId] = currentQty + 1;
    saveState();
    renderAll();

    els.cartCountBadge.classList.remove("bump");
    void els.cartCountBadge.offsetWidth;
    els.cartCountBadge.classList.add("bump");
    showToast(`Added ${product.name} to cart`);
  }

  function updateQuantity(productId, delta) {
    const product = getProductById(productId);
    if (!product) return;

    const currentQty = state.cart[productId] || 0;
    const nextQty = currentQty + delta;

    if (nextQty <= 0) {
      delete state.cart[productId];
    } else if (nextQty > product.stock) {
      showToast(`Only ${product.stock} in stock`);
      return;
    } else {
      state.cart[productId] = nextQty;
    }

    saveState();
    renderAll();
  }

  function removeFromCart(productId) {
    const product = getProductById(productId);
    delete state.cart[productId];
    saveState();
    renderAll();
    if (product) showToast(`Removed ${product.name}`);
  }

  function clearCart() {
    state.cart = {};
    state.promoCode = null;
    els.promoInput.value = "";
    hidePromoFeedback();
    saveState();
    renderAll();
  }

  // Promo Feedback
  function showPromoFeedback(message, isSuccess) {
    els.promoFeedback.textContent = message;
    els.promoFeedback.classList.remove("hidden", "success", "error");
    els.promoFeedback.classList.add(isSuccess ? "success" : "error");
  }

  function hidePromoFeedback() {
    els.promoFeedback.textContent = "";
    els.promoFeedback.classList.add("hidden");
    els.promoFeedback.classList.remove("success", "error");
  }

  // Rendering
  function renderCategoryTabs() {
    const categories = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
    els.categoryTabs.innerHTML = categories
      .map(
        (cat) => `
          <button
            type="button"
            class="category-tab ${state.activeCategory === cat ? "active" : ""}"
            role="tab"
            aria-selected="${state.activeCategory === cat}"
            data-category="${cat}"
          >
            ${cat}
          </button>
        `
      )
      .join("");
  }

  function getFilteredProducts() {
    const query = state.searchQuery.trim().toLowerCase();
    const filtered = PRODUCTS.filter((product) => {
      const matchesCat = state.activeCategory === "All" || product.category === state.activeCategory;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });

    const sorted = [...filtered];
    if (state.sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === "name-asc") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    return sorted;
  }

  function renderCatalog() {
    const items = getFilteredProducts();
    if (items.length === 0) {
      els.productGrid.innerHTML = "";
      els.emptyCatalog.classList.remove("hidden");
      return;
    }

    els.emptyCatalog.classList.add("hidden");
    els.productGrid.innerHTML = items
      .map((product) => {
        const inCart = state.cart[product.id] || 0;
        const remaining = product.stock - inCart;
        const outOfStock = remaining <= 0;

        return `
          <article class="product-card">
            <div class="product-visual">
              ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
              ${getProductSvg(product.icon, product.color)}
            </div>
            <div class="product-body">
              <span class="product-category">${product.category}</span>
              <h3 class="product-title">${product.name}</h3>
              <p class="product-desc">${product.description}</p>
              <div class="product-footer">
                <div>
                  <span class="product-price">${formatMoney(product.price)}</span>
                  <span class="stock-note">
                    ${outOfStock ? "Max in cart" : `${remaining} available`}
                  </span>
                </div>
                <button
                  type="button"
                  class="btn btn-primary"
                  data-add-id="${product.id}"
                  ${outOfStock ? "disabled" : ""}
                >
                  ${inCart > 0 ? `Add (${inCart})` : "Add to Cart"}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderCart() {
    const totals = calculateTotals();
    els.cartCountBadge.textContent = totals.itemCount;
    els.drawerItemSummary.textContent = `${totals.itemCount} ${totals.itemCount === 1 ? "item" : "items"}`;

    // Shipping progress bar
    if (totals.subtotal === 0) {
      els.shippingText.textContent = `Free shipping on orders over ${formatMoney(FREE_SHIPPING_THRESHOLD)}`;
      els.shippingProgressBar.style.width = "0%";
    } else if (totals.shipping === 0) {
      els.shippingText.textContent = "You unlocked free shipping!";
      els.shippingProgressBar.style.width = "100%";
    } else {
      const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.discountedSubtotal);
      const pct = Math.min(100, Math.round((totals.discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100));
      els.shippingText.textContent = `Add ${formatMoney(remaining)} more for free shipping`;
      els.shippingProgressBar.style.width = `${pct}%`;
    }

    // Cart items
    if (totals.entries.length === 0) {
      els.cartItemsContainer.innerHTML = `
        <div class="empty-cart">
          <div class="empty-cart-icon" aria-hidden="true">🛍️</div>
          <p><strong>Your cart is empty</strong></p>
          <p>Add some everyday essentials from the catalog to get started.</p>
        </div>
      `;
      els.drawerFooter.classList.add("hidden");
      return;
    }

    els.drawerFooter.classList.remove("hidden");
    els.cartItemsContainer.innerHTML = totals.entries
      .map(({ product, qty }) => {
        const lineTotal = product.price * qty;
        return `
          <div class="cart-item">
            <div class="cart-item-thumb">
              ${getProductSvg(product.icon, product.color)}
            </div>
            <div class="cart-item-details">
              <div class="cart-item-top">
                <h3 class="cart-item-title">${product.name}</h3>
                <button
                  type="button"
                  class="remove-item-btn"
                  data-remove-id="${product.id}"
                  aria-label="Remove ${product.name}"
                >
                  Remove
                </button>
              </div>
              <span class="stock-note">${formatMoney(product.price)} each</span>
              <div class="cart-item-bottom">
                <div class="qty-stepper" aria-label="Quantity for ${product.name}">
                  <button
                    type="button"
                    class="qty-btn"
                    data-qty-id="${product.id}"
                    data-delta="-1"
                    aria-label="Decrease quantity"
                  >−</button>
                  <span class="qty-value">${qty}</span>
                  <button
                    type="button"
                    class="qty-btn"
                    data-qty-id="${product.id}"
                    data-delta="1"
                    aria-label="Increase quantity"
                    ${qty >= product.stock ? "disabled" : ""}
                  >+</button>
                </div>
                <span class="cart-item-total">${formatMoney(lineTotal)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    // Summary rows
    els.subtotalValue.textContent = formatMoney(totals.subtotal);
    if (totals.discount > 0 && state.promoCode) {
      els.discountRow.classList.remove("hidden");
      els.appliedPromoLabel.textContent = state.promoCode;
      els.discountValue.textContent = `-${formatMoney(totals.discount)}`;
    } else {
      els.discountRow.classList.add("hidden");
    }
    els.shippingValue.textContent = totals.shipping === 0 ? "Free" : formatMoney(totals.shipping);
    els.totalValue.textContent = formatMoney(totals.total);

    if (state.promoCode && !totals.activePromo) {
      const rule = PROMO_CODES[state.promoCode];
      showPromoFeedback(
        `Code ${state.promoCode} requires ${formatMoney(rule.minSubtotal)} subtotal`,
        false
      );
    } else if (state.promoCode && totals.activePromo) {
      els.promoInput.value = state.promoCode;
      showPromoFeedback(`Applied ${state.promoCode} (${totals.activePromo.label})`, true);
    }
  }

  function renderAll() {
    renderCategoryTabs();
    renderCatalog();
    renderCart();
  }

  // Drawer Open / Close
  function openDrawer() {
    els.cartDrawer.classList.add("open");
    els.cartDrawer.setAttribute("aria-hidden", "false");
    els.cartBackdrop.classList.remove("hidden");
    els.closeCartBtn.focus();
  }

  function closeDrawer() {
    els.cartDrawer.classList.remove("open");
    els.cartDrawer.setAttribute("aria-hidden", "true");
    els.cartBackdrop.classList.add("hidden");
    els.openCartBtn.focus();
  }

  // Checkout Modal
  function handleCheckout() {
    const totals = calculateTotals();
    if (totals.entries.length === 0) return;

    const orderNum = `AM-${Math.floor(100000 + Math.random() * 900000)}`;
    els.checkoutSummaryText.textContent = `Order #${orderNum} has been placed successfully.`;

    const lines = totals.entries.map(
      ({ product, qty }) => `
        <div class="receipt-line">
          <span>${qty} × ${product.name}</span>
          <span>${formatMoney(product.price * qty)}</span>
        </div>
      `
    );

    if (totals.discount > 0) {
      lines.push(`
        <div class="receipt-line">
          <span>Promo (${state.promoCode})</span>
          <span>-${formatMoney(totals.discount)}</span>
        </div>
      `);
    }

    lines.push(`
      <div class="receipt-line">
        <span>Shipping</span>
        <span>${totals.shipping === 0 ? "Free" : formatMoney(totals.shipping)}</span>
      </div>
      <div class="receipt-line receipt-total">
        <span>Total Paid</span>
        <span>${formatMoney(totals.total)}</span>
      </div>
    `);

    els.orderReceipt.innerHTML = lines.join("");
    closeDrawer();
    els.checkoutModal.classList.remove("hidden");
    els.closeModalBtn.focus();
    clearCart();
  }

  // Event Listeners
  function bindEvents() {
    els.categoryTabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category]");
      if (!btn) return;
      state.activeCategory = btn.dataset.category;
      renderAll();
    });

    els.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderCatalog();
    });

    els.sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      state.activeCategory = "All";
      state.searchQuery = "";
      state.sortBy = "featured";
      els.searchInput.value = "";
      els.sortSelect.value = "featured";
      renderAll();
    });

    els.productGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-add-id]");
      if (!btn) return;
      addToCart(btn.dataset.addId);
    });

    els.cartItemsContainer.addEventListener("click", (e) => {
      const qtyBtn = e.target.closest("[data-qty-id]");
      if (qtyBtn) {
        updateQuantity(qtyBtn.dataset.qtyId, Number(qtyBtn.dataset.delta));
        return;
      }
      const removeBtn = e.target.closest("[data-remove-id]");
      if (removeBtn) {
        removeFromCart(removeBtn.dataset.removeId);
      }
    });

    els.promoForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = els.promoInput.value.trim().toUpperCase();
      if (!code) {
        state.promoCode = null;
        hidePromoFeedback();
        saveState();
        renderCart();
        return;
      }

      const promo = PROMO_CODES[code];
      if (!promo) {
        showPromoFeedback("Invalid code. Try MINI10, SAVE20, or FREESHIP.", false);
        return;
      }

      state.promoCode = code;
      saveState();
      renderCart();
    });

    els.openCartBtn.addEventListener("click", openDrawer);
    els.closeCartBtn.addEventListener("click", closeDrawer);
    els.cartBackdrop.addEventListener("click", closeDrawer);
    els.clearCartBtn.addEventListener("click", () => {
      clearCart();
      showToast("Cart cleared");
    });
    els.checkoutBtn.addEventListener("click", handleCheckout);
    els.closeModalBtn.addEventListener("click", () => {
      els.checkoutModal.classList.add("hidden");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (!els.checkoutModal.classList.contains("hidden")) {
          els.checkoutModal.classList.add("hidden");
        } else if (els.cartDrawer.classList.contains("open")) {
          closeDrawer();
        }
      }
    });
  }

  // Init
  loadState();
  bindEvents();
  renderAll();
})();
