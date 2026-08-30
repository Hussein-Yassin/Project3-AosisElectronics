"use strict";

const products = [
  { id: 1,  name: "UltraBook Pro X", category: "laptops",     price: 999, oldPrice: 1199, emoji: "💻", desc: "Slim, fast and powerful laptop for work and study.", rating: 5 },
  { id: 2,  name: "Aosis Air 14",    category: "laptops",     price: 749, oldPrice: 899,  emoji: "🖥️", desc: "Light 14-inch laptop with all-day battery life.", rating: 4 },
  { id: 3,  name: "Creator Station", category: "laptops",     price: 1499, oldPrice: 1799, emoji: "🧑‍💻", desc: "Workstation laptop for video editing and 3D rendering.", rating: 5 },
  { id: 4,  name: "Nova Phone 12",   category: "phones",      price: 699, oldPrice: 829,  emoji: "📱", desc: "Bright display, three cameras and fast charging.", rating: 5 },
  { id: 5,  name: "Nova Lite 5G",    category: "phones",      price: 329, oldPrice: 399,  emoji: "📲", desc: "Affordable 5G phone with a big battery.", rating: 4 },
  { id: 6,  name: "Pixel View Mini",  category: "phones",     price: 549, oldPrice: 649,  emoji: "☎️", desc: "Small phone that still takes serious photos.", rating: 4 },
  { id: 7,  name: "SilentPods Air",  category: "audio",       price: 149, oldPrice: 199,  emoji: "🎧", desc: "Wireless earbuds with active noise cancelling.", rating: 5 },
  { id: 8,  name: "BassBox Go",      category: "audio",       price: 89,  oldPrice: 119,  emoji: "🔊", desc: "Portable speaker, waterproof, 20 hours of music.", rating: 4 },
  { id: 9,  name: "Vision Mouse",    category: "accessories", price: 45,  oldPrice: 59,   emoji: "🖱️", desc: "Silent wireless mouse with adjustable sensitivity.", rating: 4 },
  { id: 10, name: "TypeMaster K7",   category: "accessories", price: 119, oldPrice: 149,  emoji: "⌨️", desc: "Mechanical keyboard with backlight and metal frame.", rating: 5 },
  { id: 11, name: "Storm Gaming Pad", category: "gaming",     price: 65,  oldPrice: 85,   emoji: "🎮", desc: "Wireless controller with grip texture and low latency.", rating: 4 },
  { id: 12, name: "Titan VR Headset", category: "gaming",     price: 449, oldPrice: 549,  emoji: "🕶️", desc: "Comfortable VR headset with 120Hz screens.", rating: 5 }
];

const categories = ["all", "laptops", "phones", "accessories", "gaming", "audio"];

let cart = [];
let users = [];
let currentUser = null;
let wishlist = [];
let activeCategory = "all";
let searchText = "";
let sortMode = "default";


const productsGrid   = document.getElementById("productsGrid");
const categoryBar    = document.getElementById("categoryBar");
const searchInput    = document.getElementById("searchInput");
const sortSelect     = document.getElementById("sortSelect");
const emptyMsg       = document.getElementById("emptyMsg");

const cartPanel  = document.getElementById("cartPanel");
const cartItems  = document.getElementById("cartItems");
const cartTotal  = document.getElementById("cartTotal");
const cartCount  = document.getElementById("cartCount");
const overlay    = document.getElementById("overlay");
const toast      = document.getElementById("toast");

const productModal     = document.getElementById("productModal");
const productModalBody = document.getElementById("productModalBody");
const authModal        = document.getElementById("authModal");

const loginBtn  = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const userChip  = document.getElementById("userChip");
const userName  = document.getElementById("userName");

const themeBtn = document.getElementById("themeBtn");
const menuBtn  = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");


function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function load(key, fallback) {
  const raw = localStorage.getItem(key);
  if (raw === null) {
    return fallback;
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    console.log("Could not read " + key + ": " + error.message);
    return fallback;
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(function () {
    toast.classList.remove("show");
  }, 2200);
}


function buildStars(rating) {
  const empty = 5 - rating;
  let stars = "";
  for (let i = 0; i < rating; i++) { stars += "⭐"; }
  for (let j = 0; j < empty; j++) { stars += "☆"; }
  return stars;
}

function discountPercent(product) {
  return Math.floor(((product.oldPrice - product.price) / product.oldPrice) * 100);
}

function drawCategories() {
  categoryBar.innerHTML = categories.map(function (cat) {
    const active = cat === activeCategory ? "cat-btn active" : "cat-btn";
    const label = cat.charAt(0).toUpperCase() + cat.slice(1);
    return `<button class="${active}" data-category="${cat}" type="button">${label}</button>`;
  }).join("");

  const footerList = document.getElementById("footerCategories");
  footerList.innerHTML = categories.map(function (cat) {
    const label = cat.charAt(0).toUpperCase() + cat.slice(1);
    return `<li><a href="#products" data-category="${cat}">${label}</a></li>`;
  }).join("");
}

function getVisibleProducts() {
  let list = products.filter(function (product) {
    const matchCategory = activeCategory === "all" || product.category === activeCategory;
    const matchSearch = product.name.toLowerCase().indexOf(searchText) !== -1;
    return matchCategory && matchSearch;
  });

  if (sortMode === "low") {
    list.sort(function (a, b) { return a.price - b.price; });
  } else if (sortMode === "high") {
    list.sort(function (a, b) { return b.price - a.price; });
  } else if (sortMode === "name") {
    list.sort(function (a, b) { return a.name.localeCompare(b.name); });
  } else {
    list.sort(function (a, b) { return a.id - b.id; });
  }

  return list;
}

function drawProducts() {
  const visible = getVisibleProducts();
  let html = "";

  visible.forEach(function (product) {
    const isFav = wishlist.indexOf(product.id) !== -1;
    html += `
      <article class="product-card">
        <span class="discount-badge">-${discountPercent(product)}%</span>
        <button class="fav-btn ${isFav ? "active" : ""}" data-fav="${product.id}" type="button"
                aria-label="Add to wishlist">${isFav ? "❤️" : "🤍"}</button>

        <div class="product-emoji">${product.emoji}</div>
        <p class="product-cat">${product.category}</p>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-desc">${product.desc}</p>
        <p class="product-rating">${buildStars(product.rating)}</p>

        <div class="product-price-row">
          <span class="price">$${product.price}</span>
          <span class="old-price">$${product.oldPrice}</span>
        </div>

        <div class="product-actions">
          <button class="btn btn-primary" data-add="${product.id}" type="button">Add to cart</button>
          <button class="btn btn-outline" data-view="${product.id}" type="button">Details</button>
        </div>
      </article>
    `;
  });

  productsGrid.innerHTML = html;

  if (visible.length === 0) {
    emptyMsg.classList.remove("hidden");
  } else {
    emptyMsg.classList.add("hidden");
  }
}

searchInput.addEventListener("keyup", function () {
  searchText = searchInput.value.trim().toLowerCase();
  drawProducts();
});

sortSelect.addEventListener("change", function () {
  sortMode = sortSelect.value;
  drawProducts();
});

categoryBar.addEventListener("click", function (event) {
  const button = event.target.closest(".cat-btn");
  if (!button) { return; }

  activeCategory = button.getAttribute("data-category");
  drawCategories();
  drawProducts();
});

document.getElementById("footerCategories").addEventListener("click", function (event) {
  const link = event.target.closest("a");
  if (!link) { return; }

  activeCategory = link.getAttribute("data-category");
  drawCategories();
  drawProducts();
});

productsGrid.addEventListener("click", function (event) {
  const addBtn  = event.target.closest("[data-add]");
  const viewBtn = event.target.closest("[data-view]");
  const favBtn  = event.target.closest("[data-fav]");

  if (addBtn) {
    addToCart(Number(addBtn.getAttribute("data-add")));
  } else if (viewBtn) {
    openProductModal(Number(viewBtn.getAttribute("data-view")));
  } else if (favBtn) {
    toggleWishlist(Number(favBtn.getAttribute("data-fav")));
  }
});

function toggleWishlist(id) {
  if (wishlist.indexOf(id) === -1) {
    wishlist.push(id);
    showToast("Added to your wishlist ❤️");
  } else {
    wishlist = wishlist.filter(function (savedId) { return savedId !== id; });
    showToast("Removed from your wishlist");
  }
  save("aosis_wishlist", wishlist);
  drawProducts();
}


function openProductModal(id) {
  const product = products.find(function (item) { return item.id === id; });
  if (!product) { return; }

  productModalBody.innerHTML = `
    <div class="modal-emoji">${product.emoji}</div>
    <h3>${product.name}</h3>
    <p class="modal-desc">${product.desc}</p>
    <div class="modal-row"><span>Category</span><strong>${product.category}</strong></div>
    <div class="modal-row"><span>Rating</span><strong>${buildStars(product.rating)}</strong></div>
    <div class="modal-row"><span>Old price</span><strong class="old-price">$${product.oldPrice}</strong></div>
    <div class="modal-row"><span>Price</span><strong class="price">$${product.price}</strong></div>
    <button class="btn btn-primary full" data-add="${product.id}" type="button">Add to cart</button>
  `;

  productModal.classList.add("open");
  overlay.classList.add("show");
}

function closeProductModal() {
  productModal.classList.remove("open");
  overlay.classList.remove("show");
}

document.getElementById("closeProductModal").addEventListener("click", closeProductModal);

productModalBody.addEventListener("click", function (event) {
  const addBtn = event.target.closest("[data-add]");
  if (addBtn) {
    addToCart(Number(addBtn.getAttribute("data-add")));
    closeProductModal();
  }
});


function openCart() {
  cartPanel.classList.add("open");
  overlay.classList.add("show");
}

function closeCart() {
  cartPanel.classList.remove("open");
  overlay.classList.remove("show");
}

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);

function addToCart(id) {
  if (!currentUser) {
    showToast("Please log in before adding products.");
    openAuthModal("login");
    return;
  }

  const product = products.find(function (item) { return item.id === id; });
  if (!product) { return; }

  const inCart = cart.find(function (item) { return item.id === id; });

  if (inCart) {
    inCart.qty++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      emoji: product.emoji,
      qty: 1
    });
  }

  save("aosis_cart", cart);
  drawCart();
  showToast(product.name + " was added to your cart.");
}

function drawCart() {
  let html = "";
  let total = 0;
  let count = 0;

  cart.forEach(function (item) {
    total += item.price * item.qty;
    count += item.qty;

    html += `
      <div class="cart-item">
        <span class="cart-emoji">${item.emoji}</span>
        <div class="cart-info">
          <h4>${item.name}</h4>
          <span>$${item.price} × ${item.qty} = $${item.price * item.qty}</span>
          <div class="qty">
            <button data-minus="${item.id}" type="button">−</button>
            <strong>${item.qty}</strong>
            <button data-plus="${item.id}" type="button">+</button>
          </div>
        </div>
        <button class="remove-btn" data-remove="${item.id}" type="button">Remove</button>
      </div>
    `;
  });

  if (cart.length === 0) {
    html = '<p class="cart-empty">Your cart is empty. Add a product to start.</p>';
  }

  cartItems.innerHTML = html;
  cartTotal.textContent = "$" + total;
  cartCount.textContent = count;
}

cartItems.addEventListener("click", function (event) {
  const plus   = event.target.closest("[data-plus]");
  const minus  = event.target.closest("[data-minus]");
  const remove = event.target.closest("[data-remove]");

  if (plus) {
    changeQty(Number(plus.getAttribute("data-plus")), 1);
  } else if (minus) {
    changeQty(Number(minus.getAttribute("data-minus")), -1);
  } else if (remove) {
    removeFromCart(Number(remove.getAttribute("data-remove")));
  }
});

function changeQty(id, step) {
  const item = cart.find(function (product) { return product.id === id; });
  if (!item) { return; }

  item.qty += step;

  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }

  save("aosis_cart", cart);
  drawCart();
}

function removeFromCart(id) {
  cart = cart.filter(function (item) { return item.id !== id; });
  save("aosis_cart", cart);
  drawCart();
  showToast("Product removed from the cart.");
}

document.getElementById("clearCartBtn").addEventListener("click", function () {
  if (cart.length === 0) {
    showToast("Your cart is already empty.");
    return;
  }
  cart = [];
  save("aosis_cart", cart);
  drawCart();
  showToast("The cart was cleared.");
});

document.getElementById("checkoutBtn").addEventListener("click", function () {
  if (!currentUser) {
    showToast("Please log in before the checkout.");
    openAuthModal("login");
    return;
  }

  if (cart.length === 0) {
    showToast("Your cart is empty");
    return;
  }

  showToast("Thank you for your order");
  cart = [];
  save("aosis_cart", cart);
  drawCart();
  closeCart();
});

document.getElementById("featuredAdd").addEventListener("click", function () {
  addToCart(1);
});


function openAuthModal(mode) {
  authModal.classList.add("open");
  overlay.classList.add("show");
  switchAuthTab(mode);
}

function closeAuthModal() {
  authModal.classList.remove("open");
  overlay.classList.remove("show");
}

function switchAuthTab(mode) {
  const loginTab  = document.getElementById("loginTab");
  const signupTab = document.getElementById("signupTab");
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");

  if (mode === "signup") {
    signupTab.classList.add("active");
    loginTab.classList.remove("active");
    signupForm.classList.remove("hidden");
    loginForm.classList.add("hidden");
  } else {
    loginTab.classList.add("active");
    signupTab.classList.remove("active");
    loginForm.classList.remove("hidden");
    signupForm.classList.add("hidden");
  }
}

loginBtn.addEventListener("click", function () { openAuthModal("login"); });
document.getElementById("closeAuthModal").addEventListener("click", closeAuthModal);
document.getElementById("loginTab").addEventListener("click", function () { switchAuthTab("login"); });
document.getElementById("signupTab").addEventListener("click", function () { switchAuthTab("signup"); });

document.getElementById("signupForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value.trim();
  const msg = document.getElementById("signupMsg");

  msg.classList.remove("ok");
  msg.classList.add("error");

  if (name === "") {
    msg.textContent = "Please write your full name.";
    return;
  }
  if (email.indexOf("@") === -1) {
    msg.textContent = "The email must contain @.";
    return;
  }
  if (password.length < 6) {
    msg.textContent = "The password must be at least 6 characters.";
    return;
  }

  const emailExists = users.some(function (user) { return user.email === email; });
  if (emailExists) {
    msg.textContent = "This email already has an account.";
    return;
  }

  users.push({ name: name, email: email, password: password });
  save("aosis_users", users);

  msg.classList.remove("error");
  msg.classList.add("ok");
  msg.textContent = "Account created. You can log in now.";

  document.getElementById("signupForm").reset();
  setTimeout(function () { switchAuthTab("login"); }, 900);
});

document.getElementById("loginForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value.trim();
  const msg = document.getElementById("loginMsg");

  msg.classList.remove("ok");
  msg.classList.add("error");

  if (email === "" || password === "") {
    msg.textContent = "Please fill the email and the password.";
    return;
  }

  const user = users.find(function (item) {
    return item.email === email && item.password === password;
  });

  if (!user) {
    msg.textContent = "Wrong email or password.";
    return;
  }

  currentUser = { name: user.name, email: user.email };
  localStorage.setItem("aosis_currentUser", JSON.stringify(currentUser));

  msg.classList.remove("error");
  msg.classList.add("ok");
  msg.textContent = "Welcome back, " + user.name + "!";

  updateAuthUI();
  document.getElementById("loginForm").reset();

  setTimeout(function () {
    closeAuthModal();
    msg.textContent = "";
    showToast("You are logged in as " + user.name);
  }, 700);
});

logoutBtn.addEventListener("click", function () {
  localStorage.removeItem("aosis_currentUser");
  currentUser = null;
  updateAuthUI();
  showToast("You are logged out.");
});

function updateAuthUI() {
  if (currentUser) {
    loginBtn.classList.add("hidden");
    logoutBtn.classList.remove("hidden");
    userChip.classList.remove("hidden");
    userName.textContent = currentUser.name;
  } else {
    loginBtn.classList.remove("hidden");
    logoutBtn.classList.add("hidden");
    userChip.classList.add("hidden");
    userName.textContent = "Guest";
  }
}


function startCountdown() {
  let deadline = load("aosis_deadline", null);

  if (deadline === null || deadline < new Date().getTime()) {
    deadline = new Date().getTime() + (3 * 24 * 60 * 60 * 1000);
    save("aosis_deadline", deadline);
  }

  setInterval(function () {
    const now = new Date().getTime();
    let distance = deadline - now;

    if (distance < 0) { distance = 0; }

    const days    = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours   = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById("days").textContent    = days < 10 ? "0" + days : days;
    document.getElementById("hours").textContent   = hours < 10 ? "0" + hours : hours;
    document.getElementById("minutes").textContent = minutes < 10 ? "0" + minutes : minutes;
    document.getElementById("seconds").textContent = seconds < 10 ? "0" + seconds : seconds;
  }, 1000);
}


document.getElementById("contactForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const name = document.getElementById("contactName").value.trim();
  const email = document.getElementById("contactEmail").value.trim();
  const message = document.getElementById("contactMessage").value.trim();
  const msg = document.getElementById("contactMsg");

  msg.classList.remove("ok");
  msg.classList.add("error");

  if (name === "" || email === "" || message === "") {
    msg.textContent = "All fields are required.";
    return;
  }

  if (email.indexOf("@") === -1) {
    msg.textContent = "The email must contain @.";
    return;
  }

  msg.classList.remove("error");
  msg.classList.add("ok");
  msg.textContent = "Message sent successfully.";
  document.getElementById("contactForm").reset();
});

document.getElementById("newsletterForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document.getElementById("newsletterEmail").value.trim();
  const msg = document.getElementById("newsletterMsg");

  if (email === "") {
    msg.textContent = "Please write your email first.";
    return;
  }

  if (email.indexOf("@") === -1) {
    msg.textContent = "The email must contain @.";
    return;
  }

  msg.textContent = "Thank you for subscribing!";
  document.getElementById("newsletterForm").reset();
});


themeBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    themeBtn.textContent = "☀️";
    localStorage.setItem("aosis_theme", "dark");
  } else {
    themeBtn.textContent = "🌙";
    localStorage.setItem("aosis_theme", "light");
  }
});

menuBtn.addEventListener("click", function () {
  navLinks.classList.toggle("open");
});

navLinks.addEventListener("click", function () {
  navLinks.classList.remove("open");
});

overlay.addEventListener("click", function () {
  closeCart();
  closeProductModal();
  closeAuthModal();
});

document.addEventListener("keyup", function (event) {
  if (event.key === "Escape") {
    closeCart();
    closeProductModal();
    closeAuthModal();
  }
});


function init() {
  users = load("aosis_users", []);
  cart = load("aosis_cart", []);
  wishlist = load("aosis_wishlist", []);
  currentUser = load("aosis_currentUser", null);

  const demoExists = users.some(function (user) { return user.email === "admin@gmail.com"; });
  if (!demoExists) {
    users.push({ name: "Admin", email: "admin@gmail.com", password: "123456" });
    save("aosis_users", users);
  }

  if (localStorage.getItem("aosis_theme") === "dark") {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️";
  }

  document.getElementById("year").textContent = new Date().getFullYear();

  drawCategories();
  drawProducts();
  drawCart();
  updateAuthUI();
  startCountdown();

  console.log("Aosis Electronics is ready — " + products.length + " products loaded.");
}

init();
