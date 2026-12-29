// DEMO ONLY: browser storage is not secure. Real login needs a backend server.
const hash = async (text) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))]
  .map((b) => b.toString(16).padStart(2, "0")).join("");
const form = $("#auth-form");
const say = (text) => ($("#auth-msg").textContent = text);

$("#show").addEventListener("change", (e) => {
  form.querySelectorAll("[data-secret]").forEach((i) => (i.type = e.target.checked ? "text" : "password"));
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  const users = read("freshcart_users", []);
  const email = d.email.trim().toLowerCase();
  const password = await hash(d.password);
  let user = users.find((u) => u.email === email);

  if ($("#confirm")) {   // register page
    if (user) return say("That email is already registered. Try logging in.");
    if (d.password !== d.confirm) return say("The two passwords do not match.");
    user = { name: d.name.trim(), email, phone: d.phone, password };
    save("freshcart_users", [...users, user]);
    say("Account created! You can now log in.");
    form.reset();
  } else {
    if (!user || user.password !== password) return say("Email or password is incorrect.");
    const session = JSON.stringify({ name: user.name, email, phone: user.phone });
    (d.remember ? localStorage : sessionStorage).setItem("freshcart_user", session);
    location.href = "index.html";
  }
});
