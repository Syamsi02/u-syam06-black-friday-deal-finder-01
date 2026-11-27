// Deal Scout: routing, search, filters and sorting for the deal list.
// Routes: "#/" is the list, "#/deal/<id>" is one deal's page. List filters
// live in the hash query (for example "#/?q=dyson&store=Walmart&min=50"),
// so a filtered view is a link you can share and screenshot.

import { deals, CHECKED_LABEL } from "./data.js";
import { dealCard, dealDetail, discountPct, saving, money } from "./views.js";

const app = document.getElementById("app");

export const CATEGORIES = [...new Set(deals.map((d) => d.category))].sort();
export const STORES = [...new Set(deals.map((d) => d.store))].sort();

function readHash() {
  const raw = location.hash.replace(/^#/, "");
  const [pathPart, queryPart] = raw.split("?");
  const params = new URLSearchParams(queryPart || "");
  return {
    path: pathPart || "/",
    q: params.get("q") || "",
    category: params.get("cat") || "All",
    store: params.get("store") || "All",
    min: Number(params.get("min") || 0),
    sort: params.get("sort") || "discount",
  };
}

function listUrl(state) {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.category !== "All") p.set("cat", state.category);
  if (state.store !== "All") p.set("store", state.store);
  if (state.min) p.set("min", String(state.min));
  if (state.sort !== "discount") p.set("sort", state.sort);
  const qs = p.toString();
  return "#/" + (qs ? "?" + qs : "");
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) < state.min) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  if (state.sort === "price") out = [...out].sort((a, b) => a.price - b.price);
  else if (state.sort === "saving") out = [...out].sort((a, b) => saving(b) - saving(a));
  else out = [...out].sort((a, b) => discountPct(b) - discountPct(a) || a.price - b.price);
  return out;
}

function statsLine() {
  const best = Math.max(...deals.map(discountPct));
  const totalSaved = deals.reduce((s, d) => s + saving(d), 0);
  return `<section class="stats" aria-label="Sale at a glance">
    <div><strong>${deals.length}</strong><span>verified deals</span></div>
    <div><strong>${STORES.length}</strong><span>stores</span></div>
    <div><strong>-${best}%</strong><span>biggest cut</span></div>
    <div><strong>${money(totalSaved)}</strong><span>total savings</span></div>
  </section>`;
}

function controlsHtml(state) {
  const catOptions = ["All", ...CATEGORIES]
    .map((c) => `<option value="${c}"${c === state.category ? " selected" : ""}>${c}</option>`)
    .join("");
  const storeOptions = ["All", ...STORES]
    .map((s) => `<option value="${s}"${s === state.store ? " selected" : ""}>${s}</option>`)
    .join("");
  const minOptions = [0, 20, 30, 50]
    .map((m) => `<option value="${m}"${m === state.min ? " selected" : ""}>${m === 0 ? "Any discount" : m + "% off or more"}</option>`)
    .join("");
  const sortOptions = [
    ["discount", "Biggest discount"],
    ["saving", "Biggest saving ($)"],
    ["price", "Lowest price"],
  ]
    .map(([v, l]) => `<option value="${v}"${v === state.sort ? " selected" : ""}>${l}</option>`)
    .join("");
  return `<form class="controls" id="controls">
    <label class="search-label">Search
      <input type="search" id="q" name="q" value="${state.q.replace(/"/g, "&quot;")}" placeholder="Search deals, stores, categories&hellip;" autocomplete="off">
    </label>
    <label>Category <select id="cat" name="cat">${catOptions}</select></label>
    <label>Store <select id="store" name="store">${storeOptions}</select></label>
    <label>Discount <select id="min" name="min">${minOptions}</select></label>
    <label>Sort by <select id="sort" name="sort">${sortOptions}</select></label>
  </form>`;
}

function renderList(state) {
  const found = applyFilters(state);
  const cards = found.map(dealCard).join("");
  app.innerHTML = `
    <p class="intro">Black Friday 2026, checked deal by deal on Friday 27 November. Every price below was read at its store or in a deals source that names the store &mdash; no invented prices, no stale sales.</p>
    ${statsLine()}
    ${controlsHtml(state)}
    <p class="count" id="count">${found.length} of ${deals.length} deals${state.q || state.category !== "All" || state.store !== "All" || state.min ? " match" : ""}</p>
    <section class="grid" id="grid">${cards || `<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>`}</section>
    <p class="checked-note">All prices checked ${CHECKED_LABEL}. Prices move and stock runs out &mdash; confirm on the store page before you buy.</p>`;
  const form = document.getElementById("controls");
  const sync = () => {
    const next = {
      q: document.getElementById("q").value,
      category: document.getElementById("cat").value,
      store: document.getElementById("store").value,
      min: Number(document.getElementById("min").value),
      sort: document.getElementById("sort").value,
    };
    const url = listUrl(next);
    if (url !== location.hash) history.replaceState(null, "", url);
    const list = applyFilters(next);
    document.getElementById("grid").innerHTML =
      list.map(dealCard).join("") ||
      `<p class="empty">No deals match those filters. Try clearing the search or lowering the discount.</p>`;
    document.getElementById("count").textContent = `${list.length} of ${deals.length} deals match`;
  };
  form.addEventListener("input", sync);
  form.addEventListener("change", sync);
  form.addEventListener("submit", (e) => e.preventDefault());
}

function renderDetail(id) {
  const idx = deals.findIndex((d) => d.id === id);
  if (idx === -1) {
    app.innerHTML = `<p class="empty">That deal is not on this board. <a href="#/">Back to all deals</a></p>`;
    return;
  }
  const deal = deals[idx];
  const sorted = [...deals].sort((a, b) => discountPct(b) - discountPct(a) || a.price - b.price);
  const pos = sorted.findIndex((d) => d.id === id);
  app.innerHTML = dealDetail(deal, sorted[pos - 1], sorted[pos + 1]);
}

function render() {
  const state = readHash();
  if (state.path.startsWith("/deal/")) renderDetail(state.path.slice(6));
  else renderList(state);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
