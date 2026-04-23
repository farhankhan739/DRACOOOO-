// CURSOR GLOW
const glow = document.getElementById('glow');
document.addEventListener('mousemove', e => {
  if (!glow) return;
  glow.style.left = e.clientX + 'px';
  glow.style.top = e.clientY + 'px';
});

// PARTICLES
const container = document.getElementById('particles');
if (container) {
  for (let i = 0; i < 25; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `left:${Math.random()*100}%;animation-duration:${8+Math.random()*12}s;animation-delay:${-Math.random()*15}s;opacity:${.2+Math.random()*.5};`;
    container.appendChild(p);
  }
}

// CAROUSEL
let cur = 0;
const slides = 5;
const track = document.getElementById('track');
const dots = document.querySelectorAll('.dot');
let autoTimer;

function goTo(n) {
  cur = (n + slides) % slides;
  if (track) track.style.transform = `translateX(-${cur * 20}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === cur));
}
function next() { goTo(cur + 1); }
function prev() { goTo(cur - 1); }

const nextBtn = document.getElementById('next');
const prevBtn = document.getElementById('prev');
if (nextBtn) nextBtn.onclick = () => { clearInterval(autoTimer); next(); autoTimer = setInterval(next, 4000); };
if (prevBtn) prevBtn.onclick = () => { clearInterval(autoTimer); prev(); autoTimer = setInterval(next, 4000); };
dots.forEach((d, i) => d.onclick = () => { clearInterval(autoTimer); goTo(i); autoTimer = setInterval(next, 4000); });
autoTimer = setInterval(next, 4000);

// SCROLL REVEAL
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.15 });
revealEls.forEach(el => io.observe(el));

// COUNTER ANIMATION
function animateCounter(el, target, suffix = '') {
  let start = 0;
  const step = target / (2000 / 16);
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start).toLocaleString() + suffix;
    if (start >= target) clearInterval(timer);
  }, 16);
}

const statParent = document.getElementById('s1')?.parentElement;
if (statParent) {
  const statIO = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateCounter(document.getElementById('s1'), 50000, '+');
        animateCounter(document.getElementById('s2'), 12000, '+');
        animateCounter(document.getElementById('s3'), 300, '+');
        animateCounter(document.getElementById('s4'), 150, '+');
        statIO.disconnect();
      }
    });
  }, { threshold: 0.5 });
  statIO.observe(statParent);
}

// NAV scroll effect
window.addEventListener('scroll', () => {
  const nav = document.querySelector('nav');
  if (!nav) return;
  nav.style.background = window.scrollY > 50 ? 'rgba(5,5,10,0.97)' : 'rgba(10,10,15,0.85)';
});

const API_BASE = '/.netlify/functions';

async function api(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await res.json().catch(() => ({ ok: false, message: 'Unexpected server response.' }));
  if (!res.ok) throw new Error(data.message || 'Request failed.');
  return data;
}

function setMessage(id, message, isError = false) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message;
  el.style.color = isError ? '#ff8080' : 'var(--gold)';
}

// PRODUCTS
let cachedProducts = [];
const featuredContainer = document.getElementById('featuredProducts');
const checkoutProductList = document.getElementById('checkoutProductList');

function productCardSvg(product) {
  const label = product.name.split('—')[0].trim().toUpperCase().slice(0, 18);
  return `
    <svg width="80" height="120" viewBox="0 0 80 120" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="8" width="68" height="104" rx="6" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.16)"/>
      <circle cx="40" cy="55" r="18" fill="rgba(255,255,255,.08)" />
      <text x="40" y="96" text-anchor="middle" fill="rgba(255,255,255,.8)" font-size="6" letter-spacing="1" font-family="sans-serif">${label}</text>
    </svg>`;
}

function renderProducts(products) {
  if (!featuredContainer) return;
  featuredContainer.innerHTML = products.map(product => `
    <div class="feat-card">
      ${product.badge ? `<div class="feat-badge" ${product.badge === 'NEW' ? 'style="background:var(--accent2);color:#fff;"' : ''}>${product.badge}</div>` : ''}
      <div class="feat-img-wrap">
        <div class="feat-img" style="background:${product.imageStyle || 'linear-gradient(135deg,#111,#333)'};">
          ${productCardSvg(product)}
        </div>
      </div>
      <div class="feat-info">
        <div class="feat-name">${product.name}</div>
        <div class="feat-cat">${product.category}</div>
        <div class="feat-price">₹${Number(product.price).toLocaleString('en-IN')}</div>
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;">
          <button class="submit-btn buy-now-btn" data-product-id="${product.id}" style="padding:10px 14px;font-size:10px;">Buy Now</button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderCheckoutProducts(products) {
  if (!checkoutProductList) return;
  checkoutProductList.innerHTML = products.map((product, index) => `
    <label class="checkout-item">
      <div>
        <div style="font-weight:700;">${product.name}</div>
        <div class="small-note">${product.category} · ₹${Number(product.price).toLocaleString('en-IN')}</div>
      </div>
      <div style="display:flex;gap:10px;align-items:center;">
        <input type="checkbox" name="selectedProduct" value="${product.id}" ${index === 0 ? 'checked' : ''} />
        <input type="number" min="1" value="1" data-qty-for="${product.id}" style="width:70px" class="input" />
      </div>
    </label>
  `).join('');
}

async function loadFeaturedProducts() {
  try {
    const data = await api('/products?featured=true');
    cachedProducts = data.products || [];
    renderProducts(cachedProducts);
    renderCheckoutProducts(cachedProducts.slice(0, 4));
  } catch (error) {
    console.error(error);
  }
}

loadFeaturedProducts();

// MODAL + BUTTONS
const orderModal = document.getElementById('orderModal');
function openOrderModal() { orderModal?.classList.add('open'); }
function closeOrderModal() { orderModal?.classList.remove('open'); }

document.getElementById('openOrderModalBtn')?.addEventListener('click', openOrderModal);
document.getElementById('closeOrderModalBtn')?.addEventListener('click', closeOrderModal);
document.getElementById('shopAllBtn')?.addEventListener('click', openOrderModal);
document.getElementById('threePieceBtn')?.addEventListener('click', openOrderModal);
document.getElementById('loadFeaturedBtn')?.addEventListener('click', loadFeaturedProducts);
document.getElementById('scrollToCustomBtn')?.addEventListener('click', () => {
  document.getElementById('customSection')?.scrollIntoView({ behavior: 'smooth' });
});

window.addEventListener('click', (e) => {
  if (e.target === orderModal) closeOrderModal();
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.buy-now-btn');
  if (!btn) return;
  const productId = btn.dataset.productId;
  document.querySelectorAll('input[name="selectedProduct"]').forEach(box => {
    box.checked = box.value === productId;
  });
  openOrderModal();
});

// NEWSLETTER
const newsletterForm = document.getElementById('newsletterForm');
newsletterForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('newsletterEmail')?.value?.trim();
  try {
    const data = await api('/newsletter-subscribe', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
    setMessage('newsletterMessage', data.message);
    newsletterForm.reset();
  } catch (error) {
    setMessage('newsletterMessage', error.message, true);
  }
});

// CONTACT
const contactForm = document.getElementById('contactForm');
contactForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = Object.fromEntries(new FormData(contactForm).entries());
  try {
    const data = await api('/contact', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
    setMessage('contactMessage', data.message);
    contactForm.reset();
  } catch (error) {
    setMessage('contactMessage', error.message, true);
  }
});

// CUSTOM ORDER
const customOrderForm = document.getElementById('customOrderForm');
customOrderForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = Object.fromEntries(new FormData(customOrderForm).entries());
  try {
    const data = await api('/custom-orders', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
    setMessage('customOrderMessage', data.message);
    customOrderForm.reset();
  } catch (error) {
    setMessage('customOrderMessage', error.message, true);
  }
});

// ORDER
const orderForm = document.getElementById('orderForm');
orderForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = Object.fromEntries(new FormData(orderForm).entries());
  const selected = [...document.querySelectorAll('input[name="selectedProduct"]:checked')].map((box) => {
    const qtyInput = document.querySelector(`[data-qty-for="${box.value}"]`);
    return {
      productId: box.value,
      quantity: Number(qtyInput?.value || 1)
    };
  });

  try {
    const data = await api('/orders', {
      method: 'POST',
      body: JSON.stringify({ ...formData, items: selected })
    });
    setMessage('orderMessage', `${data.message} Order ID: ${data.order.id}`);
    orderForm.reset();
  } catch (error) {
    setMessage('orderMessage', error.message, true);
  }
});
