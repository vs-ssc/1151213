const products = [
      { id: "choco", name: "濃情巧克力豆", desc: "苦甜巧克力 × 香醇奶油", price: 180, category: "classic", tag: "人氣首選", image: "photo-1499636136210-6f4ee915583e" },
      { id: "lemon", name: "檸檬糖霜小圓餅", desc: "清新檸檬 × 薄脆糖霜", price: 160, category: "classic", tag: "清新推薦", image: "photo-1558961363-fa8fdf82db35" },
      { id: "almond", name: "焦香杏仁脆餅", desc: "整顆杏仁 × 焦糖奶油香", price: 190, category: "nutty", tag: "堅果香氣", image: "photo-1606313564200-e75d5e30476c" },
      { id: "gift", name: "午後綜合餅乾盒", desc: "三款人氣口味・送禮剛剛好", price: 520, category: "gift", tag: "送禮推薦", image: "photo-1558961363-fa8fdf82db35" }
    ];
    const cart = new Map();
    const money = value => `NT$ ${value.toLocaleString("zh-TW")}`;
    const productsGrid = document.getElementById("productsGrid");
    const cartPanel = document.getElementById("cartPanel");
    const overlay = document.getElementById("overlay");
    let toastTimer;

    function renderProducts(filter = "all") {
      productsGrid.innerHTML = products.filter(product => filter === "all" || product.category === filter).map(product => `
        <article class="product">
          <div class="product-image">
            <img src="https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=700&q=80" alt="${product.name}" loading="lazy">
            <span class="tag">${product.tag}</span>
          </div>
          <div class="product-info">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-desc">${product.desc}</p>
            <div class="product-bottom"><span class="price">${money(product.price)} <small>/ 盒</small></span><button class="add-button" data-add="${product.id}" aria-label="將${product.name}加入購物車">+</button></div>
          </div>
        </article>`).join("");
    }

    function showToast(message) {
      const toast = document.getElementById("toast");
      toast.textContent = message;
      toast.classList.add("show");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2200);
    }

    function renderCart() {
      const cartItems = document.getElementById("cartItems");
      const entries = Array.from(cart.values());
      const count = entries.reduce((sum, item) => sum + item.quantity, 0);
      const subtotal = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);
      document.getElementById("cartCount").textContent = count;
      document.getElementById("cartSubtotal").textContent = money(subtotal);
      cartItems.innerHTML = entries.length ? entries.map(item => `
        <div class="cart-item">
          <img src="https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=200&q=75" alt="">
          <div><h3>${item.name}</h3><div class="price">${money(item.price)}</div>
            <div class="quantity"><button data-quantity="-1" data-id="${item.id}" aria-label="減少${item.name}數量">−</button><span>${item.quantity}</span><button data-quantity="1" data-id="${item.id}" aria-label="增加${item.name}數量">+</button></div>
          </div>
          <button class="remove-item" data-remove="${item.id}" aria-label="移除${item.name}">×</button>
        </div>`).join("") : '<div class="cart-empty">購物車還空空的呢。<br>挑一份喜歡的甜，讓今天更可愛吧 ♡</div>';
    }

    function setCartOpen(isOpen) {
      cartPanel.classList.toggle("open", isOpen);
      overlay.classList.toggle("open", isOpen);
      cartPanel.setAttribute("aria-hidden", String(!isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
      if (isOpen) document.getElementById("closeCart").focus();
    }

    productsGrid.addEventListener("click", event => {
      const button = event.target.closest("[data-add]");
      if (!button) return;
      const product = products.find(item => item.id === button.dataset.add);
      const current = cart.get(product.id);
      cart.set(product.id, { ...product, quantity: current ? current.quantity + 1 : 1 });
      renderCart();
      showToast(`${product.name} 已加入購物車`);
    });

    document.querySelector(".filters").addEventListener("click", event => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      document.querySelectorAll(".filter").forEach(filter => {
        const active = filter === button;
        filter.classList.toggle("active", active);
        filter.setAttribute("aria-pressed", String(active));
      });
      renderProducts(button.dataset.filter);
    });

    document.getElementById("cartItems").addEventListener("click", event => {
      const quantityButton = event.target.closest("[data-quantity]");
      const removeButton = event.target.closest("[data-remove]");
      if (quantityButton) {
        const item = cart.get(quantityButton.dataset.id);
        item.quantity += Number(quantityButton.dataset.quantity);
        if (item.quantity <= 0) cart.delete(item.id);
      } else if (removeButton) {
        cart.delete(removeButton.dataset.remove);
      }
      renderCart();
    });

    document.getElementById("openCart").addEventListener("click", () => setCartOpen(true));
    document.getElementById("closeCart").addEventListener("click", () => setCartOpen(false));
    overlay.addEventListener("click", () => setCartOpen(false));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") setCartOpen(false);
    });
    document.getElementById("checkout").addEventListener("click", () => {
      if (cart.size === 0) {
        showToast("先挑幾份喜歡的餅乾，再來結帳吧 ♡");
        return;
      }
      showToast("謝謝你的喜歡！線上結帳功能即將開放。");
    });

    renderProducts();
    renderCart();
