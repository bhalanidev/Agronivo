# AgriNivo – Agriculture E-commerce Frontend

Static frontend built with HTML5, CSS3, JavaScript and Bootstrap 5 (CDN). No build step.

## Run
Open `index.html` in a browser (internet needed for Bootstrap, Bootstrap Icons and Google Fonts CDNs),
or serve the folder: `python -m http.server 8000` → http://localhost:8000

## Structure
```
agrinivo/
├── index.html        Home
├── shop.html         Product listing (filters, search, sort) – supports ?cat=Seeds
├── product.html      Product details – ?id=1
├── categories.html   Category + subcategory browsing
├── cart.html         Shopping cart
├── checkout.html     Checkout with validation
├── auth.html         Login / Register (split screen)
├── about.html        About AgriNivo, farmers and offers
├── contact.html      Contact details and demo message form
├── seller.html       Seller dashboard
├── admin.html        Admin dashboard
├── css/style.css     Brand theme layered on Bootstrap
├── js/
│   ├── data.js         Categories, subcategories, demo products, demo orders
│   ├── components.js   Reusable: navbar, footer, product/category cards, forms + validation,
│   │                   toasts, modal, tables, dashboard cards, charts, cart/wishlist store
│   ├── pages.js        Markup for every page
│   └── main.js         Mounts layout and wires events
└── assets/images/
    ├── hero.jpg        (add) hero background photo
    └── products/<id>.jpg  (add) product photos – emoji tiles show until you add them
```

## Add real photos
Drop `hero.jpg` into `assets/images/` and `1.jpg … 12.jpg` into `assets/images/products/`.
They load automatically; use photos you have the rights to (e.g. your own or licensed stock).

## Notes
- Cart and wishlist persist in `localStorage`. Products, orders and dashboard numbers are demo data in `js/data.js`.
- Login, register, checkout and newsletter validate in the browser only; connect them to your backend API.
- Dashboard sidebar items other than Dashboard/Logout show a "not part of this demo" notice.
