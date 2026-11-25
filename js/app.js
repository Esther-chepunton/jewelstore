const CART_KEY = "korava-cart";
const WISHLIST_KEY = "korava-wishlist";

function money(n) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

function readStore(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getCart() {
  return readStore(CART_KEY);
}

function getWishlist() {
  return readStore(WISHLIST_KEY);
}

function cartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function cartTotal() {
  return getCart().reduce((sum, item) => {
    const product = PRODUCTS.find((p) => p.id === item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

function addToCart(id, qty = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ id, qty });
  writeStore(CART_KEY, cart);
  refreshCartUI();
  toast("Added to bag");
}

function setQty(id, qty) {
  const cart = getCart()
    .map((item) => (item.id === id ? { ...item, qty } : item))
    .filter((item) => item.qty > 0);
  writeStore(CART_KEY, cart);
  refreshCartUI();
}

function removeFromCart(id) {
  writeStore(
    CART_KEY,
    getCart().filter((item) => item.id !== id)
  );
  refreshCartUI();
  toast("Removed from bag");
}

function clearCart() {
  writeStore(CART_KEY, []);
  refreshCartUI();
}

function toggleWishlist(id) {
  const list = getWishlist();
  const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
  writeStore(WISHLIST_KEY, next);
  refreshWishlistButtons();
  toast(next.includes(id) ? "Saved to wishlist" : "Removed from wishlist");
}

function toast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("is-visible"), 2200);
}

function refreshCartUI() {
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    const n = cartCount();
    el.textContent = n;
    el.hidden = n === 0;
  });

  const drawer = document.querySelector("[data-cart-items]");
  const empty = document.querySelector("[data-cart-empty]");
  const footer = document.querySelector("[data-cart-footer]");
  const total = document.querySelector("[data-cart-total]");
  if (!drawer) return;

  const cart = getCart();
  if (total) total.textContent = money(cartTotal());

  if (!cart.length) {
    drawer.innerHTML = "";
    if (empty) empty.hidden = false;
    if (footer) footer.hidden = true;
    return;
  }

  if (empty) empty.hidden = true;
  if (footer) footer.hidden = false;

  drawer.innerHTML = cart
    .map((item) => {
      const p = PRODUCTS.find((x) => x.id === item.id);
      if (!p) return "";
      return `
        <article class="cart-item">
          ${productImage(p, ' width="72" height="72"')}
          <div>
            <h4>${p.name}</h4>
            <p>${money(p.price)}</p>
            <div class="qty">
              <button type="button" data-qty="${p.id}" data-delta="-1" aria-label="Decrease">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty="${p.id}" data-delta="1" aria-label="Increase">+</button>
            </div>
          </div>
          <button type="button" class="icon-btn" data-remove="${p.id}" aria-label="Remove ${p.name}">×</button>
        </article>
      `;
    })
    .join("");
  if (typeof punchNearBlack === "function") {
    drawer.querySelectorAll("img").forEach((img) => punchNearBlack(img, 22, 22));
  }
}

function refreshWishlistButtons() {
  const list = getWishlist();
  document.querySelectorAll("[data-wish]").forEach((btn) => {
    const on = list.includes(btn.dataset.wish);
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", on);
  });
}

function openDrawer(name) {
  const drawer = document.querySelector(`[data-drawer="${name}"]`);
  const backdrop = document.querySelector("[data-backdrop]");
  if (!drawer) return;
  drawer.classList.add("is-open");
  if (backdrop) backdrop.hidden = false;
  document.body.classList.add("no-scroll");
}

function closeDrawers() {
  document.querySelectorAll("[data-drawer]").forEach((el) => el.classList.remove("is-open"));
  const backdrop = document.querySelector("[data-backdrop]");
  if (backdrop) backdrop.hidden = true;
  document.body.classList.remove("no-scroll");
  closeModal();
}

function openProduct(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  const modal = document.querySelector("[data-product-modal]");
  const backdrop = document.querySelector("[data-backdrop]");
  if (!p || !modal) return;

  modal.innerHTML = `
    <button type="button" class="modal-close" data-close aria-label="Close">×</button>
    ${productImage(p)}
    <div class="modal-body">
      ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
      <p class="eyebrow">${p.category}</p>
      <h2>${p.name}</h2>
      <p class="price">${money(p.price)}${p.compareAt ? ` <s>${money(p.compareAt)}</s>` : ""}</p>
      <p>${p.description}</p>
      <ul class="specs">
        <li><span>Metal</span> ${p.metal}</li>
        <li><span>Stone</span> ${p.stone}</li>
        <li><span>Made</span> By hand in our atelier</li>
      </ul>
      <div class="modal-actions">
        <button type="button" class="btn btn-gold" data-add="${p.id}">Add to bag</button>
        <button type="button" class="btn btn-ghost" data-wish="${p.id}">Save</button>
      </div>
    </div>
  `;
  modal.hidden = false;
  if (backdrop) backdrop.hidden = false;
  document.body.classList.add("no-scroll");
  const modalImg = modal.querySelector("img");
  if (modalImg && typeof punchNearBlack === "function") punchNearBlack(modalImg, 22, 22);
  refreshWishlistButtons();
}

function closeModal() {
  const modal = document.querySelector("[data-product-modal]");
  if (modal) {
    modal.hidden = true;
    modal.innerHTML = "";
  }
}

function productImage(p, extra = "") {
  const zoom = p.zoom
    ? ` class="is-zoomed-shot" style="--shot-zoom:${p.zoom};--shot-focal:${p.focal || "center"};"`
    : "";
  return `<img src="${p.image}" alt="${p.name}"${zoom}${extra}>`;
}

function productCard(p) {
  return `
    <article class="product-card" data-open="${p.id}">
      <div class="product-media">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
        <button type="button" class="wish-btn" data-wish="${p.id}" aria-label="Save ${p.name}" aria-pressed="false">♥</button>
        ${productImage(p, ' loading="lazy"')}
      </div>
      <div class="product-meta">
        <p class="eyebrow">${p.category}</p>
        <h3>${p.name}</h3>
        <p class="price">${money(p.price)}${p.compareAt ? ` <s>${money(p.compareAt)}</s>` : ""}</p>
        <button type="button" class="btn btn-line" data-add="${p.id}">Add to bag</button>
      </div>
    </article>
  `;
}

function renderHeader() {
  const page = document.body.dataset.page;
  return `
    <header class="site-header" data-header>
      <div class="nav-bar">
        <button type="button" class="icon-btn menu-btn" data-open-nav aria-label="Menu">☰</button>
        <nav class="nav" data-nav>
          <a href="index.html" ${page === "home" ? 'aria-current="page"' : ""}>Home</a>
          <a href="shop.html" ${page === "shop" ? 'aria-current="page"' : ""}>Shop</a>
          <a href="about.html" ${page === "about" ? 'aria-current="page"' : ""}>Atelier</a>
          <a href="contact.html" ${page === "contact" ? 'aria-current="page"' : ""}>Visit</a>
        </nav>
        <a class="logo" href="index.html">Korava</a>
        <button type="button" class="icon-btn bag-btn" data-open-cart aria-label="Open bag">
          Bag <span class="count" data-cart-count hidden>0</span>
        </button>
      </div>
    </header>
  `;
}

function renderFooter() {
  return `
    <footer class="site-footer">
      <div class="footer-grid">
        <div>
          <a class="logo" href="index.html">Korava</a>
          <p>Fine jewelry, made slowly. Gold, diamonds, and pearls selected for a lifetime of wear.</p>
        </div>
        <div>
          <h4>Maison</h4>
          <a href="shop.html">Shop</a>
          <a href="about.html">Atelier</a>
          <a href="contact.html">Visit us</a>
        </div>
        <div>
          <h4>Care</h4>
          <a href="about.html#craft">Craftsmanship</a>
          <a href="about.html#ethics">Responsible gold</a>
          <a href="contact.html">Appointments</a>
        </div>
        <form class="newsletter" data-newsletter>
          <h4>The letter</h4>
          <p>New collections, private views, and atelier notes.</p>
          <label class="sr-only" for="nl">Email</label>
          <div class="field-row">
            <input id="nl" type="email" name="email" placeholder="Email address" required>
            <button type="submit" class="btn btn-gold">Join</button>
          </div>
        </form>
      </div>
      <p class="legal">© ${new Date().getFullYear()} Korava Maison. All pieces photographed for Korava.</p>
    </footer>
  `;
}

function renderChrome() {
  document.body.insertAdjacentHTML("afterbegin", renderHeader());
  document.body.insertAdjacentHTML(
    "beforeend",
    `
    ${renderFooter()}
    <div class="backdrop" data-backdrop hidden></div>
    <aside class="drawer" data-drawer="cart" aria-label="Shopping bag">
      <div class="drawer-head">
        <h2>Your bag</h2>
        <button type="button" class="icon-btn" data-close aria-label="Close">×</button>
      </div>
      <p class="cart-empty" data-cart-empty>Your bag is empty. The collection is waiting.</p>
      <div class="cart-items" data-cart-items></div>
      <div class="cart-footer" data-cart-footer hidden>
        <p class="cart-total"><span>Total</span> <strong data-cart-total>$0</strong></p>
        <button type="button" class="btn btn-gold btn-block" data-checkout>Checkout</button>
      </div>
    </aside>
    <div class="modal" data-product-modal hidden></div>
    <div class="modal checkout-modal" data-checkout-modal hidden></div>
    `
  );
}

function openCheckout() {
  if (!getCart().length) return;
  closeDrawers();
  const modal = document.querySelector("[data-checkout-modal]");
  const backdrop = document.querySelector("[data-backdrop]");
  if (!modal) return;

  modal.innerHTML = `
    <button type="button" class="modal-close" data-close aria-label="Close">×</button>
    <div class="modal-body checkout-body">
      <p class="eyebrow">Checkout</p>
      <h2>A few details</h2>
      <p class="checkout-sum">Order total <strong>${money(cartTotal())}</strong></p>
      <form data-checkout-form>
        <label>Full name<input name="name" required autocomplete="name"></label>
        <label>Email<input name="email" type="email" required autocomplete="email"></label>
        <label>Address<input name="address" required autocomplete="street-address"></label>
        <div class="field-split">
          <label>City<input name="city" required></label>
          <label>Postal code<input name="zip" required></label>
        </div>
        <p class="fine-print">This is a demonstration checkout. No payment is processed.</p>
        <button type="submit" class="btn btn-gold btn-block">Place order</button>
      </form>
    </div>
  `;
  modal.hidden = false;
  if (backdrop) backdrop.hidden = false;
  document.body.classList.add("no-scroll");
}

function bindGlobalEvents() {
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open-cart], [data-open-nav], [data-close], [data-add], [data-wish], [data-open], [data-remove], [data-qty], [data-checkout], [data-backdrop]");
    if (!t) return;

    if (t.matches("[data-open-cart]")) {
      refreshCartUI();
      openDrawer("cart");
    } else if (t.matches("[data-open-nav]")) {
      document.querySelector("[data-nav]")?.classList.toggle("is-open");
      document.querySelector("[data-header]")?.classList.toggle("nav-open");
    } else if (t.matches("[data-close]") || t.matches("[data-backdrop]")) {
      closeDrawers();
      document.querySelector("[data-nav]")?.classList.remove("is-open");
      document.querySelector("[data-header]")?.classList.remove("nav-open");
    } else if (t.matches("[data-add]")) {
      e.stopPropagation();
      addToCart(t.dataset.add);
    } else if (t.matches("[data-wish]")) {
      e.stopPropagation();
      toggleWishlist(t.dataset.wish);
    } else if (t.matches("[data-open]")) {
      if (e.target.closest("[data-add], [data-wish]")) return;
      openProduct(t.dataset.open);
    } else if (t.matches("[data-remove]")) {
      removeFromCart(t.dataset.remove);
    } else if (t.matches("[data-qty]")) {
      const item = getCart().find((x) => x.id === t.dataset.qty);
      if (!item) return;
      setQty(t.dataset.qty, item.qty + Number(t.dataset.delta));
    } else if (t.matches("[data-checkout]")) {
      openCheckout();
    }
  });

  document.addEventListener("submit", (e) => {
    const nl = e.target.closest("[data-newsletter]");
    if (nl) {
      e.preventDefault();
      nl.reset();
      toast("You are on the list");
    }

    const checkout = e.target.closest("[data-checkout-form]");
    if (checkout) {
      e.preventDefault();
      clearCart();
      closeDrawers();
      toast("Order received — thank you");
    }

    const contact = e.target.closest("[data-contact-form]");
    if (contact) {
      e.preventDefault();
      contact.reset();
      toast("Message sent — we will write back shortly");
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawers();
  });

  window.addEventListener("scroll", () => {
    document.querySelector("[data-header]")?.classList.toggle("is-scrolled", window.scrollY > 12);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderChrome();
  bindGlobalEvents();
  refreshCartUI();
  refreshWishlistButtons();
  if (typeof initPage === "function") initPage();
});
