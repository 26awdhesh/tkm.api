// Simple Express server to handle contact form.
// - Sends email via nodemailer using SMTP creds from .env
// - If Twilio credentials are present, sends a WhatsApp message via Twilio's API
// - Otherwise, returns a prefilled WhatsApp URL to open on client

const express = require('express');
const nodemailer = require('nodemailer');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(bodyParser.json());
app.use(cors());

require('dotenv').config();

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT || 587;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const FROM_EMAIL = process.env.FROM_EMAIL || 'no-reply@thekitchenmaker.in';
const TO_EMAIL = process.env.TO_EMAIL || process.env.SMTP_USER;

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_WHATSAPP_FROM = process.env.TWILIO_WHATSAPP_FROM; // e.g. 'whatsapp:+1415XXXXXXX'
const OWNER_WHATSAPP_NUMBER = process.env.OWNER_WHATSAPP_NUMBER; // 'whatsapp:+91xxxxxxxxxx'

app.post('/api/contact', async (req, res) => {
  const { name, phone, email, message } = req.body || {};
  if(!name || !phone || !email) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // 1) Send email via nodemailer
  try {
    if(!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
      console.warn('SMTP not fully configured. Skipping email send.');
    } else {
      const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: SMTP_PORT,
        secure: SMTP_PORT == 465, // true for 465, false for other ports
        auth: {
          user: SMTP_USER,
          pass: SMTP_PASS
        }
      });

      const html = `
        <h2>New contact from TKM website</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Phone:</strong> ${phone}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Message:</strong><br/>${message ? message.replace(/</g,'&lt;') : '(none)'}</p>
      `;

      await transporter.sendMail({
        from: FROM_EMAIL,
        to: TO_EMAIL,
        subject: `New lead from website: ${name}`,
        html
      });
    }
  } catch (mailErr) {
    console.error('Error sending email', mailErr);
    // continue to WhatsApp fallback
  }

  // 2) Try sending WhatsApp via Twilio if configured
  if(TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && TWILIO_WHATSAPP_FROM && OWNER_WHATSAPP_NUMBER) {
    try {
      const client = require('twilio')(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
      const bodyText = `New lead from website\nName: ${name}\nPhone: ${phone}\nEmail: ${email}\nMsg: ${message ? message.substr(0,250) : ''}`;
      await client.messages.create({
        from: TWILIO_WHATSAPP_FROM,
        to: OWNER_WHATSAPP_NUMBER,
        body: bodyText
      });
      return res.json({ ok: true, sent_whatsapp: true });
    } catch (twErr) {
      console.error('Twilio error', twErr);
      // fallback to returning a prefilled WhatsApp URL
    }
  }

  // 3) Otherwise, return a WhatsApp web URL for the client to open (prefilled message)
  const pre = encodeURIComponent(`Hello The Kitchen Maker, I am ${name} (${phone}). ${message ? message : ''}`);
  const wa_url = `https://wa.me/91${phone.replace(/\D/g,'')}?text=${pre}`;
  return res.json({ ok: true, whatsapp_url: wa_url });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('Server listening on', PORT);
});
