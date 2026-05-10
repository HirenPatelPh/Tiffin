import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1: phone, 2: code+new password
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const sendOtp = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/auth/forgot-password', { phone });
      toast.success('If the number is registered, an OTP was sent.');
      setStep(2);
    } catch {
      toast.error('Could not send OTP');
    } finally {
      setBusy(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/auth/reset-password', { phone, code, newPassword });
      toast.success('Password reset! Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Reset failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-3xl font-display font-bold mb-1">Reset password</h1>
      <p className="text-ink/60 mb-6">
        {step === 1 ? 'Enter your phone — we\'ll send you a 6-digit code.' : 'Enter the OTP and your new password.'}
      </p>
      {step === 1 ? (
        <form className="card p-5 space-y-4" onSubmit={sendOtp}>
          <div>
            <label className="label">Phone</label>
            <input className="input" required value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <button disabled={busy} className="btn-primary w-full">{busy ? 'Sending…' : 'Send OTP'}</button>
          <div className="text-sm text-center">
            <Link to="/login" className="text-primary hover:underline">Back to sign in</Link>
          </div>
        </form>
      ) : (
        <form className="card p-5 space-y-4" onSubmit={reset}>
          <div>
            <label className="label">OTP code</label>
            <input className="input font-mono" required value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          <div>
            <label className="label">New password</label>
            <input type="password" className="input" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            <p className="text-xs text-ink/50 mt-1">8+ chars, 1 uppercase, 1 number.</p>
          </div>
          <button disabled={busy} className="btn-primary w-full">{busy ? 'Resetting…' : 'Reset password'}</button>
          <button type="button" className="text-sm text-primary hover:underline w-full" onClick={() => setStep(1)}>
            Use a different phone
          </button>
        </form>
      )}
    </div>
  );
}
