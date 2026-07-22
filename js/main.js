/* =========================================================
   MY ORGANIC OIL — Main JavaScript
   Cart, Animations, Interactions
   ========================================================= */

// ─── Cart State ──────────────────────────────────────────
const CART_KEY = 'moo_cart';

function getCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
function addToCart(product) {
  const cart = getCart();
  const existing = cart.find(i => i.id === product.id);
  if (existing) { existing.qty++; }
  else { cart.push({ ...product, qty: 1 }); }
  saveCart(cart);
  updateCartBadge();
  showToast(`"${product.name}" added to cart ✓`);
}
function removeFromCart(id) {
  const cart = getCart().filter(i => i.id !== id);
  saveCart(cart);
  updateCartBadge();
}
function updateQty(id, qty) {
  if (qty < 1) { removeFromCart(id); return; }
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) { item.qty = qty; }
  saveCart(cart);
  updateCartBadge();
}
function getCartCount() { return getCart().reduce((s, i) => s + i.qty, 0); }
function getCartTotal() { return getCart().reduce((s, i) => s + i.price * i.qty, 0); }

function updateCartBadge() {
  const count = getCartCount();
  document.querySelectorAll('.cart-badge').forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? 'flex' : 'none';
  });
}

// ─── Toast Notifications ─────────────────────────────────
function showToast(message, duration = 3000) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span class="toast-icon"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></span>
    <span class="toast-text">${message}</span>
    <span class="toast-close" onclick="this.parentElement.remove()"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

// ─── Header Scroll ────────────────────────────────────────
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ─── Mobile Nav ───────────────────────────────────────────
function initMobileNav() {
  const burger = document.querySelector('.burger-btn');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!burger || !mobileNav) return;
  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    mobileNav.classList.toggle('open');
    document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
  });
  mobileNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      burger.classList.remove('active');
      mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ─── Scroll Reveal ────────────────────────────────────────
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  if (!targets.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(el => {
      if (el.isIntersecting) { el.target.classList.add('visible'); observer.unobserve(el.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
  targets.forEach(t => observer.observe(t));
}

// ─── FAQ Accordion ────────────────────────────────────────
function initFAQ() {
  document.querySelectorAll('.faq-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.parentElement;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

// ─── Newsletter ───────────────────────────────────────────
function initNewsletter() {
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('.newsletter-input');
      if (!input.value || !input.value.includes('@')) {
        showToast('Please enter a valid email address.');
        return;
      }
      const success = form.parentElement.querySelector('.newsletter-success');
      if (success) { success.style.display = 'block'; }
      form.style.display = 'none';
      showToast('You\'ve been subscribed! Thank you. 🎉');
    });
  });
}

// ─── Active Nav Link ──────────────────────────────────────
function setActiveNavLink() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.header-nav a, .mobile-nav a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === page || (page === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

// ─── Cart Page Render ─────────────────────────────────────
function renderCartPage() {
  const container = document.querySelector('.cart-items-list');
  const emptyState = document.querySelector('.cart-empty');
  const cartLayout = document.querySelector('.cart-layout');
  if (!container) return;
  const cart = getCart();
  if (cart.length === 0) {
    if (emptyState) emptyState.style.display = 'flex';
    if (cartLayout) cartLayout.style.display = 'none';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';
  if (cartLayout) cartLayout.style.display = 'grid';
  container.innerHTML = cart.map(item => `
    <div class="cart-item" id="cart-row-${item.id}">
      <div class="cart-item-img">
        <div class="product-img-placeholder" style="height:100%;background:linear-gradient(135deg,#F0E8D8,#E5D9C5)">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2a7 7 0 0 1 7 7v1a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1a4 4 0 0 1-7.93.7A4 4 0 0 1 3 17v-1a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2V9a7 7 0 0 1 7-7z"/></svg>
        </div>
      </div>
      <div>
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-variant">${item.variant || '100ml'}</div>
      </div>
      <div class="cart-item-qty">
        <div class="qty-control">
          <button class="qty-btn" onclick="changeQty('${item.id}', -1)">−</button>
          <span class="qty-val" id="qty-${item.id}">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
        </div>
      </div>
      <div class="cart-item-total" style="font-weight:600;color:var(--clr-green)">
        PKR ${(item.price * item.qty).toLocaleString()}
      </div>
      <div class="cart-item-remove cart-remove" onclick="removeCartItem('${item.id}')">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
      </div>
    </div>
  `).join('');
  updateCartSummary();
}

window.changeQty = function(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  const newQty = item.qty + delta;
  if (newQty < 1) { removeCartItem(id); return; }
  updateQty(id, newQty);
  const qtyEl = document.getElementById(`qty-${id}`);
  if (qtyEl) qtyEl.textContent = newQty;
  updateCartSummary();
};

window.removeCartItem = function(id) {
  removeFromCart(id);
  const row = document.getElementById(`cart-row-${id}`);
  if (row) { row.style.opacity = '0'; row.style.transition = 'opacity 0.3s'; setTimeout(() => { row.remove(); updateCartSummary(); const cart = getCart(); if (cart.length === 0) renderCartPage(); }, 300); }
};

function updateCartSummary() {
  const cart = getCart();
  const subtotal = getCartTotal();
  const shipping = subtotal >= 5000 ? 0 : 199;
  const total = subtotal + shipping;
  const el = id => document.getElementById(id);
  if (el('summary-subtotal')) el('summary-subtotal').textContent = `PKR ${subtotal.toLocaleString()}`;
  if (el('summary-shipping')) el('summary-shipping').textContent = shipping === 0 ? 'FREE' : `PKR ${shipping}`;
  if (el('summary-total')) el('summary-total').textContent = `PKR ${total.toLocaleString()}`;
  if (el('cart-count-text')) el('cart-count-text').textContent = `${cart.length} item${cart.length !== 1 ? 's' : ''}`;
}

// ─── Order Tracking ───────────────────────────────────────
function initOrderTracking() {
  const form = document.getElementById('trackingForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const orderId = document.getElementById('orderIdInput').value.trim();
    if (!orderId) return;
    setTimeout(() => showTrackingResult(orderId), 800);
  });
}

function showTrackingResult(orderId) {
  const result = document.getElementById('trackingResult');
  if (!result) return;
  document.getElementById('trackOrderId').textContent = `#${orderId.toUpperCase()}`;
  result.classList.add('visible');
  result.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ─── Star Rating Interactive ──────────────────────────────
function initStarRatings() {
  document.querySelectorAll('.interactive-stars').forEach(wrap => {
    const stars = wrap.querySelectorAll('.star-input');
    stars.forEach((star, i) => {
      star.addEventListener('mouseenter', () => stars.forEach((s, j) => s.textContent = j <= i ? '★' : '☆'));
      star.addEventListener('click', () => { wrap.dataset.rating = i + 1; });
    });
    wrap.addEventListener('mouseleave', () => {
      const r = parseInt(wrap.dataset.rating || 0);
      stars.forEach((s, j) => s.textContent = j < r ? '★' : '☆');
    });
  });
}

// ─── Contact Form ─────────────────────────────────────────
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      showToast('Message sent! We\'ll reply within 24 hours. 📩');
      form.reset();
      btn.textContent = 'Send Message';
      btn.disabled = false;
    }, 1200);
  });
}

// ─── Product Quick-Add Buttons ────────────────────────────
function initAddToCart() {
  document.querySelectorAll('[data-add-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('[data-product]');
      if (!card) return;
      addToCart({
        id:    card.dataset.id    || 'prod-' + Math.random().toString(36).substr(2,6),
        name:  card.dataset.name  || 'Product',
        price: parseInt(card.dataset.price || '0'),
        variant: card.dataset.variant || '100ml',
      });
    });
  });
}

// ─── Promo Code ───────────────────────────────────────────
function initPromoCode() {
  const btn = document.getElementById('applyPromo');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const code = document.getElementById('promoInput').value.trim().toUpperCase();
    const discountEl = document.getElementById('summary-discount-row');
    const validCodes = { 'ORGANIC10': 10, 'BEAUTY15': 15, 'WELCOME20': 20 };
    if (validCodes[code]) {
      const pct = validCodes[code];
      const discount = Math.round(getCartTotal() * pct / 100);
      if (discountEl) {
        discountEl.style.display = 'flex';
        document.getElementById('summary-discount').textContent = `- PKR ${discount.toLocaleString()}`;
      }
      showToast(`Promo applied! ${pct}% off 🎉`);
    } else {
      showToast('Invalid promo code. Try: ORGANIC10, BEAUTY15, WELCOME20');
    }
  });
}

// ─── Wishlist Toggle ──────────────────────────────────────
function initWishlist() {
  document.querySelectorAll('.product-wishlist').forEach(btn => {
    btn.addEventListener('click', () => {
      const isFav = btn.dataset.fav === 'true';
      btn.dataset.fav = isFav ? 'false' : 'true';
      const svg = btn.querySelector('svg');
      if (svg) svg.style.fill = isFav ? 'none' : 'var(--clr-gold)';
      if (svg) svg.style.stroke = isFav ? 'currentColor' : 'var(--clr-gold)';
      showToast(isFav ? 'Removed from wishlist' : 'Added to wishlist ♥');
    });
  });
}

// ─── Init ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initHeaderScroll();
  initMobileNav();
  initScrollReveal();
  initFAQ();
  initNewsletter();
  setActiveNavLink();
  updateCartBadge();
  renderCartPage();
  initOrderTracking();
  initStarRatings();
  initContactForm();
  initAddToCart();
  initPromoCode();
  initWishlist();
});
