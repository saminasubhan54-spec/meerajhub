const WHATSAPP_NUMBERS = [
  { number: '923121400272', label: '+92 312 1400272' },
  { number: '923333333985', label: '+92 333 3333985' },
];
const STORE_EMAIL = 'saminasubhan54@gmail.com';
const CART_STORAGE_KEY = 'meeraj_store_cart_v3';
const LEGACY_CART_STORAGE_KEY = 'meeraj_store_cart_v2';
const LEGACY_CUSTOMER_STORAGE_KEY = 'meeraj_store_customer_v2';
const PRODUCT_IDS = ['comb', 'oil', 'perfume', 'cream', 'loofah'];
const PRODUCT_NAMES = {
  comb: 'Comb',
  oil: 'Hair Oil',
  perfume: 'Perfume',
  cream: 'Cream',
  loofah: 'Natural Loofah Bath Sponge',
};
const PRODUCT_CATEGORIES = {
  hair: 'Hair Care',
  fragrance: 'Fragrance',
  skin: 'Skin Care',
  bath: 'Bath & Body',
};
let cartSyncQueue = Promise.resolve();
const FALLBACK_PRODUCTS = [
  { id: 'comb', name: 'Comb', category: 'hair', price_pkr: 1100, stock: null },
  { id: 'oil', name: 'Hair Oil', category: 'hair', price_pkr: 950, stock: null },
  { id: 'perfume', name: 'Perfume', category: 'fragrance', price_pkr: 3050, stock: null },
  { id: 'cream', name: 'Cream', category: 'skin', price_pkr: 950, stock: null },
  { id: 'loofah', name: 'Natural Loofah Bath Sponge', category: 'bath', price_pkr: 450, stock: null },
];
const PRODUCT_ART_SVGS = {
  comb:
    '<svg viewBox="0 0 260 220" aria-hidden="true">' +
    '<ellipse cx="130" cy="176" rx="76" ry="10" fill="#5e4b36" fill-opacity="0.16"/>' +
    '<g transform="translate(36 62) rotate(-8 94 48)">' +
    '<rect x="0" y="0" width="188" height="36" rx="12" fill="#48301e"/>' +
    '<g fill="#48301e">' +
    '<rect x="14" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="30" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="46" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="62" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="78" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="94" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="110" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="126" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="142" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="158" y="34" width="6.5" height="58" rx="3.2"/>' +
    '<rect x="174" y="34" width="6.5" height="58" rx="3.2"/>' +
    '</g>' +
    '<text x="94" y="22" text-anchor="middle" fill="#e5cfa4" font-family="Georgia, serif" font-size="8" letter-spacing="3">MEERAJ</text>' +
    '</g></svg>',
  oil:
    '<svg viewBox="0 0 260 220" aria-hidden="true">' +
    '<ellipse cx="130" cy="181" rx="43" ry="8" fill="#6b5239" fill-opacity="0.14"/>' +
    '<rect x="108" y="46" width="44" height="22" rx="5" fill="#3b2a1e"/>' +
    '<rect x="115" y="65" width="30" height="11" rx="3" fill="#bd873f"/>' +
    '<rect x="91" y="76" width="78" height="91" rx="15" fill="#d8a34d" stroke="#996437" stroke-width="3"/>' +
    '<path d="M101 88h11v65h-11z" fill="#fff5df" opacity="0.42"/>' +
    '<rect x="101" y="105" width="58" height="42" rx="4" fill="#fff7e9" stroke="#b57e46" stroke-width="1.5"/>' +
    '<text x="130" y="123" text-anchor="middle" fill="#33271d" font-family="Georgia, serif" font-size="9" letter-spacing="2">MEERAJ</text>' +
    '<line x1="113" y1="129" x2="147" y2="129" stroke="#c28d45" stroke-width="1"/>' +
    '<text x="130" y="140" text-anchor="middle" fill="#6f4a27" font-family="sans-serif" font-size="6.2" letter-spacing="1.2">HAIR OIL</text>' +
    '</svg>',
  perfume:
    '<svg viewBox="0 0 260 220" aria-hidden="true">' +
    '<ellipse cx="130" cy="186" rx="56" ry="9" fill="#293d31" fill-opacity="0.18"/>' +
    '<g transform="translate(76 24)">' +
    '<rect x="35" y="0" width="38" height="32" rx="4" fill="#1b4438"/>' +
    '<rect x="40" y="32" width="28" height="10" fill="#c9ab78"/>' +
    '<rect x="8" y="42" width="92" height="118" rx="11" fill="#e6d4b5" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.5"/>' +
    '<rect x="15" y="60" width="78" height="92" rx="7" fill="#c39d62" fill-opacity="0.3"/>' +
    '<rect x="27" y="76" width="54" height="58" rx="2" fill="#faf7f0" stroke="#c8a875" stroke-width="0.9"/>' +
    '<text x="54" y="99" text-anchor="middle" fill="#16181a" font-family="Georgia, serif" font-size="9" letter-spacing="2">MEERAJ</text>' +
    '<line x1="39" y1="106" x2="69" y2="106" stroke="#c8a875" stroke-width="0.8"/>' +
    '<text x="54" y="118" text-anchor="middle" fill="#5e646b" font-family="sans-serif" font-size="6.2" letter-spacing="1.4">PARFUM</text>' +
    '</g></svg>',
  cream:
    '<svg viewBox="0 0 260 220" aria-hidden="true">' +
    '<ellipse cx="130" cy="180" rx="64" ry="10" fill="#6b5239" fill-opacity="0.16"/>' +
    '<g transform="translate(65 62)">' +
    '<rect x="8" y="0" width="114" height="22" rx="5" fill="#c7a36d"/>' +
    '<path d="M12 22h106l6 78c0 8-6 14-14 14H20c-8 0-14-6-14-14l6-78z" fill="#efe8dc" stroke="#ffffff" stroke-opacity="0.7" stroke-width="1.3"/>' +
    '<rect x="29" y="46" width="72" height="44" rx="2" fill="#ffffff" stroke="#16181a" stroke-opacity="0.12" stroke-width="0.9"/>' +
    '<text x="65" y="65" text-anchor="middle" fill="#16181a" font-family="Georgia, serif" font-size="9" letter-spacing="2">MEERAJ</text>' +
    '<line x1="48" y1="71" x2="82" y2="71" stroke="#b48a5a" stroke-width="0.8"/>' +
    '<text x="65" y="81" text-anchor="middle" fill="#5e646b" font-family="sans-serif" font-size="6.2" letter-spacing="1.4">CREAM</text>' +
    '</g></svg>',
  loofah:
    '<svg viewBox="0 0 260 220" aria-hidden="true">' +
    '<ellipse cx="130" cy="181" rx="54" ry="9" fill="#6b5239" fill-opacity="0.14"/>' +
    '<path d="M127 77c-8-22 8-39 25-35 14 3 19 16 15 31l-4 10" fill="none" stroke="#9e6d3d" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M91 111c-2-26 19-44 42-37 14-19 46-13 51 9 23 5 31 29 18 47 4 22-18 39-39 29-19 14-43 8-51-9-20 1-32-19-21-39z" fill="#d7a66e" stroke="#9e6d3d" stroke-width="4"/>' +
    '<g fill="none" stroke="#f7dfbf" stroke-linecap="round" stroke-width="3" opacity="0.9">' +
    '<path d="M99 100c14 13 28 14 41 2s26-14 40-3"/>' +
    '<path d="M91 117c14 12 29 14 44 2s28-14 45-3"/>' +
    '<path d="M94 135c13 10 27 12 41 1s27-12 42-2"/>' +
    '<path d="M106 151c12 7 23 7 34-1s22-9 33-4"/>' +
    '</g></svg>',
};

function createProductThumb(className, id) {
  const thumb = document.createElement('div');
  thumb.className = className;
  thumb.innerHTML = PRODUCT_ART_SVGS[id] || '';
  return thumb;
}

if (!document.querySelector('.whatsapp-float')) {
  const whatsappLink = document.createElement('a');
  whatsappLink.className = 'whatsapp-float';
  whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBERS[0].number}?text=${encodeURIComponent(
    'Assalam-o-alaikum Meeraj, I would like help with an order.'
  )}`;
  whatsappLink.target = '_blank';
  whatsappLink.rel = 'noopener noreferrer';
  whatsappLink.setAttribute('aria-label', 'Chat with Meeraj on WhatsApp');
  whatsappLink.title = 'Chat with Meeraj on WhatsApp';
  whatsappLink.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M20.5 3.5a11.8 11.8 0 0 0-18 14.2L1 23l5.5-1.4A11.8 11.8 0 1 0 20.5 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>' +
    '<path d="M8.2 6.8c-.3 0-.7.1-.9.5-.3.4-1.1 1.1-1.1 2.6s1.1 3 1.3 3.2c.2.2 2.1 3.3 5.2 4.5 2.6 1 3.1.8 3.7.7.6-.1 1.8-.8 2-1.5.2-.7.2-1.3.1-1.5-.1-.1-.3-.2-.7-.4l-2-.9c-.3-.1-.5-.2-.7.2l-.9 1.1c-.2.2-.3.3-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6.3-.5c.1-.2 0-.4 0-.6l-.9-2.1c-.2-.5-.4-.5-.7-.5Z" fill="currentColor"/>' +
    '</svg>' +
    '<span class="whatsapp-float-label">WhatsApp</span>';
  document.body.append(whatsappLink);
}

const products = new Map();
const cart = new Map();
let apiReady = false;
let activeProductId = null;
let modalQuantity = 1;
let submittingOrder = false;
let toastTimer = null;

const cartDialog = document.querySelector('[data-cart-dialog]');
const cartItems = document.querySelector('[data-cart-items]');
const cartEmpty = document.querySelector('[data-cart-empty]');
const cartFields = document.querySelector('[data-cart-fields]');
const cartTotals = document.querySelector('[data-cart-totals]');
const cartCount = document.querySelector('[data-cart-count]');
const dialogCount = document.querySelector('[data-dialog-count]');
const clearCartButton = document.querySelector('[data-clear-cart]');
const sendOrderButton = document.querySelector('[data-send-enquiry]');
const customerBagSummary = document.querySelector('[data-contact-bag-summary]');
const toast = document.querySelector('[data-toast]');
const toastMessage = document.querySelector('[data-toast-message]');

const productDialog = document.querySelector('[data-product-dialog]');
const modalVisual = document.querySelector('[data-modal-visual]');
const modalEyebrow = document.querySelector('[data-modal-eyebrow]');
const modalTitle = document.querySelector('[data-modal-title]');
const modalPrice = document.querySelector('[data-modal-price]');
const modalCompare = document.querySelector('[data-modal-compare]');
const modalVariants = document.querySelector('[data-modal-variants]');
const modalDescription = document.querySelector('[data-modal-description]');
const modalHighlights = document.querySelector('[data-modal-highlights]');
const modalRitual = document.querySelector('[data-modal-ritual]');
const modalQuantityText = document.querySelector('[data-modal-qty]');

const searchDialog = document.querySelector('[data-search-dialog]');
const searchInput = document.querySelector('[data-search-input]');
const searchResults = document.querySelector('[data-search-results]');
const mobileNavDialog = document.querySelector('[data-mobile-nav]');
const menuToggleButton = document.querySelector('[data-open-menu]');

let customerNameInput = null;
let customerEmailInput = null;
let customerPhoneInput = null;
let customerCityInput = null;
let customerConsentInput = null;
let orderStatus = null;

function formatPKR(amount) {
  return `Rs. ${Number(amount).toLocaleString('en-PK')}`;
}

function showToast(message) {
  if (!toast || !toastMessage) return;
  toastMessage.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 4200);
}

function setupCheckoutFields() {
  if (!cartFields || cartFields.dataset.ready === 'true') return;

  const field = (labelText, type, name, placeholder, maxLength) => {
    const label = document.createElement('label');
    label.className = 'field-group';
    const labelTextNode = document.createElement('span');
    labelTextNode.textContent = labelText;
    const input = document.createElement('input');
    input.type = type;
    input.dataset[name] = '';
    input.placeholder = placeholder;
    input.maxLength = maxLength;
    input.required = name !== 'customerCity';
    if (type === 'tel') input.autocomplete = 'tel';
    if (name === 'customerName') input.autocomplete = 'name';
    if (type === 'email') input.autocomplete = 'email';
    label.append(labelTextNode, input);
    return { label, input };
  };

  const name = field('Your name *', 'text', 'customerName', 'Full name', 80);
  const email = field('Email address *', 'email', 'customerEmail', 'you@example.com', 254);
  const phone = field('Phone / WhatsApp *', 'tel', 'customerPhone', '03xx xxxxxxx', 25);
  const city = field('City (optional)', 'text', 'customerCity', 'Your city', 80);
  const consentLabel = document.createElement('label');
  consentLabel.className = 'form-checkbox';
  customerConsentInput = document.createElement('input');
  customerConsentInput.type = 'checkbox';
  customerConsentInput.required = true;
  const consentText = document.createElement('span');
  consentText.textContent =
    'I agree to save my contact details and order request for order follow-up.';
  consentLabel.append(customerConsentInput, consentText);
  const note = document.createElement('p');
  note.className = 'price-note';
  note.textContent =
    'Submitting saves your name, email, phone, city, and selected products. The request stays pending until Meeraj confirms it.';

  cartFields.replaceChildren(name.label, email.label, phone.label, city.label, consentLabel, note);
  cartFields.dataset.ready = 'true';
  customerNameInput = name.input;
  customerEmailInput = email.input;
  customerPhoneInput = phone.input;
  customerCityInput = city.input;

  const footerMeta = document.querySelector('.cart-footer-meta');
  orderStatus = document.createElement('p');
  orderStatus.className = 'form-status';
  orderStatus.setAttribute('role', 'status');
  orderStatus.hidden = true;
  if (footerMeta) footerMeta.after(orderStatus);

  const deliveryRow = cartTotals?.querySelector('[data-cart-shipping]')?.closest('.total-row');
  if (deliveryRow) deliveryRow.remove();
  const totalLabel = cartTotals?.querySelector('.total-row.is-grand span');
  if (totalLabel) totalLabel.textContent = 'Items subtotal (delivery to confirm)';
  const disclaimer = document.querySelector('.cart-disclaimer');
  if (disclaimer) {
    disclaimer.textContent =
      'This is an order request, not a confirmed order. Delivery and payment details will be confirmed directly.';
  }
  const footerNote = document.querySelector('.cart-footer-meta .price-note');
  if (footerNote) footerNote.textContent = 'Delivery and payment are not included in the item subtotal.';
  if (sendOrderButton) sendOrderButton.textContent = 'Order Now';
  document.querySelector('[data-shipping-bar]')?.remove();
}

function loadSavedCart() {
  try {
    const currentCart = localStorage.getItem(CART_STORAGE_KEY);
    const savedCart = JSON.parse(
      currentCart || localStorage.getItem(LEGACY_CART_STORAGE_KEY) || '[]'
    );
    if (Array.isArray(savedCart)) {
      for (const entry of savedCart) {
        if (!Array.isArray(entry) || entry.length !== 2) continue;
        const [storedKey, quantity] = entry;
        const id = String(storedKey).split(':')[0];
        if (
          PRODUCT_IDS.includes(id) &&
          Number.isInteger(quantity) &&
          quantity > 0 &&
          quantity <= 99
        ) {
          cart.set(id, Math.min(99, (cart.get(id) || 0) + quantity));
        }
      }
    }
    localStorage.removeItem(LEGACY_CUSTOMER_STORAGE_KEY);
    localStorage.removeItem(LEGACY_CART_STORAGE_KEY);
  } catch (error) {
    console.error('Could not load the saved cart from this browser.', error);
    showToast('Saved cart could not be loaded in this browser.');
  }
}

function saveCart() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(Array.from(cart.entries())));
  } catch (error) {
    console.error('Could not save the cart in this browser.', error);
    showToast('Cart changes will not persist after leaving this page.');
  }
  if (apiReady) {
    cartSyncQueue = cartSyncQueue.then(syncCartSnapshot).catch((error) => {
      console.warn('Could not sync the cart with MongoDB.', error);
    });
  }
}

async function syncCartSnapshot() {
  const response = await fetch('/api/cart', { headers: { Accept: 'application/json' } });
  const data = await response.json();
  if (!response.ok || !Array.isArray(data.items)) throw new Error(data.error || 'Cart API unavailable.');
  const remote = new Map();
  for (const item of data.items) {
    const product = item.product;
    const id = product?.legacyId || product?.slug;
    if (PRODUCT_IDS.includes(id) && Number.isInteger(item.quantity) && item.quantity > 0) {
      remote.set(id, item.quantity);
    }
  }
  const desired = new Map(cart);
  for (const [id, quantity] of remote) {
    const target = desired.get(id);
    if (target === undefined) {
      await fetch(`/api/cart?productId=${encodeURIComponent(id)}`, { method: 'DELETE' });
    } else if (target !== quantity) {
      await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id, quantity: target }),
      });
    }
  }
  for (const [id, quantity] of desired) {
    if (!remote.has(id)) {
      await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id, quantity }),
      });
    }
  }
}

async function loadMongoCart() {
  const response = await fetch('/api/cart', { headers: { Accept: 'application/json' } });
  const data = await response.json();
  if (!response.ok || !Array.isArray(data.items)) throw new Error(data.error || 'Cart API unavailable.');
  const remote = new Map();
  for (const item of data.items) {
    const id = item.product?.legacyId || item.product?.slug;
    if (PRODUCT_IDS.includes(id) && Number.isInteger(item.quantity) && item.quantity > 0) {
      remote.set(id, Math.min(99, item.quantity));
    }
  }
  if (remote.size) {
    cart.clear();
    for (const [id, quantity] of remote) cart.set(id, quantity);
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(Array.from(cart.entries())));
    } catch {}
  } else if (cart.size) {
    await syncCartSnapshot();
  }
}

async function loadCatalog() {
  const response = await fetch('/api/products', { headers: { Accept: 'application/json' } });
  const data = await response.json();
  if (!response.ok || !Array.isArray(data)) {
    throw new Error(data.error || 'Could not load store products.');
  }

  for (const record of data) {
    if (
      !record ||
      !PRODUCT_IDS.includes(record.id) ||
      typeof record.name !== 'string' ||
      !Number.isInteger(record.price_pkr) ||
      record.price_pkr < 1
    ) {
      throw new Error('The store catalog returned an invalid product record.');
    }
    products.set(record.id, record);
  }

  if (PRODUCT_IDS.some((id) => !products.has(id))) {
    throw new Error('One or more products are missing from the store catalog.');
  }
  apiReady = true;
  normalizeProductContent();
}

function updateProductCard(card, product) {
  card.dataset.price = String(product.price_pkr);
  const title = card.querySelector('.product-title');
  if (title) title.textContent = product.name;
  const category = card.querySelector('.product-category');
  if (category) category.textContent = PRODUCT_CATEGORIES[product.category] || 'Meeraj product';
  const excerpt = card.querySelector('.product-excerpt');
  if (excerpt) excerpt.textContent = 'Ask Meeraj directly for product details.';
  card.querySelector('.product-rating')?.remove();
  card.querySelector('.product-badge')?.remove();
  card.querySelector('.product-stock')?.remove();
  card.querySelector('.variant-row')?.remove();

  const price = card.querySelector('[data-card-price]');
  if (price) price.textContent = formatPKR(product.price_pkr);
  card.querySelector('[data-card-compare]')?.remove();
  card.querySelector('[data-card-save]')?.remove();
}

function normalizeProductContent() {
  hideUnconfirmedStoreClaims();
  document.querySelectorAll('[data-product-card]').forEach((card) => {
    const product = products.get(card.dataset.productCard);
    if (product) updateProductCard(card, product);
  });

  document.querySelectorAll('.showcase-card').forEach((card) => {
    const productId = card.querySelector('[data-add-product]')?.dataset.addProduct;
    const product = products.get(productId);
    if (!product) return;
    const title = card.querySelector('h3');
    if (title) title.textContent = product.name;
    const price = card.querySelector('.showcase-price');
    if (price) price.textContent = formatPKR(product.price_pkr);
    card.querySelector('.showcase-sub')?.remove();
  });

  const heroDescription = document.querySelector('.hero-description');
  if (heroDescription) {
    heroDescription.textContent =
      'Shop Comb, Hair Oil, Perfume, Cream, and Natural Loofah Bath Sponge. Check current prices, then confirm availability, delivery, and payment before your order is finalized.';
  }
  document.querySelector('.hero-trust')?.remove();
  document.querySelector('.value-strip')?.remove();
  document.querySelector('.bundle-section')?.remove();
  document.querySelector('.reviews-section')?.remove();

  document.querySelectorAll('[data-add-all]').forEach((button) => {
    button.textContent = 'Add all five to cart +';
  });
  document.querySelectorAll('[data-product-card] .product-action').forEach((button) => {
    button.firstChild.textContent = 'Add to cart ';
  });

  const orderHeading = document.querySelector('#order-title');
  if (orderHeading) orderHeading.textContent = 'Review your bag and place your order.';
  const orderCopy = document.querySelector('.order-note-copy > p:not(.eyebrow)');
  if (orderCopy) {
    orderCopy.textContent =
      'Enter your contact details and place an order request. Meeraj will confirm availability, delivery, and payment details directly with you.';
  }

  const productLead = document.querySelector('.page-hero-lead');
  if (productLead && document.querySelector('[data-product-grid]')) {
    productLead.textContent =
      'Browse Comb, Hair Oil, Perfume, Cream, and Natural Loofah Bath Sponge. Confirm current prices, availability, delivery, and payment details with Meeraj before purchase.';
  }
}

function hideUnconfirmedStoreClaims() {
  document.querySelectorAll('.hero-trust, .value-strip, .bundle-section, .reviews-section').forEach(
    (section) => section.remove()
  );
  document.querySelectorAll('.product-rating, .product-badge, .product-stock, .variant-row').forEach(
    (element) => element.remove()
  );
  if (document.querySelector('[data-product-grid]')) {
    document.querySelector('.faq-section')?.remove();
  }
}

function showCatalogUnavailable() {
  hideUnconfirmedStoreClaims();
  document.querySelectorAll('[data-product-card]').forEach((card) => {
    const name = PRODUCT_NAMES[card.dataset.productCard];
    if (!name) return;
    const title = card.querySelector('.product-title');
    if (title) title.textContent = name;
    const category = card.querySelector('.product-category');
    if (category) category.textContent = 'Meeraj product';
    const excerpt = card.querySelector('.product-excerpt');
    if (excerpt) excerpt.textContent = 'Please refresh the page or message us on WhatsApp for details.';
    const price = card.querySelector('[data-card-price]');
    if (price) price.textContent = 'Unavailable';
    card.querySelector('[data-card-compare]')?.remove();
    card.querySelector('[data-card-save]')?.remove();
  });
  document.querySelectorAll('.showcase-card').forEach((card) => {
    const productId = card.querySelector('[data-add-product]')?.dataset.addProduct;
    const name = PRODUCT_NAMES[productId];
    const title = card.querySelector('h3');
    if (title && name) title.textContent = name;
    const price = card.querySelector('.showcase-price');
    if (price) price.textContent = 'Unavailable';
    card.querySelector('.showcase-sub')?.remove();
  });
  const heroDescription = document.querySelector('.hero-description');
  if (heroDescription) {
    heroDescription.textContent =
      'Unable to load current product prices right now. Please refresh or message us on WhatsApp.';
  }
  document.querySelectorAll('[data-modal-price]').forEach((price) => {
    price.textContent = 'Unavailable';
  });
  document.querySelectorAll('[data-modal-compare]').forEach((price) => price.remove());
}

function updateCartBadge() {
  const total = Array.from(cart.values()).reduce((sum, quantity) => sum + quantity, 0);
  if (cartCount) cartCount.textContent = String(total);
  if (dialogCount) dialogCount.textContent = `(${total})`;
  return total;
}

function renderCart() {
  const entries = Array.from(cart.entries());
  const hasItems = entries.length > 0;
  const totalItems = updateCartBadge();
  const subtotal = entries.reduce((sum, [id, quantity]) => {
    const product = products.get(id);
    return sum + (product ? product.price_pkr * quantity : 0);
  }, 0);

  const catalogLoaded = products.size > 0;
  const showingOrderStatus = Boolean(orderStatus && !orderStatus.hidden);
  if (cartEmpty) {
    cartEmpty.hidden = (hasItems && catalogLoaded) || showingOrderStatus;
    if (!catalogLoaded && hasItems) {
      const emptyMessage = cartEmpty.querySelector('p');
      if (emptyMessage) emptyMessage.textContent = 'Please refresh the page to reload your saved cart.';
    }
  }
  if (cartFields) cartFields.hidden = !hasItems || !catalogLoaded;
  if (cartTotals) cartTotals.hidden = !hasItems || !catalogLoaded;
  if (clearCartButton) clearCartButton.hidden = !hasItems;
  if (sendOrderButton) sendOrderButton.disabled = !hasItems || !catalogLoaded || submittingOrder;
  if (document.querySelector('[data-cart-subtotal]')) {
    document.querySelector('[data-cart-subtotal]').textContent = formatPKR(subtotal);
  }
  if (document.querySelector('[data-cart-total]')) {
    document.querySelector('[data-cart-total]').textContent = formatPKR(subtotal);
  }

  if (customerBagSummary) {
    customerBagSummary.textContent = hasItems
      ? `Cart has ${totalItems} item(s). Items subtotal: ${formatPKR(subtotal)}; delivery is not included.`
      : 'Your cart is empty — browse products to start a request.';
  }

  if (!cartItems) return;
  cartItems.replaceChildren();
  for (const [id, quantity] of entries) {
    const product = products.get(id);
    if (!product) continue;
    const item = document.createElement('article');
    item.className = 'cart-line';

    const thumb = createProductThumb(`cart-thumb product-art-${id}`, id);

    const details = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = product.name;
    const itemPrice = document.createElement('p');
    itemPrice.className = 'cart-line-variant';
    itemPrice.textContent = `${formatPKR(product.price_pkr)} each`;
    const lineTotal = document.createElement('p');
    lineTotal.className = 'cart-line-price';
    lineTotal.textContent = formatPKR(product.price_pkr * quantity);
    details.append(title, itemPrice, lineTotal);

    const actions = document.createElement('div');
    actions.className = 'cart-line-actions';
    const controls = document.createElement('div');
    controls.className = 'quantity-controls';
    for (const [action, label, text] of [
      ['decrease', `Decrease ${product.name}`, '−'],
      ['increase', `Increase ${product.name}`, '+'],
    ]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.action = action;
      button.dataset.id = id;
      button.setAttribute('aria-label', label);
      button.textContent = text;
      controls.append(button);
      if (action === 'decrease') {
        const count = document.createElement('span');
        count.textContent = String(quantity);
        controls.append(count);
      }
    }
    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'remove-line-btn';
    removeButton.dataset.action = 'remove';
    removeButton.dataset.id = id;
    removeButton.textContent = 'Remove';
    actions.append(controls, removeButton);
    item.append(thumb, details, actions);
    cartItems.append(item);
  }
}

function addToCart(id, sourceButton = null, quantity = 1) {
  if (!products.has(id)) {
    showToast('Product is currently unavailable. Please message us on WhatsApp.');
    return;
  }
  if (orderStatus) {
    orderStatus.hidden = true;
    orderStatus.replaceChildren();
  }
  cart.set(id, Math.min(99, (cart.get(id) || 0) + quantity));
  saveCart();
  renderCart();
  if (cartCount) {
    cartCount.classList.remove('is-bumped');
    void cartCount.offsetWidth;
    cartCount.classList.add('is-bumped');
    setTimeout(() => cartCount.classList.remove('is-bumped'), 220);
  }
  if (sourceButton) {
    if (!sourceButton.dataset.originalHtml) {
      sourceButton.dataset.originalHtml = sourceButton.innerHTML;
    }
    clearTimeout(sourceButton._addedTimer);
    sourceButton.textContent = 'Added ✓';
    sourceButton._addedTimer = setTimeout(() => {
      sourceButton.innerHTML = sourceButton.dataset.originalHtml;
    }, 1000);
  }
  showToast(`${products.get(id).name} added to cart.`);
}

function openCart() {
  if (toast) toast.hidden = true;
  if (cartDialog && !cartDialog.open) cartDialog.showModal();
}

function openProductModal(id) {
  const product = products.get(id);
  if (!product || !productDialog) return;
  activeProductId = id;
  modalQuantity = 1;
  if (modalQuantityText) modalQuantityText.textContent = '1';
  if (modalEyebrow) modalEyebrow.textContent = 'MEERAJ PRODUCT';
  if (modalTitle) modalTitle.textContent = product.name;
  if (modalPrice) modalPrice.textContent = formatPKR(product.price_pkr);
  if (modalCompare) modalCompare.hidden = true;
  if (modalVariants) modalVariants.hidden = true;
  if (modalDescription) {
    modalDescription.textContent =
      'Ask Meeraj directly to confirm product details, availability, delivery, and payment.';
  }
  if (modalHighlights) {
    modalHighlights.replaceChildren();
    modalHighlights.closest('.modal-details-block')?.remove();
  }
  modalRitual?.closest('.modal-details-block')?.remove();
  if (modalVisual) {
    modalVisual.className = `product-dialog-visual product-art-${id}`;
    modalVisual.innerHTML = PRODUCT_ART_SVGS[id] || '';
  }
  if (!productDialog.open) productDialog.showModal();
}

function renderSearchResults(query = '') {
  if (!searchResults) return;
  const normalizedQuery = query.trim().toLowerCase();
  const matches = Array.from(products.values()).filter((product) =>
    product.name.toLowerCase().includes(normalizedQuery)
  );
  searchResults.replaceChildren();
  if (!matches.length) {
    const empty = document.createElement('p');
    empty.className = 'price-note';
    empty.textContent = `No products matching "${query}".`;
    searchResults.append(empty);
    return;
  }

  for (const product of matches) {
    const row = document.createElement('div');
    row.className = 'search-result-item';
    const thumb = createProductThumb(`search-thumb product-art-${product.id}`, product.id);
    const details = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = product.name;
    const price = document.createElement('p');
    price.textContent = formatPKR(product.price_pkr);
    details.append(title, price);
    const addButton = document.createElement('button');
    addButton.type = 'button';
    addButton.className = 'mini-add-btn';
    addButton.textContent = '+ Add';
    addButton.addEventListener('click', () => {
      addToCart(product.id);
      searchDialog?.close();
    });
    row.append(thumb, details, addButton);
    searchResults.append(row);
  }
}

function buildSendActions(message, emailSubject, includeMailButton) {
  const actionsWrap = document.createElement('div');
  actionsWrap.className = 'order-send-actions';
  const urls = [];

  for (const { number, label } of WHATSAPP_NUMBERS) {
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    urls.push(url);
    const link = document.createElement('a');
    link.className = 'order-wa-btn';
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const textSpan = document.createElement('span');
    textSpan.textContent = `Send on WhatsApp (${label})`;
    const iconSpan = document.createElement('span');
    iconSpan.textContent = '↗';
    link.append(textSpan, iconSpan);
    link.addEventListener('click', () => {
      link.classList.add('is-sent');
      iconSpan.textContent = '✓ Opened';
    });
    actionsWrap.append(link);
  }

  if (includeMailButton) {
    const mailLink = document.createElement('a');
    mailLink.className = 'order-mail-btn';
    mailLink.href = `mailto:${STORE_EMAIL}?subject=${encodeURIComponent(
      emailSubject
    )}&body=${encodeURIComponent(message)}`;
    const textSpan = document.createElement('span');
    textSpan.textContent = `Send Email (${STORE_EMAIL})`;
    const iconSpan = document.createElement('span');
    iconSpan.textContent = '↗';
    mailLink.append(textSpan, iconSpan);
    actionsWrap.append(mailLink);
  }

  return { actionsWrap, firstUrl: urls[0] };
}

async function submitOrderRequest() {
  if (!sendOrderButton || submittingOrder || cart.size === 0) return;
  if (
    !customerNameInput?.reportValidity() ||
    !customerEmailInput?.reportValidity() ||
    !customerPhoneInput?.reportValidity() ||
    !customerConsentInput?.reportValidity()
  ) {
    return;
  }

  submittingOrder = true;
  sendOrderButton.disabled = true;
  sendOrderButton.textContent = 'Placing order...';
  if (orderStatus) {
    orderStatus.hidden = false;
    orderStatus.textContent = 'Saving your order request...';
  }

  try {
    const customerPayload = {
      name: customerNameInput.value.trim(),
      email: customerEmailInput.value.trim(),
      phone: customerPhoneInput.value.trim(),
      city: customerCityInput?.value.trim() || '',
    };
    const requestedItems = Array.from(cart, ([id, quantity]) => ({ id, quantity }));

    let orderReference = '';
    let orderItems = [];
    let subtotalPkr = 0;
    let statusSummary = '';
    let emailSentAutomatically = false;

    if (apiReady) {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          customer: customerPayload,
          items: requestedItems,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'The order request could not be saved.');

      orderReference = ` #${result.id}`;
      orderItems = result.items;
      subtotalPkr = result.subtotal_pkr;
      emailSentAutomatically = Boolean(result.email_notification_sent);
      const emailStatus = emailSentAutomatically
        ? ` Email sent to ${STORE_EMAIL}.`
        : ` Order saved, but auto-email to ${STORE_EMAIL} could not be sent — use the Email button below or configure Gmail App Password.`;
      statusSummary = `Request #${result.id} saved as pending confirmation.${emailStatus} `;
    } else {
      orderItems = requestedItems
        .map(({ id, quantity }) => {
          const product = products.get(id);
          return product
            ? { id, name: product.name, price_pkr: product.price_pkr, quantity }
            : null;
        })
        .filter(Boolean);
      subtotalPkr = orderItems.reduce((sum, item) => sum + item.price_pkr * item.quantity, 0);
      statusSummary = 'Your order request is ready. ';
    }

    const itemLines = orderItems.map(
      (item) => `- ${item.name} x ${item.quantity}: ${formatPKR(item.price_pkr * item.quantity)}`
    );
    const messageLines = [
      `Assalam-o-alaikum Meeraj, I would like to place order request${orderReference}.`,
      `Name: ${customerPayload.name}`,
      `Email: ${customerPayload.email}`,
      `Phone: ${customerPayload.phone}`,
    ];
    if (customerPayload.city) messageLines.push(`City: ${customerPayload.city}`);
    messageLines.push(
      '',
      ...itemLines,
      '',
      `Items subtotal: ${formatPKR(subtotalPkr)} (delivery not included).`,
      'Please confirm availability, delivery charges/timing, and payment details.'
    );
    const message = messageLines.join('\n');
    const { actionsWrap, firstUrl } = buildSendActions(
      message,
      `Meeraj order request${orderReference}`,
      !emailSentAutomatically
    );

    cart.clear();
    saveCart();
    if (customerNameInput) customerNameInput.value = '';
    if (customerEmailInput) customerEmailInput.value = '';
    if (customerPhoneInput) customerPhoneInput.value = '';
    if (customerCityInput) customerCityInput.value = '';
    if (customerConsentInput) customerConsentInput.checked = false;
    if (orderStatus) {
      const summary = document.createElement('span');
      summary.textContent = `${statusSummary}Send your order message to both WhatsApp numbers below:`;
      orderStatus.replaceChildren(summary, actionsWrap);
      orderStatus.hidden = false;
    }
    renderCart();
    window.open(firstUrl, '_blank', 'noopener,noreferrer');
  } catch (error) {
    if (orderStatus) {
      orderStatus.textContent = error.message || 'The request could not be saved.';
      orderStatus.hidden = false;
    }
    console.error('Could not submit order request.', error);
  } finally {
    submittingOrder = false;
    sendOrderButton.textContent = 'Order Now';
    sendOrderButton.disabled = cart.size === 0 || products.size === 0;
  }
}

function applyFilterAndSort() {
  const grid = document.querySelector('[data-product-grid]');
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('[data-product-category]'));
  const activeFilter = document.querySelector('[data-filter].is-active')?.dataset.filter || 'all';
  const sortMode = document.querySelector('[data-sort-select]')?.value || 'featured';
  cards.sort((left, right) => {
    if (sortMode === 'price-asc') return Number(left.dataset.price) - Number(right.dataset.price);
    if (sortMode === 'price-desc') return Number(right.dataset.price) - Number(left.dataset.price);
    return Number(left.dataset.order) - Number(right.dataset.order);
  });
  let visibleCount = 0;
  cards.forEach((card) => {
    const matches = activeFilter === 'all' || card.dataset.productCategory === activeFilter;
    card.hidden = !matches;
    if (matches) visibleCount += 1;
    grid.append(card);
  });
  const count = document.querySelector('[data-filter-count]');
  if (count) count.textContent = `Showing ${visibleCount} of ${cards.length} products`;
}

function setupBackdropClose(dialog, onClose) {
  if (!dialog) return;
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
      onClose?.();
    }
  });
}

document.querySelectorAll('[data-add-product]').forEach((button) => {
  button.addEventListener('click', () => addToCart(button.dataset.addProduct, button));
});

document.querySelectorAll('[data-add-all]').forEach((button) => {
  button.addEventListener('click', () => {
    PRODUCT_IDS.forEach((id) => addToCart(id));
    openCart();
  });
});

document.querySelectorAll('[data-open-product]').forEach((button) => {
  button.addEventListener('click', () => openProductModal(button.dataset.openProduct));
});

document.querySelector('[data-close-product]')?.addEventListener('click', () => productDialog?.close());
document.querySelector('[data-modal-qty-dec]')?.addEventListener('click', () => {
  modalQuantity = Math.max(1, modalQuantity - 1);
  if (modalQuantityText) modalQuantityText.textContent = String(modalQuantity);
});
document.querySelector('[data-modal-qty-inc]')?.addEventListener('click', () => {
  modalQuantity = Math.min(99, modalQuantity + 1);
  if (modalQuantityText) modalQuantityText.textContent = String(modalQuantity);
});
document.querySelector('[data-modal-add]')?.addEventListener('click', () => {
  if (activeProductId) addToCart(activeProductId, null, modalQuantity);
  productDialog?.close();
});

document.querySelectorAll('[data-open-cart], [data-toast-open-cart]').forEach((button) => {
  button.addEventListener('click', openCart);
});
document.querySelectorAll('[data-close-cart]').forEach((button) => {
  button.addEventListener('click', () => cartDialog?.close());
});
clearCartButton?.addEventListener('click', () => {
  if (orderStatus) {
    orderStatus.hidden = true;
    orderStatus.replaceChildren();
  }
  cart.clear();
  saveCart();
  renderCart();
});
cartItems?.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const id = button.dataset.id;
  const quantity = cart.get(id) || 0;
  if (button.dataset.action === 'increase') cart.set(id, Math.min(99, quantity + 1));
  else if (button.dataset.action === 'remove' || quantity <= 1) cart.delete(id);
  else cart.set(id, quantity - 1);
  saveCart();
  renderCart();
});
sendOrderButton?.addEventListener('click', submitOrderRequest);

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach((item) => {
      item.classList.toggle('is-active', item === button);
    });
    applyFilterAndSort();
  });
});
document.querySelector('[data-sort-select]')?.addEventListener('change', applyFilterAndSort);

document.querySelectorAll('[data-open-search]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!searchDialog) return;
    renderSearchResults(searchInput?.value || '');
    searchDialog.showModal();
    searchInput?.focus();
  });
});
document.querySelector('[data-close-search]')?.addEventListener('click', () => searchDialog?.close());
searchInput?.addEventListener('input', () => renderSearchResults(searchInput.value));

const contactForm = document.querySelector('[data-contact-form]');
const formStatus = document.querySelector('[data-form-status]');
contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(contactForm);
  const name = String(formData.get('name') || '').trim();
  const phone = String(formData.get('phone') || '').trim();
  const city = String(formData.get('city') || '').trim();
  const topic = String(formData.get('topic') || 'General enquiry').trim();
  const messageText = String(formData.get('message') || '').trim();
  const lines = [`Assalam-o-alaikum Meeraj, my enquiry is about: ${topic}`, '', `Name: ${name}`];
  if (phone) lines.push(`Phone: ${phone}`);
  if (city) lines.push(`City: ${city}`);
  if (messageText) lines.push('', `Message: ${messageText}`);
  if (formData.get('includeBag') === 'on' && cart.size > 0) {
    lines.push('', 'Items in my cart:');
    for (const [id, quantity] of cart) {
      const product = products.get(id);
      if (product) lines.push(`- ${product.name} x ${quantity}`);
    }
  }
  const message = lines.join('\n');
  const { actionsWrap, firstUrl } = buildSendActions(
    message,
    `Meeraj Enquiry: ${topic}`,
    true
  );
  window.open(firstUrl, '_blank', 'noopener,noreferrer');
  if (formStatus) {
    const summary = document.createElement('span');
    summary.textContent =
      'Your enquiry is ready. Send via both WhatsApp numbers or Email below:';
    formStatus.replaceChildren(summary, actionsWrap);
    formStatus.hidden = false;
  }
});

if (menuToggleButton && mobileNavDialog) {
  menuToggleButton.addEventListener('click', () => {
    mobileNavDialog.showModal();
    menuToggleButton.setAttribute('aria-expanded', 'true');
  });
  document.querySelector('[data-close-menu]')?.addEventListener('click', () => {
    mobileNavDialog.close();
    menuToggleButton.setAttribute('aria-expanded', 'false');
  });
  document.querySelectorAll('[data-mobile-link]').forEach((link) => {
    link.addEventListener('click', () => {
      mobileNavDialog.close();
      menuToggleButton.setAttribute('aria-expanded', 'false');
    });
  });
}

setupBackdropClose(cartDialog);
setupBackdropClose(productDialog);
setupBackdropClose(searchDialog);
setupBackdropClose(mobileNavDialog, () => {
  menuToggleButton?.setAttribute('aria-expanded', 'false');
});

const currentYear = document.querySelector('[data-current-year]');
if (currentYear) currentYear.textContent = String(new Date().getFullYear());

async function initializeStore() {
  setupCheckoutFields();
  loadSavedCart();
  try {
    await loadCatalog();
    try {
      await loadMongoCart();
    } catch (error) {
      console.warn('Could not load the MongoDB cart; keeping the saved browser cart.', error);
    }
  } catch (error) {
    console.warn('Could not reach Meeraj store API; using built-in catalog fallback.', error);
    for (const record of FALLBACK_PRODUCTS) {
      products.set(record.id, record);
    }
    apiReady = false;
    normalizeProductContent();
  }
  renderCart();
  applyFilterAndSort();
}

initializeStore();
