import { deals } from "./data.js";
import { activeFilterSummary, cards, fillOptions } from "./views.js";

const controls = {
  search: document.getElementById("search"),
  category: document.getElementById("category"),
  store: document.getElementById("store"),
  discount: document.getElementById("discount"),
  sort: document.getElementById("sort"),
};
const grid = document.getElementById("deal-grid");
const resultsCount = document.getElementById("results-count");
const emptyState = document.getElementById("empty-state");
const activeFilters = document.getElementById("active-filters");
const activeFilterText = document.getElementById("active-filter-text");
const comparisons = new Map();
const signalRank = { low: 0, compare: 1, value: 2, listed: 3 };

for (const deal of deals) {
  if (deal.comparison) comparisons.set(deal.comparison, (comparisons.get(deal.comparison) || 0) + 1);
}

fillOptions(controls.category, [...new Set(deals.map((deal) => deal.category))].sort());
fillOptions(controls.store, [...new Set(deals.map((deal) => deal.store))].sort());

const initialParams = new URLSearchParams(location.search);
controls.search.value = initialParams.get("q") || "";
controls.category.value = [...controls.category.options].some((option) => option.value === initialParams.get("category"))
  ? initialParams.get("category")
  : "";
controls.store.value = [...controls.store.options].some((option) => option.value === initialParams.get("store"))
  ? initialParams.get("store")
  : "";
controls.discount.value = ["0", "20", "30", "40", "50"].includes(initialParams.get("discount"))
  ? initialParams.get("discount")
  : "0";
controls.sort.value = ["signal", "discount", "price"].includes(initialParams.get("sort"))
  ? initialParams.get("sort")
  : "signal";

document.getElementById("hero-deal-count").textContent = deals.length;
document.getElementById("summary-deals").textContent = deals.length;
document.getElementById("summary-stores").textContent = new Set(deals.map((deal) => deal.store)).size;
document.getElementById("summary-lows").textContent = new Set(
  deals.filter((deal) => deal.signalType === "low").map((deal) => deal.comparison || deal.id),
).size;

function currentFilters() {
  return {
    query: controls.search.value.trim().toLowerCase(),
    category: controls.category.value,
    store: controls.store.value,
    minimumDiscount: Number(controls.discount.value),
    sort: controls.sort.value,
  };
}

function matches(deal, filters) {
  const searchText = `${deal.title} ${deal.store} ${deal.category} ${deal.signal} ${deal.evidence}`.toLowerCase();
  const discount = Math.round((1 - deal.price / deal.was) * 100);
  return (!filters.query || searchText.includes(filters.query))
    && (!filters.category || deal.category === filters.category)
    && (!filters.store || deal.store === filters.store)
    && discount >= filters.minimumDiscount;
}

function sortDeals(items, sort) {
  const result = [...items];
  if (sort === "discount") return result.sort((a, b) => discount(b) - discount(a) || a.price - b.price);
  if (sort === "price") return result.sort((a, b) => a.price - b.price || signalRank[a.signalType] - signalRank[b.signalType]);
  return result.sort((a, b) =>
    signalRank[a.signalType] - signalRank[b.signalType]
    || discount(b) - discount(a)
    || a.price - b.price,
  );
}

function discount(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

function render() {
  const filters = currentFilters();
  const visibleDeals = sortDeals(deals.filter((deal) => matches(deal, filters)), filters.sort);
  grid.innerHTML = cards(visibleDeals, comparisons);
  resultsCount.textContent = `${visibleDeals.length} ${visibleDeals.length === 1 ? "offer" : "offers"}`;
  emptyState.hidden = visibleDeals.length !== 0;
  grid.hidden = visibleDeals.length === 0;

  const summary = activeFilterSummary(filters);
  activeFilters.hidden = summary.length === 0;
  activeFilterText.textContent = summary;

  const params = new URLSearchParams();
  if (controls.search.value.trim()) params.set("q", controls.search.value.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.store) params.set("store", filters.store);
  if (filters.minimumDiscount) params.set("discount", String(filters.minimumDiscount));
  if (filters.sort !== "signal") params.set("sort", filters.sort);
  const query = params.toString();
  history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
}

for (const control of Object.values(controls)) {
  control.addEventListener(control === controls.search ? "input" : "change", render);
}

document.getElementById("clear-filters").addEventListener("click", () => {
  controls.search.value = "";
  controls.category.value = "";
  controls.store.value = "";
  controls.discount.value = "0";
  controls.sort.value = "signal";
  render();
  controls.search.focus();
});

render();
