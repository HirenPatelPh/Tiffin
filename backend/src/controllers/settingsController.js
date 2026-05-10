const db = require('../db');
const { publicUrl } = require('../middleware/upload');

function shape(row) {
  if (!row) return null;
  return {
    id: row.id,
    serviceName: row.service_name,
    logoUrl: row.logo_url,
    tagline: row.tagline,
    contactPhone: row.contact_phone,
    contactEmail: row.contact_email,
    bookingWindow: {
      startTime: row.booking_start_time,
      endTime: row.booking_end_time,
      isLocked: !!row.is_locked,
      lockMessage: row.lock_message,
    },
    deliveryDays: (row.delivery_days || '').split(',').filter(Boolean),
    socialLinks: {
      whatsapp: row.whatsapp_link,
      instagram: row.instagram_link,
      facebook: row.facebook_link,
    },
    deliveryFee: Number(row.delivery_fee || 0),
    updatedAt: row.updated_at,
  };
}

async function getRow() {
  let row = await db('settings').orderBy('id').first();
  if (!row) {
    const [id] = await db('settings').insert({});
    row = await db('settings').where({ id }).first();
  }
  return row;
}

exports.getPublic = async (_req, res) => {
  const row = await getRow();
  // strip nothing — settings are mostly public
  res.json({ settings: shape(row) });
};

exports.getAdmin = async (_req, res) => {
  const row = await getRow();
  res.json({ settings: shape(row) });
};

exports.update = async (req, res) => {
  const row = await getRow();
  const b = req.body;
  const updates = { updated_at: db.fn.now() };
  if (b.serviceName !== undefined) updates.service_name = b.serviceName;
  if (b.tagline !== undefined) updates.tagline = b.tagline;
  if (b.contactPhone !== undefined) updates.contact_phone = b.contactPhone;
  if (b.contactEmail !== undefined) updates.contact_email = b.contactEmail;
  if (b.logoUrl !== undefined) updates.logo_url = b.logoUrl;
  if (b.deliveryFee !== undefined) updates.delivery_fee = b.deliveryFee;
  if (b.bookingWindow) {
    if (b.bookingWindow.startTime !== undefined) updates.booking_start_time = b.bookingWindow.startTime;
    if (b.bookingWindow.endTime !== undefined) updates.booking_end_time = b.bookingWindow.endTime;
    if (b.bookingWindow.isLocked !== undefined) updates.is_locked = b.bookingWindow.isLocked ? 1 : 0;
    if (b.bookingWindow.lockMessage !== undefined) updates.lock_message = b.bookingWindow.lockMessage;
  }
  if (Array.isArray(b.deliveryDays)) updates.delivery_days = b.deliveryDays.join(',');
  if (b.socialLinks) {
    if (b.socialLinks.whatsapp !== undefined) updates.whatsapp_link = b.socialLinks.whatsapp;
    if (b.socialLinks.instagram !== undefined) updates.instagram_link = b.socialLinks.instagram;
    if (b.socialLinks.facebook !== undefined) updates.facebook_link = b.socialLinks.facebook;
  }
  await db('settings').where({ id: row.id }).update(updates);
  const updated = await db('settings').where({ id: row.id }).first();
  res.json({ settings: shape(updated) });
};

exports.uploadLogo = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const url = publicUrl(req, req.file.filename);
  const row = await getRow();
  await db('settings').where({ id: row.id }).update({ logo_url: url, updated_at: db.fn.now() });
  res.json({ logoUrl: url });
};

// Generic image upload (returns URL only — used by Menu Builder)
exports.uploadImage = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const url = publicUrl(req, req.file.filename);
  res.json({ url });
};
