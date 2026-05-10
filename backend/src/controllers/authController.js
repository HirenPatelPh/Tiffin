const bcrypt = require('bcryptjs');
const db = require('../db');
const { signAccessToken, signRefreshToken, verifyRefresh } = require('../utils/jwt');
const { sendSMS } = require('../utils/sms');

const REFRESH_COOKIE = 'refreshToken';

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
}

function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    address: { street: u.street, city: u.city, pincode: u.pincode },
    isActive: !!u.is_active,
  };
}

function passwordOk(pwd) {
  if (typeof pwd !== 'string' || pwd.length < 8) return false;
  if (!/[A-Z]/.test(pwd)) return false;
  if (!/[0-9]/.test(pwd)) return false;
  return true;
}

exports.register = async (req, res) => {
  const { name, email, phone, password, address } = req.body;
  if (!name || !email || !phone || !password) {
    return res.status(400).json({ error: 'Name, email, phone and password are required' });
  }
  if (!passwordOk(password)) {
    return res
      .status(400)
      .json({ error: 'Password must be at least 8 chars with 1 uppercase and 1 number' });
  }
  const existing = await db('users').where({ email }).first();
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const password_hash = await bcrypt.hash(password, 12);
  const [id] = await db('users').insert({
    name,
    email,
    phone,
    password_hash,
    role: 'customer',
    street: address?.street || null,
    city: address?.city || null,
    pincode: address?.pincode || null,
  });
  const user = await db('users').where({ id }).first();
  const accessToken = signAccessToken({ id: user.id, role: user.role, name: user.name });
  const refreshToken = signRefreshToken({ id: user.id });
  await db('refresh_tokens').insert({
    user_id: user.id,
    token: refreshToken,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });
  setRefreshCookie(res, refreshToken);
  res.status(201).json({ user: publicUser(user), accessToken });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  const user = await db('users').where({ email }).first();
  if (!user || !user.is_active) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

  const accessToken = signAccessToken({ id: user.id, role: user.role, name: user.name });
  const refreshToken = signRefreshToken({ id: user.id });
  await db('refresh_tokens').insert({
    user_id: user.id,
    token: refreshToken,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });
  setRefreshCookie(res, refreshToken);
  res.json({ user: publicUser(user), accessToken });
};

exports.refresh = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) return res.status(401).json({ error: 'No refresh token' });
  let decoded;
  try {
    decoded = verifyRefresh(token);
  } catch (_e) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }
  const row = await db('refresh_tokens').where({ token }).first();
  if (!row || row.revoked) return res.status(401).json({ error: 'Refresh token revoked' });
  const user = await db('users').where({ id: decoded.id }).first();
  if (!user || !user.is_active) return res.status(401).json({ error: 'User no longer active' });

  const accessToken = signAccessToken({ id: user.id, role: user.role, name: user.name });
  res.json({ accessToken, user: publicUser(user) });
};

exports.logout = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (token) {
    await db('refresh_tokens').where({ token }).update({ revoked: true });
  }
  clearRefreshCookie(res);
  res.json({ ok: true });
};

exports.me = async (req, res) => {
  const user = await db('users').where({ id: req.user.id }).first();
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user: publicUser(user) });
};

exports.updateMe = async (req, res) => {
  const { name, phone, address } = req.body;
  const updates = { updated_at: db.fn.now() };
  if (name) updates.name = name;
  if (phone) updates.phone = phone;
  if (address) {
    updates.street = address.street ?? null;
    updates.city = address.city ?? null;
    updates.pincode = address.pincode ?? null;
  }
  await db('users').where({ id: req.user.id }).update(updates);
  const user = await db('users').where({ id: req.user.id }).first();
  res.json({ user: publicUser(user) });
};

exports.forgotPassword = async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone required' });
  const user = await db('users').where({ phone }).first();
  // Always respond ok to avoid phone enumeration
  if (!user) return res.json({ ok: true });
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  await db('otps').insert({ phone, code, purpose: 'reset_password', expires_at: expires });
  await sendSMS(phone, `Your Tiffin password reset code is ${code}. It expires in 10 minutes.`);
  res.json({ ok: true });
};

exports.resetPassword = async (req, res) => {
  const { phone, code, newPassword } = req.body;
  if (!phone || !code || !newPassword) {
    return res.status(400).json({ error: 'phone, code and newPassword are required' });
  }
  if (!passwordOk(newPassword)) {
    return res.status(400).json({ error: 'Password must be 8+ chars with 1 uppercase, 1 number' });
  }
  const otp = await db('otps')
    .where({ phone, code, purpose: 'reset_password', used: false })
    .orderBy('id', 'desc')
    .first();
  if (!otp) return res.status(400).json({ error: 'Invalid OTP' });
  if (new Date(otp.expires_at) < new Date()) {
    return res.status(400).json({ error: 'OTP expired' });
  }
  const user = await db('users').where({ phone }).first();
  if (!user) return res.status(404).json({ error: 'User not found' });

  const password_hash = await bcrypt.hash(newPassword, 12);
  await db('users').where({ id: user.id }).update({ password_hash, updated_at: db.fn.now() });
  await db('otps').where({ id: otp.id }).update({ used: true });
  // Revoke all refresh tokens for this user
  await db('refresh_tokens').where({ user_id: user.id }).update({ revoked: true });
  res.json({ ok: true });
};
