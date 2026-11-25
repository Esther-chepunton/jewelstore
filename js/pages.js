function punchNearBlack(img, threshold = 16, feather = 20) {
  const apply = () => {
    if (!img.naturalWidth) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
      let changed = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
        if (lum <= threshold) {
          d[i + 3] = 0;
          changed += 1;
        } else if (lum < threshold + feather) {
          d[i + 3] = Math.round(d[i + 3] * ((lum - threshold) / feather));
          changed += 1;
        }
      }
      if (changed < 40) return;
      ctx.putImageData(imageData, 0, 0);
      img.src = canvas.toDataURL("image/png");
    } catch {
      /* tainted canvas — keep the original asset */
    }
  };

  if (img.complete && img.naturalWidth) apply();
  else img.addEventListener("load", apply, { once: true });
}


/* ── Try-on: steps, overlays and copy are built from LOOKS ─────────────── */
function renderTryOn() {
  const steps = document.querySelector("[data-tryon-steps]");
  const bust = document.querySelector("[data-tryon-bust]");
  const copy = document.querySelector("[data-tryon-copy]");
  if (!steps || !bust || !copy) return;

  steps.innerHTML = LOOKS.map(
    (look, i) => `
      <li>
        <button type="button" class="tryon-step${i === 0 ? " is-active" : ""}" data-look="${i}" aria-pressed="${i === 0}">${look.label}</button>
      </li>`
  ).join("");

  LOOKS.forEach((look, i) => {
    if (!look.overlay) return;
    const img = document.createElement("img");
    img.className = "bust-look";
    img.src = look.overlay;
    img.alt = "";
    img.loading = "lazy";
    img.dataset.lookImg = String(i);
    bust.appendChild(img);
    punchNearBlack(img);
  });

  const link = (s) =>
    s.open
      ? `<button type="button" data-open="${s.open}">${s.label}</button>`
      : `<a href="${s.href}">${s.label}</a>`;

  copy.innerHTML = LOOKS.map(
    (look, i) => `
      <div class="tryon-card${i === 0 ? " is-active" : ""}" data-look-card="${i}">
        <p>${look.text}</p>
        ${
          look.shop
            ? `<p class="tryon-shop">See ${look.shop.map(link).join(" or ")}.</p>`
            : `<p class="tryon-shop tryon-hint">Keep scrolling.</p>`
        }
      </div>`
  ).join("");
}

/* ── The pieces: a catalogue list with a single plate that changes ───── */
function renderPieces() {
  const list = document.querySelector("[data-pieces-list]");
  const frame = document.querySelector("[data-plate-frame]");
  const note = document.querySelector("[data-plate-note]");
  if (!list || !frame) return;

  list.innerHTML = PRODUCTS.map(
    (p, i) => `
      <li class="entry${i === 0 ? " is-active" : ""}" data-entry="${i}">
        <button type="button" class="entry-name" data-open="${p.id}">${p.name}</button>
        <span class="entry-price">${money(p.price)}</span>
        <span class="entry-material">${p.metal}${p.stone !== "None" ? `, ${p.stone.charAt(0).toLowerCase() + p.stone.slice(1)}` : ""}</span>
        <span class="entry-thumb" aria-hidden="true">${productImage(p, ' loading="lazy"')}</span>
      </li>`
  ).join("");

  frame.innerHTML = PRODUCTS.map(
    (p, i) => `<div class="plate-img${i === 0 ? " is-active" : ""}" data-plate-img="${i}">${productImage(p, ' loading="lazy"')}</div>`
  ).join("");

  [...list.querySelectorAll("img"), ...frame.querySelectorAll("img")].forEach((img) => punchNearBlack(img, 22, 22));

  let current = 0;
  const show = (i) => {
    if (i === current) return;
    current = i;
    list.querySelectorAll("[data-entry]").forEach((el, k) => el.classList.toggle("is-active", k === i));
    frame.querySelectorAll("[data-plate-img]").forEach((el, k) => el.classList.toggle("is-active", k === i));
    if (note) note.textContent = PRODUCTS[i].wear || "";
  };
  if (note) note.textContent = PRODUCTS[0].wear || "";

  list.addEventListener("pointerover", (e) => {
    const entry = e.target.closest("[data-entry]");
    if (entry) show(Number(entry.dataset.entry));
  });
  list.addEventListener("focusin", (e) => {
    const entry = e.target.closest("[data-entry]");
    if (entry) show(Number(entry.dataset.entry));
  });
}

function initHome() {
  document.querySelectorAll(".bust img").forEach((img) => punchNearBlack(img));
  renderTryOn();
  renderPieces();
}

function initShop() {
  const grid = document.querySelector("[data-shop-grid]");
  const count = document.querySelector("[data-results]");
  const search = document.querySelector("[data-search]");
  const sort = document.querySelector("[data-sort]");
  if (!grid) return;

  const params = new URLSearchParams(location.search);
  let category = params.get("category") || "all";

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.filter === category);
    btn.addEventListener("click", () => {
      category = btn.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((b) => b.classList.toggle("is-active", b === btn));
      history.replaceState(null, "", category === "all" ? "shop.html" : `shop.html?category=${category}`);
      render();
    });
  });

  search?.addEventListener("input", render);
  sort?.addEventListener("change", render);

  function render() {
    const q = (search?.value || "").trim().toLowerCase();
    let items = PRODUCTS.filter((p) => category === "all" || p.category === category);
    if (q) {
      items = items.filter((p) =>
        [p.name, p.category, p.metal, p.stone, p.description].join(" ").toLowerCase().includes(q)
      );
    }

    const s = sort?.value || "featured";
    items = [...items].sort((a, b) => {
      if (s === "price-asc") return a.price - b.price;
      if (s === "price-desc") return b.price - a.price;
      if (s === "name") return a.name.localeCompare(b.name);
      return (b.badge ? 1 : 0) - (a.badge ? 1 : 0);
    });

    if (count) count.textContent = `${items.length} piece${items.length === 1 ? "" : "s"}`;
    grid.innerHTML = items.length
      ? items.map(productCard).join("")
      : `<div class="empty-state"><h3>Nothing matches</h3><p>Try another collection or a shorter search.</p></div>`;
    grid.querySelectorAll("img").forEach((img) => punchNearBlack(img, 22, 22));
    refreshWishlistButtons();
  }

  render();
}

function initPage() {
  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "shop") initShop();
}
