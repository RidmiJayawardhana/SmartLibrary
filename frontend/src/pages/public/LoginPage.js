// ─── LoginPage ────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../utils/api';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', otpToken: '' });
  const [requires2FA, setRequires2FA] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.login(form);
      if (data.requires2FA) { setRequires2FA(true); setLoading(false); return; }
      login(data.user, data.token);
      toast.success(`Welcome back, ${data.user.fullName}!`);
      if (data.mustChangePassword) {
        navigate('/forgot-password?change=true');
      } else {
        navigate(`/${data.user.role}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">📚</div>
          <h1>SmartLibrary</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Sign in to your account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label required">Email</label>
            <input className="form-control" type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label required">Password</label>
            <input className="form-control" type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          {requires2FA && (
            <div className="form-group">
              <label className="form-label required">2FA Code</label>
              <input className="form-control" type="text" placeholder="6-digit code" value={form.otpToken} onChange={e => setForm({ ...form, otpToken: e.target.value })} maxLength={6} />
            </div>
          )}
          <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{ justifyContent: 'center', padding: '0.75rem' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div style={{ textAlign: 'right', marginTop: '0.75rem' }}>
          <Link to="/forgot-password" style={{ fontSize: '0.825rem', color: 'var(--primary)' }}>Forgot password?</Link>
        </div>
        <div className="auth-footer">
          Don't have an account? <Link to="/register">Register here</Link>
        </div>
      </div>
    </div>
  );
}
export default LoginPage;

// ─── RegisterPage ─────────────────────────────────────────────────────────────
export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', nic: '', email: '', contactNumber: '', address: '', password: '', confirmPassword: '', membershipType: 'Adult' });
  const [loading, setLoading] = useState(false);
  const up = k => e => setForm({ ...form, [k]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters');
    setLoading(true);
    try {
      await authAPI.register(form);
      toast.success('Registration successful! Awaiting approval.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="auth-header">
          <div className="auth-logo">📚</div>
          <h1>SmartLibrary</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Create your member account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Full Name</label>
              <input className="form-control" placeholder="John Doe" value={form.fullName} onChange={up('fullName')} required />
            </div>
            <div className="form-group">
              <label className="form-label required">NIC Number</label>
              <input className="form-control" placeholder="123456789V" value={form.nic} onChange={up('nic')} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Email</label>
              <input className="form-control" type="email" placeholder="you@email.com" value={form.email} onChange={up('email')} required />
            </div>
            <div className="form-group">
              <label className="form-label required">Contact Number</label>
              <input className="form-control" placeholder="07X XXX XXXX" value={form.contactNumber} onChange={up('contactNumber')} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Address</label>
            <input className="form-control" placeholder="Your address" value={form.address} onChange={up('address')} />
          </div>
          <div className="form-group">
            <label className="form-label required">Membership Type</label>
            <select className="form-control" value={form.membershipType} onChange={up('membershipType')}>
              {['Student','Adult','Senior Citizen','Staff','Child'].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Password</label>
              <input className="form-control" type="password" placeholder="Min 8 chars" value={form.password} onChange={up('password')} required />
            </div>
            <div className="form-group">
              <label className="form-label required">Confirm Password</label>
              <input className="form-control" type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={up('confirmPassword')} required />
            </div>
          </div>
          <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{ justifyContent: 'center', padding: '0.75rem' }}>
            {loading ? 'Registering...' : 'Create Account'}
          </button>
        </form>
        <div className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></div>
      </div>
    </div>
  );
}

// ─── ForgotPassword ───────────────────────────────────────────────────────────
export function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ email: '', otp: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const up = k => e => setForm({ ...form, [k]: e.target.value });

  const sendOTP = async e => {
    e.preventDefault(); setLoading(true);
    try { await authAPI.forgotPassword({ email: form.email }); toast.success('OTP sent!'); setStep(2); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    setLoading(false);
  };

  const resetPassword = async e => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      await authAPI.resetPassword({ email: form.email, otp: form.otp, newPassword: form.newPassword });
      toast.success('Password reset! Please login.'); navigate('/login');
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">🔑</div>
          <h1 style={{ fontSize: '1.5rem' }}>Reset Password</h1>
        </div>
        {step === 1 ? (
          <form onSubmit={sendOTP}>
            <div className="form-group">
              <label className="form-label required">Email Address</label>
              <input className="form-control" type="email" value={form.email} onChange={up('email')} required placeholder="your@email.com" />
            </div>
            <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={resetPassword}>
            <div className="form-group">
              <label className="form-label required">OTP Code</label>
              <input className="form-control" value={form.otp} onChange={up('otp')} placeholder="6-digit OTP" maxLength={6} required />
            </div>
            <div className="form-group">
              <label className="form-label required">New Password</label>
              <input className="form-control" type="password" value={form.newPassword} onChange={up('newPassword')} required />
            </div>
            <div className="form-group">
              <label className="form-label required">Confirm Password</label>
              <input className="form-control" type="password" value={form.confirmPassword} onChange={up('confirmPassword')} required />
            </div>
            <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}
        <div className="auth-footer"><Link to="/login">← Back to Login</Link></div>
      </div>
    </div>
  );
}
