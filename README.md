# Baltic Actual

Modern, military-style marketing site for [@baltic_actual](https://www.instagram.com/baltic_actual/). Plain HTML/CSS/JS, no build step, no backend.

## Structure

- `index.html` — home page (hero, about, services, Instagram gallery, CTA, footer)
- `shop.html` — "Available Soon" placeholder page
- `shooting-range.html` — "Booking Coming Soon" placeholder page
- `css/style.css` — all styles
- `js/script.js` — nav scroll/toggle behavior
- `images/` — site photos (`ig-1.jpg`, `ig-2.jpg`, `ig-4.jpg` are real photos from the Instagram account)

## Running locally

Any static file server works, e.g.:

```bash
npx serve .
```

## To do / placeholders to replace

- **Contact email**: `info@balticactual.com` is a placeholder in the footer, shop, and shooting-range pages — swap for the real address/phone.
- **Telegram**: `https://t.me/baltic_actual` on the shop's patch cards is a guessed placeholder — replace with the real Telegram handle/link once you have one.
- **Patches (shop.html)**: 5 test patches with random designs/prices to demo the layout — swap `images/patch-*.svg` and the names/prices in `shop.html` for the real product lineup when ready.
- **Instagram gallery**: only 3 real photos are in use (`images/ig-1.jpg`, `ig-2.jpg`, `ig-4.jpg`). To add more, drop a new file in `images/` and copy a `.feed-item` block in `index.html`'s gallery section.
- **Shooting Range booking**: currently a "coming soon" page pointing people to email/Instagram DM. Swap in a real booking form/calendar when ready.
- **Shop**: currently "Available Soon" — replace with the real storefront when it launches.
- **Copy**: service descriptions and stats (`500+ Sessions Run`, etc.) are placeholder marketing copy — replace with real numbers/details.
