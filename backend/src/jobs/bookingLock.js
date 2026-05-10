const cron = require('node-cron');
const db = require('../db');

function timeToMinutes(t) {
  const [h, m] = (t || '00:00').split(':').map(Number);
  return h * 60 + m;
}

async function checkLock() {
  try {
    const settings = await db('settings').orderBy('id').first();
    if (!settings) return;
    const now = new Date();
    const cur = now.getHours() * 60 + now.getMinutes();
    const start = timeToMinutes(settings.booking_start_time);
    const end = timeToMinutes(settings.booking_end_time);

    let target;
    if (start <= end) {
      // Normal window
      target = cur >= start && cur < end ? 0 : 1;
    } else {
      // Window wraps midnight
      target = cur >= start || cur < end ? 0 : 1;
    }
    if (Number(settings.is_locked) !== target) {
      await db('settings').where({ id: settings.id }).update({
        is_locked: target,
        updated_at: db.fn.now(),
      });
      console.log(`[bookingLock] is_locked updated to ${target}`);
    }
  } catch (e) {
    console.error('[bookingLock] error:', e.message);
  }
}

function start() {
  // Run on boot, then every minute
  checkLock();
  cron.schedule('* * * * *', checkLock);
  console.log('[bookingLock] cron started (every minute)');
}

module.exports = { start, checkLock };
