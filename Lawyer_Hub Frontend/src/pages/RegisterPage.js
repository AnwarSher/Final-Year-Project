// src/pages/RegisterPage.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaBalanceScale, FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash,
  // eslint-disable-next-line no-unused-vars
  FaPhone, FaBriefcase, FaShieldAlt, FaGavel, FaUserTie,
  FaArrowRight, FaArrowLeft, FaCheck, FaSignInAlt,
  FaImage, FaDollarSign, FaRegClock, FaFileAlt,
} from "react-icons/fa";
import { authAPI } from "../services/api";

const VALIDATORS = {
  firstName:       (v) => v.trim().length >= 2 ? "" : "At least 2 characters required",
  lastName:        (v) => v.trim().length >= 2 ? "" : "At least 2 characters required",
  email:           (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email address",
  phone:           (v) => !v || /^[+\d\s\-()]{7,15}$/.test(v) ? "" : "Enter a valid phone number",
  password:        (v) => v.length >= 8 ? "" : "Minimum 8 characters",
  confirmPassword: (v, form) => v === form.password ? "" : "Passwords do not match",
  role:            (v) => v ? "" : "Please select your role",
  city:            (v) => v ? "" : "Please select your city",
  terms:           (v) => v ? "" : "You must accept the terms",
};
const validateField = (name, value, form) => VALIDATORS[name] ? VALIDATORS[name](value, form) : "";
const validateStep = (step, form) => {
  const fields = { 1:["role"], 2:["firstName","lastName","email","phone"], 3:["password","confirmPassword"], 4:["city","terms"] }[step] ?? [];
  const errs = {};
  fields.forEach((f) => { const msg = validateField(f, form[f], form); if (msg) errs[f] = msg; });
  return errs;
};
const getStrength = (pwd) => {
  if (!pwd) return { score: 0, label: "", color: "transparent" };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return { score, ...[ {label:"Too short",color:"#e74c3c"},{label:"Weak",color:"#e67e22"},{label:"Fair",color:"#f1c40f"},{label:"Good",color:"#2ecc71"},{label:"Strong",color:"#1abc9c"} ][score] };
};
const CITIES = ["Islamabad","Karachi","Lahore","Peshawar","Quetta","Multan","Faisalabad","Rawalpindi","Gujranwala"];
const PRACTICE_AREAS = ["Criminal Defense","Family & Divorce","Corporate Law","Immigration","Real Estate","Civil Litigation","IP Law","Personal Injury","Tax Law","Banking Law","Environmental Law","Labor Law","Constitutional Law","Administrative Law","Contract Law"];
const V_GOLD = "#c9a35b";
const ROLES = [
  { value:"client", label:"Client", sub:"I'm looking for legal help", Icon:FaUser, color:V_GOLD,
    features:["Browse 500+ verified lawyers","Book consultations instantly","Secure case management","24/7 legal support access"] },
  { value:"lawyer", label:"Lawyer", sub:"I'm offering legal services", Icon:FaGavel, color:"#4fc3f7",
    features:["Create a professional profile","Receive client inquiries","Manage your case pipeline","Grow your legal practice"] },
];

const RegisterPage = ({ onRegister }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ firstName:"", lastName:"", email:"", phone:"", password:"", confirmPassword:"", role:"", city:"", terms:false, newsletter:false, area:"", exp:"", fee:"", bio:"", photo:"" });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [showCfm, setShowCfm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [mousePosition, setMousePosition] = useState({ x:0, y:0 });
  const [particles, setParticles] = useState([]);

  useEffect(() => { window.scrollTo({ top:0, behavior:"smooth" }); }, [step]);
  useEffect(() => {
    const h = (e) => setMousePosition({ x:e.clientX, y:e.clientY });
    window.addEventListener("mousemove", h);
    return () => window.removeEventListener("mousemove", h);
  }, []);
  useEffect(() => {
    setParticles(Array.from({ length:20 }, (_,i) => ({ id:i, x:Math.random()*100, y:Math.random()*100, size:Math.random()*4+2, speed:Math.random()*20+10, delay:Math.random()*5 })));
  }, []);
  useEffect(() => { if (errorMessage) { const t = setTimeout(() => setErrorMessage(""), 5000); return () => clearTimeout(t); } }, [errorMessage]);

  const strength = getStrength(form.password);
  const selectedRole = ROLES.find((r) => r.value === form.role);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;
    setForm((f) => ({ ...f, [name]:val }));
    if (touched[name]) setErrors((err) => ({ ...err, [name]:validateField(name, val, { ...form, [name]:val }) }));
    if (errorMessage) setErrorMessage("");
  };
  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((t) => ({ ...t, [name]:true }));
    setErrors((err) => ({ ...err, [name]:validateField(name, value, form) }));
  };
  const handleRoleSelect = (roleValue) => {
    setForm((f) => ({ ...f, role:roleValue }));
    setErrors((err) => ({ ...err, role:"" }));
    setTouched((t) => ({ ...t, role:true }));
  };
  const goNext = () => {
    const errs = validateStep(step, form);
    if (Object.keys(errs).length) { setErrors(errs); setTouched((t) => ({ ...t, ...Object.fromEntries(Object.keys(errs).map((f) => [f,true])) })); setErrorMessage("Please fix the errors before continuing"); return; }
    setStep((s) => s + 1); setErrorMessage("");
  };
  const goBack = () => setStep((s) => s - 1);

  const handleSubmit = async () => {
    const errs = validateStep(4, form);
    if (Object.keys(errs).length) { setErrors(errs); setTouched((t) => ({ ...t, ...Object.fromEntries(Object.keys(errs).map((f) => [f,true])) })); setErrorMessage("Please complete all required fields"); return; }
    setLoading(true); setErrorMessage("");
    try {
      const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`;
      const userData = { name:fullName, email:form.email.toLowerCase().trim(), phone:form.phone||"", password:form.password, role:form.role, city:form.city, terms:form.terms, newsletter:form.newsletter, area:form.area||"", exp:form.exp?Number(form.exp):undefined, fee:form.fee?Number(form.fee):undefined, bio:form.bio||"", photo:form.photo||"" };
      const response = await authAPI.register(userData);
      if (response.data && response.data.token) {
        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data));
        setSuccess(true);
        if (onRegister) onRegister({ name:fullName, email:form.email, role:form.role, id:response.data._id });
        const redirectTo = response.data.role === "admin"
          ? "/admin"
          : response.data.role === "lawyer"
            ? "/lawyer-dashboard"
            : "/home";
        setTimeout(() => navigate(redirectTo), 2000);
      }
    } catch (error) {
      let msg = "Registration failed. Please try again.";
      if (error.response?.data?.message) msg = error.response.data.message;
      else if (error.message) msg = error.message;
      if (msg.toLowerCase().includes("email already exists")) { setErrors((p) => ({ ...p, email:"Email already registered." })); setTouched((p) => ({ ...p, email:true })); msg = "This email is already registered."; }
      if (Array.isArray(error.response?.data?.errors)) msg = error.response.data.errors.join(", ");
      setErrorMessage(msg);
    } finally { setLoading(false); }
  };

  const STEP_LABELS = ["Your Role","Personal Info","Security","Final Step"];
  const V = { navy:"#0b1a2e", navyMid:"#102035", surface:"#0e2040", border:"#1e3a5f", gold:V_GOLD, goldLight:"#e8c47a", text:"#e8edf2", muted:"#6b8aa8", error:"#e05c5c" };

  if (success) return (
    <div style={S.page}><style>{css(V,V_GOLD)}</style>
      <div className="animated-bg"><div className="gradient-orb orb-1"/><div className="gradient-orb orb-2"/><div className="gradient-orb orb-3"/></div>
      <div style={S.successCard} className="success-card">
        <div style={{ ...S.successIcon, background:`linear-gradient(135deg,${selectedRole?.color??V_GOLD},#e8c47a)` }} className="success-icon-pulse">
          {selectedRole ? <selectedRole.Icon/> : <FaCheck/>}
        </div>
        <h2 style={S.successTitle}>Account Created!</h2>
        <p style={S.successSub}>Welcome to <strong>Lawyers Hub</strong>, {form.firstName}.<br/>Registered as <strong style={{color:selectedRole?.color??V_GOLD}}>{selectedRole?.label}</strong>.{form.role === "lawyer" && <><br/>Your profile is pending admin approval before it appears on the home page.</>}</p>
        <div style={S.successBar}><div style={S.successBarFill} className="register-success-bar"/></div>
      </div>
    </div>
  );

  return (
    <div style={S.page}><style>{css(V,V_GOLD)}</style>
      <div className="animated-bg">
        <div className="gradient-orb orb-1"/><div className="gradient-orb orb-2"/><div className="gradient-orb orb-3"/>
        <div className="grid-overlay"/>
        <div className="particle-network">
          {particles.map((p) => <div key={p.id} className="particle" style={{ left:`${p.x}%`, top:`${p.y}%`, width:`${p.size}px`, height:`${p.size}px`, animation:`float ${p.speed}s infinite ease-in-out ${p.delay}s` }}/>)}
        </div>
      </div>
      <div className="light-follow" style={{ left:mousePosition.x, top:mousePosition.y }}/>

      {/* Left Panel */}
      <aside style={S.panel} className="decorative-panel slide-in-left">
        <div style={{ position:"relative", zIndex:1 }}>
          <div style={S.panelLogo} className="logo-spin"><FaBalanceScale/></div>
          <h2 style={S.panelTitle}>Lawyers Hub</h2>
          <p style={{ margin:"0 0 36px", color:V.muted, fontSize:14 }} className="fade-in-delay">Pakistan's premier legal marketplace</p>
          <ul style={{ listStyle:"none", padding:0, margin:0 }}>
            {["Connect with 500+ verified lawyers","Secure end-to-end consultations","Trusted by 50,000+ clients","All major practice areas covered"].map((f) => (
              <li key={f} style={{ display:"flex", alignItems:"center", gap:12, color:V.muted, fontSize:14, marginBottom:16 }} className="panel-feature">
                <span style={{ width:22, height:22, borderRadius:"50%", flexShrink:0, background:"rgba(201,163,91,0.15)", border:`1px solid ${V_GOLD}`, display:"flex", alignItems:"center", justifyContent:"center", color:V_GOLD, fontSize:10 }}><FaCheck/></span>
                {f}
              </li>
            ))}
          </ul>
          {selectedRole && step > 1 && (
            <div style={{ marginTop:32, padding:"14px 16px", borderRadius:12, background:`linear-gradient(135deg,${selectedRole.color}18,${selectedRole.color}08)`, border:`1px solid ${selectedRole.color}44`, display:"flex", alignItems:"center", gap:12 }} className="register-step-enter">
              <div style={{ width:36, height:36, borderRadius:9, flexShrink:0, background:`linear-gradient(135deg,${selectedRole.color},${selectedRole.color}cc)`, display:"flex", alignItems:"center", justifyContent:"center", color:V.navy, fontSize:15 }}><selectedRole.Icon/></div>
              <div>
                <div style={{ color:selectedRole.color, fontWeight:700, fontSize:13, fontFamily:"sans-serif" }}>Joining as {selectedRole.label}</div>
                <div style={{ color:V.muted, fontSize:11, fontFamily:"sans-serif", marginTop:2 }}>{selectedRole.sub}</div>
              </div>
              <div style={{ marginLeft:"auto", width:20, height:20, borderRadius:"50%", background:selectedRole.color, display:"flex", alignItems:"center", justifyContent:"center", color:V.navy, fontSize:9 }}><FaCheck/></div>
            </div>
          )}
        </div>
        <div style={{ position:"absolute", bottom:-100, left:-100, width:400, height:400, borderRadius:"50%", background:"radial-gradient(circle,rgba(201,163,91,0.08) 0%,transparent 70%)", pointerEvents:"none", animation:"pulseGlow 8s infinite ease-in-out" }}/>
      </aside>

      {/* Form Side */}
      <main style={S.formSide}>
        <div style={S.formCard} className="form-card slide-in-right">

          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28, flexWrap:"wrap", gap:8 }}>
            <Link to="/" style={{ display:"inline-flex", alignItems:"center", gap:6, color:V.muted, fontSize:13, textDecoration:"none" }} className="hover-slide"><FaArrowLeft/> Back to Home</Link>
            <span style={{ color:V.muted, fontSize:13 }}>Already registered? <Link to="/login" style={{ color:V_GOLD, fontWeight:600, textDecoration:"none", display:"inline-flex", alignItems:"center", gap:4 }} className="hover-glow"><FaSignInAlt/> Sign In</Link></span>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:28 }}>
            <div style={{ width:48, height:48, borderRadius:12, flexShrink:0, background:"rgba(201,163,91,0.1)", border:"1px solid rgba(201,163,91,0.3)", display:"flex", alignItems:"center", justifyContent:"center", color:V_GOLD, fontSize:20 }} className="icon-pulse"><FaShieldAlt/></div>
            <div>
              <h1 style={{ margin:"0 0 4px", color:V.text, fontSize:22, fontWeight:700 }}>Create Account</h1>
              <p style={{ margin:0, color:V.muted, fontSize:13 }}>
                {step===1&&"Choose how you'd like to join Lawyers Hub"}
                {step===2&&"Tell us a bit about yourself"}
                {step===3&&"Set a strong password for your account"}
                {step===4&&"Almost done — pick your city & agree to terms"}
              </p>
            </div>
          </div>

          {errorMessage && (
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 16px", borderRadius:10, marginBottom:20, background:"rgba(224,92,92,0.15)", border:`1px solid ${V.error}`, color:V.error, fontSize:14, fontFamily:"sans-serif" }} className="slide-down">
              <span>⚠️ {errorMessage}</span>
              <button onClick={() => setErrorMessage("")} style={{ background:"none", border:"none", color:V.error, fontSize:20, cursor:"pointer", padding:"0 4px", fontWeight:"bold" }}>×</button>
            </div>
          )}

          {/* Step Indicator */}
          <div style={{ display:"flex", alignItems:"center", marginBottom:32 }}>
            {STEP_LABELS.map((label, i) => {
              const s=i+1, done=step>s, current=step===s;
              return (
                <div key={s} style={{ display:"flex", alignItems:"center", gap:6, flex:1, minWidth:0 }}>
                  <div style={{ width:28, height:28, borderRadius:"50%", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, fontFamily:"sans-serif", transition:"all 0.3s", background:done?"var(--gold)":current?"var(--navy)":"var(--border)", border:`2px solid ${done||current?"var(--gold)":"var(--border)"}`, color:done?"var(--navy)":current?"var(--gold)":"var(--muted)" }} className={`step-dot ${done?"step-done":""} ${current?"step-current":""}`}>
                    {done?<FaCheck className="check-bounce"/>:s}
                  </div>
                  <span style={{ fontSize:10, letterSpacing:"0.04em", whiteSpace:"nowrap", fontFamily:"sans-serif", color:current?"var(--gold)":done?"var(--text)":"var(--muted)", fontWeight:current?600:400 }}>{label}</span>
                  {s<4&&<div style={{ flex:1, height:2, borderRadius:1, transition:"all 0.3s", minWidth:8, background:step>s?"var(--gold)":"var(--border)" }}/>}
                </div>
              );
            })}
          </div>

          {/* ─── STEP 1: ROLE SELECTION ─── */}
          {step===1&&(
            <div className="register-step-enter" style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <p style={{ textAlign:"center", color:V.muted, fontSize:14, fontFamily:"sans-serif", lineHeight:1.5, margin:0 }}>
                Select the account type that best describes you.
              </p>
              <div className="hero-role-grid">
                {ROLES.map(({ value, label, sub, Icon, color, features }) => {
                  const selected = form.role===value;
                  return (
                    <button key={value} type="button" onClick={() => handleRoleSelect(value)}
                      style={{ display:"flex", flexDirection:"column", padding:"22px 20px", borderRadius:16, cursor:"pointer", transition:"all 0.3s ease", textAlign:"left", width:"100%", border:`2px solid ${selected?color:V.border}`, background:selected?`linear-gradient(160deg,${color}1a 0%,${color}06 100%)`:"rgba(255,255,255,0.025)", boxShadow:selected?`0 0 0 3px ${color}28,0 16px 48px ${color}20`:"0 4px 20px rgba(0,0,0,0.2)" }}
                      className={`hero-role-card${selected?" hero-role-selected":""}`} aria-pressed={selected}>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
                        <div style={{ width:52, height:52, borderRadius:13, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, transition:"all 0.3s", background:selected?`linear-gradient(135deg,${color},${color}bb)`:`${color}18`, color:selected?V.navy:color, boxShadow:selected?`0 6px 20px ${color}44`:"none" }}><Icon/></div>
                        <div style={{ width:26, height:26, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", background:selected?color:"transparent", border:`2px solid ${selected?color:V.border}`, color:selected?V.navy:V.muted, fontSize:11, fontWeight:700, transition:"all 0.25s", boxShadow:selected?`0 2px 10px ${color}55`:"none" }} className={selected?"check-bounce":""}>{selected?<FaCheck/>:""}</div>
                      </div>
                      <div style={{ marginBottom:16 }}>
                        <div style={{ color:selected?color:V.text, fontWeight:800, fontSize:18, fontFamily:"sans-serif", marginBottom:5 }}>{label}</div>
                        <div style={{ color:V.muted, fontSize:13, fontFamily:"sans-serif", lineHeight:1.4 }}>{sub}</div>
                      </div>
                      <ul style={{ listStyle:"none", padding:0, margin:0, display:"flex", flexDirection:"column", gap:8 }}>
                        {features.map((feat) => (
                          <li key={feat} style={{ display:"flex", alignItems:"center", gap:8 }}>
                            <span style={{ width:16, height:16, borderRadius:"50%", flexShrink:0, background:selected?`${color}22`:"rgba(255,255,255,0.04)", border:`1px solid ${selected?color:V.border}`, display:"flex", alignItems:"center", justifyContent:"center", color:selected?color:V.muted, fontSize:8, transition:"all 0.25s" }}><FaCheck/></span>
                            <span style={{ color:selected?V.text:V.muted, fontSize:12, fontFamily:"sans-serif", transition:"color 0.25s" }}>{feat}</span>
                          </li>
                        ))}
                      </ul>
                      <div style={{ marginTop:20, padding:"10px 0 0", borderTop:`1px solid ${selected?color+"33":V.border}`, display:"flex", alignItems:"center", justifyContent:"center", gap:6, color:selected?color:V.muted, fontSize:13, fontWeight:600, fontFamily:"sans-serif", transition:"all 0.25s" }}>
                        {selected?<><FaCheck style={{fontSize:11}}/> Selected</>:<>Select {label} <FaArrowRight style={{fontSize:10}}/></>}
                      </div>
                    </button>
                  );
                })}
              </div>
              {errors.role&&touched.role&&<p style={{ margin:"4px 0 0", color:V.error, fontSize:13, fontFamily:"sans-serif", textAlign:"center" }} className="error-message slide-down">{errors.role}</p>}
              <button type="button" onClick={goNext} disabled={!form.role}
                style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, padding:"14px 24px", borderRadius:10, border:"none", cursor:form.role?"pointer":"not-allowed", background:form.role&&selectedRole?`linear-gradient(135deg,${selectedRole.color},${selectedRole.color}cc)`:`linear-gradient(135deg,${V_GOLD},#e8c47a)`, color:V.navy, fontSize:15, fontWeight:700, fontFamily:"sans-serif", boxShadow:form.role&&selectedRole?`0 6px 20px ${selectedRole.color}44`:"0 6px 20px rgba(201,163,91,0.3)", transition:"all 0.2s", opacity:form.role?1:0.5 }}
                className="register-btn-hover">
                Continue as {selectedRole?selectedRole.label:"…"} <FaArrowRight className="arrow-bounce"/>
              </button>
            </div>
          )}

          {/* ─── STEP 2: PERSONAL INFO ─── */}
          {step===2&&(
            <div className="register-step-enter" style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                <Field label="First Name" icon={FaUser} error={errors.firstName} required><input name="firstName" value={form.firstName} onChange={handleChange} onBlur={handleBlur} placeholder="Ali" style={fi(errors.firstName,V)} className="form-input"/></Field>
                <Field label="Last Name" icon={FaUser} error={errors.lastName} required><input name="lastName" value={form.lastName} onChange={handleChange} onBlur={handleBlur} placeholder="Khan" style={fi(errors.lastName,V)} className="form-input"/></Field>
              </div>
              <Field label="Email Address" icon={FaEnvelope} error={errors.email} required><input name="email" type="email" value={form.email} onChange={handleChange} onBlur={handleBlur} placeholder="ali@example.com" style={fi(errors.email,V)} className="form-input"/></Field>
              <Field label="Phone Number" icon={FaPhone} error={errors.phone} hint="Optional"><input name="phone" type="tel" value={form.phone} onChange={handleChange} onBlur={handleBlur} placeholder="+92 300 0000000" style={fi(errors.phone,V)} className="form-input"/></Field>
              <StepActions onBack={goBack} onNext={goNext} V={V} V_GOLD={V_GOLD}/>
            </div>
          )}

          {/* ─── STEP 3: PASSWORD ─── */}
          {step===3&&(
            <div className="register-step-enter" style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <Field label="Password" icon={FaLock} error={errors.password} required>
                <div style={{ position:"relative" }}>
                  <input name="password" type={showPwd?"text":"password"} value={form.password} onChange={handleChange} onBlur={handleBlur} placeholder="Min. 8 characters" style={{ ...fi(errors.password,V), paddingRight:44 }} className="form-input"/>
                  <button type="button" style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:V.muted, fontSize:15, padding:4 }} onClick={() => setShowPwd((p)=>!p)} className="eye-button">{showPwd?<FaEyeSlash/>:<FaEye/>}</button>
                </div>
                {form.password&&<div style={{ display:"flex", alignItems:"center", gap:8, marginTop:6 }}><div style={{ display:"flex", gap:4, flex:1 }}>{[1,2,3,4].map((i)=><div key={i} style={{ height:3, flex:1, borderRadius:2, transition:"all 0.3s", background:i<=strength.score?strength.color:"var(--border)" }} className={`strength-bar strength-bar-${i}`}/>)}</div><span style={{ fontSize:11, fontWeight:600, fontFamily:"sans-serif", minWidth:48, color:strength.color }}>{strength.label}</span></div>}
              </Field>
              <Field label="Confirm Password" icon={FaLock} error={errors.confirmPassword} required>
                <div style={{ position:"relative" }}>
                  <input name="confirmPassword" type={showCfm?"text":"password"} value={form.confirmPassword} onChange={handleChange} onBlur={handleBlur} placeholder="Repeat your password" style={{ ...fi(errors.confirmPassword,V), paddingRight:44 }} className="form-input"/>
                  <button type="button" style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:V.muted, fontSize:15, padding:4 }} onClick={() => setShowCfm((p)=>!p)} className="eye-button">{showCfm?<FaEyeSlash/>:<FaEye/>}</button>
                </div>
              </Field>
              <StepActions onBack={goBack} onNext={goNext} V={V} V_GOLD={V_GOLD}/>
            </div>
          )}

          {/* ─── STEP 4: CITY + EXTRAS + TERMS ─── */}
          {step===4&&(
            <div className="register-step-enter" style={{ display:"flex", flexDirection:"column", gap:20 }}>
              <Field label="Your City" icon={FaBriefcase} error={errors.city} required>
                <select name="city" value={form.city} onChange={handleChange} onBlur={handleBlur} style={{ ...fi(errors.city,V), appearance:"auto", cursor:"pointer" }} className="form-select">
                  <option value="">— Select your city —</option>
                  {CITIES.map((c)=><option key={c} value={c.toLowerCase()}>{c}</option>)}
                </select>
              </Field>
              {form.role==="lawyer"&&(
                <div style={{ background:"rgba(79,195,247,0.06)", border:"1px solid rgba(79,195,247,0.2)", borderRadius:12, padding:"18px 16px", display:"flex", flexDirection:"column", gap:16 }} className="register-step-enter">
                  <p style={{ margin:0, color:"#4fc3f7", fontSize:12, fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase", fontFamily:"sans-serif" }}>⚖️ &nbsp;Lawyer Profile Details</p>
                  <Field label="Practice Area" icon={FaBriefcase} error={errors.area}>
                    <select name="area" value={form.area} onChange={handleChange} onBlur={handleBlur} style={{ ...fi(errors.area,V), appearance:"auto", cursor:"pointer" }} className="form-select">
                      <option value="">— Select practice area —</option>
                      {PRACTICE_AREAS.map((a)=><option key={a} value={a}>{a}</option>)}
                    </select>
                  </Field>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                    <Field label="Experience (years)" icon={FaRegClock} error={errors.exp}><input name="exp" type="number" min="0" max="60" value={form.exp} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. 5" style={fi(errors.exp,V)} className="form-input"/></Field>
                    <Field label="Consultation Fee (PKR)" icon={FaDollarSign} error={errors.fee}><input name="fee" type="number" min="0" value={form.fee} onChange={handleChange} onBlur={handleBlur} placeholder="e.g. 5000" style={fi(errors.fee,V)} className="form-input"/></Field>
                  </div>
                  <Field label="Profile Photo URL" icon={FaImage} error={errors.photo} hint="Optional">
                    <input name="photo" type="url" value={form.photo} onChange={handleChange} onBlur={handleBlur} placeholder="https://example.com/photo.jpg" style={fi(errors.photo,V)} className="form-input"/>
                    {form.photo&&<div style={{ display:"flex", alignItems:"center", gap:10, marginTop:8 }}><img src={form.photo} alt="Preview" onError={(e)=>{e.target.style.display="none"}} style={{ width:40, height:40, borderRadius:"50%", objectFit:"cover", border:"2px solid #4fc3f7" }}/><span style={{ color:V.muted, fontSize:11, fontFamily:"sans-serif" }}>Photo preview</span></div>}
                  </Field>
                  <Field label="Short Bio" icon={FaFileAlt} error={errors.bio} hint="Optional">
                    <textarea name="bio" value={form.bio} onChange={handleChange} onBlur={handleBlur} placeholder="Briefly describe your expertise…" rows={3} style={{ ...fi(errors.bio,V), resize:"vertical", minHeight:80, lineHeight:1.5 }} className="form-input"/>
                  </Field>
                </div>
              )}
              <div style={{ marginTop:8 }}>
                <CheckRow name="terms" checked={form.terms} onChange={handleChange} error={errors.terms} required V={V} V_GOLD={V_GOLD}>
                  I agree to the <a href="/terms" style={{ color:V_GOLD, textDecoration:"none" }} target="_blank" rel="noreferrer" className="hover-underline">Terms of Service</a> and <a href="/privacy" style={{ color:V_GOLD, textDecoration:"none" }} target="_blank" rel="noreferrer" className="hover-underline">Privacy Policy</a>
                </CheckRow>
                <CheckRow name="newsletter" checked={form.newsletter} onChange={handleChange} V={V} V_GOLD={V_GOLD}>Receive legal news & updates via email</CheckRow>
              </div>
              <button type="button" style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, padding:"14px 24px", borderRadius:10, border:"none", cursor:"pointer", background:`linear-gradient(135deg,${V_GOLD},#e8c47a)`, color:V.navy, fontSize:15, fontWeight:700, fontFamily:"sans-serif", flex:1, boxShadow:"0 6px 20px rgba(201,163,91,0.3)", transition:"all 0.2s", opacity:loading?0.7:1 }} onClick={handleSubmit} disabled={loading} className="register-btn-hover submit-button">
                {loading?<span style={{ width:18, height:18, borderRadius:"50%", border:"3px solid rgba(11,26,46,0.3)", borderTopColor:V.navy, display:"inline-block" }} className="register-spinner"/>:<>Create My Account <FaArrowRight className="arrow-bounce"/></>}
              </button>
              <button type="button" style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6, padding:"14px 20px", borderRadius:10, cursor:"pointer", background:"transparent", border:`1.5px solid ${V.border}`, color:V.muted, fontSize:14, fontFamily:"sans-serif", transition:"all 0.2s" }} onClick={goBack} className="back-button"><FaArrowLeft/> Back</button>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

const Field = ({ label, icon:Icon, error, hint, required, children }) => {
  const V_GOLD = "#c9a35b";
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
      <label style={{ display:"flex", alignItems:"center", color:"#6b8aa8", fontSize:12, fontWeight:600, letterSpacing:"0.08em", textTransform:"uppercase", fontFamily:"sans-serif" }}>
        <Icon style={{ color:"var(--gold)", marginRight:6 }} aria-hidden="true"/>
        {label}{required&&<span style={{ color:V_GOLD, marginLeft:2 }}> *</span>}{hint&&<span style={{ color:"#1e3a5f", fontWeight:400, textTransform:"none", letterSpacing:0 }}> ({hint})</span>}
      </label>
      {children}
      {error&&<p style={{ margin:"4px 0 0", color:"#e05c5c", fontSize:12, fontFamily:"sans-serif" }} className="error-message slide-down">{error}</p>}
    </div>
  );
};

const CheckRow = ({ name, checked, onChange, error, required, children, V, V_GOLD }) => (
  <div style={{ marginBottom:12 }}>
    <label style={{ display:"flex", alignItems:"flex-start", gap:10, cursor:"pointer", fontFamily:"sans-serif" }} className="checkbox-label">
      <input type="checkbox" name={name} checked={checked} onChange={onChange} style={{ marginTop:2, accentColor:V_GOLD, cursor:"pointer", flexShrink:0 }}/>
      <span style={{ color:"var(--muted)", fontSize:13, lineHeight:1.5 }}>{children}{required&&<span style={{ color:V_GOLD, marginLeft:2 }}> *</span>}</span>
    </label>
    {error&&<p style={{ margin:"4px 0 0", color:"#e05c5c", fontSize:12, fontFamily:"sans-serif" }} className="error-message slide-down">{error}</p>}
  </div>
);

const StepActions = ({ onBack, onNext, V, V_GOLD }) => (
  <div style={{ display:"flex", gap:12, marginTop:8 }}>
    {onBack&&<button type="button" style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6, padding:"14px 20px", borderRadius:10, cursor:"pointer", background:"transparent", border:`1.5px solid ${V.border}`, color:V.muted, fontSize:14, fontFamily:"sans-serif", transition:"all 0.2s" }} onClick={onBack} className="back-button"><FaArrowLeft/> Back</button>}
    <button type="button" style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, padding:"14px 24px", borderRadius:10, border:"none", cursor:"pointer", background:`linear-gradient(135deg,${V_GOLD},#e8c47a)`, color:"#0b1a2e", fontSize:15, fontWeight:700, fontFamily:"sans-serif", flex:1, boxShadow:"0 6px 20px rgba(201,163,91,0.3)", transition:"all 0.2s" }} onClick={onNext} className="register-btn-hover">Continue <FaArrowRight className="arrow-bounce"/></button>
  </div>
);

const S = {
  page:{ minHeight:"100vh", display:"flex", background:"radial-gradient(ellipse at 0% 0%,#0d2847 0%,#0b1a2e 60%)", fontFamily:"'Georgia','Times New Roman',serif", position:"relative", overflow:"hidden" },
  panel:{ width:360, flexShrink:0, background:"linear-gradient(160deg,#0d2847 0%,#071220 100%)", borderRight:"1px solid #1e3a5f", display:"flex", flexDirection:"column", justifyContent:"center", padding:"60px 40px", position:"relative", overflow:"hidden", zIndex:2 },
  panelLogo:{ width:64, height:64, borderRadius:16, background:"linear-gradient(135deg,#c9a35b,#e8c47a)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, color:"#0b1a2e", marginBottom:20, boxShadow:"0 8px 32px rgba(201,163,91,0.3)" },
  panelTitle:{ margin:"0 0 6px", color:"#e8edf2", fontSize:26, fontWeight:700 },
  formSide:{ flex:1, display:"flex", alignItems:"flex-start", justifyContent:"center", padding:"40px 24px", overflowY:"auto", zIndex:2 },
  formCard:{ width:"100%", maxWidth:580, background:"#102035", border:"1px solid #1e3a5f", borderRadius:20, padding:"36px 40px", boxShadow:"0 24px 80px rgba(0,0,0,0.4)", backdropFilter:"blur(10px)" },
  successCard:{ margin:"auto", textAlign:"center", padding:"60px 40px", background:"#102035", border:"1px solid #1e3a5f", borderRadius:20, maxWidth:440, zIndex:10, backdropFilter:"blur(10px)" },
  successIcon:{ width:72, height:72, borderRadius:"50%", margin:"0 auto 24px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, color:"#0b1a2e", boxShadow:"0 0 40px rgba(201,163,91,0.35)" },
  successTitle:{ margin:"0 0 12px", color:"#e8edf2", fontSize:26, fontWeight:700 },
  successSub:{ margin:"0 0 28px", color:"#6b8aa8", lineHeight:1.7, fontSize:15 },
  successBar:{ height:4, borderRadius:2, background:"#1e3a5f", overflow:"hidden" },
  successBarFill:{ height:"100%", background:"linear-gradient(90deg,#c9a35b,#e8c47a)" },
};

const fi = (err, V) => ({
  width:"100%", padding:"12px 14px", borderRadius:10, outline:"none",
  background:"rgba(255,255,255,0.04)", border:`1.5px solid ${err?V.error:V.border}`,
  color:V.text, fontSize:14, fontFamily:"sans-serif", boxSizing:"border-box", transition:"all 0.2s",
});

const css = (V, V_GOLD) => `
  :root{ --navy:${V.navy};--surface:${V.surface};--border:${V.border};--gold:${V_GOLD};--text:${V.text};--muted:${V.muted}; }
  .animated-bg{position:fixed;top:0;left:0;width:100%;height:100%;overflow:hidden;z-index:1}
  .gradient-orb{position:absolute;border-radius:50%;filter:blur(80px);opacity:0.4;animation:orbFloat 20s infinite ease-in-out}
  .orb-1{width:600px;height:600px;background:radial-gradient(circle,${V_GOLD} 0%,transparent 70%);top:-200px;right:-200px}
  .orb-2{width:500px;height:500px;background:radial-gradient(circle,#1e3a5f 0%,transparent 70%);bottom:-150px;left:-150px;animation-delay:-5s}
  .orb-3{width:400px;height:400px;background:radial-gradient(circle,#c9a35b 0%,transparent 70%);top:50%;left:30%;animation-delay:-10s}
  .grid-overlay{position:absolute;top:0;left:0;width:100%;height:100%;background-image:linear-gradient(rgba(201,163,91,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(201,163,91,0.03) 1px,transparent 1px);background-size:50px 50px;pointer-events:none}
  .particle-network{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none}
  .particle{position:absolute;background:rgba(201,163,91,0.3);border-radius:50%;pointer-events:none}
  .light-follow{position:fixed;width:400px;height:400px;background:radial-gradient(circle,rgba(201,163,91,0.1) 0%,transparent 70%);border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);transition:all 0.1s ease;z-index:1}
  @keyframes orbFloat{0%,100%{transform:translate(0,0) scale(1)}25%{transform:translate(5%,5%) scale(1.1)}50%{transform:translate(-5%,10%) scale(0.9)}75%{transform:translate(-10%,-5%) scale(1.05)}}
  @keyframes float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-20px) rotate(5deg)}}
  @keyframes pulseGlow{0%,100%{opacity:0.08;transform:scale(1)}50%{opacity:0.15;transform:scale(1.2)}}
  @keyframes stepEnter{from{opacity:0;transform:translateX(30px)}to{opacity:1;transform:translateX(0)}}
  @keyframes slideInLeft{from{opacity:0;transform:translateX(-50px)}to{opacity:1;transform:translateX(0)}}
  @keyframes slideInRight{from{opacity:0;transform:translateX(50px)}to{opacity:1;transform:translateX(0)}}
  @keyframes slideUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes slideDown{from{opacity:0;transform:translateY(-20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes successFill{from{width:0%}to{width:100%}}
  @keyframes bounce{0%,100%{transform:translateX(0)}50%{transform:translateX(5px)}}
  @keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
  @keyframes checkBounce{0%,100%{transform:scale(1)}50%{transform:scale(1.2)}}
  @keyframes cardPop{from{opacity:0;transform:translateY(16px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)}}
  .register-step-enter{animation:stepEnter 0.4s ease forwards}
  .slide-in-left{animation:slideInLeft 0.6s ease forwards}
  .slide-in-right{animation:slideInRight 0.6s ease forwards}
  .slide-up{animation:slideUp 0.4s ease forwards}
  .slide-down{animation:slideDown 0.3s ease forwards}
  .fade-in{animation:fadeIn 0.4s ease forwards}
  .fade-in-delay{animation:fadeIn 0.6s ease 0.2s forwards;opacity:0}
  .register-spinner{animation:spin 0.7s linear infinite}
  .register-success-bar{animation:successFill 2s linear forwards}
  .arrow-bounce{animation:bounce 1s infinite ease-in-out}
  .check-bounce{animation:checkBounce 0.3s ease forwards}
  .icon-pulse{animation:pulse 2s infinite ease-in-out}
  .register-btn-hover:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 15px 35px rgba(201,163,91,0.5)!important}
  .register-btn-hover:active:not(:disabled){transform:translateY(0)}
  .back-button:hover{background:rgba(201,163,91,0.1)!important;border-color:var(--gold)!important;color:var(--gold)!important}
  .hover-slide:hover{transform:translateX(-3px);color:var(--gold)!important}
  .hover-glow:hover{text-shadow:0 0 10px rgba(201,163,91,0.5);transform:scale(1.05)}
  .hover-underline{position:relative}
  .hover-underline::after{content:'';position:absolute;bottom:-2px;left:0;width:0;height:1px;background:var(--gold);transition:width 0.3s ease}
  .hover-underline:hover::after{width:100%}
  .form-input,.form-select{transition:all 0.3s ease}
  .form-select option{background:#102035;color:#e8edf2;padding:10px}
  .form-input:focus,.form-select:focus{border-color:var(--gold)!important;box-shadow:0 0 0 4px rgba(201,163,91,0.15);transform:translateY(-1px);background:rgba(255,255,255,0.08)!important}
  .form-input:hover,.form-select:hover{border-color:var(--gold)!important}
  .eye-button:hover{color:var(--gold)!important;transform:translateY(-50%) scale(1.1)}
  .checkbox-label:hover span{color:var(--gold)!important}
  .step-dot{transition:all 0.4s cubic-bezier(0.175,0.885,0.32,1.275)}
  .step-dot.step-current{animation:pulse 2s infinite}
  .panel-feature{opacity:0;animation:slideUp 0.4s ease forwards}
  .success-card{animation:slideUp 0.5s ease}
  .success-icon-pulse{animation:pulse 2s infinite}
  .strength-bar{transition:all 0.3s ease}
  .strength-bar-1{animation-delay:0s}.strength-bar-2{animation-delay:0.1s}.strength-bar-3{animation-delay:0.2s}.strength-bar-4{animation-delay:0.3s}
  .error-message{animation:slideDown 0.3s ease}
  .logo-spin{transition:transform 0.5s ease}
  .logo-spin:hover{transform:rotate(180deg)}
  .hero-role-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .hero-role-card{animation:cardPop 0.4s ease forwards;transition:all 0.3s ease}
  .hero-role-card:nth-child(2){animation-delay:0.08s;opacity:0}
  .hero-role-card:hover{transform:translateY(-4px);filter:brightness(1.06)}
  .hero-role-card:active{transform:translateY(-1px)}
  .hero-role-selected{transform:translateY(-3px)}
  @media(max-width:768px){.decorative-panel{display:none}.form-card{padding:28px 20px}.light-follow{display:none}}
  @media(max-width:520px){.hero-role-grid{grid-template-columns:1fr!important}.step-label{font-size:9px}.step-dot{width:24px;height:24px}}
  @media(max-width:480px){.row{grid-template-columns:1fr}}
`;

export default RegisterPage;