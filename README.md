# Gift Finder | HCI 2011 · Phase 4

Gift Finder recommends gifts using recipient, age, occasion, interests and budget. The React and TypeScript app includes a cart, simulated checkout, High Contrast and Focus Mode.

[Live app](https://spectacular-gelato-786a51.netlify.app/) · [Usability dashboard](https://spectacular-gelato-786a51.netlify.app/?dashboard)

## Run
Use Node 24. In the directory with package.json run `npm ci`, then `npm run dev`. Open the local URL shown by Vite. For deployment run `npm run build` and serve dist over HTTPS. Rebuild after edits.

## Set up the testing dashboard
1. In Firebase project gift-finder-cdc62 enable Authentication > Sign-in method > Anonymous.
2. Create the default Cloud Firestore database in production mode. For this new database, publish the contents of firestore.rules under Firestore Database > Rules. If the project already has rules, merge the testers and shoppers match blocks without overwriting existing rules and check for broad grants.
3. Append `?dashboard` to the root URL, e.g. http://localhost:5173/?dashboard. Wait for Connected. Only start with consent. If waiting persists, check the network, Authentication, database and rules, then reload.
4. Click Start test. Use fictitious details. Turn High Contrast on, enter Gift Finder, view results and open a recommended gift. In checkout, stay on a monitored field for at least 10 seconds and leave it. Scroll to the top and select Finish & view dashboard.
5. In the Firebase Console open Firestore > Data > testers > anonymous UID > events. The parent may appear in italics because only the subcollection contains documents. Verify new timestamps and event names. Show both the application and live Console update in the demo. Keep personal details off-screen.

## Data and scope
The Firestore listener reads up to 500 recent events for this browser's anonymous Firebase identity. Other browsers have separate histories. The app's simulated shopper sign-in is independent. Shopping data stays local until the shopper explicitly saves a backup. Normal browsing sends no test events. An event contains kind, random run ID, client time in milliseconds (at) and server timestamp (created). No field values are sent. End the test before leaving. Clear test records from the console after assessment as appropriate.

Each started test with a finder event counts once. Completion means opening a recommended product. Time is measured from first finder entry to first recommended product. In-progress runs count in the denominator. Totals count individual events including second errors per checkout field, pauses, Focus Mode and High Contrast activations. Runs whose start has expired from the 500-event window are excluded from run metrics. SUS and sentiment are only part of the separate report mockup. No survey values are fabricated in the live dashboard.

## Shopping backup
Deploy the included rules to the same project as the app. For existing rules, merge the shoppers block inside the documents match and preserve the testers block. Remove any overlapping public grants. Test with fictitious data.

1. Add a favorite and a cart item. In Saved & Cart open Cloud backup, select Save to cloud, confirm and wait for Saved to Firestore.
2. Inspect shoppers/{anonymousUid} in Firestore. Change the cart locally, load the backup in the same browser and confirm Restore cart & favorites.
3. Complete a simulated purchase and save again. Reload and choose Load backup to view the last 20 order summaries (number, time, item count, total in SAR). Full orders and checkout information stay local. Cart backups include product IDs, quantities and wrapping flags. Notes are excluded.
4. Use the same origin and browser profile. The simulated login is not an identity boundary. Separate browsers use separate anonymous IDs. Clearing site data may make the backup inaccessible. The most recent manual save replaces the cloud cart and favorites. Only the owner can fetch or write that document under the supplied rules. Client-supplied order summaries are for demonstration only.
