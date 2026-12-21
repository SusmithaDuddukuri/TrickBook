# Trickbook: easy tricks for maths formulae

A static website of mental-maths shortcuts. Each trick has a rule, a reason it works,
common slips, a live problem, a step-by-step calculator and many worked examples.

## Run it

Open `index.html` in a browser. Nothing needs installing.

For a local server instead: `python3 serve.py` and open the address it prints.

## What is inside

- 44 tricks in 7 topics: multiplication, squares and algebra, series and sums,
  percentages and money, divisibility, number theory, everyday arithmetic.
- 2,362 worked examples, one page each, with answer check, hint, steps and next/previous links.
- Practice sets (by topic or trick, optional timer), calculators, formula sheet,
  search, dashboard (accuracy, streak, saved items), sign in / sign up, dark mode.

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| All tricks (filter and search) | `tricks.html` |
| One trick | `tricks/<id>.html` |
| Worked examples | `examples/<id>/index.html` and `examples/<id>/001.html` onward |
| Topics | `categories/<topic>.html` |
| Practice | `practice.html` (also `?trick=<id>` or `?cat=<key>`) |
| Calculators | `calculators.html` (also `?trick=<id>`) |
| Formula sheet, Dashboard, Search, Sitemap, About | `formulas.html`, `dashboard.html`, `search.html`, `sitemap.html`, `about.html` |

## How it is built

- `assets/js/engine.js` holds every trick once: how to generate a problem, the steps, the answer.
  It runs in the browser (live demos, practice, calculators) and in Node (the build).
- `tools/build.js` writes all HTML pages plus `assets/js/catalog.js` and `assets/js/search-index.js`.
  Most of the line count is these generated pages (about 235 lines each), not hand-written code.
- Accounts and progress live in the browser's local storage on this device only.
  The password hash is a simple demo hash, so treat sign-in as separate profiles, not security.

## Rebuild and test

```
node tools/build.js 55        # 55 examples per trick (the default shipped)
node tools/test-engine.js     # checks 17,600 generated problems against independent answers
python3 tools/check-links.py  # every link, script, style and anchor must resolve
sh tools/loc.sh               # line count
```

`tools/smoke-test.js` drives the pages in jsdom (npm install jsdom; serve on port 8765).
