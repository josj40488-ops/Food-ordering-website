const filterButtons = document.querySelectorAll(".filter-button");
const menuCards = document.querySelectorAll(".menu-card");
const cartCount = document.querySelector(".cart-count");
const cartToggle = document.querySelector(".cart-link");
const cartWrap = document.querySelector(".cart-wrap");
const cartPanel = document.querySelector("#cart-panel");
const cartClose = document.querySelector(".cart-close");
const cartItemsList = document.querySelector("#cart-items");
const selectedItemsList = document.querySelector("#selected-items");
const selectedEmpty = document.querySelector("#selected-empty");
const selectedTotal = document.querySelector("#selected-total");
const selectedCount = document.querySelector("#selected-count");
const cartEmpty = document.querySelector("#cart-empty");
const cartTotal = document.querySelector("#cart-total");
const cartClear = document.querySelector("#cart-clear");
const cartOrder = document.querySelector("#cart-order");
const form = document.querySelector("#contact-form");
const formFeedback = document.querySelector("#form-feedback");
const messageInput = document.querySelector("#message");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    menuCards.forEach((card) => {
      card.hidden = category !== "all" && card.dataset.category !== category;
    });
  });
});

const cartItems = new Map();
const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
menuCards.forEach((card) => {
  const itemName = card.querySelector("h3").textContent.trim();
  const rating = document.createElement("div");
  rating.className = "item-rating";
  rating.setAttribute("role", "group");
  rating.setAttribute("aria-label", `Rate ${itemName}`);

  const label = document.createElement("span");
  label.textContent = "Rate this item";
  rating.append(label);

  const stars = document.createElement("div");
  stars.className = "rating-stars";

  const feedback = document.createElement("span");
  feedback.className = "rating-feedback";
  feedback.setAttribute("role", "status");
  feedback.textContent = "Tap a star to rate";

  for (let value = 1; value <= 5; value += 1) {
    const star = document.createElement("button");
    star.type = "button";
    star.className = "rating-star";
    star.textContent = "★";
    star.setAttribute("aria-label", `${value} out of 5 stars for ${itemName}`);
    star.setAttribute("aria-pressed", "false");
    star.addEventListener("click", () => {
      stars.querySelectorAll(".rating-star").forEach((ratingStar, index) => {
        ratingStar.classList.toggle("is-selected", index < value);
        ratingStar.setAttribute("aria-pressed", String(index + 1 === value));
      });
      feedback.textContent = `Your rating: ${value} out of 5`;
    });
    stars.append(star);
  }

  rating.append(stars, feedback);
  card.querySelector(".card-title-row").after(rating);
});

function formatCurrency(amount) {
  return currencyFormatter.format(amount);
}

function createCartButton(label, action, itemName) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.cartAction = action;
  button.dataset.itemName = itemName;
  button.textContent = label;

  if (action === "increase") {
    button.setAttribute("aria-label", `Add one ${itemName}`);
  } else if (action === "decrease") {
    button.setAttribute("aria-label", `Remove one ${itemName}`);
  } else {
    button.setAttribute("aria-label", `Remove ${itemName} from cart`);
  }

  return button;
}

function createCartItemRow(item) {
  const listItem = document.createElement("li");
  listItem.className = "cart-item";

  const heading = document.createElement("div");
  heading.className = "cart-item-heading";
  const name = document.createElement("span");
  name.textContent = item.name;
  const lineTotal = document.createElement("strong");
  lineTotal.textContent = formatCurrency(item.price * item.quantity);
  heading.append(name, lineTotal);

  const controls = document.createElement("div");
  controls.className = "cart-item-controls";
  const unitPrice = document.createElement("span");
  unitPrice.textContent = `${formatCurrency(item.price)} each`;
  controls.append(unitPrice, createCartButton("-", "decrease", item.name));
  const quantity = document.createElement("span");
  quantity.textContent = String(item.quantity);
  quantity.setAttribute("aria-label", "Quantity");
  controls.append(quantity, createCartButton("+", "increase", item.name));
  controls.append(createCartButton("Remove", "remove", item.name));

  listItem.append(heading, controls);
  return listItem;
}

function renderCartItems(list) {
  list.replaceChildren();
  cartItems.forEach((item) => list.append(createCartItemRow(item)));
}

function renderCart() {
  const totalItems = Array.from(cartItems.values()).reduce((total, item) => total + item.quantity, 0);
  const subtotal = Array.from(cartItems.values()).reduce((total, item) => total + item.price * item.quantity, 0);

  cartCount.textContent = String(totalItems);
  cartToggle.setAttribute("aria-label", `Your cart, ${totalItems} ${totalItems === 1 ? "item" : "items"}, subtotal ${formatCurrency(subtotal)}`);
  cartTotal.textContent = formatCurrency(subtotal);
  selectedTotal.textContent = formatCurrency(subtotal);
  selectedCount.textContent = `${totalItems} ${totalItems === 1 ? "item" : "items"}`;
  cartEmpty.hidden = cartItems.size > 0;
  selectedEmpty.hidden = cartItems.size > 0;
  cartClear.disabled = cartItems.size === 0;
  cartOrder.disabled = cartItems.size === 0;
  renderCartItems(cartItemsList);
  renderCartItems(selectedItemsList);
}

function closeCart() {
  cartPanel.hidden = true;
  cartToggle.setAttribute("aria-expanded", "false");
}

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".menu-card");
    const name = card.querySelector("h3").textContent.trim();
    const price = Number(card.querySelector(".price").textContent.replace(/[^\d]/g, ""));
    const item = cartItems.get(name);

    if (item) {
      item.quantity += 1;
    } else {
      cartItems.set(name, { name, price, quantity: 1 });
    }

    renderCart();
    button.innerHTML = 'Added <span aria-hidden="true">✓</span>';
    window.setTimeout(() => {
      button.innerHTML = 'Add to cart <span aria-hidden="true">+</span>';
    }, 1000);
  });
});

cartToggle.addEventListener("click", () => {
  const isOpening = cartPanel.hidden;
  cartPanel.hidden = !isOpening;
  cartToggle.setAttribute("aria-expanded", String(isOpening));

  if (isOpening) {
    cartClose.focus();
  }
});

cartClose.addEventListener("click", () => {
  closeCart();
  cartToggle.focus();
});

function updateCartItem(event) {
  const button = event.target.closest("button[data-cart-action]");
  if (!button) return;

  const itemName = button.dataset.itemName;
  const item = cartItems.get(itemName);
  if (!item) return;

  if (button.dataset.cartAction === "increase") {
    item.quantity += 1;
  } else if (button.dataset.cartAction === "decrease" && item.quantity > 1) {
    item.quantity -= 1;
  } else {
    cartItems.delete(itemName);
  }

  renderCart();
}

cartItemsList.addEventListener("click", updateCartItem);
selectedItemsList.addEventListener("click", updateCartItem);

cartClear.addEventListener("click", () => {
  cartItems.clear();
  renderCart();
});

cartOrder.addEventListener("click", () => {
  const orderLines = Array.from(cartItems.values(), (item) => (
    `${item.quantity} x ${item.name} - ${formatCurrency(item.price * item.quantity)}`
  ));
  const subtotal = Array.from(cartItems.values()).reduce((total, item) => total + item.price * item.quantity, 0);
  messageInput.value = `I'd like to place an order:\n${orderLines.join("\n")}\nSubtotal: ${formatCurrency(subtotal)}`;
  closeCart();
  document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
  window.setTimeout(() => messageInput.focus({ preventScroll: true }), 350);
});

document.addEventListener("click", (event) => {
  if (!event.composedPath().includes(cartWrap)) {
    closeCart();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !cartPanel.hidden) {
    closeCart();
    cartToggle.focus();
  }
});

renderCart();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  formFeedback.textContent = "Thanks! Your message passed validation. Connect a backend to send it to the restaurant.";
  form.reset();
});
