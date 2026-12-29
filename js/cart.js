function renderCart() {
  const { lines, subtotal, delivery, total } = cartSummary();
  if (!lines.length) {
    $("#cart").innerHTML = '<div class="empty"><h2>🧺 Your cart is empty</h2><p>Fresh picks are waiting.</p><a class="btn" href="products.html">Start shopping</a></div>';
    return;
  }
  $("#cart").innerHTML = lines.map((l) => `
    <div class="row">
      <img src="${l.image}" alt="${l.name}">
      <div><h3>${l.name}</h3><small>${money(l.price)} each</small></div>
      <div class="stepper">
        <button data-id="${l.id}" data-qty="${l.qty - 1}" aria-label="Decrease">−</button>
        <span>${l.qty}</span>
        <button data-id="${l.id}" data-qty="${Math.min(l.qty + 1, l.stock)}" aria-label="Increase">+</button>
      </div>
      <strong>${money(l.price * l.qty)}</strong>
      <button class="remove" data-id="${l.id}" data-qty="0">Remove</button>
    </div>`).join("") + `
    <div class="summary">
      <p>Total items: ${lines.reduce((n, l) => n + l.qty, 0)}</p>
      <p>Subtotal: ${money(subtotal)}</p>
      <p>Delivery: ${delivery ? money(delivery) : "Free"}</p>
      <h2>Total: ${money(total)}</h2>
      <a class="btn btn-outline" href="products.html">Continue Shopping</a>
      <a class="btn" href="checkout.html">Proceed to Checkout</a>
    </div>`;
}
$("#cart").addEventListener("click", (e) => {
  const b = e.target.closest("[data-qty]");
  if (!b) return;
  setQty(Number(b.dataset.id), Number(b.dataset.qty));
  renderCart();
});
renderCart();
