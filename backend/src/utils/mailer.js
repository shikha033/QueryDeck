const nodemailer = require('nodemailer');

const isConfigured = () => Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);

let transporter = null;
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 465,
      secure: (Number(process.env.EMAIL_PORT) || 465) === 465,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
  }
  return transporter;
};

/**
 * Sends an email. When EMAIL_USER/EMAIL_PASS are not set (local development),
 * the message is printed to the console instead so you can still test the flow.
 */
const sendEmail = async ({ to, subject, text, html }) => {
  if (!isConfigured()) {
    console.log('\n📧 [DEV] Email not configured. Message for', to);
    console.log(`   Subject: ${subject}`);
    console.log(`   ${text}\n`);
    return { devMode: true };
  }

  const info = await getTransporter().sendMail({
    from: `"QueryDeck" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
    html,
  });
  return { messageId: info.messageId };
};

module.exports = { sendEmail, isConfigured };
