# SmartPool AI

A responsive B2B group-buy web app prototype for Malaysian cafés and small businesses.

## Open the ready-to-run app

On a Mac with Python 3 installed, double-click **Open SmartPool.command** to open the local app at port 8766 in your browser. Keep its Terminal window open. From a terminal, run `python3 start.py` on macOS or Linux, or `py -3 start.py` on Windows. Open [http://127.0.0.1:8765/](http://127.0.0.1:8765/) and keep the terminal open. If that port is busy, add `--port 8766` and open port 8766. The prebuilt app and all 15 demo photos are included. It needs no package install, Firebase project or API key.

## Edit and build with Node.js 24 or later

```sh
npm run dev
```

This rebuilds the app and serves it locally. Rebuild with `npm run build` after editing and refresh your browser. Run `npm start` to serve the current build. The commands also work as `node scripts/build.mjs` and `node scripts/serve.mjs` if npm is unavailable. The dependency-free build strips TypeScript syntax. It does not run a full TypeScript type check.

| Folder | Contents |
| --- | --- |
| `src/` | Editable HTML, CSS and TypeScript for the main app and companion workspace |
| `src/storage.ts` | Typed cart data and browser storage helpers |
| `app/` | Ready-to-serve HTML, CSS, compiled JavaScript and local photos |
| `scripts/` | Node build and local server |
| `demo-materials/` | First-time buyer video, timed scripts and pitch-deck link |

## Try a purchase

Sign up as **Buyer** with fictional details. Open **Group Buys**, choose **Kraft takeaway bowls**, and add 100 to the cart. Open the cart item to check the saved address and the costs, then confirm the demo order. Find it under **Cart → Order history**. On a fresh account, **Preview sample history → SAMPLE-103** is a shortcut for trying a star rating. On mobile, the same flow uses the bottom navigation.

Buyer and guest carts are kept separately. The cart, accounts, orders, reviews and messages are stored in the current browser. Use the same browser and URL to revisit saved data. Signing in again restores account data. Matching, messaging, account recovery, payment and payout are demo workflows.

## Future Firebase integration

The current app uses `src/storage.ts` for browser storage. Firebase setup can start by defining asynchronous repositories for accounts, carts, orders and reviews and changing the corresponding application calls to await them. Use Firebase Authentication for shared accounts. Keep stock reservations, receipt status and payouts under trusted backend control. The demo’s local account and payment logic is intended only for this prototype.

For static hosting, publish the contents of `app/` together under HTTPS.

[Current public demo](https://smartpool-ai-demo.lilacbutton32.chatgpt.site/)
