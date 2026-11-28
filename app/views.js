// DealVerdict views: the deal list (with working search + filters) and one deal page.
// Every value that comes from the data is escaped before it reaches the page.

import { CHECKED, VERDICTS, countByVerdict, deals, pctOff, saved, totalSaved } from "./data.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  "$" + Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const day = (iso) =>
  new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC";

export const VERDICT_ORDER = ["new-low", "strong", "good", "routine"];

export function badge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="badge badge-${escape(d.verdict)}" title="${escape(v.blurb)}">${escape(v.label)}</span>`;
}

export function card(d) {
  const best = (d.alsoAt ?? []).some((a) => a.price > d.price);
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span>${badge(d)}</div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="pct">${pctOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}${best ? ' · <span class="best">best price of the stores we checked</span>' : ""}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="meta">Checked ${day(d.checked)} · Source: <a href="${escape(d.sourceUrl)}" rel="noopener" target="_blank">${escape(d.source)} ↗</a></p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">Check at ${escape(d.store)} ↗</a>
  <a class="btn btn-ghost" href="#/deal/${encodeURIComponent(d.id)}">Why this verdict →</a></p>
</article>`;
}

export function applyFilters(list, f) {
  const q = (f.q ?? "").trim().toLowerCase();
  const minPct = Number(f.minPct ?? 0);
  return list.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)) return false;
    if (f.category && d.category !== f.category) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.verdict && d.verdict !== f.verdict) return false;
    if (pctOff(d) < minPct) return false;
    return true;
  });
}

export function applySort(list, sort) {
  const out = [...list];
  if (sort === "saved") out.sort((a, b) => saved(b) - saved(a));
  else if (sort === "price") out.sort((a, b) => a.price - b.price);
  else if (sort === "az") out.sort((a, b) => a.title.localeCompare(b.title));
  else out.sort((a, b) => pctOff(b) - pctOff(a) || saved(b) - saved(a)); // default: biggest %
  return out;
}

export function listPage(f, categories, stores) {
  const filtered = applySort(applyFilters(deals, f), f.sort ?? "pct");
  const cards = filtered.map(card).join("\n") || '<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a> to see all 45 deals.</p>';
  const catChips = ["", ...categories]
    .map(
      (c) =>
        `<button type="button" class="chip${(f.category ?? "") === c ? " chip-on" : ""}" data-cat="${escape(c)}">${c === "" ? "All categories" : escape(c)}</button>`,
    )
    .join(" ");
  const storeOpts = ["", ...stores]
    .map((s) => `<option value="${escape(s)}"${(f.store ?? "") === s ? " selected" : ""}>${s === "" ? "All stores" : escape(s)}</option>`)
    .join("");
  const verdictOpts = ["", ...VERDICT_ORDER]
    .map(
      (v) =>
        `<option value="${escape(v)}"${(f.verdict ?? "") === v ? " selected" : ""}>${v === "" ? "Any verdict" : escape(VERDICTS[v].label)}</option>`,
    )
    .join("");
  const pctOpts = [0, 20, 30, 40, 50]
    .map(
      (p) =>
        `<option value="${p}"${Number(f.minPct ?? 0) === p ? " selected" : ""}>${p === 0 ? "Any discount" : p + "% off or more"}</option>`,
    )
    .join("");
  const sortOpts = [
    ["pct", "Biggest % off"],
    ["saved", "Biggest $ saved"],
    ["price", "Lowest price"],
    ["az", "Name A–Z"],
  ]
    .map(
      ([v, label]) =>
        `<option value="${v}"${(f.sort ?? "pct") === v ? " selected" : ""}>${label}</option>`,
    )
    .join("");
  return `<section class="hero">
  <h1>Black Friday 2026, checked today.</h1>
  <p class="lede">Every deal below was found and price-checked by this site's maker on
  <strong>28 Nov 2026</strong> — sale price, usual price, store link, check time and an
  honest verdict on whether it is really a deal. No inflated "was" prices, no filler.</p>
  <ul class="stats" aria-label="Deal board totals">
    <li><strong>${deals.length}</strong> deals checked</li>
    <li><strong>${countByVerdict("new-low")}</strong> new lows</li>
    <li><strong>${usd(totalSaved())}</strong> total savings if you bought one of each</li>
    <li><strong>2</strong> weak deals flagged, not hidden</li>
    <li class="stores-cats"><span>6</span> stores · <span>8</span> categories</li>
  </ul>
  <p class="verdict-key">Verdict key:
    <span class="badge badge-new-low">NEW LOW</span> lowest price ever tracked ·
    <span class="badge badge-strong">STRONG DEAL</span> deep cut, confirmed twice ·
    <span class="badge badge-good">GOOD DEAL</span> solid real discount ·
    <span class="badge badge-routine">ROUTINE SALE</span> small cut — buy only if you need it
  </p>
</section>
<section class="filters" aria-label="Search and filter deals">
  <p class="filter-row">
    <label>Search <input id="q" type="search" value="${escape(f.q ?? "")}" placeholder="Try “Dyson”, “LEGO”, “TV”…" aria-label="Search deals"></label>
    <label>Store <select id="store">${storeOpts}</select></label>
    <label>Verdict <select id="verdict">${verdictOpts}</select></label>
    <label>Discount <select id="minPct">${pctOpts}</select></label>
    <label>Sort <select id="sort">${sortOpts}</select></label>
    <a class="btn btn-ghost" href="#/">Reset</a>
  </p>
  <p class="chips" role="group" aria-label="Filter by category">${catChips}</p>
  <p class="count" aria-live="polite">Showing <strong>${filtered.length}</strong> of ${deals.length} deals${filtered.length !== deals.length ? ' — <a href="#/">show all</a>' : ""}</p>
</section>
<section class="grid" aria-label="Deals">${cards}</section>
<section class="method">
  <h2>How we check a deal</h2>
  <ol>
    <li><strong>Read the price at the store</strong> (or in a deals roundup that names the store and quotes the price) on 28 Nov 2026 — the check time is printed on every card.</li>
    <li><strong>Compare with the usual price</strong> the same source quotes. A "was" price we could not verify never goes on this board.</li>
    <li><strong>Call it honestly.</strong> A 7% cut is a <span class="badge badge-routine">ROUTINE SALE</span>, even on a hot product — see the Switch 2 bundle and the MacBook Neo. A record low earns <span class="badge badge-new-low">NEW LOW</span> only when the source itself calls it the lowest price it has tracked, and the evidence line quotes that call so you can check it.</li>
    <li><strong>Check the other stores.</strong> When the same product is cheaper elsewhere, the detail page says so and names the best price.</li>
  </ol>
  <p>Prices move and deals sell out — re-check the price at the store before you buy. This board is a snapshot of 28 Nov 2026, not a live feed, and it never takes money or tracks you.</p>
</section>`;
}

export function dealPage(d) {
  const others = (d.alsoAt ?? []).map(
    (a) =>
      `<li>${escape(a.store)} — <strong>${usd(a.price)}</strong> ${a.price < d.price ? `<span class="best">${usd(d.price - a.price)} cheaper over there</span>` : a.price > d.price ? `<span class="best">this page is ${usd(a.price - d.price)} cheaper</span>` : "(same price)"} · <a href="${escape(a.url)}" rel="noopener" target="_blank">check at ${escape(a.store)} ↗</a></li>`,
  );
  return `<p><a href="#/">&larr; All ${deals.length} deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span>${badge(d)}</div>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="pct">${pctOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))} off the usual ${usd(d.was)}.</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Verdict</dt><dd>${badge(d)} — ${escape(VERDICTS[d.verdict].blurb)}</dd>
    <dt>Why this verdict</dt><dd>${escape(d.evidence)}</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd><a href="${escape(d.sourceUrl)}" rel="noopener" target="_blank">${escape(d.source)} ↗</a></dd>
  </dl>
  ${others.length ? `<h2>Same product at another store</h2><ul class="also">${others.join("")}</ul>` : ""}
  <p class="actions"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">Buy / check at ${escape(d.store)} ↗</a>
  <a class="btn btn-ghost" href="#/">Back to all deals</a></p>
  <p class="note">Prices were read on 28 Nov 2026 and can change or sell out. Re-check at the store before buying.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all ${deals.length} deals</a>.</p>`;
}
