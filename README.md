# SEEZ Super 4 Combo

Next.js landing page, Google Sheets order backend, and password-protected `/admin` dashboard.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set all five values.
3. Generate secure values for the admin and webhook secrets:

   ```bash
   openssl rand -hex 32
   openssl rand -base64 32
   ```

   Use separate random values for `GOOGLE_SHEETS_WEBHOOK_TOKEN` and `ADMIN_SESSION_SECRET`. Generate a third base64 value for `ADMIN_ENCRYPTION_KEY`.
4. Configure and deploy the Apps Script in [`google-apps-script/Code.gs`](google-apps-script/Code.gs), then set its deployment URL in `GOOGLE_SHEETS_WEBHOOK_URL`.
5. Run `npm run dev`. The store is at `http://localhost:3000`; the admin panel is at `http://localhost:3000/admin`.

## Google Sheets webhook setup

The Apps Script handles order creation, order IDs, public storefront settings, admin order listing, and settings updates. It creates `SEEZ Orders` and `SEEZ Settings` sheets as needed.

1. Create or open the Google Sheet that will store the data. In **Extensions → Apps Script**, replace the script with `google-apps-script/Code.gs`.
2. In Apps Script **Project Settings → Script Properties**, add:
   - `WEBHOOK_TOKEN`: the same long random value used for `GOOGLE_SHEETS_WEBHOOK_TOKEN`.
   - `SPREADSHEET_ID`: the ID from the Google Sheet URL. This is required for a standalone Apps Script project; it can also be used for a bound script.
3. Deploy as a **Web app**, execute as the script owner, and allow access to anyone. The shared token authorizes requests from the Next.js server.
4. Add the deployment URL and matching shared token to the Next.js environment variables, then redeploy the Next.js app.

Requests sent to the webhook are authenticated with the shared token. Do not expose that token in browser code or commit it to Git.

## Admin and settings

Set `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` (at least 32 characters), and `ADMIN_ENCRYPTION_KEY` (base64 for exactly 32 random bytes) in the deployment environment. Admin login uses a signed, HTTP-only, 12-hour cookie. Visit `/admin` to list orders/order IDs, edit storefront text, price, WhatsApp number and HTTPS product image URL, and set/update Steadfast keys.

Steadfast API credentials are AES-256-GCM encrypted on the server before being sent to the settings sheet. `ADMIN_ENCRYPTION_KEY` must remain stable; replacing it makes previously stored ciphertext undecryptable. The admin interface currently stores credentials only; creating/booking courier parcels requires a separate Steadfast API workflow.

`GOOGLE_SHEETS_WEBHOOK_URL`, `GOOGLE_SHEETS_WEBHOOK_TOKEN`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and `ADMIN_ENCRYPTION_KEY` are server-only variables. Configure them in the hosting provider's environment settings—never commit `.env.local`.

## Checks

```bash
npm run lint
npm run build
```
