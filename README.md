# BloomLife Pharmacy Dashboard

A React + Vite pharmacy management dashboard based on the supplied BloomLife reference screenshots.

## Run in Visual Studio Code

1. Extract this ZIP file.
2. Open the extracted `bloomlife-pharmacy-dashboard` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL shown by Vite (usually `http://localhost:5173`).

## Included sections

- Dashboard with KPI cards, recent prescriptions, stock alerts, sales chart and quick actions
- Medicine Inventory with search, category filter, add/edit/view/delete and stock adjustment
- Prescriptions with tabs, search, create and details
- Sales & Billing with invoice list and bill creation
- Purchases with purchase order creation and status updates
- Stock Management with quantity adjustments
- Reports with metrics, chart and CSV export

## Data storage

The demo persists its data in browser `localStorage`. It does not connect to a real hospital database, payment gateway, or external pharmacy service.
