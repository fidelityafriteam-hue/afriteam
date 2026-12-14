# TeamAfriSale partnership application system setup

## 1. Create the D1 database
In Cloudflare Dashboard, open **Workers & Pages → D1 SQL Database → Create database**.
Name it `teamafrisale-partnerships`. Open its Console and run the complete contents of `schema.sql`.

## 2. Bind the database to Pages
Open **Workers & Pages → teamafrisale → Settings → Functions → D1 database bindings**.
Add a binding with variable name **DB** and select `teamafrisale-partnerships`. Save, then trigger a new Pages deployment.

## 3. Protect the admin area with Cloudflare Access
In **Zero Trust → Access → Applications**, add a Self-hosted application for `teamafrisale.com/admin*` and also protect `teamafrisale.com/api/admin/*` (use path-based policies or separate applications as the dashboard allows).
Create an Allow policy whose only Include identity is the exact email **fidelityafriteam@gmail.com**. Use **One-time PIN** login. Do not add a public/bypass policy. Ensure the application covers both the dashboard and admin API paths.
The admin API also checks Cloudflare's `Cf-Access-Authenticated-User-Email` header against that email. The Access application must be active before using the dashboard.

## 4. Check production hostnames
Protect the production `teamafrisale.com` hostname. Do not expose admin routes on unprotected preview or `pages.dev` hostnames; disable preview deployments or apply equivalent Access protection to them. Keep the admin API behind Access.

## 5. Test
- Submit a test application from `https://teamafrisale.com/partnership.html`.
- Confirm the form returns an application reference.
- Visit `https://teamafrisale.com/admin.html`, sign in using the authorised email and one-time PIN, and confirm the test record appears.
- Change its status and refresh to confirm it persists.
- Delete the test record from the D1 console when testing is complete (for example, `DELETE FROM partnership_applications WHERE reference='YOUR-TEST-REFERENCE';`).

## Data handling
Applications contain business contact information. Limit dashboard access, use HTTPS, do not publish database credentials, and delete records when no longer needed. This implementation stores submitted application data in D1. It does not upload or store attachments; applicants can provide public catalogue/profile links.
