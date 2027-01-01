# KR Joyería y más

Storefront with WhatsApp orders, plus an admin panel with point of sale and finance.
This version is a mock: data lives in the visitor's browser and needs no database.

## Run

```bash
npm install
npm run dev
```

`npm test` runs the business rules. `npm run typecheck` checks types.

## Deploy to Vercel

Import the repository (or run `npx vercel --prod` here). No variables are required.
Set `NEXT_PUBLIC_WHATSAPP_NUMBER` (digits with country code) so orders open the store's chat.

## Architecture

Hexagonal architecture with one folder per bounded context:

```
src/
  modules/
    catalog/    products, categories, storefront status
    ordering/   WhatsApp order message
    sales/      point of sale, stock withdrawal
    finance/    expenses, investments, reports
      domain/          entities, rules and ports (no framework code)
      application/     use cases
      infrastructure/  adapters
  shared/       money, errors, mock persistence
  composition/  the only place that picks adapters; demo seed
  ui/           React components (Spanish copy)
  app/          Next.js routes
```

## Moving to the real backend

1. Write Drizzle ORM adapters for `ProductRepository`, `CategoryRepository`,
   `SaleRepository`, `FinanceEntryRepository` and `Inventory`.
2. Wire them in `composition/`. Domain and use cases stay the same.
3. Run a sale and its stock withdrawal in one database transaction.
4. Protect `/admin` with a login. The mock has none.

Folders use English names and visitors see Spanish URLs through the rewrites in `next.config.ts`.
