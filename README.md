# DealVerdict — Black Friday 2026, checked today

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Rahullpc/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Rahullpc/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Entry for the [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01) bounty on make.fun.

## What it is

A static deal-finder site of **45 real Black Friday 2026 deals**, each found and
price-checked by the maker on **28 Nov 2026** — product, store, store link, sale price,
usual price, discount, check time, and the deals roundup the price was read in.
Search and filters (category, store, discount, verdict) all work, with sorting by
biggest % off, biggest $ saved, lowest price, or name. Every deal carries an honest
verdict signal:

- **NEW LOW** — lowest price ever tracked (7 deals)
- **STRONG DEAL** — deep cut, confirmed by two or more sources (25 deals)
- **GOOD DEAL** — solid real discount (11 deals)
- **ROUTINE SALE** — small cut, buy only if you need it (2 deals — the Switch 2
  bundle at 9% off and the MacBook Neo at 7% off; most boards would call these
  "great deals" and they are not)

Five products appear at two stores each (AirPods Pro 3, Dyson V9, MacBook Air M5,
KitchenAid Artisan, Shark Stratos), and each detail page names the cheaper store.
Every deal links to the exact roundup its price was read in, so any price can be
checked against its source. Total savings across one of each deal: **$7,067.46**.

## Run it

```sh
node serve.ts          # http://localhost:8080
```

No build step, no network at runtime: the deals are data in `app/data.js`, the
styles in `app/style.css`, the views in `app/views.js`. Open `app/index.html` in
any browser, desktop or phone.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output dir and writes
`dossier.json` with the kit's vendored `vendor/makefun-frontend.ts`.

## How deals were checked

1. Read the price at the store, or in a deals roundup that names the store and
   quotes the price (CNN Underscored, PopSci, TradingView/Benzinga, BestReviews,
   Hunt4Freebies, Mama Cheaps, glitch.deals, and a live Black Friday price-check
   video) — all on 27–28 Nov 2026.
2. Compared with the usual price the same source quotes. No unverified "was"
   price is listed anywhere.
3. Called the verdict honestly, and checked the other stores for the same product.

Prices move and deals sell out — the site says so on every page and tells shoppers
to re-check at the store before buying.

## License

MIT — see [LICENSE](LICENSE).
