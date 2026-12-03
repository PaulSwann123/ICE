# ICE — Shopify Theme Guide

A custom Online Store 2.0 theme for **ICE**: premium, minimalist, frosted-glass design in ice blue, white, midnight black and silver.
It uses no external libraries. All code is Liquid, CSS and vanilla JavaScript, and it works with Shopify's own cart, checkout, customer accounts, search and filtering.

---

## 1. Install

1. In Shopify admin go to **Online Store → Themes**.
2. Under *Theme library*, choose **Add theme → Upload zip file** and pick `ice-theme.zip`.
3. The theme uploads **unpublished**. Click **Customize** to set it up before you publish.

> If you edit the files and re-zip them, zip the *contents* of the `ice-theme` folder (so `layout/`, `templates/`… sit at the top of the zip).

**For developers (optional):** with Shopify CLI installed, run `shopify theme dev --store your-store.myshopify.com` inside `ice-theme/` for a live local preview, and `shopify theme push --unpublished` to upload.

---

## 2. Setup checklist (about 20 minutes)

### Pages
Create these in **Online Store → Pages**. For each one, choose the matching **Theme template** in the right sidebar:

| Page | Template | What it shows |
|---|---|---|
| About ICE | `page.about` | Brand story, values, process (all editable sections) |
| Contact | `page.contact` | Contact form + your contact details + quick FAQ |
| Shipping | `page.shipping` | Your **Shipping policy** from Settings → Policies + shipping FAQ |
| Returns | `page.returns` | Your **Refund policy** from Settings → Policies + returns FAQ |
| FAQ | `page.faq` | Full FAQ page |

### Policies
Write your policies under **Settings → Policies**. The Shipping and Returns pages, the product-page delivery box and the cart footer all link to them automatically.

### Navigation
**Online Store → Navigation**:
- **Main menu**: add Shop, collections, About, Contact. Nested links become dropdowns; three levels become a mega menu.
- **Footer**: add Shipping, Returns, FAQ, Contact.
- *(Optional)* Create a "Legal" menu with your policy links and assign it to *Footer → Bottom menu*.

### Collections
For the homepage product rows, create:
- **Featured**: a manual collection.
- **Bestsellers**: a smart collection, sorted by *Best selling*.
- **New arrivals**: a smart collection, sorted by *Newest*.

Then in the Theme Editor, select each *Product showcase* section and pick its collection. All three start out pointing at "All products".

### Filters
Install Shopify's free **Search & Discovery** app and add the filters you want (availability, price, size, colour, product type…). They appear automatically on collection and search pages: a sidebar on desktop and a drawer on mobile.

### Reviews
The theme **never invents reviews or ratings**.
- **Product ratings and reviews**: install a review app that writes Shopify's standard `reviews.rating` metafields (for example Judge.me or Shopify Product Reviews). Star ratings then appear on product cards, on product pages and in Google rich results. Add the app's review widget on the product page with **Add block / Add section → Apps**.
- **Homepage "Customer reviews" section**: its blocks start as *placeholders* that **only show in the Theme Editor and never to shoppers**. Paste a genuine review (with the customer's permission), then untick **Placeholder** to publish it. If every block is still a placeholder, the section stays hidden.

### Customer accounts
**Settings → Customer accounts**. The account icon and links work with both *new* and *classic* customer accounts. The theme includes styled templates for login, register, account, orders, addresses, activation and password reset (used by classic accounts).

---

## 3. Customise in the Theme Editor

**Theme settings** (the gear icon):
- **Logo**: upload a logo, or leave it empty for the animated "ICE" wordmark. Also favicon and logo width.
- **Colours**: ice blue, deep ice, midnight, silver, background, frost surface, text and sale colour.
- **Typography**: heading and body fonts from Shopify's font library (default Montserrat and Mona Sans), size scale and uppercase headings.
- **Layout & style**: page width, corner radius, button shape (pill, rounded or square), frosted-glass toggle, scroll-reveal toggle.
- **Product cards**: image ratio, hover image, vendor, quick add, ratings.
- **Cart**: drawer or page, order notes, text under the checkout button, a suggested collection for an empty cart.
- **Search**: predictive search on or off. **Social media**: your profile links.

**Sections you can add to any page:** Cinematic hero (image, mobile image or video), Product showcase (Featured, Bestsellers and New arrivals presets; grid or carousel), Collections, Image with text, Brand promises, Customer reviews, FAQ (adds FAQ structured data), Newsletter, Rich text, Apps.

**Product page blocks:** vendor, title, rating, price (with a genuine-saving badge), variant picker (buttons, dropdown or colour swatches), inventory status, quantity with Add to cart and **Buy it now**, delivery information, description, collapsible tabs, share, custom Liquid and app blocks. Settings include the gallery layout (slider or editorial grid), media shape and the **sticky mobile Add to cart** bar.

### Placeholder content to replace before launch
Search the Theme Editor for **[Placeholder]** and replace each one. They are in the FAQ answers, About page text, contact details and the *Materials & care* tab. Also review:
- Brand-promise strip: "Tracked delivery", "Simple returns", "Real support". **Only keep promises you really offer.**
- Hero headline, announcement-bar messages and footer brand text.

---

## 4. Test before launch

Use a test order (**Settings → Payments → enable test mode**, or Shopify's Bogus Gateway on a development store).

- [ ] Add to cart from a product page: the drawer opens and the count updates.
- [ ] Quick add from a product card (single-variant products).
- [ ] Change quantity and remove items in the drawer and on `/cart`.
- [ ] Choose variants: price, availability, image, URL and the sticky bar all update.
- [ ] **Buy it now** goes straight to checkout.
- [ ] Complete a test checkout.
- [ ] Search with suggestions, then the search results page with filters and sorting.
- [ ] Collection filters and sorting on desktop (sidebar) and mobile (drawer).
- [ ] Newsletter sign-up: the customer appears in **Customers** with email consent.
- [ ] Contact form: the message arrives at your store email.
- [ ] Customer account: register, log in, see orders, manage addresses.
- [ ] Shipping and Returns pages show your policies.
- [ ] Mobile check (390px wide): menu drawer, sticky Add to cart, filters drawer.
- [ ] Keyboard only: Tab through the header, drawers (Esc closes) and variant picker.
- [ ] Run **Online Store → Themes → … → Speed** (or Lighthouse) after adding real images.

## 5. Launch
1. **Online Store → Themes → ICE → Publish**.
2. **Online Store → Preferences**: set the homepage title and meta description, plus a social sharing image.
3. Remove the storefront password: **Online Store → Preferences → Password protection**. (The theme also includes a styled password page with email sign-up for pre-launch.)
4. Connect your domain under **Settings → Domains**.

---

## 6. Built-in performance, accessibility and SEO
- One CSS file (~55 KB uncompressed) and one global JS file (~20 KB). The product script loads only on product pages, and the 3D model viewer loads only when a product has 3D media.
- Responsive `srcset` images, lazy loading below the fold, a high-priority hero image and font preloading.
- Skip link, focus-trapped drawers, Esc to close, visible focus rings, labelled controls, and support for the reduced-motion setting.
- Canonical URLs, Open Graph and Twitter tags, and JSON-LD for Organization, WebSite search, Product (rating only when real ratings exist) and FAQ.

## 7. File map
```
layout/     theme.liquid, password.liquid
templates/  index, product, collection, list-collections, search, cart, page (+ about, contact,
            shipping, returns, faq), blog, article, 404, password, gift_card, customers/*
sections/   header-group, footer-group, announcement-bar, header, footer, cart-drawer,
            predictive-search, hero, featured-collection, collection-list, image-with-text,
            multicolumn, testimonials, newsletter, faq, rich-text, apps, main-* (page logic),
            product-recommendations, policy-content
snippets/   product-card, price, rating, cart-items, facets, active-filters, pagination,
            icon, meta-tags, social-icons, address-form
assets/     ice.css, ice.js, product.js
config/     settings_schema.json, settings_data.json
locales/    en.default.json (all storefront text, translatable)
```
