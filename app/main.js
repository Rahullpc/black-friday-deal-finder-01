// DealVerdict — hash routing + live filters. No network: all data is local (data.js).
// Routes:
//   #/                              the deal list (filters live in the hash query)
//   #/?q=dyson&category=Audio       the list, pre-filtered (shareable, screenshottable)
//   #/deal/<id>                     one deal's page
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { CATEGORIES, STORES, deals } from "./data.js";
import { dealPage, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function readHash() {
  const raw = location.hash.replace(/^#/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query ?? "");
  return {
    path: path || "/",
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    store: params.get("store") ?? "",
    verdict: params.get("verdict") ?? "",
    minPct: params.get("minPct") ?? "0",
    sort: params.get("sort") ?? "pct",
  };
}

function writeHash(f) {
  const params = new URLSearchParams();
  for (const k of ["q", "category", "store", "verdict", "minPct", "sort"]) {
    const v = f[k];
    if (v !== undefined && v !== "" && !(k === "minPct" && v === "0") && !(k === "sort" && v === "pct")) params.set(k, v);
  }
  const qs = params.toString();
  const next = "#/" + (qs ? "?" + qs : "");
  if (location.hash !== next) history.replaceState(null, "", next);
}

function render() {
  window.__shotReady = false;
  const f = readHash();
  const match = f.path.match(/^\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DealVerdict — Black Friday 2026`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "DealVerdict — 45 real Black Friday 2026 deals, checked today";
    app.innerHTML = listPage(f, CATEGORIES, STORES);
    const q = app.querySelector("#q");
    const store = app.querySelector("#store");
    const verdict = app.querySelector("#verdict");
    const minPct = app.querySelector("#minPct");
    const sort = app.querySelector("#sort");
    const sync = () => {
      const next = { q: q.value, category: f.category, store: store.value, verdict: verdict.value, minPct: minPct.value, sort: sort.value };
      writeHash(next);
      // Re-render only the count + grid so typing stays fast and focus is kept.
      const fresh = listPage(next, CATEGORIES, STORES);
      const tmp = document.createElement("div");
      tmp.innerHTML = fresh;
      app.querySelector(".count").outerHTML = tmp.querySelector(".count").outerHTML;
      app.querySelector(".grid").outerHTML = tmp.querySelector(".grid").outerHTML;
      const q2 = app.querySelector("#q");
      q2.focus();
      q2.setSelectionRange(q2.value.length, q2.value.length);
    };
    q.addEventListener("input", sync);
    for (const el of [store, verdict, minPct, sort]) el.addEventListener("change", () => {
      const next = { q: q.value, category: f.category, store: store.value, verdict: verdict.value, minPct: minPct.value, sort: sort.value };
      writeHash(next);
      render();
    });
    app.querySelectorAll(".chip").forEach((chip) =>
      chip.addEventListener("click", () => {
        const next = { q: q.value, category: chip.dataset.cat, store: store.value, verdict: verdict.value, minPct: minPct.value, sort: sort.value };
        writeHash(next);
        render();
      }),
    );
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
