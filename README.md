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

## Shop (in progress)

- `backend/` — Spring Boot 3 (Java 21), MariaDB, Flyway, Spring Security. Public catalog API plus admin API. No customer accounts; one admin only.
- `frontend/` — Angular app: public shop page and admin panel at `/admin`.

Run locally (three terminals):

```powershell
# 1. database
cd backend; docker compose up -d

# 2. backend (the admin account is created on first start; password must be 12+ chars)
$env:ADMIN_USERNAME = "admin"; $env:ADMIN_PASSWORD = "choose-a-long-password"
cd backend; ..\.tools\apache-maven-3.9.9\bin\mvn spring-boot:run   # or plain `mvn` if installed globally

# 3. frontend (proxies /api and /uploads to :8080)
cd frontend; npm start
```

### Admin sign-in (MFA)

After the password the admin enters a 6-digit code from an authenticator app. The first sign-in shows a QR
code to set the app up. Five wrong passwords or codes lock the username for 15 minutes (restarting the
backend clears the lock). `APP_MFA_ENABLED=false` turns the code step off, for local development only.

Lost the phone? Clear the setup in the database and sign in again to get a new QR code:

```sql
UPDATE admin_user SET totp_secret = NULL, mfa_enabled = FALSE;
```

Open http://localhost:3000 (site), http://localhost:3000/shop (shop) and http://localhost:3000/admin (admin).

The Angular app now contains the whole site (home, shop, shooting range) and reuses `css/` and `images/`
from the project root, so the old static pages (`index.html`, `shop.html`, `shooting-range.html`) are no
longer served. Do not run `npx serve` on port 3000 at the same time; `start.bat` will tell you if it is.

## To do / placeholders to replace

- **Contact email**: `info@balticactual.com` is a placeholder in the footer, shop, and shooting-range pages — swap for the real address/phone.
- **Telegram**: `https://t.me/baltic_actual` on the shop's patch cards is a guessed placeholder — replace with the real Telegram handle/link once you have one.
- **Patches (shop.html)**: 5 test patches with random designs/prices to demo the layout — swap `images/patch-*.svg` and the names/prices in `shop.html` for the real product lineup when ready.
- **Instagram gallery**: only 3 real photos are in use (`images/ig-1.jpg`, `ig-2.jpg`, `ig-4.jpg`). To add more, drop a new file in `images/` and copy a `.feed-item` block in `index.html`'s gallery section.
- **Shooting Range booking**: currently a "coming soon" page pointing people to email/Instagram DM. Swap in a real booking form/calendar when ready.
- **Shop**: currently "Available Soon" — replace with the real storefront when it launches.
- **Copy**: service descriptions and stats (`500+ Sessions Run`, etc.) are placeholder marketing copy — replace with real numbers/details.
