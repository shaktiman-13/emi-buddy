# EMI Buddy — Banking-style personal finance planner

A responsive Progressive Web App for manually tracking loans and payment records.

## Features
- Overview dashboard, loan portfolio, EMI calculator, payment log and reports
- Manual entry only; records stay in the current browser's local storage
- Light/dark theme preference
- CSV export and JSON backup
- Offline app shell through a service worker
- Android and iOS home-screen web app metadata

## Run locally
Open `index.html` using a local web server (for example, VS Code Live Server). Service workers require localhost or HTTPS.

## Publish
Upload the contents of this folder to the root of a GitHub repository and enable GitHub Pages from `main` / root.

## Privacy and limitations
EMI Buddy is not a bank, lender, payment service or financial institution. It does not connect to bank accounts, initiate payments, verify transactions, provide credit scores, or synchronize data between devices. Records are stored in local browser storage and can be lost if browser data is cleared. Export a backup if you need to keep a copy. Never enter passwords, PINs, OTPs, card details or authentication secrets.
