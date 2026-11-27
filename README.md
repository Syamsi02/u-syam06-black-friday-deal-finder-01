# u-syam06-black-friday-deal-finder-01

[![Bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/rank/Syamsi02.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/reward/Syamsi02.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

Deal Scout — a Black Friday 2026 deal finder with 23 real deals from Amazon, Best Buy, Walmart and Target. Every price was checked on Friday 27 November 2026 at its store or in a deals source naming the store, and every deal carries its store link, sale price, usual price, discount, check time, source and an honest verdict (Strong / Good / Solid / Modest) computed from the two prices. Search, category, store and discount filters all work, as does sorting by discount, saving or price; each deal has its own page.

## Run

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests at runtime: the site is plain static files under `app/`.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## Bounty

[black-friday-deal-finder-01 on make.fun](https://make.fun/bounty/black-friday-deal-finder-01)

---

Built with [make.fun](https://make.fun/?ref=fgwhnby2) — referral code `fgwhnby2`.
