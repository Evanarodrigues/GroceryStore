const form = $("#checkout-form");
const summary = cartSummary();
if (!summary.lines.length) {
  $("#checkout").innerHTML = '<p>Your cart is empty. <a href="products.html">Add some groceries</a>.</p>';
} else {
  $("#order-summary").innerHTML = summary.lines.map((l) => `<p>${l.name} × ${l.qty}: ${money(l.price * l.qty)}</p>`).join("") +
    `<p>Delivery: ${money(summary.delivery)}</p><h3>Total: ${money(summary.total)}</h3>`;
  const now = new Date();
  now.setDate(now.getDate() + 1);
  form.elements.date.min = now.toISOString().slice(0, 10);
  const user = currentUser();
  if (user) ["name", "email", "phone"].forEach((k) => (form.elements[k].value = user[k]));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const order = {
      id: "FC-" + Date.now().toString(36).toUpperCase(),
      created: Date.now(),
      customer: data,
      items: summary.lines.map(({ name, qty, price }) => ({ name, qty, price })),
      total: summary.total,
      status: "Confirmed"
    };
    save("freshcart_orders", [order, ...read("freshcart_orders", [])]);
    localStorage.removeItem(CART_KEY);
    updateCartCount();
    $("#checkout").innerHTML = `<div class="empty"><h2>✅ Order confirmed</h2><p>Your order ID is <b>${order.id}</b></p><a class="btn" href="orders.html">View My Orders</a></div>`;
  });
}
