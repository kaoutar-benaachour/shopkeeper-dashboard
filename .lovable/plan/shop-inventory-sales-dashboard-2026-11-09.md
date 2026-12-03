# Shop Inventory & Sales Dashboard

## User-facing changes
- Build a responsive small-shop admin dashboard with Dashboard, Products, and Sales pages.
- Add a collapsible desktop sidebar, mobile navigation, top-bar search, user menu, and light/dark theme control.
- Show sales and inventory summaries, a 30-day sales chart, and latest-sales table.
- Add searchable products with validated add/edit dialogs, delete confirmation, and stock-status badges.
- Add a sales table with a date-range filter.

## Technical approach
- Keep all sample products, sales, and chart values in one separate mock-data module for later API replacement.
- Use TanStack file-based routes and shared app-shell components; keep all interactions client-side with no backend.
- Reuse existing shadcn/ui components, React Hook Form with Zod validation, and the installed Recharts package.
- Define the blue-led light/dark palette and supporting visual tokens in `src/styles.css`.
- Add a focused test for inventory status boundaries and run the relevant test suite.
