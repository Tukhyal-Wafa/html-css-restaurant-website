const menuCards = [...document.querySelectorAll(".dish-card")];
const filterButtons = [...document.querySelectorAll(".filter-button")];
const orderItems = document.querySelector(".order-items");
const orderCount = document.querySelector(".order-count");
const orderTotal = document.querySelector(".order-total strong span");
const orderDrawer = document.querySelector(".order-drawer");
const drawerBackdrop = document.querySelector(".drawer-backdrop");
const orderTrigger = document.querySelector(".order-trigger");
const toast = document.querySelector(".toast-message");
const backToTop = document.querySelector(".back-to-top");
const order = new Map();
let toastTimer;
let drawerTimer;

document.querySelector("#current-year").textContent = new Date().getFullYear();

const dateInput = document.querySelector('input[name="date"]');
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);
dateInput.min = localToday;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

function setDrawerOpen(isOpen) {
  window.clearTimeout(drawerTimer);
  if (isOpen) {
    drawerBackdrop.hidden = false;
    requestAnimationFrame(() => {
      drawerBackdrop.classList.add("is-visible");
      orderDrawer.classList.add("is-open");
    });
    document.body.classList.add("drawer-open");
  } else {
    drawerBackdrop.classList.remove("is-visible");
    orderDrawer.classList.remove("is-open");
    document.body.classList.remove("drawer-open");
    drawerTimer = window.setTimeout(() => {
      if (!orderDrawer.classList.contains("is-open")) drawerBackdrop.hidden = true;
    }, 300);
  }
  orderDrawer.setAttribute("aria-hidden", String(!isOpen));
  orderTrigger.setAttribute("aria-expanded", String(isOpen));
}

function renderOrder() {
  const entries = [...order.values()];
  const count = entries.reduce((sum, item) => sum + item.quantity, 0);
  const total = entries.reduce((sum, item) => sum + item.price * item.quantity, 0);

  orderCount.textContent = count;
  orderTotal.textContent = total.toFixed(2).replace(/\.00$/, "");
  if (entries.length === 0) {
    orderItems.innerHTML = '<p class="empty-order">Your order is looking a little empty.<br />Let’s fix that with something delicious.</p>';
    return;
  }

  orderItems.innerHTML = entries
    .map(
      (item) => `
        <div class="order-line">
          <div>
            <h3>${item.name}</h3>
            <p>$${item.price} each · $${item.price * item.quantity}</p>
          </div>
          <div class="quantity-control" aria-label="${item.name} quantity">
            <button type="button" data-quantity-change="-1" data-name="${item.name}" aria-label="Remove one ${item.name}">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-quantity-change="1" data-name="${item.name}" aria-label="Add one ${item.name}">+</button>
          </div>
        </div>`
    )
    .join("");
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    menuCards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

document.querySelectorAll(".add-button").forEach((button) => {
  button.addEventListener("click", () => {
    const { name, price } = button.dataset;
    const item = order.get(name) || { name, price: Number(price), quantity: 0 };
    item.quantity += 1;
    order.set(name, item);
    renderOrder();
    showToast(`${name} added to your order`);
  });
});

orderItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-quantity-change]");
  if (!button) return;
  const item = order.get(button.dataset.name);
  if (!item) return;
  item.quantity += Number(button.dataset.quantityChange);
  if (item.quantity <= 0) order.delete(button.dataset.name);
  renderOrder();
});

orderTrigger.addEventListener("click", () => setDrawerOpen(true));
document.querySelector(".drawer-close").addEventListener("click", () => setDrawerOpen(false));
drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));
document.querySelector(".checkout-link").addEventListener("click", () => setDrawerOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && orderDrawer.classList.contains("is-open")) setDrawerOpen(false);
});

const mobileToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const mobileNav = window.matchMedia("(max-width: 680px)");
function setMobileNavOpen(isOpen) {
  const shouldOpen = mobileNav.matches && isOpen;
  mobileToggle.setAttribute("aria-expanded", String(shouldOpen));
  mobileToggle.setAttribute("aria-label", shouldOpen ? "Close navigation" : "Open navigation");
  siteNav.setAttribute("aria-hidden", String(mobileNav.matches && !shouldOpen));
  siteNav.classList.toggle("is-open", shouldOpen);
}

setMobileNavOpen(false);
mobileNav.addEventListener("change", () => setMobileNavOpen(false));
mobileToggle.addEventListener("click", () => {
  const isOpen = mobileToggle.getAttribute("aria-expanded") !== "true";
  setMobileNavOpen(isOpen);
});
siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMobileNavOpen(false));
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-header") && mobileToggle.getAttribute("aria-expanded") === "true") {
    setMobileNavOpen(false);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileToggle.getAttribute("aria-expanded") === "true") {
    setMobileNavOpen(false);
    mobileToggle.focus();
  }
});

function updateBackToTop() {
  backToTop.classList.toggle("is-visible", window.scrollY > 360);
}
window.addEventListener("scroll", updateBackToTop, { passive: true });
updateBackToTop();

const navLinks = [...siteNav.querySelectorAll("a[href^='#']")];
const navSections = [...document.querySelectorAll("main section[id]")].filter((section) =>
  navLinks.some((link) => link.getAttribute("href") === `#${section.id}`)
);
function updateActiveNavigation() {
  const threshold = document.querySelector(".site-header").offsetHeight + 24;
  let activeSection = navSections[0];
  for (const section of navSections) {
    if (section.getBoundingClientRect().top > threshold) break;
    activeSection = section;
  }
  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${activeSection.id}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", updateActiveNavigation, { passive: true });
window.addEventListener("resize", updateActiveNavigation);
updateActiveNavigation();

document.querySelector("#reservation-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const guestName = new FormData(form).get("name").toString().trim();
  document.querySelector("#form-message").textContent =
    `Thanks, ${guestName}! Your table request is ready. Please call us to confirm; online booking isn’t connected yet.`;
  form.reset();
  dateInput.min = localToday;
});

if ("IntersectionObserver" in window) {
  document.body.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".dish-card, .story-copy, .visit-details, .reservation-form").forEach((item) => {
    revealObserver.observe(item);
  });

}

renderOrder();
