// The ONE product list used by the whole website.
// Photos come from Wikimedia Commons. To use your own, set image: "assets/images/apple.jpg"
const commons = (file) => "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(file) + "?width=500";

const PRODUCTS = [
  { id: 1, name: "Red Apples (1 kg)", category: "Fruits", price: 180, originalPrice: 220, image: commons("Red Apple.jpg"), stock: 40, popularity: 85, description: "Crisp, sweet red apples." },
  { id: 2, name: "Bananas (1 kg)", category: "Fruits", price: 60, originalPrice: 75, image: commons("Banana-Single.jpg"), stock: 60, popularity: 95, description: "Ripe, naturally sweet bananas." },
  { id: 3, name: "Tomatoes (1 kg)", category: "Vegetables", price: 40, originalPrice: 55, image: commons("Tomatoes.jpg"), stock: 80, popularity: 90, description: "Juicy tomatoes for everyday cooking." },
  { id: 4, name: "Carrots (500 g)", category: "Vegetables", price: 35, originalPrice: 45, image: commons("Vegetable-Carrot-Bundle-wStalks.jpg"), stock: 50, popularity: 70, description: "Crunchy farm carrots." },
  { id: 5, name: "Fresh Milk (1 L)", category: "Dairy Products", price: 58, originalPrice: 64, image: commons("Milk glass.jpg"), stock: 30, popularity: 98, description: "Fresh full-cream milk." },
  { id: 6, name: "Sliced Bread", category: "Bakery", price: 45, originalPrice: 55, image: commons("Fresh made bread 05.jpg"), stock: 25, popularity: 88, description: "Soft bakery bread." },
  { id: 7, name: "Orange Juice (1 L)", category: "Beverages", price: 110, originalPrice: 140, image: commons("Orange juice 1 edit1.jpg"), stock: 35, popularity: 75, description: "Refreshing orange juice." },
  { id: 8, name: "Potato Chips (150 g)", category: "Snacks", price: 50, originalPrice: 60, image: commons("Potato Chips.jpg"), stock: 45, popularity: 80, description: "Crispy salted chips." },
  { id: 9, name: "Rice (1 kg)", category: "Rice and Grains", price: 75, originalPrice: 90, image: commons("Meshi 001.jpg"), stock: 70, popularity: 65, description: "Short-grain rice." },
  { id: 10, name: "Herbal Soap", category: "Household Essentials", price: 40, originalPrice: 50, image: commons("Handmade soap.jpg"), stock: 0, popularity: 40, description: "Handmade herbal soap bar." }
];

// ---------- Products page: search, filter and sort ----------
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#filters");
  if (!form) return;
  const f = form.elements;
  [...new Set(PRODUCTS.map((p) => p.category))].forEach((c) => f.category.add(new Option(c, c)));
  const query = new URLSearchParams(location.search);
  f.q.value = query.get("search") || "";
  f.category.value = query.get("category") || "";

  function render() {
    const list = PRODUCTS.filter((p) =>
      p.name.toLowerCase().includes(f.q.value.trim().toLowerCase()) &&
      (!f.category.value || p.category === f.category.value) &&
      p.price >= Number(f.min.value || 0) &&
      p.price <= Number(f.max.value || Infinity));
    const order = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, popular: (a, b) => b.popularity - a.popularity };
    list.sort(order[f.sort.value]);
    document.querySelector("#results").innerHTML = list.map(productCard).join("") || "<p>No products match. Try clearing the filters.</p>";
  }
  form.addEventListener("input", render);
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("reset", () => setTimeout(() => { f.category.value = ""; f.q.value = ""; render(); }));
  render();
});
