/* eslint-disable jsx-a11y/anchor-is-valid */
// src/pages/Auth.jsx
//
// Works with your NavbarWithSearch links:
//   <Link to="/login">    → opens Sign In tab
//   <Link to="/register"> → opens Create Account tab
//
// After success both routes navigate to "/" (your Home.jsx).
// Add this to your router:
//   <Route path="/login"    element={<Auth />} />
//   <Route path="/register" element={<Auth />} />

import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { authAPI } from "../services/api";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300&family=DM+Sans:wght@300;400;500&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .auth-root {
    min-height: 100vh;
    display: flex;
    font-family: 'DM Sans', sans-serif;
    background: #0a0a0f;
    overflow: hidden;
  }

  /* ── Left Panel ── */
  .auth-left {
    width: 45%;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 48px;
  }
  .auth-left-bg {
    position: absolute; inset: 0;
    background: linear-gradient(135deg, #0f0f1a 0%, #1a1025 40%, #0d1a2e 100%);
    z-index: 0;
  }
  .auth-left-glow {
    position: absolute; border-radius: 50%;
    filter: blur(90px); opacity: 0.18;
    pointer-events: none; z-index: 1;
  }
  .glow-1 { width: 420px; height: 420px; background: #7c6bff; top: -80px;  left: -80px; }
  .glow-2 { width: 320px; height: 320px; background: #2dd4bf; bottom: 60px; right: -60px; }
  .glow-3 { width: 220px; height: 220px; background: #a855f7; top: 40%;    left: 30%; }
  .auth-left-grid {
    position: absolute; inset: 0; z-index: 1;
    background-image:
      linear-gradient(rgba(124,107,255,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(124,107,255,0.04) 1px, transparent 1px);
    background-size: 40px 40px;
  }

  .auth-brand    { position: relative; z-index: 2; }
  .auth-logo     { display: flex; align-items: center; gap: 12px; }
  .logo-mark {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, #7c6bff, #2dd4bf);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 16px; color: #fff; font-weight: 700; letter-spacing: -0.5px;
  }
  .logo-name {
    font-family: 'Cormorant Garamond', serif;
    font-size: 22px; font-weight: 600; color: #e8e4ff; letter-spacing: 0.5px;
  }

  .auth-left-body {
    position: relative; z-index: 2; flex: 1;
    display: flex; flex-direction: column; justify-content: center;
    padding: 48px 0 32px;
  }
  .auth-tagline {
    font-family: 'Cormorant Garamond', serif;
    font-size: clamp(36px, 4vw, 54px);
    font-weight: 300; line-height: 1.15; color: #e8e4ff; margin-bottom: 24px;
  }
  .auth-tagline em { font-style: italic; color: #9d8fff; }
  .auth-desc {
    font-size: 14px; font-weight: 300;
    color: rgba(200,196,240,0.55);
    line-height: 1.75; max-width: 320px;
  }

  .auth-left-features { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 16px; }
  .feature-pill {
    display: flex; align-items: center; gap: 12px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px; padding: 12px 16px;
    backdrop-filter: blur(10px);
  }
  .feature-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .dot-purple  { background: #7c6bff; box-shadow: 0 0 8px #7c6bff; }
  .dot-teal    { background: #2dd4bf; box-shadow: 0 0 8px #2dd4bf; }
  .dot-pink    { background: #f472b6; box-shadow: 0 0 8px #f472b6; }
  .feature-text { font-size: 13px; color: rgba(200,196,240,0.6); font-weight: 300; }

  /* ── Right Panel ── */
  .auth-right {
    flex: 1; background: #0c0c14;
    display: flex; align-items: center; justify-content: center;
    padding: 40px 32px; position: relative; overflow-y: auto;
  }
  .auth-right::before {
    content: '';
    position: absolute; left: 0; top: 10%; bottom: 10%; width: 1px;
    background: linear-gradient(to bottom, transparent, rgba(124,107,255,0.25), rgba(45,212,191,0.15), transparent);
  }

  /* ── Card ── */
  .auth-card {
    width: 100%; max-width: 420px;
    animation: fadeUp 0.5s ease both;
    padding: 20px 0;
  }
  .auth-card-title {
    font-family: 'Cormorant Garamond', serif;
    font-size: 36px; font-weight: 300; color: #e8e4ff; margin-bottom: 6px;
  }
  .auth-card-sub {
    font-size: 13px; font-weight: 300;
    color: rgba(160,155,200,0.6); margin-bottom: 36px;
  }

  /* ── Tabs ── */
  .auth-tabs {
    display: flex;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px; padding: 4px; margin-bottom: 36px;
  }
  .auth-tab {
    flex: 1; padding: 9px 0; border: none; background: transparent;
    color: rgba(160,155,200,0.45);
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 400;
    border-radius: 9px; cursor: pointer; transition: all 0.25s ease;
  }
  .auth-tab.active {
    background: linear-gradient(135deg, rgba(124,107,255,0.2), rgba(45,212,191,0.1));
    color: #c4bfff; border: 1px solid rgba(124,107,255,0.25);
  }

  /* ── Form ── */
  .auth-form { display: flex; flex-direction: column; gap: 18px; }
  .form-row  { display: flex; gap: 14px; }
  .form-row .field { flex: 1; }

  .field label {
    display: block; font-size: 11px; font-weight: 500;
    letter-spacing: 0.8px; text-transform: uppercase;
    color: rgba(160,155,200,0.45); margin-bottom: 8px;
  }
  .input-wrap { position: relative; display: flex; align-items: center; }
  .input-icon {
    position: absolute; left: 14px;
    color: rgba(124,107,255,0.5); pointer-events: none;
    display: flex; align-items: center; width: 16px;
  }
  .field input {
    width: 100%; padding: 13px 14px 13px 42px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 11px; color: #e0dcff;
    font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 300;
    outline: none; transition: all 0.2s ease;
  }
  .field input::placeholder { color: rgba(160,155,200,0.25); }
  .field input:focus {
    border-color: rgba(124,107,255,0.4);
    background: rgba(124,107,255,0.05);
    box-shadow: 0 0 0 3px rgba(124,107,255,0.08);
  }
  .field input.has-error {
    border-color: rgba(248,113,113,0.5);
    box-shadow: 0 0 0 3px rgba(248,113,113,0.07);
  }
  .field-error { font-size: 11px; color: #f87171; margin-top: 5px; padding-left: 2px; }

  .toggle-btn {
    position: absolute; right: 12px;
    background: none; border: none; cursor: pointer;
    color: rgba(124,107,255,0.45); padding: 4px;
    display: flex; align-items: center; transition: color 0.2s;
  }
  .toggle-btn:hover { color: rgba(124,107,255,0.8); }

  /* ── Password strength ── */
  .strength-bar { display: flex; gap: 4px; margin-top: 8px; }
  .strength-seg {
    flex: 1; height: 3px; border-radius: 2px;
    background: rgba(255,255,255,0.06); transition: background 0.3s ease;
  }
  .strength-seg.s1 { background: #f87171; }
  .strength-seg.s2 { background: #fb923c; }
  .strength-seg.s3 { background: #facc15; }
  .strength-seg.s4 { background: #4ade80; }
  .strength-label { font-size: 10px; margin-top: 4px; text-align: right; color: rgba(160,155,200,0.4); }

  /* ── Options row ── */
  .form-opts { display: flex; justify-content: space-between; align-items: center; margin-top: -4px; }
  .checkbox-label {
    display: flex; align-items: center; gap: 8px; cursor: pointer;
    font-size: 13px; color: rgba(160,155,200,0.5); font-weight: 300;
  }
  .checkbox-label input { display: none; }
  .custom-check {
    width: 16px; height: 16px;
    border: 1px solid rgba(124,107,255,0.3);
    border-radius: 5px; display: flex; align-items: center; justify-content: center;
    transition: all 0.2s; flex-shrink: 0;
  }
  .custom-check.checked { background: linear-gradient(135deg, #7c6bff, #2dd4bf); border-color: transparent; }
  .custom-check.checked::after { content: '✓'; font-size: 10px; color: #fff; }
  .forgot-link {
    font-size: 12px; color: rgba(124,107,255,0.6);
    text-decoration: none; font-weight: 400; transition: color 0.2s;
  }
  .forgot-link:hover { color: #9d8fff; }

  /* ── Submit button ── */
  .btn-submit {
    width: 100%; padding: 14px;
    background: linear-gradient(135deg, #7c6bff 0%, #5b4fd4 50%, #2dd4bf 150%);
    border: none; border-radius: 11px;
    color: #fff; font-family: 'DM Sans', sans-serif;
    font-size: 14px; font-weight: 500; letter-spacing: 0.3px;
    cursor: pointer; position: relative; overflow: hidden;
    transition: all 0.25s ease;
    box-shadow: 0 4px 24px rgba(124,107,255,0.25);
  }
  .btn-submit:hover  { transform: translateY(-1px); box-shadow: 0 8px 32px rgba(124,107,255,0.38); }
  .btn-submit:active { transform: translateY(0); }
  .btn-submit::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.12), transparent);
    pointer-events: none;
  }
  .btn-submit:disabled { opacity: 0.65; cursor: not-allowed; transform: none; }

  /* ── Spinner ── */
  .btn-spinner {
    display: inline-block; width: 14px; height: 14px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: #fff; border-radius: 50%;
    animation: spin 0.7s linear infinite;
    margin-right: 8px; vertical-align: middle;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── Divider ── */
  .divider {
    display: flex; align-items: center; gap: 14px;
    color: rgba(160,155,200,0.2); font-size: 11px; letter-spacing: 1px; text-transform: uppercase;
  }
  .divider-line { flex: 1; height: 1px; background: rgba(255,255,255,0.06); }

  /* ── Social ── */
  .social-row { display: flex; gap: 10px; }
  .btn-social {
    flex: 1; padding: 11px 0;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 10px; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 400;
    color: rgba(200,196,240,0.5); transition: all 0.2s ease;
  }
  .btn-social:hover {
    background: rgba(255,255,255,0.06);
    border-color: rgba(124,107,255,0.2);
    color: rgba(200,196,240,0.8);
  }
  .btn-social svg { width: 16px; height: 16px; }

  /* ── Footer link ── */
  .auth-footer {
    text-align: center; margin-top: 8px;
    font-size: 13px; color: rgba(160,155,200,0.35); font-weight: 300;
  }
  .auth-footer a {
    color: rgba(124,107,255,0.7); text-decoration: none; font-weight: 400; transition: color 0.2s;
  }
  .auth-footer a:hover { color: #9d8fff; }

  /* ── Animation ── */
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── Responsive ── */
  @media (max-width: 800px) {
    .auth-left  { display: none; }
    .auth-right { padding: 32px 20px; }
    .form-row   { flex-direction: column; gap: 18px; }
  }
  @media (max-width: 480px) {
    .auth-card-title { font-size: 28px; }
    .auth-right      { padding: 24px 16px; }
  }
`;

/* ─────────────────────────────────────────────────────────────
   ICONS
───────────────────────────────────────────────────────────── */
const IconMail   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>;
const IconLock   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
const IconUser   = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>;
const IconPhone  = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12 19.79 19.79 0 0 1 1.08 3.39 2 2 0 0 1 3.05 1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 21 16z"/></svg>;
const IconEye    = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>;
const IconEyeOff = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-10-7-10-7a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;
const IconGoogle = () => <svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>;
const IconGithub = () => <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>;

/* ─────────────────────────────────────────────────────────────
   PASSWORD STRENGTH
───────────────────────────────────────────────────────────── */
function getStrength(pw) {
  let s = 0;
  if (pw.length >= 6)  s++;
  if (pw.length >= 10) s++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const strengthLabels  = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const strengthClasses = ['', 's1', 's2', 's3', 's4'];

function PasswordStrength({ password }) {
  const s = password ? getStrength(password) : 0;
  return (
    <div>
      <div className="strength-bar">
        {[1,2,3,4].map(i => (
          <div key={i} className={`strength-seg ${i <= s ? strengthClasses[s] : ''}`} />
        ))}
      </div>
      {password && <div className="strength-label">{strengthLabels[s]}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   SHARED SMALL COMPONENTS
───────────────────────────────────────────────────────────── */
function Checkbox({ checked, onChange, label }) {
  return (
    <label className="checkbox-label" onClick={() => onChange(!checked)}>
      <div className={`custom-check ${checked ? 'checked' : ''}`} />
      <span>{label}</span>
    </label>
  );
}

function Field({ label, icon, type = 'text', placeholder, value, onChange, error, rightEl }) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div className="input-wrap">
        <span className="input-icon">{icon}</span>
        <input
          type={type} placeholder={placeholder}
          value={value} onChange={e => onChange(e.target.value)}
          className={error ? 'has-error' : ''}
        />
        {rightEl}
      </div>
      {error && <div className="field-error">{error}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   LOGIN FORM
───────────────────────────────────────────────────────────── */
function LoginForm({ onSuccess, onSwitch }) {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});

  const validate = () => {
    const e = {};
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Minimum 6 characters';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handle = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authAPI.login({ email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data));
      // Role-based redirect
      if (res.data.role === 'admin') {
        window.location.href = '/admin';
      } else if (res.data.role === 'lawyer') {
        window.location.href = '/lawyer-dashboard';
      } else {
        window.location.href = '/home';
      }
    } catch (err) {
      setErrors({ email: err?.message || err?.response?.data?.message || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <Field label="Email address" icon={<IconMail />} type="email"
        placeholder="you@example.com" value={email} onChange={setEmail} error={errors.email} />
      <Field label="Password" icon={<IconLock />} type={showPw ? 'text' : 'password'}
        placeholder="Your password" value={password} onChange={setPassword} error={errors.password}
        rightEl={
          <button className="toggle-btn" type="button" onClick={() => setShowPw(!showPw)}>
            {showPw ? <IconEyeOff /> : <IconEye />}
          </button>
        }
      />
      <div className="form-opts">
        <Checkbox checked={remember} onChange={setRemember} label="Remember me" />
        <a href="#" className="forgot-link" onClick={e => e.preventDefault()}>Forgot password?</a>
      </div>
      <button className="btn-submit" type="button" onClick={handle} disabled={loading}>
        {loading ? <><span className="btn-spinner" />Signing in…</> : 'Sign In →'}
      </button>
      <div className="divider"><div className="divider-line" /><span>or continue with</span><div className="divider-line" /></div>
      <div className="social-row">
        <button className="btn-social"><IconGoogle /><span>Google</span></button>
        <button className="btn-social"><IconGithub /><span>GitHub</span></button>
      </div>
      <div className="auth-footer">
        Don't have an account?{' '}
        <a href="#" onClick={e => { e.preventDefault(); onSwitch('register'); }}>Create one</a>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   REGISTER FORM
───────────────────────────────────────────────────────────── */
function RegisterForm({ onSuccess, onSwitch }) {
  const [first, setFirst]       = useState('');
  const [last, setLast]         = useState('');
  const [email, setEmail]       = useState('');
  const [phone, setPhone]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [showCf, setShowCf]     = useState(false);
  const [agreed, setAgreed]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});

  const validate = () => {
    const e = {};
    if (!first.trim()) e.first = 'Required';
    if (!last.trim())  e.last  = 'Required';
    if (!email) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Enter a valid email';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Minimum 6 characters';
    if (!confirm) e.confirm = 'Please confirm your password';
    else if (confirm !== password) e.confirm = 'Passwords do not match';
    if (!agreed) e.terms = 'You must agree to the terms';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handle = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const fullName = `${first.trim()} ${last.trim()}`;
      const res = await authAPI.register({
        name: fullName,
        email,
        phone,
        password,
        role: "client"
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data));
      window.location.href = '/home';
    } catch (err) {
      setErrors({ email: err?.message || err?.response?.data?.message || 'Registration failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <div className="form-row">
        <Field label="First name" icon={<IconUser />} placeholder="John" value={first} onChange={setFirst} error={errors.first} />
        <Field label="Last name"  icon={<IconUser />} placeholder="Doe"  value={last}  onChange={setLast}  error={errors.last}  />
      </div>
      <Field label="Email address" icon={<IconMail />} type="email"
        placeholder="you@example.com" value={email} onChange={setEmail} error={errors.email} />
      <Field label="Phone (optional)" icon={<IconPhone />} type="tel"
        placeholder="+92 300 000 0000" value={phone} onChange={setPhone} />
      <div className="field">
        <label>Password</label>
        <div className="input-wrap">
          <span className="input-icon"><IconLock /></span>
          <input type={showPw ? 'text' : 'password'} placeholder="Create a password"
            value={password} onChange={e => setPassword(e.target.value)}
            className={errors.password ? 'has-error' : ''} />
          <button className="toggle-btn" type="button" onClick={() => setShowPw(!showPw)}>
            {showPw ? <IconEyeOff /> : <IconEye />}
          </button>
        </div>
        {errors.password && <div className="field-error">{errors.password}</div>}
        {password && <PasswordStrength password={password} />}
      </div>
      <Field label="Confirm password" icon={<IconLock />} type={showCf ? 'text' : 'password'}
        placeholder="Re-enter password" value={confirm} onChange={setConfirm} error={errors.confirm}
        rightEl={
          <button className="toggle-btn" type="button" onClick={() => setShowCf(!showCf)}>
            {showCf ? <IconEyeOff /> : <IconEye />}
          </button>
        }
      />
      <div>
        <Checkbox checked={agreed} onChange={setAgreed}
          label={<>I agree to the{' '}
            <a href="#" style={{ color: 'rgba(124,107,255,0.7)', textDecoration: 'none' }}>Terms</a>
            {' '}and{' '}
            <a href="#" style={{ color: 'rgba(124,107,255,0.7)', textDecoration: 'none' }}>Privacy Policy</a>
          </>}
        />
        {errors.terms && <div className="field-error" style={{ marginTop: 6 }}>{errors.terms}</div>}
      </div>
      <button className="btn-submit" type="button" onClick={handle} disabled={loading}>
        {loading ? <><span className="btn-spinner" />Creating account…</> : 'Create Account →'}
      </button>
      <div className="divider"><div className="divider-line" /><span>or sign up with</span><div className="divider-line" /></div>
      <div className="social-row">
        <button className="btn-social"><IconGoogle /><span>Google</span></button>
        <button className="btn-social"><IconGithub /><span>GitHub</span></button>
      </div>
      <div className="auth-footer">
        Already have an account?{' '}
        <a href="#" onClick={e => { e.preventDefault(); onSwitch('login'); }}>Sign in</a>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   ROOT
   
   useLocation() detects which navbar button was clicked:
     /login    → Sign In tab  (default)
     /register → Create Account tab
   
   Switching tabs also updates the browser URL so the back
   button and deep-links work correctly.
───────────────────────────────────────────────────────────── */
export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();

  // ── Derive active tab from current URL path ──────────────────────────────
  const tabFromPath = location.pathname === '/register' ? 'register' : 'login';
  const [tab, setTab] = useState(tabFromPath);

  // Keep tab in sync if the user navigates via browser back/forward
  useEffect(() => {
    setTab(location.pathname === '/register' ? 'register' : 'login');
  }, [location.pathname]);

  // ── Switching tabs updates the URL (so browser history works) ────────────
  const handleSwitch = (nextTab) => {
    setTab(nextTab);
    navigate(nextTab === 'register' ? '/register' : '/login', { replace: true });
  };

  // ── After successful auth → go to Home ───────────────────────────────────
  const handleSuccess = () => navigate('/');

  const titles = {
    login:    ['Welcome back',  'Sign in to your account'],
    register: ['Get started',   'Create your free account today'],
  };

  return (
    <>
      <style>{styles}</style>
      <div className="auth-root">

        {/* ── Left panel ── */}
        <div className="auth-left">
          <div className="auth-left-bg" />
          <div className="auth-left-grid" />
          <div className="auth-left-glow glow-1" />
          <div className="auth-left-glow glow-2" />
          <div className="auth-left-glow glow-3" />

          <div className="auth-brand">
            <div className="auth-logo">
              {/* Balance scale icon inline — matches your FaBalanceScale in the navbar */}
              <div className="logo-mark">
                <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 18, height: 18 }}>
                  <path d="M12 2a1 1 0 0 1 1 1v1.07A8.001 8.001 0 0 1 19.93 10H21a1 1 0 0 1 0 2h-1.07A8.001 8.001 0 0 1 13 18.93V20h1a1 1 0 0 1 0 2H10a1 1 0 0 1 0-2h1v-1.07A8.001 8.001 0 0 1 4.07 12H3a1 1 0 0 1 0-2h1.07A8.001 8.001 0 0 1 11 4.07V3a1 1 0 0 1 1-1z"/>
                </svg>
              </div>
              <div className="logo-name">Lawyers Hub</div>
            </div>
          </div>

          <div className="auth-left-body">
            <div className="auth-tagline">
              Find the right<br />lawyer <em>instantly.</em>
            </div>
            <div className="auth-desc">
              Connect with 1,200+ verified attorneys across every practice area.
              Expert legal help — fast, reliable, and fully transparent.
            </div>
          </div>

          <div className="auth-left-features">
            {[
              ['dot-purple', '1,200+ verified expert lawyers'],
              ['dot-teal',   '98% client satisfaction rate'],
              ['dot-pink',   'Free first consultation'],
            ].map(([dot, text]) => (
              <div className="feature-pill" key={text}>
                <div className={`feature-dot ${dot}`} />
                <div className="feature-text">{text}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Right panel ── */}
        <div className="auth-right">
          {/*
            key={tab} re-mounts the card with the fadeUp animation
            every time the user switches between Sign In / Register
          */}
          <div className="auth-card" key={tab}>
            <div className="auth-card-title">{titles[tab][0]}</div>
            <div className="auth-card-sub">{titles[tab][1]}</div>

            <div className="auth-tabs">
              <button
                className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
                onClick={() => handleSwitch('login')}
              >
                Sign In
              </button>
              <button
                className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
                onClick={() => handleSwitch('register')}
              >
                Create Account
              </button>
            </div>

            {tab === 'login'
              ? <LoginForm    onSuccess={handleSuccess} onSwitch={handleSwitch} />
              : <RegisterForm onSuccess={handleSuccess} onSwitch={handleSwitch} />
            }
          </div>
        </div>

      </div>
    </>
  );
}