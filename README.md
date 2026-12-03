# Shopkeeper Dashboard

Build a responsive admin dashboard for a small shop to manage inventory and sales. Use React, Tailwind CSS and shadcn/ui. Use mock data only (no backend yet), kept in a separate file so I can replace it with API calls later.

Pages:

1. Dashboard: 4 stat cards (total sales today, products in stock, low-stock items, orders this week), a line chart of sales over the last 30 days, and a table of the 5 latest sales.

2. Products: searchable table with name, category, price (in MAD), stock quantity and a status badge (In stock / Low stock / Out of stock). Add, edit and delete using a dialog form with validation.

3. Sales: table of sales with date, product, quantity and total, plus a date filter.

Layout: left sidebar with navigation (collapses on mobile), top bar with a search field and user menu. Clean, modern, light and dark mode, blue as the main color. Use clear component names and split the code into small reusable components.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/46a09b88-ebb9-4528-8236-f74f5ba92939).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
