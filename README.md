# Korava — fine jewellery

A brand site for an independent jewellery house, built to sell one idea: **a single piece changes how a whole look reads.**
The jewellery is the centre of every screen, the copy is written in the house's own voice, and the motion stays quiet.

**Live site: [jewelstore-delta.vercel.app](https://jewelstore-delta.vercel.app)**

| Hero | Same neckline, three ways |
|------|---------------------------|
| ![Hero: "The art of subtlety." beside a bust wearing a diamond drop and pendant](docs/screenshots/hero.jpg) | ![Try-on scene, day look: diamond drop earring and solitaire pendant](docs/screenshots/tryon-day.jpg) |
| **The evening look** | **The pieces** |
| ![Try-on scene, evening look: pearl drops and a line of brilliants on a dark ground](docs/screenshots/tryon-evening.jpg) | ![Catalogue list of eight pieces with a large plate of the Gilded Chain Collar](docs/screenshots/pieces.jpg) |

## What's on the page

- **The art of subtlety.** The headline settles while a bare white bust is quietly adorned with a diamond drop and a solitaire pendant.
- **Same neckline, three ways.** A pinned scroll scene on the same bust: *bare*, *for the day*, *for the evening*. The background deepens from paper to night as the look builds, and each look links to the pieces that make it.
- **A note from the bench.** A short first-person letter from the founder about how the pieces are made.
- **The pieces.** A catalogue list (name, metal, price). Point at a name and a single large plate shows the piece, with a note on how to wear it.
- **If you only buy one thing.** A spotlight on the Serpentine Cuff, client notes, and a commission band.
- **Shop, Atelier, Visit.** Filterable shop, a working bag and demo checkout (no payment is taken), the atelier story and a contact form.

## Design choices

- One typeface, **Newsreader**, set like a printed catalogue: sentence case, reading sizes, plain underlined links. No tiny tracked capitals, counters or chapter labels.
- Paper, ink and a little warm brown. The jewellery supplies the colour.
- Motion is small and slow: things fade and settle; only the jewellery changes. Everything has a `prefers-reduced-motion` fallback.

## Stack

| Layer | Tech |
|-------|------|
| Pages | Static HTML, CSS, vanilla JavaScript (no build step) |
| Motion | GSAP 3.12 + ScrollTrigger, Lenis smooth scroll |
| Hosting | Vercel |

## Run locally

```bash
python -m http.server 8080
# open http://localhost:8080
```

Product data lives in `js/products.js`; the try-on looks are the `LOOKS` array in the same file.
