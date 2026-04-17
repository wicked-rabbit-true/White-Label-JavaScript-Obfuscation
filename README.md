# White-label widget loader (obfuscation pipeline)

## What this delivers

- A **single client-ready JS file** under `dist/` that customers can include as:

```html
<script src="https://cdn.yourdomain.com/clients/acme/widget-acme.min.js" async></script>
```

- The script injects the widget element and loads the runtime from **your hosted URL** (so your customers don’t see the upstream provider in the snippet).

## One-time setup

```bash
npm install
```

## Build per customer (one command)

Set 3 values:

- `CUSTOMER_KEY`: whatever you use to identify the customer (used only for naming + a data attribute)
- `AGENT_ID`: the widget agent id you want to embed
- `WIDGET_SRC`: **your** hosted copy/proxy of the widget runtime JS

Example:

```bash
npm run build --silent
```

On Windows PowerShell you can run:

```powershell
$env:CUSTOMER_KEY="acme"
$env:AGENT_ID="agent_5701knnza9ghffkvvrz7061p11qz"
$env:WIDGET_SRC="https://cdn.yourdomain.com/widget/convai-widget-embed.js"
npm run build
```

Output:

- `dist/widget-acme.min.js`

## Important note (branding/privacy reality check)

Obfuscation hides your loader logic, but **it cannot hide the network request destination**.
To avoid “ElevenLabs” being visible in DevTools, you must serve the runtime JS from **your own domain**:

- Copy the upstream script to your CDN (check license/terms), or
- Proxy it through your server/CDN so the browser requests `cdn.yourdomain.com/...`

