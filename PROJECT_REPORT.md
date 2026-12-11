# Mini Project Report: Atelier Mini — Shopping Cart Web Application

## 1. Abstract & Objectives

**Atelier Mini** is a lightweight, zero-dependency e-commerce storefront and shopping cart web application built using standard **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. Designed as a self-contained mini project, it demonstrates client-side state management, responsive UI layout, real-time price calculation, promo code validation, and browser persistence without requiring external frameworks or build tooling.

### Key Objectives
- Provide an intuitive product browsing experience with live search, category filtering, and sorting.
- Implement a slide-out shopping cart drawer with stock-aware quantity controls and real-time order summaries.
- Persist user cart state and applied promo codes across page reloads using `localStorage`.
- Deliver clean, accessible markup (`ARIA` attributes, focus management, keyboard `Escape` handling) and responsive styling across desktop and mobile viewports.

---

## 2. Technology Stack & Project Structure

| Layer | Technology / Details |
| :--- | :--- |
| Markup | Semantic HTML5 (`header`, `main`, `section`, `aside`, ARIA dialog roles) |
| Styling | CSS3 with custom properties (`:root`), CSS Grid, Flexbox, sticky header, transitions |
| Logic | Vanilla JavaScript inside an IIFE (`"use strict"`), event delegation, `localStorage` |
| Graphics | Inline SVG product illustrations (works offline with zero external image dependencies) |
| Typography | Google Fonts (`Inter`) with system font fallbacks |
| Local Server | Python `http.server` (or any static file server / direct `file://` open) |

### Workspace Files

| File | Size | Purpose |
| :--- | :--- | :--- |
| [index.html](file:///c:/Users/indra/Desktop/mini%20shopping%20cart/index.html) | 174 lines (6,940 bytes) | Storefront structure, search input, category toolbar, cart drawer, checkout modal, toast container |
| [styles.css](file:///c:/Users/indra/Desktop/mini%20shopping%20cart/styles.css) | 782 lines (15,338 bytes) | Design tokens, responsive grid, drawer slide-in animation, progress bar, modal & toast styles |
| [app.js](file:///c:/Users/indra/Desktop/mini%20shopping%20cart/app.js) | 664 lines (24,191 bytes) | Product catalog data, filtering/sorting, cart mutations, pricing engine, persistence, DOM rendering |
| [README.md](file:///c:/Users/indra/Desktop/mini%20shopping%20cart/README.md) | 17 lines (992 bytes) | Feature summary, available promo codes, and instructions to run locally |

---

## 3. System Architecture & Data Flow

The application follows a unidirectional state-driven rendering pattern inside `app.js`:

1. **Initialization**: `loadState()` reads saved cart quantities and promo codes from `localStorage` (`atelier_mini_cart_v1`), validating each item against catalog stock limits.
2. **Event Handling**: `bindEvents()` attaches delegated listeners on the category tabs, product grid, cart items container, search input, sort selector, promo form, and modal/drawer controls.
3. **State Mutation & Persistence**: Actions such as `addToCart()`, `updateQuantity()`, `removeFromCart()`, and `clearCart()` update the central `state` object and persist changes via `saveState()`.
4. **Calculation & Rendering**: `renderAll()` refreshes the category tabs, filtered/sorted catalog (`renderCatalog()`), and cart summary (`renderCart()`), powered by `calculateTotals()`.

```mermaid
flowchart TD
    User["User Interaction (Click / Input / Submit)"] --> Events["bindEvents() Handlers"]
    Events --> State["Update state (cart, promoCode, filters)"]
    State --> Storage["saveState() -> localStorage"]
    State --> Calc["calculateTotals()"]
    Calc --> Render["renderAll() -> Catalog, Cart Drawer, Badge & Totals"]
    Events --> Checkout["handleCheckout() -> Order Receipt Modal"]
```

---

## 4. Product Catalog & Business Rules

### 4.1 Product Catalog (`PRODUCTS`)
The storefront includes 8 curated items across four categories (`Kitchen`, `Workspace`, `Carry`, `Tech`), each rendered with a custom inline SVG icon via `getProductSvg()`:

| Product ID | Name | Category | Price | Stock | Badge |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ceramic-mug` | Speckled Ceramic Mug | Kitchen | \$22.00 | 8 | Bestseller |
| `desk-lamp` | Minimalist Brass Lamp | Workspace | \$68.00 | 5 | New |
| `canvas-tote` | Heavyweight Canvas Tote | Carry | \$34.00 | 12 | — |
| `mech-notebook` | Dot-Grid Hardcover Notebook | Workspace | \$18.50 | 15 | — |
| `insulated-flask` | Matte Insulated Flask | Carry | \$29.00 | 9 | Popular |
| `wireless-speaker` | Pocket Acoustic Speaker | Tech | \$54.00 | 4 | Limited |
| `espresso-kettle` | Gooseneck Pour Kettle | Kitchen | \$46.00 | 6 | — |
| `usb-hub` | Braided USB-C Dock | Tech | \$39.00 | 10 | — |

### 4.2 Pricing, Shipping & Promo Logic (`PROMO_CODES`)
- **Subtotal**: Sum of `product.price * qty` for all items in `state.cart`.
- **Promo Codes**:
  - `MINI10`: `10%` percentage discount (`minSubtotal: $0`).
  - `SAVE20`: `20%` percentage discount (`minSubtotal: $80`). If subtotal falls below `\$80`, feedback prompts the user without applying the discount.
  - `FREESHIP`: Waives the shipping fee regardless of subtotal.
- **Shipping Threshold**: Free shipping applies automatically when the cart is empty, when discounted subtotal reaches `FREE_SHIPPING_THRESHOLD` (`\$75.00`), or when `FREESHIP` is active; otherwise `STANDARD_SHIPPING_FEE` (`\$7.99`) is added.

---

## 5. Key Implemented Features

1. **Live Search, Category Filter & Sorting**:
   - Instant keyword filtering across product name, description, and category.
   - Category tabs (`All`, `Kitchen`, `Workspace`, `Carry`, `Tech`) generated dynamically from `PRODUCTS`.
   - Sorting options: `Featured`, `Price: Low to High`, `Price: High to Low`, and `Name: A to Z`, plus a **Reset Filters** button when no results match.
2. **Slide-Out Cart Drawer & Stock Enforcement**:
   - Displays item count badge with a CSS `bump` animation on item addition and toast notifications (`showToast()`).
   - Quantity stepper (`-` / `+`) prevents exceeding `product.stock` and removes an item when decremented to `0`.
   - Free-shipping progress bar updates dynamically as items are added or removed.
3. **Mock Checkout & Receipt Generation**:
   - `handleCheckout()` generates a random order ID (`AM-XXXXXX`), builds an itemized receipt inside `#checkoutModal`, closes the drawer, moves keyboard focus to the modal button, and clears the cart.
4. **Accessibility & Responsive Layout**:
   - Uses `role="dialog"`, `aria-modal="true"`, `aria-live="polite"` toast container, `Escape` key closing for drawer/modal, and a mobile breakpoint at `640px`.

---

## 6. Verification & Observed Results

| Check | Command / Action | Observed Outcome |
| :--- | :--- | :--- |
| JavaScript Syntax Check | `node --check app.js` | Exited `0` (`JS syntax OK`) after the final edit to [app.js](file:///c:/Users/indra/Desktop/mini%20shopping%20cart/app.js). |
| Local Static Server | `python -m http.server 4173` | Running cleanly on `http://localhost:4173`; server logs recorded HTTP `200` for `/`, `/styles.css`, and `/app.js` (and `404` for `/favicon.ico`). |
| Automated Chrome UI Check | Browser subagent via `chrome_devtools` | Could not attach because Chrome remote debugging was not active (`DevToolsActivePort` missing). |

---

## 7. How to Run

1. **Direct Browser Open**: Open [index.html](file:///c:/Users/indra/Desktop/mini%20shopping%20cart/index.html) directly in any modern browser.
2. **Local HTTP Server**:
   - Using Python: `python -m http.server 4173` and visit `http://localhost:4173`
   - Or using Node: `npx serve .`

---

## 8. Conclusion & Future Enhancements

The **Atelier Mini** project fulfills the core requirements of a mini shopping cart application with clean separation of structure, presentation, and state logic. Potential future extensions include:
- Adding a dedicated `favicon.ico` or inline SVG favicon to eliminate the `404` browser request.
- Connecting the product catalog and checkout flow to a REST API or database backend.
- Adding automated unit tests for `calculateTotals()` and end-to-end browser tests via Playwright or Chrome DevTools.
