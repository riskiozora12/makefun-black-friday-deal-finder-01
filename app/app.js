// FridayFinds — the deal finder itself. Renders the board from deals.js,
// keeps every filter and sort in one state object, and routes by hash:
//   #/            the board
//   #/deal/<id>   one deal in detail
// No network calls: everything is local data, so the first load is four
// small files and the page works offline once loaded.

import { DEALS, CATEGORIES, STORES, VERDICTS } from "./deals.js";
import { money, discountPercent, saving, verdictOf, verdictKey, checkedLabel, esc } from "./verdict.js";

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "discount",
  deal: null,
};

const grid = document.getElementById("grid");
const countLine = document.getElementById("count-line");
const detail = document.getElementById("detail");
const board = document.getElementById("board");

function cardHtml(deal) {
  const pct = discountPercent(deal);
  const key = verdictKey(deal);
  const verdict = verdictOf(deal);
  const compareLine = deal.compare
    ? `<p class="compare">Also: ${deal.compare
        .map((c) => `${esc(c.store)} ${money(c.price)}`)
        .join(" · ")}</p>`
    : "";
  return `
  <article class="card">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="category">${esc(deal.category)}</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${esc(deal.name)}</a></h3>
    <div class="prices">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="off">−${pct}%</span>
    </div>
    <p class="save">Save ${money(saving(deal))}</p>
    <p class="verdict verdict-${key}">${verdict.label}</p>
    <p class="why">${esc(deal.why)}</p>
    ${compareLine}
    <p class="checked">Checked ${checkedLabel(deal.checked)} · ${esc(deal.source)}</p>
    <div class="card-actions">
      <a class="btn" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} →</a>
      <a class="btn ghost" href="#/deal/${deal.id}">Details</a>
    </div>
  </article>`;
}

function applyFilters(list) {
  let out = list.slice();
  if (state.category !== "All") out = out.filter((d) => d.category === state.category);
  if (state.store !== "All") out = out.filter((d) => d.store === state.store);
  if (state.minDiscount > 0) out = out.filter((d) => discountPercent(d) >= state.minDiscount);
  if (state.query) {
    const q = state.query.toLowerCase();
    out = out.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.store.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q),
    );
  }
  if (state.sort === "discount") out.sort((a, b) => discountPercent(b) - discountPercent(a));
  if (state.sort === "saving") out.sort((a, b) => saving(b) - saving(a));
  if (state.sort === "price") out.sort((a, b) => a.sale - b.sale);
  if (state.sort === "verdict") {
    const order = { "new-low": 0, strong: 1, good: 2, routine: 3 };
    out.sort((a, b) => order[verdictKey(a)] - order[verdictKey(b)]);
  }
  return out;
}

// The header numbers are computed from the deal data, so they can never
// drift from what the board actually holds.
function renderStats() {
  const set = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  };
  set("stat-deals", String(DEALS.length));
  set("stat-stores", String(new Set(DEALS.map((d) => d.store)).size));
  set("stat-categories", String(new Set(DEALS.map((d) => d.category)).size));
  set("stat-maxcut", Math.max(...DEALS.map(discountPercent)) + "%");
}

function renderBoard() {
  const shown = applyFilters(DEALS);
  grid.innerHTML = shown.length
    ? shown.map(cardHtml).join("")
    : `<p class="empty">No deals match those filters. Clear the search or pick a different category.</p>`;
  countLine.textContent = `Showing ${shown.length} of ${DEALS.length} verified deals · checked 27 Nov 2026`;
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.category === state.category);
  });
}

function renderDetail(deal) {
  const pct = discountPercent(deal);
  const key = verdictKey(deal);
  const verdict = verdictOf(deal);
  const rows = [
    ["Store", esc(deal.store)],
    ["Category", esc(deal.category)],
    ["Sale price", money(deal.sale)],
    ["Usual price", money(deal.usual)],
    ["Discount", `−${pct}% · save ${money(saving(deal))}`],
    ["Verdict", `${verdict.label} — ${verdict.note}`],
    ["Checked", `${checkedLabel(deal.checked)}`],
    ["Source", esc(deal.source)],
  ];
  const compareRows = deal.compare
    ? `<h4>Same product at other stores</h4>
       <table class="compare-table">
         <tr><th>Store</th><th>Price</th><th>Difference</th></tr>
         <tr><td>${esc(deal.store)}</td><td>${money(deal.sale)}</td><td>—</td></tr>
         ${deal.compare
           .map(
             (c) =>
               `<tr><td>${esc(c.store)}</td><td>${money(c.price)}</td><td>${c.price > deal.sale ? "+" + money(c.price - deal.sale) : "−" + money(deal.sale - c.price)}</td></tr>`,
           )
           .join("")}
       </table>`
    : "";
  detail.innerHTML = `
    <p class="back"><a href="#/">← Back to all deals</a></p>
    <div class="detail-card">
      <div class="card-top">
        <span class="store">${esc(deal.store)}</span>
        <span class="category">${esc(deal.category)}</span>
      </div>
      <h2>${esc(deal.name)}</h2>
      <div class="prices">
        <span class="sale big">${money(deal.sale)}</span>
        <span class="usual">${money(deal.usual)}</span>
        <span class="off">−${pct}%</span>
      </div>
      <p class="verdict verdict-${key}">${verdict.label}</p>
      <p class="why">${esc(deal.why)}</p>
      <table class="facts">
        ${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}
      </table>
      ${compareRows}
      <div class="card-actions">
        <a class="btn" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} →</a>
        <a class="btn ghost" href="#/">All deals</a>
      </div>
      <p class="fineprint">Prices were checked by hand on 27 Nov 2026 and can change; the store page is the final price. FridayFinds is not affiliated with any store.</p>
    </div>`;
}

function route() {
  const hash = location.hash || "#/";
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) {
    const deal = DEALS.find((d) => d.id === match[1]);
    if (deal) {
      state.deal = deal;
      board.hidden = true;
      detail.hidden = false;
      renderDetail(deal);
      window.scrollTo(0, 0);
      window.__shotReady = true;
      return;
    }
  }
  state.deal = null;
  board.hidden = false;
  detail.hidden = true;
  renderBoard();
  window.__shotReady = true;
}

function buildChips() {
  const wrap = document.getElementById("chips");
  const all = document.createElement("button");
  all.className = "chip active";
  all.dataset.category = "All";
  all.textContent = "All";
  wrap.appendChild(all);
  for (const category of CATEGORIES) {
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.dataset.category = category;
    chip.textContent = category;
    wrap.appendChild(chip);
  }
  wrap.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");
    if (!chip) return;
    state.category = chip.dataset.category;
    renderBoard();
  });
}

function buildSelects() {
  const storeSelect = document.getElementById("store-select");
  for (const store of STORES) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store;
    storeSelect.appendChild(option);
  }
}

document.getElementById("search").addEventListener("input", (event) => {
  state.query = event.target.value.trim();
  renderBoard();
});
document.getElementById("store-select").addEventListener("change", (event) => {
  state.store = event.target.value;
  renderBoard();
});
document.getElementById("discount-select").addEventListener("change", (event) => {
  state.minDiscount = Number(event.target.value);
  renderBoard();
});
document.getElementById("sort-select").addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderBoard();
});
window.addEventListener("hashchange", route);

buildChips();
buildSelects();
renderStats();
route();
