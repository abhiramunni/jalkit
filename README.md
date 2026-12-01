# JalKit — Your Home's Water, Sorted

Every drop in your home, accounted for. JalKit is a single self-contained web page that counts how much water your home really uses, estimates what the BWSSB bill should be, compares tanker prices, checks whether your tap water is safe to drink, and tracks RO filters, tank cleaning and a 7-day water diary.

Live: https://abhiramunni.github.io/jalkit/
Verified live 1 Dec 2026.

## What it does

- **Usage calculator** — sliders for people, bath type (bucket 20 L / shower 60 L / long shower 100 L), flushes, washing loads, utensils, cleaning, plants and car wash. Live litres/day, litres per person, KL/month and KL/year, with a verdict against the 135-litre-per-person urban norm.
- **Animated tank gauge** — your monthly use as a filling tank, with the 135 L norm marked.
- **BWSSB bill estimator** — the published domestic tariff from 1 April 2025 (₹8.50/KL to 8 KL, ₹14 to 25 KL, ₹34 to 50 KL, ₹55 above; sanitary 25%, ₹14 flat to 8 KL; ₹68 minimum). Shows the slab staircase and the 25 KL cliff: 8 KL ≈ ₹82, 15 KL ≈ ₹208, 25 KL ≈ ₹383, 50 KL ≈ ₹1,445 a month.
- **Tanker desk** — cheapest Sanchari Cauvery combination for any amount (6,000 L for ₹740; 12,000 L for ₹1,290) against typical private tanker prices (about ₹850 per 6,000 L), with the saving shown.
- **"Is your tap water safe?" triage** — tap a symptom (smell, colour, taste, particles, itchy skin) for a plain-words verdict and the five steps to take, including the BWSSB helpline 1916.
- **RO & filter care** — sediment (3 mo), carbon (6 mo), RO membrane (18 mo) and UV lamp (12 mo) with days-left rings and one-tap "replaced today", plus a TDS log (BIS limit 500 ppm, aim under 150 ppm after RO).
- **Tank cleaning** — overhead tank and sump, both on a 6-month cycle with due dates and one-tap "cleaned today".
- **7-day water diary** — log litres a day, streak under the 200 L target, canvas chart against the target line.
- **Six plain-language guides** — reading your meter, finding a hidden leak, rainwater harvesting, borewell recharge, saving water in the kitchen, Cauvery Stage V connection.
- Copy your water summary or bill summary, remove sample entries, or erase everything (two-tap). Everything is saved only in your browser (localStorage) — no account, no server, no tracking.

## Why now

On 1 December 2026 a J.P. Nagar apartment in Bengaluru turned to water tankers after tap water developed a sewage-like smell — BWSSB says the contamination is local, not from the T.G. Halli source — while borewells dry up across north and east Bengaluru and Sanchari Cauvery tanker bookings rose 6.6% this October.

## Facts used (verified 1 Dec 2026)

- BWSSB domestic tariff, consumption from 1 Apr 2025 (billing from 1 May 2025): 0–8 KL ₹8.50/KL (minimum ₹68), 8–25 KL ₹14, 25–50 KL ₹34, 50–100 KL ₹55, 100+ KL ₹55; sanitary ₹14 flat to 8 KL, then 25% of the water charge; 3% rise every 1 April. BWSSB's own reckoner: 8 KL ≈ ₹119, 15 KL ≈ ₹267, 25 KL ≈ ₹451 all-in (meter rent and cess extra).
- Sanchari Cauvery tanker prices: 4,000 L ₹660, 5,000 L ₹700, 6,000 L ₹740, 12,000 L ₹1,290 (within 2 km; +₹50/km smaller tankers, +₹70/km for 12,000 L). Private tankers: about ₹800–₹900 per 6,000 L, ₹1,000–₹1,500+ in peak summer.
- CPHEEO urban norm: 135 litres per person per day.
- BWSSB helpline: 1916.

## How to use

Open the page, set the sliders to match your home, and read the verdict. Everything you change is saved on your device automatically.

## Files

- `index.html` — the app (self-contained, photos embedded as base64)
- `index-publish.html` — the published file (photos as repo-root .webp files)
- `jalkit-hero.webp`, `jalkit-flatlay.webp` — the two AI-generated photos
- `qa-test.js`, `inject.py`, `make-publish.py`, `split-publish.py`, `pubchunks/` — QA and publish tooling
- `favicon.svg`, `.nojekyll`, `LICENSE` (MIT)

## QA

jsdom assertions pass, `node --check` clean, zero uncaught JS errors. See `qa-test.js`.
