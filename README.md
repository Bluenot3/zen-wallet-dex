# ZEN Wallet DEX — Starter

Safe, reversible wallet-gated login you can embed in Wix as an iframe.

## Quick start

```bash
npm i
cp .env.example .env.local
# edit .env.local if needed (WC project id is prefilled)
npm run dev
```

Visit http://localhost:3000 and click **Connect Wallet**.

## Environment

- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` is set to your Reown/WalletConnect Project ID.
- Change `NEXT_PUBLIC_ALLOWED_PARENT_ORIGINS` to include your Wix domain before embedding.

## Deploy (staging)

1. Push to GitHub.
2. Import into Vercel → add env vars from `.env.example`.
3. Deploy and embed the staging URL in a hidden Wix page.

## Wix listener (Velo)

```js
$w.onReady(function() {
  const allowedOrigins = ["https://<your-vercel-app>.vercel.app"];
  const iframe = $w('#walletFrame');
  if (typeof window !== 'undefined') {
    window.addEventListener('message', (event) => {
      if (!allowedOrigins.includes(event.origin)) return;
      const data = event.data || {};
      if (data.type === 'ZEN_AUTH' && data.ok) {
        $w('#gatedSection').expand();
        $w('#teaserSection').collapse();
      }
    });
  }
});
```

## Notes

- This app is separate from your Wix site; remove the iframe to roll back instantly.
- You can later replace the ephemeral token with a signed server JWT and add role-based gates.
