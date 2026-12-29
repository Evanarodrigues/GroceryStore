const product = PRODUCTS.find((p) => p.id === Number(new URLSearchParams(location.search).get("id")));
if (!product) {
  $("#details").innerHTML = '<p>Product not found. <a href="products.html">Browse products</a></p>';
} else {
  const off = Math.round((1 - product.price / product.originalPrice) * 100);
  $("#details").innerHTML = `
    <img src="${product.image}" alt="${product.name}">
    <div>
      <small>${product.category}</small><h1>${product.name}</h1><p>${product.description}</p>
      <p class="price">₹${product.price} <del>₹${product.originalPrice}</del> ${off}% off</p>
      <p>${product.stock ? product.stock + " in stock" : "Out of stock"}</p>
      <input id="qty" type="number" min="1" max="${product.stock}" value="1" aria-label="Quantity">
      <button class="btn" id="add" ${product.stock ? "" : "disabled"}>Add to Cart</button>
      <p id="msg" role="status"></p>
    </div>`;
  $("#add").addEventListener("click", () => {
    const qty = Math.max(1, Math.floor(Number($("#qty").value) || 1));
    addToCart(product.id, qty);
    $("#msg").textContent = "Cart updated.";
  });
  const related = PRODUCTS.filter((p) => p.id !== product.id)
    .sort((a, b) => (b.category === product.category) - (a.category === product.category));
  $("#related").innerHTML = related.slice(0, 4).map(productCard).join("");
}
