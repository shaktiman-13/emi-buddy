# EMI Buddy

A responsive, installable Progressive Web App (PWA) for estimating loan EMIs.

## Run locally
Open `index.html` in a browser for basic testing. Service-worker installation requires HTTPS or localhost.

## Publish with GitHub Pages
1. Create a new public repository named `emi-buddy`.
2. Upload all files and the `icons` folder from this project.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose `main` and `/ (root)`, then Save.
6. Wait for the published URL shown in the Pages section.

## Install
- **Android:** Open the published HTTPS URL in Chrome, then use **Install app** or **Add to Home screen** from the browser menu.
- **iPhone:** Open the published HTTPS URL in Safari → Share → **Add to Home Screen**.

## Notes
- EMI uses the standard reducing-balance formula with monthly rate = annual rate / 12.
- This is an estimate, not a loan offer or financial advice. Actual lender calculations may include fees, insurance, rate changes or different rounding.
- The app uses Google Fonts when online; the calculator itself works offline after the first successful load.
