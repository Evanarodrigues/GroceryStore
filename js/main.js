// Shared by every page: header, footer, cart count and homepage content
const CART_KEY = "freshcart_cart";
const $ = (selector) => document.querySelector(selector);

// ---------- Cart (saved in LocalStorage) ----------
function loadCart() {
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
  catch { return []; }
}
function updateCartCount() {
  $("#cart-count").textContent = loadCart().reduce((sum, item) => sum + item.qty, 0);
}
function addToCart(id, qty = 1) {
  const product = PRODUCTS.find((p) => p.id === id);
  const item = loadCart().find((i) => i.id === id);
  setQty(id, Math.min((item ? item.qty : 0) + qty, product.stock));
}
// Set a quantity; 0 removes the product
function setQty(id, qty) {
  const cart = loadCart().filter((i) => i.id !== id || qty > 0);
  const item = cart.find((i) => i.id === id);
  if (item) item.qty = qty;
  else if (qty > 0) cart.push({ id, qty });
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

// ---------- Helpers ----------
const money = (n) => "₹" + n.toFixed(2);
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const currentUser = () => read("freshcart_user", null) || JSON.parse(sessionStorage.getItem("freshcart_user"));
// Cart rows joined with product details, plus totals (free delivery from ₹299)
function cartSummary() {
  const lines = loadCart().map((i) => ({ ...PRODUCTS.find((p) => p.id === i.id), qty: i.qty }));
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const delivery = subtotal === 0 || subtotal >= 299 ? 0 : 30;
  return { lines, subtotal, delivery, total: subtotal + delivery };
}

// ---------- Header and footer, written once for all pages ----------
function renderLayout() {
  const page = location.pathname.split("/").pop() || "index.html";
  const links = [["index.html", "Home"], ["products.html", "Products"], ["categories.html", "Categories"], ["orders.html", "My Orders"], ["contact.html", "Contact"]]
    .map(([url, text]) => `<a href="${url}" class="${url === page ? "active" : ""}">${text}</a>`).join("");

  $("#site-header").innerHTML = `
    <div class="container nav">
      <a href="index.html" class="logo">Fresh<span>Cart</span></a>
      <button class="btn btn-outline menu-btn" aria-expanded="false">Menu</button>
      <nav class="nav-links">${links}</nav>
      <form class="search" action="products.html">
        <input type="search" name="search" placeholder="Search groceries" aria-label="Search groceries">
      </form>
      ${currentUser() ? `<button class="btn btn-outline" id="logout">Logout ${esc(currentUser().name.split(" ")[0])}</button>` : `<a href="login.html">Login / Register</a>`}
      <a href="cart.html" class="cart-link">🛒 Cart <span id="cart-count">0</span></a>
    </div>`;

  $(".menu-btn").addEventListener("click", (event) => {
    const open = $(".nav-links").classList.toggle("open");
    event.target.setAttribute("aria-expanded", open);
  });

  $("#site-footer").innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div><h3>About FreshCart</h3><p>Fresh groceries and everyday essentials, delivered to your door.</p></div>
        <div><h3>Quick links</h3>${links}</div>
        <div><h3>Customer support</h3><a href="contact.html">Help and FAQs</a><a href="orders.html">Track an order</a>
          <p>support@freshcart.example<br>+91 00000 00000</p></div>
        <div><h3>Follow us</h3><a href="https://www.instagram.com/">Instagram</a><a href="https://www.facebook.com/">Facebook</a><a href="https://x.com/">X</a></div>
      </div>
      <p class="copy">© ${new Date().getFullYear()} FreshCart. Demo project. Photos:
        <a href="https://commons.wikimedia.org/">Wikimedia Commons</a> (authors and licences on each file page).</p>
    </div>`;
  updateCartCount();
  $("#logout")?.addEventListener("click", () => {
    localStorage.removeItem("freshcart_user");
    sessionStorage.removeItem("freshcart_user");
    location.reload();
  });
}

// ---------- Homepage ----------
function productCard(p) {
  const off = Math.round((1 - p.price / p.originalPrice) * 100);
  return `<article class="card">
    <span class="badge">${off}% OFF</span>
    <img src="${p.image}" alt="${p.name}" loading="lazy">
    <small>${p.category}</small>
    <h3><a href="product-details.html?id=${p.id}">${p.name}</a></h3>
    <small>${p.stock ? "In stock" : "Out of stock"} · <a href="product-details.html?id=${p.id}">View details</a></small>
    <p class="price">₹${p.price} <del>₹${p.originalPrice}</del></p>
    <button class="btn" data-add="${p.id}" ${p.stock ? "" : "disabled"}>Add to Cart</button>
  </article>`;
}

renderLayout();

if ($("#featured")) {
  const sorted = [...PRODUCTS].sort((a, b) => b.popularity - a.popularity);
  $("#best").innerHTML = sorted.slice(0, 4).map(productCard).join("");
  $("#featured").innerHTML = sorted.slice(4, 8).map(productCard).join("");

  $("#newsletter").addEventListener("submit", (event) => {
    event.preventDefault();
    $("#news-msg").textContent = "Thanks! This is a demo, so no email will be sent.";
    event.target.reset();
  });
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  addToCart(Number(button.dataset.add));
  button.textContent = "Added ✓";
  setTimeout(() => (button.textContent = "Add to Cart"), 1000);
});

// ---------- Categories page ----------
if ($("#category-list")) {
  const notes = { "Fruits": "Sweet and seasonal.", "Vegetables": "Fresh for every meal.", "Dairy Products": "Milk and more.", "Bakery": "Soft, fresh bread.", "Beverages": "Refreshing drinks.", "Snacks": "Crunchy treats.", "Rice and Grains": "Pantry staples.", "Household Essentials": "Everyday care." };
  $("#category-list").innerHTML = Object.entries(notes).map(([name, note]) => {
    const p = PRODUCTS.find((x) => x.category === name);
    return `<article class="card"><img src="${p.image}" alt="${name}"><h3>${name}</h3><p>${note}</p>
      <a class="btn" href="products.html?category=${encodeURIComponent(name)}">Explore</a></article>`;
  }).join("");
}

// ---------- Contact form (demo only) ----------
$("#contact-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  $("#contact-msg").textContent = "Thank you! This is a demo, so your message was not sent anywhere.";
  event.target.reset();
});
