// Status is SIMULATED from the time passed since the order was placed
const STEPS = ["Confirmed", "Processing", "Out for Delivery", "Delivered"];
const orders = read("freshcart_orders", []);
$("#orders").innerHTML = orders.map((o) => {
  const minutes = (Date.now() - o.created) / 60000;
  const step = minutes >= 5 ? 3 : minutes >= 3 ? 2 : minutes >= 1 ? 1 : 0;
  const c = o.customer;
  return `<article class="order">
    <h2>${o.id}</h2>
    <p>${new Date(o.created).toLocaleString("en-IN")}</p>
    <ul>${o.items.map((i) => `<li>${esc(i.name)} × ${i.qty}</li>`).join("")}</ul>
    <p><b>Total: ${money(o.total)}</b></p>
    <p>${esc(c.address)}, ${esc(c.city)}, ${esc(c.state)} ${esc(c.pincode)}</p>
    <ol class="timeline">${STEPS.map((s, i) => `<li class="${i <= step ? "done" : ""}">${s}</li>`).join("")}</ol>
  </article>`;
}).join("") || '<div class="empty"><h2>📦 No orders yet</h2><a class="btn" href="products.html">Start shopping</a></div>';
