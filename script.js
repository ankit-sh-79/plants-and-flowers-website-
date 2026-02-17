document.addEventListener("DOMContentLoaded", () => {
  const sections = document.querySelectorAll("section");
  if (sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal");
          }
        });
      },
      { threshold: 0.2 }
    );

    sections.forEach((section, index) => {
      section.style.transitionDelay = `${index * 120}ms`;
      observer.observe(section);
    });
  }

  const CART_KEY = "sm_cart";
  const WISHLIST_KEY = "sm_wishlist";

  const getCart = () => {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  };

  const saveCart = (cart) => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  };

  const getWishlist = () => {
    try {
      return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
    } catch {
      return [];
    }
  };

  const saveWishlist = (wishlist) => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  };

  const updateCounts = () => {
    const cart = getCart();
    const wishlist = getWishlist();
    const cartCount = cart.reduce((total, item) => total + item.qty, 0);
    const wishlistCount = wishlist.length;
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = cartCount;
    });
    document.querySelectorAll("[data-wishlist-count]").forEach((el) => {
      el.textContent = wishlistCount;
    });
  };

  const upsertCartItem = (item) => {
    const cart = getCart();
    const existing = cart.find((entry) => entry.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...item, qty: 1 });
    }
    saveCart(cart);
    updateCounts();
  };

  const toggleWishlistItem = (item) => {
    const wishlist = getWishlist();
    const exists = wishlist.find((entry) => entry.id === item.id);
    if (exists) {
      const next = wishlist.filter((entry) => entry.id !== item.id);
      saveWishlist(next);
      updateCounts();
      return false;
    }
    wishlist.push(item);
    saveWishlist(wishlist);
    updateCounts();
    return true;
  };

  const flashButton = (button, text) => {
    const originalLabel = button.textContent;
    button.classList.add("is-added");
    button.textContent = text;
    window.setTimeout(() => {
      button.classList.remove("is-added");
      button.textContent = originalLabel;
    }, 1200);
  };

  const getItemData = (button) => {
    const card = button.closest("article");
    const name =
      button.dataset.name ||
      card?.dataset.title ||
      card?.querySelector("h3")?.textContent?.trim() ||
      "Plant";
    const price =
      parseFloat(button.dataset.price || card?.dataset.price || "0") || 0;
    const id = name.toLowerCase().replace(/\s+/g, "-");
    return { id, name, price };
  };

  document.querySelectorAll("[data-add-to-cart]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = getItemData(button);
      upsertCartItem(item);
      flashButton(button, "Added");
    });
  });

  document.querySelectorAll("[data-wishlist]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = getItemData(button);
      const added = toggleWishlistItem(item);
      flashButton(button, added ? "Wishlisted" : "Removed");
    });
  });

  document.querySelectorAll("[data-buy-now]").forEach((button) => {
    button.addEventListener("click", () => {
      const item = getItemData(button);
      upsertCartItem(item);
      window.location.href = "cart.html";
    });
  });

  const cartList = document.querySelector("[data-cart-list]");
  if (cartList) {
    const renderCart = () => {
      const cart = getCart();
      if (cart.length === 0) {
        cartList.innerHTML =
          '<div class="notice">Your cart is empty. Add some plants.</div>';
        updateCounts();
        return;
      }

      cartList.innerHTML = cart
        .map(
          (item) => `
        <div class="cart-item" data-id="${item.id}">
          <div class="cart-thumb"></div>
          <div>
            <h3>${item.name}</h3>
            <p>$${item.price.toFixed(2)}</p>
          </div>
          <div class="cart-qty">
            <button data-qty="minus">-</button>
            <span>${item.qty}</span>
            <button data-qty="plus">+</button>
            <button class="link" data-remove>remove</button>
          </div>
        </div>`
        )
        .join("");

      const subtotal = cart.reduce(
        (total, item) => total + item.price * item.qty,
        0
      );
      const shipping = subtotal > 0 ? 4 : 0;
      const total = subtotal + shipping;
      const subtotalEl = document.querySelector("[data-cart-subtotal]");
      const totalEl = document.querySelector("[data-cart-total]");
      if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
      if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
      updateCounts();
    };

    cartList.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const itemEl = event.target.closest(".cart-item");
      if (!itemEl) return;
      const id = itemEl.dataset.id;
      const cart = getCart();
      const item = cart.find((entry) => entry.id === id);
      if (!item) return;

      if (button.dataset.qty === "plus") {
        item.qty += 1;
      }

      if (button.dataset.qty === "minus") {
        item.qty = Math.max(1, item.qty - 1);
      }

      if (button.hasAttribute("data-remove")) {
        const next = cart.filter((entry) => entry.id !== id);
        saveCart(next);
        renderCart();
        return;
      }

      saveCart(cart);
      renderCart();
    });

    renderCart();
  }

  const wishlistList = document.querySelector("[data-wishlist-list]");
  if (wishlistList) {
    const renderWishlist = () => {
      const wishlist = getWishlist();
      if (wishlist.length === 0) {
        wishlistList.innerHTML =
          '<div class="notice">Your wishlist is empty. Save your favorites.</div>';
        updateCounts();
        return;
      }
      wishlistList.innerHTML = wishlist
        .map(
          (item) => `
        <div class="cart-item" data-id="${item.id}">
          <div class="cart-thumb"></div>
          <div>
            <h3>${item.name}</h3>
            <p>$${item.price.toFixed(2)}</p>
          </div>
          <div class="cart-qty">
            <button class="ghost" data-add-to-cart>Add to cart</button>
            <button class="link" data-wishlist-remove>remove</button>
          </div>
        </div>`
        )
        .join("");
      updateCounts();
    };

    wishlistList.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const itemEl = event.target.closest(".cart-item");
      if (!itemEl) return;
      const id = itemEl.dataset.id;
      const wishlist = getWishlist();
      const item = wishlist.find((entry) => entry.id === id);
      if (!item) return;

      if (button.hasAttribute("data-wishlist-remove")) {
        const next = wishlist.filter((entry) => entry.id !== id);
        saveWishlist(next);
        renderWishlist();
        return;
      }

      if (button.hasAttribute("data-add-to-cart")) {
        upsertCartItem(item);
        flashButton(button, "Added");
      }
    });

    renderWishlist();
  }

  const searchInput = document.querySelector("[data-search]");
  const filterSelect = document.querySelector("[data-filter]");
  const sortSelect = document.querySelector("[data-sort]");
  const filterCards = () => {
    const query = (searchInput?.value || "").toLowerCase().trim();
    const category = filterSelect?.value || "all";
    const sort = sortSelect?.value || "featured";
    const cards = Array.from(document.querySelectorAll("[data-product-card]"));

    const filtered = cards.filter((card) => {
      const title = (card.dataset.title || "").toLowerCase();
      const cardCategory = card.dataset.category || "all";
      const matchesQuery = title.includes(query);
      const matchesCategory = category === "all" || category === cardCategory;
      return matchesQuery && matchesCategory;
    });

    cards.forEach((card) => {
      card.style.display = filtered.includes(card) ? "grid" : "none";
    });

    if (sort !== "featured") {
      const sorter = {
        price: (a, b) => parseFloat(a.dataset.price) - parseFloat(b.dataset.price),
        name: (a, b) => a.dataset.title.localeCompare(b.dataset.title),
      }[sort];
      if (sorter) {
        const container = document.querySelector("[data-product-grid]");
        if (container) {
          filtered.sort(sorter).forEach((card) => container.appendChild(card));
        }
      }
    }
  };

  if (searchInput || filterSelect || sortSelect) {
    [searchInput, filterSelect, sortSelect].forEach((control) => {
      control?.addEventListener("input", filterCards);
      control?.addEventListener("change", filterCards);
    });
    filterCards();
  }

  const handleForm = (form, messageEl) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const required = form.querySelectorAll("[required]");
      let valid = true;
      required.forEach((field) => {
        if (!field.value.trim()) {
          valid = false;
        }
      });
      if (messageEl) {
        messageEl.textContent = valid
          ? "Thanks! We will get back to you shortly."
          : "Please complete all required fields.";
        messageEl.className = valid ? "notice success" : "notice error";
      }
      if (valid) {
        form.reset();
      }
    });
  };

  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    handleForm(contactForm, document.querySelector("[data-contact-message]"));
  }

  const checkoutForm = document.querySelector("[data-checkout-form]");
  if (checkoutForm) {
    handleForm(checkoutForm, document.querySelector("[data-checkout-message]"));
  }

  document.querySelectorAll("[data-newsletter-form]").forEach((form) => {
    handleForm(form, form.querySelector("[data-newsletter-message]"));
  });

  updateCounts();
});
