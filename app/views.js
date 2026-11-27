// Deal maths and the verdict behind every card. The discount and the verdict
// are computed from the two prices only, so a card can never claim a cut the
// numbers do not back. Verdict bands:
//   50% or more  -> Strong deal
//   30% - 49%    -> Good deal
//   20% - 29%    -> Solid deal
//   under 20%    -> Modest deal

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saving(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function verdictFor(deal) {
  const pct = discountPct(deal);
  if (pct >= 50) return { label: "Strong deal", band: "strong" };
  if (pct >= 30) return { label: "Good deal", band: "good" };
  if (pct >= 20) return { label: "Solid deal", band: "solid" };
  return { label: "Modest deal", band: "modest" };
}

export function verdictWhy(deal) {
  const pct = discountPct(deal);
  if (pct >= 50) return "Half price or better: the cut itself is the evidence.";
  if (pct >= 30) return "A real cut of nearly a third or more off the usual price.";
  if (pct >= 20) return "A genuine saving, but not a blowout: worth it if you already wanted it.";
  return "A small cut: only a deal if this exact model was already on your list.";
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  return Number.isInteger(n) ? "$" + n.toLocaleString("en-US") : money(n);
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  return `<article class="card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="cat">${esc(deal.category)}</span>
    </div>
    <h3><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h3>
    <div class="prices">
      <span class="now">${moneyShort(deal.price)}</span>
      <span class="was">${moneyShort(deal.was)}</span>
      <span class="pct">-${pct}%</span>
    </div>
    <div class="save-line">You save ${money(saving(deal))}</div>
    <div class="verdict verdict-${v.band}">${v.label}</div>
    <div class="checked">Checked ${esc("27 Nov 2026, 13:30 WIB")}</div>
    <a class="store-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &rarr;</a>
  </article>`;
}

export function dealDetail(deal, prev, next) {
  const pct = discountPct(deal);
  const v = verdictFor(deal);
  return `<article class="detail">
    <a class="back" href="#/">&larr; All deals</a>
    <div class="card-top">
      <span class="store">${esc(deal.store)}</span>
      <span class="cat">${esc(deal.category)}</span>
    </div>
    <h2>${esc(deal.title)}</h2>
    <div class="detail-prices">
      <div><span class="lbl">Sale price</span><span class="big">${moneyShort(deal.price)}</span></div>
      <div><span class="lbl">Usual price</span><span class="big was">${moneyShort(deal.was)}</span></div>
      <div><span class="lbl">You save</span><span class="big">${money(saving(deal))} (${pct}%)</span></div>
    </div>
    <div class="verdict verdict-${v.band} big-verdict">${v.label} &mdash; ${verdictWhy(deal)}</div>
    <p class="note">${esc(deal.note)}</p>
    <dl class="facts">
      <dt>Store</dt><dd>${esc(deal.store)}</dd>
      <dt>Category</dt><dd>${esc(deal.category)}</dd>
      <dt>Price checked</dt><dd>27 Nov 2026, 13:30 WIB</dd>
      <dt>Price source</dt><dd>${esc(deal.source)}</dd>
    </dl>
    <a class="store-link big-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View this deal at ${esc(deal.store)} &rarr;</a>
    <p class="fine">Prices move and stock runs out. Confirm the price on the store page before you buy.</p>
    <nav class="pager">
      ${prev ? `<a href="#/deal/${esc(prev.id)}">&larr; ${esc(prev.title)}</a>` : "<span></span>"}
      ${next ? `<a href="#/deal/${esc(next.id)}">${esc(next.title)} &rarr;</a>` : "<span></span>"}
    </nav>
  </article>`;
}
