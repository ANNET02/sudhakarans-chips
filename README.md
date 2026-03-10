# Sudhakaran's Chips — Simple Website

This is a lightweight, classic one-page website for **Sudhakaran's Chips** (no frameworks).

## Use your store photo

- Replace `assets/store.jpeg` with your real store image.
- Keep the filename the same (`store.jpeg`) so the site picks it up automatically.

## Run locally

Option 1: open `index.html` directly in a browser.

Option 2: run a local server (recommended):

```bash
cd sudhakarans-chips-site
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Customize

- Prices, address, phone: edit `index.html`
- Hours + WhatsApp number: edit `script.js` (`WHATSAPP_PHONE_E164`)
- Colors + layout: edit `styles.css`
