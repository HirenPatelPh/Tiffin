// Twilio SMS helper. If credentials are missing, falls back to console log.
const sid = process.env.TWILIO_ACCOUNT_SID;
const token = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

let client = null;
if (sid && token && fromNumber) {
  try {
    // eslint-disable-next-line global-require
    const twilio = require('twilio');
    client = twilio(sid, token);
  } catch (e) {
    console.warn('[sms] Twilio module load failed:', e.message);
  }
}

async function sendSMS(to, body) {
  if (!client) {
    console.log(`[sms:mock] To ${to}: ${body}`);
    return { mocked: true };
  }
  try {
    const msg = await client.messages.create({ to, from: fromNumber, body });
    return { sid: msg.sid };
  } catch (err) {
    console.error('[sms] send failed:', err.message);
    throw err;
  }
}

module.exports = { sendSMS };
