# Atelier Mini — Shopping Cart Mini Project

A clean, zero-dependency mini shopping cart web application built with vanilla HTML, CSS, and JavaScript.

## Features

- **Product Catalog**: 8 curated products with inline SVG illustrations, stock limits, and badges.
- **Search, Filter & Sort**: Filter by category (`All`, `Kitchen`, `Workspace`, `Carry`, `Tech`), search by keyword, and sort by price or name.
- **Slide-Out Cart Drawer**: Add/remove items, adjust quantities with live stock checks, and view a free-shipping progress bar (`$75` threshold).
- **Promo Codes**:
  - `MINI10` — 10% off any order
  - `SAVE20` — 20% off orders `$80+`
  - `FREESHIP` — Free shipping
- **Persistent State**: Cart items and applied promo codes are saved in `localStorage`.
- **Checkout Confirmation**: Generates an order confirmation modal with an itemized receipt.

## Running the Project

Open `index.html` directly in any modern browser, or serve the folder locally:

```bash
npx serve .
```
