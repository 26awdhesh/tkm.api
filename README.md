TKM Mini Website - Premium
==========================

Included in this package:
- src/TKMMiniSite.jsx     -> React component for the frontend
- server.js               -> Express server to handle /api/contact
- package.json
- .env.example

Quick setup (production or local):

1) Install node dependencies
   npm install

2) Copy .env.example to .env and fill values:
   - SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
   - FROM_EMAIL, TO_EMAIL
   - Optional for WhatsApp via Twilio:
     TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_FROM, OWNER_WHATSAPP_NUMBER

3) Start server
   npm start

What the server does:
- Accepts JSON POST to /api/contact with { name, phone, email, message }.
- Sends an email to TO_EMAIL using the configured SMTP.
- If Twilio WhatsApp credentials are present, sends a WhatsApp message to OWNER_WHATSAPP_NUMBER.
- Otherwise returns a prefilled WhatsApp URL in the response (client will open it).

Notes:
- The React component expects the site to be served such that '/api/contact' points to the Express server.
- For deployment, you can host the React frontend separately and point the form to the deployed API endpoint.

If you'd like, I can:
- Build a full CRA / Vite project with bundling.
- Replace placeholder images with your real portfolio images (you can upload them).
- Deploy the server+site to a platform (e.g., Render / Vercel) — you'll need to provide credentials or approve deployment.
