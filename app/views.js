const escape = (value) => String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const dollars = (value) => `$${value.toLocaleString("en-US")}`;
const percentOff = ({ price, was }) => Math.round((1 - price / was) * 100);
const checkedAt = (value) =>
  new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });

const categoryMarks = {
  Audio: "Au",
  Computers: "PC",
  Tablets: "Tb",
  Gaming: "GG",
  Tech: "Tc",
  "Smart home": "Hm",
  Fitness: "Fit",
  Kitchen: "Kit",
  Home: "Home",
  Toys: "Toy",
};

const storeClass = (store) => store.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

export function fillOptions(select, values) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.append(option);
  }
}

export function card(deal, comparisonCount) {
  const discount = percentOff(deal);
  const compare = comparisonCount > 1
    ? `<span class="compare-count">${comparisonCount} store prices</span>`
    : "";
  const signalClass = `signal-${escape(deal.signalType)}`;

  return `<article class="deal-card">
    <div class="card-topline">
      <span class="category-mark">${escape(categoryMarks[deal.category] || "GF")}</span>
      <span class="category-name">${escape(deal.category)}</span>
      ${compare}
      <span class="discount-chip">${discount}% off</span>
    </div>
    <h3>${escape(deal.title)}</h3>
    <div class="price-row">
      <span class="sale-price">${dollars(deal.price)}</span>
      <span class="was-price">was <s>${dollars(deal.was)}</s></span>
      <span class="save-amount">save ${dollars(deal.was - deal.price)}</span>
    </div>
    <div class="signal ${signalClass}">
      <span class="signal-mark" aria-hidden="true">${deal.signalType === "low" ? "↓" : deal.signalType === "compare" ? "=" : deal.signalType === "value" ? "+" : "·"}</span>
      <span><strong>${escape(deal.signal)}</strong><small>${escape(deal.evidence)}</small></span>
    </div>
    <div class="card-foot">
      <div class="store-meta">
        <span class="store-badge store-${storeClass(deal.store)}">${escape(deal.store)}</span>
        <span class="checked-time">Checked ${checkedAt(deal.checked)}</span>
        <a class="source-link" href="${escape(deal.roundupUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Price evidence from ${escape(deal.publisher)}: ${escape(deal.roundup)}">Evidence ↗</a>
      </div>
      <a class="buy-link" href="${escape(deal.url)}" target="_blank" rel="noopener noreferrer">Shop ${escape(deal.store)} <span aria-hidden="true">↗</span></a>
    </div>
  </article>`;
}

export function cards(items, comparisons) {
  return items.map((item) => card(item, comparisons.get(item.comparison) || 0)).join("");
}

export function activeFilterSummary(filters) {
  const labels = [];
  if (filters.query) labels.push(`Search: "${filters.query}"`);
  if (filters.category) labels.push(filters.category);
  if (filters.store) labels.push(filters.store);
  if (filters.minimumDiscount) labels.push(`${filters.minimumDiscount}%+ off`);
  return labels.join(" / ");
}
