(() => {
  const KEY = "cravekanika_cart_v1";
  let items = JSON.parse(localStorage.getItem(KEY) || "[]");
  const money = n => "₹" + Number(n).toFixed(0);
  const save = () => { localStorage.setItem(KEY, JSON.stringify(items)); render(); };
  const add = food => {
    const found = items.find(x => x.id === food.id);
    if (found) found.quantity += 1;
    else items.push({ ...food, quantity: 1 });
    save(); window.showToast?.(food.name + " added to your bag");
  };
  const change = (id, amount) => {
    const item = items.find(x => x.id === id); if (!item) return;
    item.quantity += amount; if (item.quantity <= 0) items = items.filter(x => x.id !== id);
    save();
  };
  const total = () => items.reduce((sum, x) => sum + x.price * x.quantity, 0);
  const count = () => items.reduce((sum, x) => sum + x.quantity, 0);
  function render() {
    document.querySelector("#cartCount").textContent = count();
    document.querySelector("#drawerCount").textContent = "(" + count() + ")";
    document.querySelector("#cartSubtotal").textContent = money(total());
    document.querySelector("#checkoutTotal").textContent = money(total());
    const target = document.querySelector("#cartItems");
    if (!items.length) {
      target.innerHTML = '<div class="empty-cart"><span>♡</span><h3>Your bag is waiting</h3><p>Add something delicious to get started.</p></div>';
      return;
    }
    target.innerHTML = items.map(x => `<div class="cart-line"><img class="cart-thumb" src="${escapeHtml(x.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=240&q=75")}" alt=""><div class="cart-product"><h4>${escapeHtml(x.name)}</h4><small>${escapeHtml(x.restaurant || "CraveKanika")}</small><div class="quantity"><button data-change="-1" data-id="${x.id}" aria-label="Decrease quantity">−</button><b>${x.quantity}</b><button data-change="1" data-id="${x.id}" aria-label="Increase quantity">+</button></div></div><strong class="cart-line-total">${money(x.price*x.quantity)}</strong></div>`).join("");
    target.querySelectorAll("[data-change]").forEach(btn => btn.addEventListener("click", () => change(btn.dataset.id, Number(btn.dataset.change))));
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  window.Cart = { add, change, total, count, getItems: () => [...items], clear: () => { items=[]; save(); }, render };
  render();
})();