# itFits Hair Collection — website

A fast, static website: plain HTML, CSS and JavaScript with no build step.
It runs on any static host and needs no server or database, because orders go through WhatsApp.

## Files

```
index.html          page shell (header, menu, footer)
css/styles.css      all styling
js/config.js        SETTINGS: WhatsApp number, website address, social links
js/products.js      CATALOGUE: every product, price, length and photo
js/app.js           pages, filters, product views and WhatsApp messages
images/             optimised product and founder photos (WebP, plus "-sm" card versions)
```

## Set the WhatsApp number

Open `js/config.js` and edit:

```js
whatsappNumber: "27613168269",   // country code + number, digits only (061 316 8269 -> 27613168269)
whatsappDisplay: "061 316 8269", // how it appears on the Contact page
```

The number currently filled in is the contact number printed on the itFits price lists.
Confirm it is the WhatsApp line. Set it to `""` to hide ordering links until a number is ready.

After the site is live, set `siteUrl` (e.g. `"https://itfits.co.za"`) so each order message includes a link to the product.

## Add Instagram, Facebook or TikTok

In `js/config.js`, paste the full profile address:

```js
instagram: "https://www.instagram.com/your-handle",
facebook: "https://www.facebook.com/your-page",
```

Links appear in the footer and on the Contact page automatically. Empty values stay hidden.

## Add or change products

Edit `js/products.js`. Copy an existing entry, give it a new `id`, and change the fields.

- Hair prices live in the price tables at the top of the file (one row per lace size or grade).
- A product with `variants: []` shows "Price on request".
- `isNew: true` puts a product in New Arrivals; `featured: true` shows it on the homepage.
- Put photos in `images/` as `name.webp` and a smaller `name-sm.webp` (about 640px) for cards.

## Run it on your computer

From this folder, start any static server, for example:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` by double-clicking also works in most browsers.)

## Put it online (free options)

- **Netlify Drop:** go to app.netlify.com/drop and drag this whole folder onto the page.
- **Vercel:** install the Vercel CLI, run `vercel` in this folder, and choose "Other" as the framework (no build command, output directory `.`).
- **GitHub Pages:** push the folder to a GitHub repository and enable Pages on the main branch.

Connect your own domain from the host's dashboard, then set `siteUrl` in `js/config.js`.
