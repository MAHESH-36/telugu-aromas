(() => {
  const tableEl = document.getElementById('ta-active-table-number');
  const tableNumber = tableEl ? Number(tableEl.value) : 1;
  const storageKey = `ta_sb_cart_table_${tableNumber}`;

  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '[]');
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(storageKey, JSON.stringify(cart));
    renderCart(cart);
  }

  function renderCart(cart) {
    const countEl = document.getElementById('cart-count');
    const listEl = document.getElementById('cart-items-list');
    const totalEl = document.getElementById('cart-total');
    const prepEl = document.getElementById('cart-prep');
    const placeBtn = document.getElementById('place-order-btn');

    const totalQty = cart.reduce((sum, i) => sum + i.quantity, 0);
    if (countEl) countEl.textContent = String(totalQty);

    if (!listEl || !totalEl || !prepEl || !placeBtn) return;

    if (cart.length === 0) {
      listEl.innerHTML = '<li class="list-group-item text-muted">Your cart is empty.</li>';
      totalEl.textContent = '₹0.00';
      prepEl.textContent = '0 mins';
      placeBtn.disabled = true;
      return;
    }

    let total = 0;
    let maxPrep = 0;
    listEl.innerHTML = cart
      .map((item, idx) => {
        const lineTotal = item.unitPrice * item.quantity;
        total += lineTotal;
        maxPrep = Math.max(maxPrep, item.prepTimeMinutes);
        return `
          <li class="list-group-item d-flex justify-content-between align-items-center">
            <div>
              <div class="fw-semibold">${item.name}</div>
              <small class="text-muted">${item.portionLabel} · ₹${item.unitPrice.toFixed(2)}</small>
            </div>
            <div class="d-flex align-items-center gap-2">
              <button type="button" class="btn btn-sm btn-outline-secondary" data-cart-dec="${idx}">-</button>
              <span class="fw-semibold">${item.quantity}</span>
              <button type="button" class="btn btn-sm btn-outline-secondary" data-cart-inc="${idx}">+</button>
              <span class="ms-2 fw-bold">₹${lineTotal.toFixed(2)}</span>
            </div>
          </li>`;
      })
      .join('');

    const estPrep = maxPrep + Math.min(15, Math.max(0, cart.length - 1) * 2);
    totalEl.textContent = `₹${total.toFixed(2)}`;
    prepEl.textContent = `~${estPrep} mins (estimate)`;
    placeBtn.disabled = false;

    listEl.querySelectorAll('[data-cart-dec]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-cart-dec'));
        const next = loadCart();
        if (next[idx].quantity <= 1) next.splice(idx, 1);
        else next[idx].quantity -= 1;
        saveCart(next);
      });
    });

    listEl.querySelectorAll('[data-cart-inc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-cart-inc'));
        const next = loadCart();
        next[idx].quantity += 1;
        saveCart(next);
      });
    });
  }

  window.TeluguAromasCart = {
    addItem(foodItemId, name, portionType, portionLabel, unitPrice, prepTimeMinutes, quantity = 1) {
      const cart = loadCart();
      const existing = cart.find((i) => i.foodItemId === foodItemId && i.portionType === portionType);
      if (existing) existing.quantity += quantity;
      else cart.push({ foodItemId, name, portionType, portionLabel, unitPrice, prepTimeMinutes, quantity });
      saveCart(cart);
    },
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderCart(loadCart());

    const placeBtn = document.getElementById('place-order-btn');
    if (placeBtn) {
      placeBtn.addEventListener('click', async () => {
        const cart = loadCart();
        if (cart.length === 0) return;
        const notes = document.getElementById('customer-notes')?.value || '';
        placeBtn.disabled = true;

        try {
          const resp = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tableNumber,
              customerNotes: notes,
              items: cart.map((c) => ({
                foodItemId: c.foodItemId,
                portionType: c.portionType,
                quantity: c.quantity,
              })),
            }),
          });
          const data = await resp.json();
          if (!resp.ok) throw new Error(data.error || 'Could not place order');
          localStorage.removeItem(storageKey);
          window.location.href = `/orders/${data.orderCode}`;
        } catch (err) {
          alert(err.message);
          placeBtn.disabled = false;
        }
      });
    }
  });
})();
