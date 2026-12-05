# Miqaat Calendar

A free, installable (PWA) Hijri calendar for Mumineen: today's Hijri date, a month
calendar in Hijri or Gregorian layout, the miqaats of any year, and a date converter.
Static site — plain HTML, CSS and JavaScript, no build step, no server.

## Pages

| Route | What it shows |
| --- | --- |
| `#/` | Today's Hijri and Gregorian date, today's miqaats, what is coming up |
| `#/month`, `#/month/<year>/<month>` | Hijri month grid with Gregorian dates and miqaats |
| `#/month/g/<year>/<month>` | Gregorian month grid with Hijri dates |
| `#/miqaats` | Every miqaat of a Hijri year: search, filter by type, list or table, export to .ics |
| `#/convert` | Gregorian to Hijri and Hijri to Gregorian |

## Run locally

```
node serve.js
```

Then open http://127.0.0.1:8091.

## Data

- `js/hijri.js` — Misri (tabular) Hijri conversion: 30-year cycle, kabisa years 2, 5, 8, 10, 13, 16, 19, 21, 24, 27, 29.
- `js/miqaats.js` — the miqaat list. Each entry has month, day, title, priority, and `n: 1` when it is observed on the night after that day. **Check the dates before relying on them.**
- See `THIRD-PARTY.md` for the licence of the calendar code and base list.

### Dates to check first

Sources disagreed on these; the list keeps the first value.

- 14th Dai Syedna Abdul Muttalib Najmuddin: 14 Rajab (listed) or 24 Rajab.
- 30th Dai Syedna Ali Shamsuddin bin Maulaya Hasan: 25 Rabi al-Awwal (listed) or 25 Rabi al-Aakhar.
- 31st Dai Syedna Qasim Khan Zainuddin: 9 Shawwal (listed) or 23 Jumada al-Ukhra.
- Syedi Abdul Qadir Hakimuddin, first urus: 5 Shawwal (listed) or 4 Shawwal.
- Amirul Mumineen SA: 19 Ramadaan is listed as Shahadat and 21 Ramadaan as Wafaat.
- Mawlai Nuruddin Saheb: 15 Moharram and 11 Jumada al-Ula both appear.
- Syedi Qasim Khan bin Hamza: 29 Shawwal (listed) or 26 Shawwal.
- Not in the list, to add from an official calendar: wafat of Rasulullah SAW, milad of Maulatena Fatema SA,
  milad of Imam Hasan SA and Imam Husain SA, Eid e Mubahala.

## Sister sites

Ziyarat Planner and Imam & Duat Hierarchy. After deployment, put their addresses in `js/config.js` so the footer links work.

## Deployment (to do last)

Same as Ziyarat Planner: Cloudflare Pages, no build command, output directory `/`. Bump `VERSION` in `sw.js` on every release.
