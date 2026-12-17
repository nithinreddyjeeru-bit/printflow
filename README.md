# PrintFlow by MECHEEN

Run on one persistent Windows computer with Node 25.3 or compatible Node with node:sqlite. Use npm ci, npm run build, then npm start. For development use npm run dev. Open http://localhost:3000. The archived static HTML does not run the app.

## First shop

1. Open /register and create the owner account. Set up the shop code, address, hours, payments and prices.
2. Open /dashboard/qr and download the poster. For a phone, set NEXT_PUBLIC_APP_URL in .env.local to the reachable origin of this computer including port, without a trailing slash. Rebuild and restart. Use that same URL in both browsers. Localhost works on the server computer only. Use HTTPS for camera access and confidential data. Manual shop codes work without the camera.
3. From a separate browser open /print or /s/your-shop-code. Use a synthetic PDF, review settings and calculate the quote. Confirm and keep the tracking link private.
4. Open /dashboard/orders as the owner. Accept, queue and start printing. Open each print attempt and use Print document or open the original in another tab. Manually set the requested pages, copies, orientation, colour, paper, N-up and duplex. Confirm actual output before marking Ready. Independently verify payment at the counter and complete the order.
5. The tracking page links to the printable receipt after payment verification.

## Storage and administration

SQLite tables initialize automatically from lib/db.ts. Windows defaults to %LOCALAPPDATA%/PrintFlow/data outside this OneDrive checkout. Earlier workspace .data files are not automatically imported. Set PRINTFLOW_DATA_DIR in the process environment for both the server and CLI if overriding. Keep storage private and outside synced folders. Protect the host account. Use synthetic documents until the pilot security review is complete.

Register a dedicated administrator account first. From a trusted host terminal run npm run admin -- promote followed by its email address. Sign in at /admin. No default credentials are installed. For recovery set PRINTFLOW_RESET_PASSWORD in the host environment and run npm run admin -- reset-password followed by the email address. Clear the variable afterward. This invalidates all sessions for the account.

Cleanup runs at startup and once per minute while the server runs. npm run cleanup also runs it once. Monitor failures under /admin/storage. Local downloads and backup copies are outside this worker. See .env.example and docs/IMPLEMENTATION.md for deployment constraints and outstanding work.

## Validation

Run npm test and npm run check. Stop the development server before npm run test:e2e. Browser tests use Edge, port 3001 and a separate temporary SQLite store. Tests only exercise software confirmations. Verify real paper output and counter payments separately.
