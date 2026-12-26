# Shopkeeper Dashboard

A responsive admin dashboard for a small shop, used to manage products, stock and sales. It is the frontend of a full-stack app; the REST API is built with Laravel in [shop-admin-dashboard-back](https://github.com/kaoutar-benaachour/shop-admin-dashboard-back).

**Live demo:** [shopkeeper-dashboard-mu.vercel.app](https://shopkeeper-dashboard-mu.vercel.app/)

Sign in with the shared demo account:

- **Email:** `demo@example.com`
- **Password:** `AtelierDemo-Visit-Now!`

The demo uses sample data. Its profile and password cannot be changed.

## Tech stack

- **React 19** and **TypeScript**
- **TanStack Start / Router** for routing
- **Tailwind CSS** and **shadcn/ui** for the interface, **Recharts** for charts
- **React Hook Form** and **Zod** for form validation
- **Vitest** and **Testing Library** for tests
- Hosted on **Vercel**; the API is a separate Laravel app

## Features

- **Dashboard:** today's sales, products in stock, low-stock items and weekly orders, a 30-day sales chart and the latest sales
- **Products:** server-side search (debounced, with stale responses ignored), stock status badges, and add / edit / delete forms with validation
- **Sales:** sales history with date and text filters, total revenue for the filtered result, and a dialog for recording new sales
- **Account:** sign-in with token authentication, forgot / reset password, profile with photo upload, shop settings and password change
- Light and dark mode, with a sidebar that collapses on mobile

All data access goes through a small typed API client (`src/lib/api.ts`, `src/lib/shop-api.ts`). It adds the bearer token, maps Laravel's snake_case fields to camelCase, and turns validation errors into readable messages.

## Running locally

Requirements: Node.js 20+ and the [Laravel API](https://github.com/kaoutar-benaachour/shop-admin-dashboard-back) running locally.

```bash
git clone https://github.com/kaoutar-benaachour/shopkeeper-dashboard.git
cd shopkeeper-dashboard
npm install
cp .env.example .env.local
npm run dev
```

In `.env.local`, set `VITE_API_BASE_URL` to the API's address (by default `http://127.0.0.1:8000/api`). `VITE_DEMO_EMAIL` and `VITE_DEMO_PASSWORD` are optional; when set, the login page shows them.

## Tests

```bash
npm test
```

The tests cover the API client, routing, the login and password reset forms, and the validation rules. They run on GitHub Actions on every push to `main`.

## Build

```bash
npm run build
```
