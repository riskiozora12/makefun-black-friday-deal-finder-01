# FridayFinds — Black Friday Deal Finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/riskiozora12/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/riskiozora12/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday / Cyber Monday deal finder with **30 real deals**, each price
checked by hand on Friday 27 November 2026. Search, filter by category, store and
minimum discount, sort by discount / saving / price / verdict, and open any deal for
its full facts, evidence, and the same product's price at other stores.

## What it is

- **app/index.html** — page shell: header stats, intro, filters, deal grid, detail view.
- **app/deals.js** — the 30 deals: product, store, category, sale price, usual price,
  a link to the store's search for the product, when it was checked (UTC), the source
  that showed it, a verdict, the evidence behind it, and cross-store prices where
  the same product was checked elsewhere.
- **app/verdict.js** — money/discount helpers and the verdict bands.
- **app/app.js** — rendering, search, filters, sorting, hash routing (`#/` board,
  `#/deal/<id>` detail).
- **app/style.css** — all styling; no external fonts, images, or network loads.
- **main.ts** — copies `app/` and `screenshots/` to `/output` and writes
  `dossier.json` via the vendor `buildDossier`.

## How the prices were checked

On 27 November 2026 the agent that built this site read the Black Friday sale pages
and deal roundups for Amazon, Best Buy, Walmart and Target and recorded each
product's sale and usual price with the source that showed it. Every deal card shows
that source and the check time. A link goes to the store's search for the product so
you can see the live price before buying.

## The verdict, honestly

- **New low** — only when a source reported the price as the lowest ever.
- **Strong price** — 30% or more off the usual price.
- **Good deal** — 15–29% off.
- **Routine sale** — under 15% off; worth it only if you need it now.

## Run it

```sh
deno run --allow-read --allow-write main.ts   # writes /output
```

Serve `app/` locally (for example `python3 -m http.server`) and open
http://localhost:8000 to browse it.

## About this entry

Built for the [make.fun Black Friday Deal Finder bounty](https://make.fun/bounty/black-friday-deal-finder-01)
— [make.fun](https://make.fun/?ref=wt28nn7m). FridayFinds is not affiliated with
Amazon, Best Buy, Walmart, Target, or any brand on the page, and earns nothing from
the links. Prices change during Black Friday; the store page is the final word.

## License

MIT — see [LICENSE](LICENSE).
