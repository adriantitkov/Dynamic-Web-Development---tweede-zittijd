/* global STATIONS, PRICES */

// ---------- Helpers ----------
const euro = (n) =>
  new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" }).format(
    n
  );
const byId = (id) => document.getElementById(id);
const qsa = (sel, el = document) => [...el.querySelectorAll(sel)];

const STORAGE_KEY = "howestRail:lastOrder";
const USE_KM_PRICING = true;

// ---------- Elements ----------
const phases = {
  1: byId("phase-1"),
  2: byId("phase-2"),
  3: byId("phase-3"),
  4: byId("phase-4"),
  5: byId("phase-5"),
};
const progressItems = qsa("#progress li");

const form1 = byId("form-1");
const form2 = byId("form-2");
const form3 = byId("form-3");

const titleEl = byId("title");
const firstNameEl = byId("firstName");
const lastNameEl = byId("lastName");

const destinationEl = byId("destination");
const travelDateEl = byId("travelDate");

const travelClassEl = byId("travelClass");
const flexFareEl = byId("flexFare");

const livePriceEl = byId("livePrice");
const lastOrderEl = byId("last-order");
const summaryEl = byId("summary");
const doneEl = byId("done");

const next1 = byId("next-1");
const back2 = byId("back-2");
const next2 = byId("next-2");
const back3 = byId("back-3");
const next3 = byId("next-3");
const back4 = byId("back-4");
const confirmBtn = byId("confirm");
const restartBtn = byId("restart");

// ---------- State ----------
const state = {
  step: 1,
  order: {
    title: "",
    firstName: "",
    lastName: "",
    from: "Brugge",
    destination: "",
    destinationKm: 0,
    date: "",
    class: "2",
    flex: false,
    price: 0,
    priceMode: USE_KM_PRICING ? "km" : "base",
  },
};

// ---------- Init ----------
document.addEventListener("DOMContentLoaded", () => {
  destinationEl.innerHTML =
    '<option value="">-- Kies bestemming --</option>' +
    STATIONS.map(
      (s) => `<option value="${s.name}" data-km="${s.km}">${s.name}</option>`
    ).join("");

  travelDateEl.min = new Date().toISOString().slice(0, 10);

  renderLastOrder();

  form1.addEventListener("input", validateStep1);
  form2.addEventListener("input", validateStep2);
  form3.addEventListener("input", () => {
    validateStep3();
    updateLivePrice();
  });

  next1.addEventListener("click", () => {
    saveStep1();
    goTo(2);
  });
  back2.addEventListener("click", () => goTo(1));
  next2.addEventListener("click", () => {
    saveStep2();
    goTo(3);
    updateLivePrice();
  });
  back3.addEventListener("click", () => goTo(2));
  next3.addEventListener("click", () => {
    saveStep3();
    buildSummary();
    goTo(4);
  });
  back4.addEventListener("click", () => goTo(3));

  confirmBtn.addEventListener("click", () => {
    state.order.price = calculatePrice(state.order);
    doneEl.innerHTML = renderSummaryHTML(state.order, true);
    persistLastOrder(state.order);
    goTo(5);
  });

  restartBtn.addEventListener("click", () => {
    resetAll();
    goTo(1);
  });

  validateStep1();
  validateStep2();
  validateStep3();
  updateLivePrice();
});

// ---------- Navigation ----------
function goTo(step) {
  state.step = step;
  Object.entries(phases).forEach(([k, el]) => {
    el.classList.toggle("hidden", Number(k) !== step);
  });
  progressItems.forEach((li) => {
    li.classList.toggle("active", Number(li.dataset.step) === step);
  });
}

// ---------- Validation ----------
function validateStep1() {
  const ok =
    titleEl.value.trim() &&
    firstNameEl.value.trim().length >= 2 &&
    lastNameEl.value.trim().length >= 2;
  next1.disabled = !ok;
  return ok;
}

function validateStep2() {
  const ok = destinationEl.value && travelDateEl.value;
  next2.disabled = !ok;
  return ok;
}

function validateStep3() {
  const ok = travelClassEl.value !== "";
  next3.disabled = !ok;
  return ok;
}

// ---------- Save ----------
function saveStep1() {
  state.order.title = titleEl.value.trim();
  state.order.firstName = firstNameEl.value.trim();
  state.order.lastName = lastNameEl.value.trim();
}
function saveStep2() {
  state.order.destination = destinationEl.value;
  const selected = destinationEl.selectedOptions[0];
  state.order.destinationKm = selected
    ? Number(selected.dataset.km || 0)
    : 0;
  state.order.date = travelDateEl.value;
}
function saveStep3() {
  state.order.class = travelClassEl.value || "2";
  state.order.flex = !!flexFareEl.checked;
  state.order.price = calculatePrice(state.order);
}

// ---------- Pricing ----------
function calculatePrice(order) {
  const p = PRICES;
  const base = USE_KM_PRICING && order.destinationKm
    ? order.destinationKm * p.kilometerPriceFactor
    : p.basePrice;

  const preClass = base + (order.flex ? p.flexFareCharge : 0);
  const factor = order.class === "1" ? p.firstClassFactor : 1;
  return Number((preClass * factor).toFixed(2));
}

function updateLivePrice() {
  const tmp = {
    destinationKm: destinationEl.selectedOptions[0]
      ? Number(destinationEl.selectedOptions[0].dataset.km || 0)
      : state.order.destinationKm,
    flex: flexFareEl.checked,
    class: travelClassEl.value || "2",
  };
  const price = calculatePrice(tmp);
  livePriceEl.textContent = Number.isFinite(price) ? euro(price) : "—";
}

// ---------- Summary ----------
function buildSummary() {
  saveStep1();
  saveStep2();
  saveStep3();
  summaryEl.innerHTML = renderSummaryHTML(state.order, false);
}

function renderSummaryHTML(order, withThanks) {
  return `
    <div><strong>Passagier:</strong> ${order.title} ${escapeHtml(
    order.firstName
  )} ${escapeHtml(order.lastName)}</div>
    <div><strong>Traject:</strong> Brugge → ${escapeHtml(
      order.destination
    )} (${order.destinationKm || 0} km)</div>
    <div><strong>Reisdatum:</strong> ${escapeHtml(order.date)}</div>
    <div><strong>Klasse:</strong> ${
      order.class === "1" ? "Eerste klas" : "Tweede klas"
    }</div>
    <div><strong>Flexibel tarief:</strong> ${order.flex ? "Ja" : "Nee"}</div>
    <hr />
    <div><strong>Totaalprijs:</strong> ${euro(order.price)}</div>
    ${withThanks ? `<p>Bedankt voor je bestelling bij Howest Rail.</p>` : ""}
  `;
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

// ---------- LocalStorage ----------
function persistLastOrder(order) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  } catch {}
  renderLastOrder();
}

function readLastOrder() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  } catch {
    return null;
  }
}

function renderLastOrder() {
  const last = readLastOrder();
  if (!last) {
    lastOrderEl.innerHTML = "";
    lastOrderEl.classList.add("hidden");
    return;
  }
  lastOrderEl.innerHTML = `
    <div class="card-title"><strong>Vorige bestelling</strong></div>
    ${renderSummaryHTML(last, false)}
  `;
  lastOrderEl.classList.remove("hidden");
}

// ---------- Reset ----------
function resetAll() {
  state.step = 1;
  state.order = {
    title: "",
    firstName: "",
    lastName: "",
    from: "Brugge",
    destination: "",
    destinationKm: 0,
    date: "",
    class: "2",
    flex: false,
    price: 0,
    priceMode: USE_KM_PRICING ? "km" : "base",
  };

  form1.reset();
  form2.reset();
  form3.reset();
  destinationEl.selectedIndex = 0;
  livePriceEl.textContent = "—";
  summaryEl.innerHTML = "";
  doneEl.innerHTML = "";
  validateStep1();
  validateStep2();
  validateStep3();
}
