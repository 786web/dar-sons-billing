# Dar Son And Company — Wholesale Business Suite

React + TypeScript application scaffold for the public wholesale catalogue and protected staff workspace.

## Current stage

**Stage 1 — UI foundation.** The public website and admin workspace layouts are implemented. Product, order, inventory and dashboard areas intentionally show empty/setup states rather than fabricated business records. The sign-in screen is a UI placeholder and does not authenticate yet.

## Planned production stack

- React + TypeScript + Vite + Tailwind CSS
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Trusted Node.js API runtime on Google Cloud Run
- Server-side role and permission checks

## Run locally

```bash
npm install
npm run dev
```

## Build check

```bash
npm run build
```

## Next stages

1. Configure Firebase project and environment variables.
2. Implement trusted server APIs, custom claims / role records and Firestore rules.
3. Add product/category CRUD and Firebase Storage uploads.
4. Connect public catalogue and cart to published Firestore product data.
5. Add server-validated public order creation and duplicate-submission protection.
6. Add order processing, POS, invoice snapshots and transactional inventory.
7. Add customers, suppliers, purchases, reports, audit logs and exports.
8. Deploy the API and web app through the chosen Google Cloud Run architecture and run security tests.

## Security notes

- Never put service-account credentials in browser code.
- Do not grant public read access to private collections.
- Public order creation must go through a rate-limited trusted API that reloads current prices and stock.
- Owner/operator permissions must be checked on every protected backend operation.
- Do not assign the first owner role from an untrusted client request.
