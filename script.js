/* ==========================================================================
   Nova — Pricing page interactions
   --------------------------------------------------------------------------
   1. Plan data (single source of truth)
   2. Rendering
   3. Monthly / yearly billing toggle
   4. Category filters (All / Basic / Premium)
   5. Card CTA feedback
   ========================================================================== */

"use strict";

/* --------------------------------------------------------------------------
   1) Plan data
   --------------------------------------------------------------------------
   `category` drives the filters. Four plans are grouped into two tiers:
     • "basic"   → Free + Basic
     • "premium" → Pro + Premium
   Yearly prices are calculated once from the monthly price (20% off).
   -------------------------------------------------------------------------- */
const YEARLY_DISCOUNT = 0.2;

const CHECK_ICON = `
  <svg class="feature__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" />
  </svg>`;

const ARROW_ICON = `
  <svg class="btn__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>`;

const PLANS = [
  {
    id: "free",
    name: "Free",
    category: "basic",
    description: "For personal projects and testing the waters.",
    monthly: 0,
    icon: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m12 3 1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z" />
        <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
      </svg>`,
    features: [
      "1 project",
      "1 editor seat",
      "Community support",
      "Core templates",
      "1 GB storage",
    ],
    cta: "Start for free",
    popular: false,
  },
  {
    id: "basic",
    name: "Basic",
    category: "basic",
    description: "For freelancers and small teams getting started.",
    monthly: 12,
    icon: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="m12 2 10 5-10 5L2 7l10-5Z" />
        <path d="m2 12 10 5 10-5" />
        <path d="m2 17 10 5 10-5" />
      </svg>`,
    features: [
      "5 projects",
      "3 editor seats",
      "Email support",
      "Advanced analytics",
      "10 GB storage",
    ],
    cta: "Choose Basic",
    popular: false,
  },
  {
    id: "pro",
    name: "Pro",
    category: "premium",
    description: "For growing teams that need speed and collaboration.",
    monthly: 29,
    icon: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" />
      </svg>`,
    features: [
      "Unlimited projects",
      "10 editor seats",
      "Priority support",
      "Team collaboration",
      "API access",
      "100 GB storage",
    ],
    cta: "Choose Pro",
    popular: true, // ← exactly one "Most Popular" card
  },
  {
    id: "premium",
    name: "Premium",
    category: "premium",
    description: "For companies that need scale, security, and support.",
    monthly: 59,
    icon: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
           stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 2 21 9l-9 13L3 9l9-7Z" />
        <path d="M3 9h18" />
        <path d="m9 9 3-7 3 7-3 13-3-13Z" />
      </svg>`,
    features: [
      "Everything in Pro",
      "Unlimited seats",
      "Dedicated success manager",
      "SSO & audit logs",
      "Custom integrations",
      "1 TB storage",
    ],
    cta: "Talk to sales",
    popular: false,
  },
];

// Add the discounted yearly price (rounded to whole dollars) to every plan.
PLANS.forEach((plan) => {
  plan.yearly = Math.round(plan.monthly * 12 * (1 - YEARLY_DISCOUNT));
});

/* --------------------------------------------------------------------------
   2) State + element references
   -------------------------------------------------------------------------- */
const state = {
  billing: "monthly", // "monthly" | "yearly"
  filter: "all", // "all" | "basic" | "premium"
};

const cardsEl = document.getElementById("cards");
const emptyEl = document.getElementById("empty");
const toggleEl = document.getElementById("billing-toggle");
const billingNoteEl = document.getElementById("billing-note");
const liveEl = document.getElementById("live");
const toastEl = document.getElementById("toast");

const filterButtons = Array.from(document.querySelectorAll(".filter"));
const billingButtons = Array.from(document.querySelectorAll(".billing__opt"));

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

/* --------------------------------------------------------------------------
   3) Helpers
   -------------------------------------------------------------------------- */
function billingNote(plan, billing) {
  if (plan.monthly === 0) return "Free forever — no credit card required.";

  return billing === "yearly"
    ? `Per editor, billed yearly — you save ${Math.round(
        YEARLY_DISCOUNT * 100
      )}%.`
    : "Per editor, billed monthly.";
}

function announce(message) {
  if (liveEl) liveEl.textContent = message;
}

/* Small price "pop" when the billing period changes */
function pulse(element) {
  if (prefersReducedMotion.matches || !element.animate) return;

  element.animate(
    [
      { opacity: 0.15, transform: "translateY(5px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 260, easing: "ease-out" }
  );
}

/* --------------------------------------------------------------------------
   4) Rendering — build every card from the PLANS array
   -------------------------------------------------------------------------- */
function cardTemplate(plan, index) {
  const isYearly = state.billing === "yearly";
  const amount = plan[state.billing];
  const period = isYearly ? "/year" : "/month";
  const showSave = isYearly && plan.monthly > 0;

  const features = plan.features
    .map((feature) => `<li>${CHECK_ICON}<span>${feature}</span></li>`)
    .join("");

  return `
    <article
      class="card${plan.popular ? " card--popular" : ""}"
      data-category="${plan.category}"
      data-plan="${plan.id}"
      style="--i: ${index}"
    >
      <div class="card__top">
        <span class="card__icon" aria-hidden="true">${plan.icon}</span>
        ${plan.popular ? '<span class="card__badge">Most Popular</span>' : ""}
      </div>

      <h2 class="card__title">${plan.name}</h2>
      <p class="card__desc">${plan.description}</p>

      <div class="card__price">
        <span class="price__amount">
          <span class="price__currency" aria-hidden="true">$</span><span data-amount>${amount}</span>
        </span>
        <span class="price__period" data-period>${period}</span>
        <span class="price__save" data-save ${showSave ? "" : "hidden"}>
          Save ${Math.round(YEARLY_DISCOUNT * 100)}%
        </span>
      </div>
      <p class="card__note" data-note>${billingNote(plan, state.billing)}</p>

      <hr class="card__divider" />

      <ul class="card__features">${features}</ul>

      <button class="btn" type="button" data-cta>
        <span>${plan.cta}</span>
        ${ARROW_ICON}
      </button>
    </article>`;
}

function renderCards() {
  cardsEl.innerHTML = PLANS.map(cardTemplate).join("");
}

/* Update only the price-related text — keeps DOM (and hover state) intact */
function updatePrices() {
  const isYearly = state.billing === "yearly";
  const period = isYearly ? "/year" : "/month";

  cardsEl.querySelectorAll(".card").forEach((card) => {
    const plan = PLANS.find((item) => item.id === card.dataset.plan);
    if (!plan) return;

    const amountEl = card.querySelector("[data-amount]");
    const periodEl = card.querySelector("[data-period]");
    const noteEl = card.querySelector("[data-note]");
    const saveEl = card.querySelector("[data-save]");

    amountEl.textContent = plan[state.billing];
    periodEl.textContent = period;
    noteEl.textContent = billingNote(plan, state.billing);
    saveEl.hidden = !(isYearly && plan.monthly > 0);

    pulse(amountEl);
  });
}

/* --------------------------------------------------------------------------
   5) Billing toggle
   -------------------------------------------------------------------------- */
function setBilling(mode) {
  if (mode !== "monthly" && mode !== "yearly") return;
  if (mode === state.billing) return;

  state.billing = mode;
  const isYearly = mode === "yearly";

  toggleEl.setAttribute("aria-checked", String(isYearly));

  billingButtons.forEach((button) => {
    const active = button.dataset.billing === mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  billingNoteEl.textContent = isYearly
    ? `You're saving ${Math.round(YEARLY_DISCOUNT * 100)}% with annual billing.`
    : "Switch to yearly and save 20% on every paid plan.";

  updatePrices();
  announce(
    `Prices updated to ${mode} billing. ${
      isYearly ? "Yearly billing saves 20 percent." : ""
    }`
  );
}

toggleEl.addEventListener("click", () => {
  setBilling(state.billing === "monthly" ? "yearly" : "monthly");
});

billingButtons.forEach((button) => {
  button.addEventListener("click", () => setBilling(button.dataset.billing));
});

/* --------------------------------------------------------------------------
   6) Category filters
   -------------------------------------------------------------------------- */
function reveal(card) {
  if (prefersReducedMotion.matches || !card.animate) return;

  card.animate(
    [
      { opacity: 0, transform: "translateY(12px)" },
      { opacity: 1, transform: "translateY(0)" },
    ],
    { duration: 300, easing: "ease-out" }
  );
}

function applyFilter() {
  let visible = 0;

  cardsEl.querySelectorAll(".card").forEach((card) => {
    const matches =
      state.filter === "all" || card.dataset.category === state.filter;

    card.hidden = !matches;

    if (matches) {
      visible += 1;
      reveal(card);
    }
  });

  emptyEl.hidden = visible > 0;
}

function setFilter(filter) {
  if (!["all", "basic", "premium"].includes(filter)) return;
  if (filter === state.filter) return;

  state.filter = filter;

  filterButtons.forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });

  applyFilter();

  const count =
    filter === "all"
      ? PLANS.length
      : PLANS.filter((plan) => plan.category === filter).length;

  announce(
    `Showing ${filter === "all" ? "all plans" : `${filter} plans`}. ` +
      `${count} of ${PLANS.length} cards visible.`
  );
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

/* --------------------------------------------------------------------------
   7) Card CTA feedback (toast)
   -------------------------------------------------------------------------- */
let toastTimer;

function showToast(message) {
  window.clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.classList.add("is-visible");

  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove("is-visible");
  }, 2800);
}

cardsEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cta]");
  if (!button) return;

  const card = button.closest(".card");
  const plan = PLANS.find((item) => item.id === card.dataset.plan);
  if (!plan) return;

  const detail =
    plan.monthly === 0
      ? "free forever"
      : `$${plan[state.billing]} per ${
          state.billing === "yearly" ? "year" : "month"
        }`;

  showToast(`${plan.name} plan selected · ${detail}`);
});

/* --------------------------------------------------------------------------
   8) Init
   -------------------------------------------------------------------------- */
renderCards();

// Keep the footer year current without extra markup.
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
