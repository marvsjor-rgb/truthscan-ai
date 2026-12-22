# TruthScan AI — next-level starter

## Included
- Mobile-friendly TruthScan AI landing page.
- Free plan and Premium plan display (UGX 10,000/month).
- MTN and Airtel payment number selection.
- Customer submits name, phone number and Mobile Money transaction reference.
- Server stores submissions as `pending`.
- Admin API can list, approve or reject submissions.

## Important limitations
- This is **manual payment verification**, not an MTN/Airtel payment API integration.
- Submitting a transaction reference does not activate Premium automatically.
- The admin approval endpoint only changes the payment record to `approved`; production user accounts and subscription entitlements still need to be added.
- The detection workspace is a UI demo. No actual AI text, image or video detection model/provider is connected.
- JSON-file storage is suitable only for a local prototype. Use a database and persistent storage before public production deployment.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run `npm install`.
3. Set a strong admin token in your hosting environment:
   - Linux/macOS: `ADMIN_TOKEN="your-long-random-secret" npm start`
   - Windows PowerShell: `$env:ADMIN_TOKEN="your-long-random-secret"; npm start`
4. Open `http://localhost:3000`.

If no token is configured, the development fallback is `change-this-admin-token`. Never use that fallback on a public deployment.

## Admin API
Use the `x-admin-token` request header:
- `GET /api/admin/payments` — list submitted payments
- `POST /api/admin/payments/:id/approve` — mark a payment approved
- `POST /api/admin/payments/:id/reject` — mark a payment rejected

Example:
```bash
curl -H "x-admin-token: YOUR_SECRET" http://localhost:3000/api/admin/payments
```

## Payment destination shown to customers
- MTN: 0767562119
- Airtel: 0705375346
- Account name: Nsengimana Marvine
- Amount: UGX 10,000
