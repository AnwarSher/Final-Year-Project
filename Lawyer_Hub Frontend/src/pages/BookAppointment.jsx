/* eslint-disable no-unused-vars */
// src/pages/BookAppointment.jsx
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FaCalendarAlt, FaClock, FaUser, FaEnvelope, FaPhone,
  FaVideo, FaUserTie, FaFileAlt, FaCheckCircle, FaGavel,
  FaArrowLeft, FaArrowRight, FaExclamationCircle, FaStar,
  FaMapMarkerAlt, FaShieldAlt, FaEdit, FaLock, FaPhoneAlt,
  FaPaperclip, FaInfoCircle, FaCheck, FaBolt, FaHourglassHalf
} from "react-icons/fa";
import { lawyers } from "../data/lawyers";
import { lawyerAPI, appointmentAPI } from "../services/api";
import { normalizeLawyer } from "../utils/lawyerAdapters";
import "./BookAppointment.css";

/* ─── helpers ─────────────────────────────────────────────── */
const generateRef = () =>
  "CB-" + Date.now().toString(36).toUpperCase() + "-" +
  Math.random().toString(36).slice(2, 6).toUpperCase();

const formatDate = (iso) => {
  if (!iso) return "—";
  return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });
};

const STEPS = [
  { num: 1, label: "Personal Info",  icon: <FaUser /> },
  { num: 2, label: "Schedule",       icon: <FaCalendarAlt /> },
  { num: 3, label: "Case Details",   icon: <FaFileAlt /> },
  { num: 4, label: "Review",         icon: <FaCheckCircle /> },
];

const CONSULTATION_TYPES = [
  {
    value: "video",
    label: "Video Call",
    icon: <FaVideo />,
    desc: "Secure HD video via our platform",
    popular: true,
  },
  {
    value: "inperson",
    label: "In-Person",
    icon: <FaUserTie />,
    desc: "Meet at the lawyer's office",
    popular: false,
  },
  {
    value: "phone",
    label: "Phone Call",
    icon: <FaPhoneAlt />,
    desc: "Direct call to your number",
    popular: false,
  },
];

const TIME_SLOTS = [
  { time: "09:00 AM", available: true  },
  { time: "10:00 AM", available: true  },
  { time: "11:00 AM", available: false },
  { time: "12:00 PM", available: true  },
  { time: "02:00 PM", available: false },
  { time: "03:00 PM", available: true  },
  { time: "04:00 PM", available: true  },
  { time: "05:00 PM", available: true  },
];

const LEGAL_ISSUES = [
  "Criminal Defense", "Family Law", "Corporate Law", "Property Dispute",
  "Immigration", "Tax Law", "Personal Injury", "Employment Law", "Other"
];

const URGENCY_CONFIG = {
  low:    { label: "Low",    icon: <FaHourglassHalf />, color: "#16a085", desc: "Within 2 weeks" },
  normal: { label: "Normal", icon: <FaClock />,         color: "#9a7d4a", desc: "Within 3–5 days" },
  high:   { label: "High",   icon: <FaBolt />,          color: "#e67e22", desc: "Within 24 hours" },
  urgent: { label: "Urgent", icon: <FaExclamationCircle />, color: "#e74c3c", desc: "Today / ASAP" },
};

/* ─── field maps per step ─────────────────────────────────── */
const STEP_FIELDS = {
  1: ["fullName", "email", "phone"],
  2: ["consultationType", "appointmentDate", "appointmentTime"],
  3: ["legalIssue", "caseDescription", "urgency"],
  4: ["termsAccepted"],
};

/* ─── validation ──────────────────────────────────────────── */
const validateStep = (step, data) => {
  const e = {};
  if (step === 1) {
    if (!data.fullName.trim())               e.fullName = "Full name is required";
    else if (data.fullName.trim().length < 3) e.fullName = "Name must be at least 3 characters";
    else if (!/^[a-zA-Z\s]+$/.test(data.fullName)) e.fullName = "Name can only contain letters and spaces";

    if (!data.email.trim())                  e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = "Please enter a valid email";

    if (!data.phone.trim())                  e.phone = "Phone number is required";
    else if (!/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/.test(data.phone.replace(/\s/g, "")))
      e.phone = "Please enter a valid phone number";
  }
  if (step === 2) {
    if (!data.appointmentDate) e.appointmentDate = "Please select a date";
    else {
      const sel = new Date(data.appointmentDate);
      const today = new Date(); today.setHours(0,0,0,0);
      if (sel < today) e.appointmentDate = "Date cannot be in the past";
    }
    if (!data.appointmentTime) e.appointmentTime = "Please select a time slot";
  }
  if (step === 3) {
    if (!data.legalIssue) e.legalIssue = "Please select a legal issue";
    if (!data.caseDescription.trim()) e.caseDescription = "Case description is required";
    else if (data.caseDescription.trim().length < 20) e.caseDescription = "Description must be at least 20 characters";
    else if (data.caseDescription.length > 500) e.caseDescription = "Description cannot exceed 500 characters";
    if (!data.urgency) e.urgency = "Please select urgency level";
  }
  if (step === 4) {
    if (!data.termsAccepted) e.termsAccepted = "You must accept the terms and conditions";
  }
  return e;
};

/* ─── sub-components ──────────────────────────────────────── */
const FieldError = ({ msg }) =>
  msg ? (
    <div className="ba-error-msg">
      <FaExclamationCircle />
      <span>{msg}</span>
    </div>
  ) : null;

const StarRow = ({ rating }) => (
  <div className="ba-stars">
    {[1,2,3,4,5].map(i => (
      <FaStar key={i} className={i <= Math.round(rating) ? "filled" : "empty"} />
    ))}
    <span>{rating}</span>
  </div>
);

const ReviewBlock = ({ title, items, onEdit, step }) => (
  <div className="ba-review-block">
    <div className="ba-review-block-head">
      <h3>{title}</h3>
      <button type="button" className="ba-edit-btn" onClick={() => onEdit(step)}>
        <FaEdit /> Edit
      </button>
    </div>
    {items.map(({ label, value, accent }) => (
      <div className="ba-review-row" key={label}>
        <span className="ba-review-label">{label}</span>
        <span className={`ba-review-value${accent ? ` accent-${accent}` : ""}`}>{value || "—"}</span>
      </div>
    ))}
  </div>
);

/* ════════════════════════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════════════════════════ */
const BookAppointment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [lawyer, setLawyer] = useState(null);
  const [lawyerLoading, setLawyerLoading] = useState(true);

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingRef, setBookingRef] = useState("");
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [animDir, setAnimDir] = useState("forward"); // "forward" | "back"

  const [formData, setFormData] = useState({
    fullName: "", email: "", phone: "",
    consultationType: "video",
    appointmentDate: "", appointmentTime: "", duration: "30",
    legalIssue: "", caseDescription: "", urgency: "normal",
    previousLawyer: "no", additionalNotes: "", termsAccepted: false,
  });

  useEffect(() => {
    const fetchLawyer = async () => {
      try {
        const res = await lawyerAPI.getById(id);
        setLawyer(normalizeLawyer(res.data));
      } catch (_) {
        const fallback = lawyers.find((entry) => String(entry.id) === String(id));
        setLawyer(fallback ? normalizeLawyer(fallback) : null);
      } finally {
        setLawyerLoading(false);
      }
    };

    fetchLawyer();
  }, [id]);

  // Scroll to top of form on step change
  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [currentStep]);

  if (lawyerLoading) {
    return (
      <div className="ba-page">
        <div className="ba-not-found">
          <h2>Loading Lawyer</h2>
          <p>Please wait while we load the booking page.</p>
        </div>
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div className="ba-page">
        <div className="ba-not-found">
          <FaGavel className="ba-not-found-icon" />
          <h2>Lawyer Not Found</h2>
          <p>The lawyer you're looking for doesn't exist or has been removed.</p>
          <button className="ba-btn-primary" onClick={() => navigate("/lawyers")}>
            Browse Lawyers
          </button>
        </div>
      </div>
    );
  }

  // Fee breakdown
  const durationMultipliers = { "30": 1, "60": 2, "90": 3, "120": 4 };
  const baseFee = lawyer.feeNumeric || 5000;
  const durationFee = baseFee * (durationMultipliers[formData.duration] || 1);
  const platformFee = Math.round(durationFee * 0.05);
  const totalFee = durationFee + platformFee;

  /* ─── handlers ──────────────────────────────────────────── */
  const set = (name, value) => {
    setFormData(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: "" }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    set(name, type === "checkbox" ? checked : value);
  };

  const handleBlur = (name) => {
    setTouched(p => ({ ...p, [name]: true }));
    const errs = validateStep(currentStep, formData);
    if (errs[name]) setErrors(p => ({ ...p, [name]: errs[name] }));
  };

  const goTo = (step) => {
    setAnimDir(step > currentStep ? "forward" : "back");
    setCurrentStep(step);
    setErrors({});
  };

  const handleNext = () => {
    const errs = validateStep(currentStep, formData);
    if (Object.keys(errs).length) {
      setErrors(errs);
      const fields = STEP_FIELDS[currentStep];
      setTouched(p => ({ ...p, ...Object.fromEntries(fields.map(f => [f, true])) }));
      setTimeout(() => {
        document.querySelector(".ba-error-msg")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
      return;
    }
    if (currentStep < 4) goTo(currentStep + 1);
  };

  const handlePrev = () => {
    if (currentStep > 1) goTo(currentStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validateStep(4, formData);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Please log in first before booking.");
      
      const res = await appointmentAPI.book({
        lawyerId: String(lawyer.id),
        lawyerName: lawyer.name,
        lawyerEmail: lawyer.email,
        date: formData.appointmentDate,
        time: formData.appointmentTime,
        notes: [
          formData.caseDescription,
          formData.legalIssue && `Issue: ${formData.legalIssue}`,
          formData.consultationType && `Type: ${formData.consultationType}`,
          formData.urgency && `Urgency: ${formData.urgency}`,
        ].filter(Boolean).join("\n"),
      });
      
      setBookingRef(res.data._id || generateRef());
      setBookingSuccess(true);
    } catch (err) {
      alert(err.response?.data?.message || err.message || "Failed to book appointment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const charPct = Math.min(100, (formData.caseDescription.length / 500) * 100);
  const charOver = formData.caseDescription.length > 450;

  /* ─── Success page ───────────────────────────────────────── */
  if (bookingSuccess) {
    const cType = CONSULTATION_TYPES.find(t => t.value === formData.consultationType);
    return (
      <div className="ba-page">
        <div className="ba-success-wrap">
          <div className="ba-success-card">
            <div className="ba-success-glow" />
            <div className="ba-success-icon-wrap">
              <FaCheckCircle className="ba-success-icon" />
            </div>
            <div className="ba-success-overline">Appointment Confirmed</div>
            <h1 className="ba-success-title">You're All Set!</h1>
            <p className="ba-success-sub">
              Your consultation with <strong>{lawyer.name}</strong> has been booked.
            </p>

            <div className="ba-success-ref">
              <span className="ba-success-ref-label">Booking Reference</span>
              <span className="ba-success-ref-val">{bookingRef}</span>
            </div>

            <div className="ba-success-details">
              <div className="ba-success-detail-row">
                <FaCalendarAlt />
                <span>{formatDate(formData.appointmentDate)}</span>
              </div>
              <div className="ba-success-detail-row">
                <FaClock />
                <span>{formData.appointmentTime} · {formData.duration} min</span>
              </div>
              <div className="ba-success-detail-row">
                {cType?.icon}
                <span>{cType?.label}</span>
              </div>
              <div className="ba-success-detail-row">
                <FaGavel />
                <span>{formData.legalIssue}</span>
              </div>
            </div>

            <p className="ba-success-email-note">
              A confirmation email has been sent to{" "}
              <strong>{formData.email}</strong>
            </p>

            <div className="ba-success-actions">
              <button className="ba-btn-ghost" onClick={() => navigate("/")}>
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Main form ──────────────────────────────────────────── */
  return (
    <div className="ba-page">
      <div className="ba-inner">

        {/* ── Page header ── */}
        <div className="ba-page-header">
          <button className="ba-back-btn" onClick={() => navigate(-1)}>
            <span className="ba-back-arrow-ring"><FaArrowLeft /></span>
            <span>Back to profile</span>
          </button>
          <div className="ba-header-text">
            <span className="ba-header-eyebrow">Chambers Directory</span>
            <h1 className="ba-header-title">Book a Consultation</h1>
          </div>
        </div>

        {/* ── Top step bar (mobile) ── */}
        <div className="ba-step-bar">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.num}>
              <div className={`ba-step-bar-item ${currentStep === s.num ? "active" : ""} ${currentStep > s.num ? "done" : ""}`}>
                <div className="ba-step-bar-circle">
                  {currentStep > s.num ? <FaCheck /> : s.icon}
                </div>
                <span className="ba-step-bar-label">{s.label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`ba-step-bar-line ${currentStep > s.num ? "done" : ""}`} />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="ba-layout">

          {/* ── LEFT SIDEBAR ── */}
          <aside className="ba-sidebar">

            {/* Lawyer card */}
            <div className="ba-lawyer-card">
              <div className="ba-lawyer-band" />
              <div className="ba-lawyer-photo-wrap">
                <img src={lawyer.photo} alt={lawyer.name} className="ba-lawyer-photo" />
                {lawyer.available && <span className="ba-lawyer-online" />}
              </div>
              <div className="ba-lawyer-info">
                <div className="ba-lawyer-badge">
                  <FaShieldAlt /> Verified
                </div>
                <h3 className="ba-lawyer-name">{lawyer.name}</h3>
                <p className="ba-lawyer-spec">{lawyer.specialization}</p>
                <StarRow rating={lawyer.rating} />
                <div className="ba-lawyer-meta">
                  <span><FaGavel /> {lawyer.experience}</span>
                  <span><FaMapMarkerAlt /> {lawyer.location}</span>
                </div>
              </div>
            </div>

            {/* Fee breakdown */}
            <div className="ba-fee-card">
              <div className="ba-fee-head">
                <span className="ba-fee-eyebrow">Fee Breakdown</span>
              </div>
              <div className="ba-fee-rows">
                <div className="ba-fee-row">
                  <span>Consultation ({formData.duration} min)</span>
                  <span>PKR {durationFee.toLocaleString()}</span>
                </div>
                <div className="ba-fee-row">
                  <span>Platform fee (5%)</span>
                  <span>PKR {platformFee.toLocaleString()}</span>
                </div>
                <div className="ba-fee-divider" />
                <div className="ba-fee-row ba-fee-total">
                  <span>Total</span>
                  <span>PKR {totalFee.toLocaleString()}</span>
                </div>
              </div>
              <div className="ba-fee-note">
                <FaLock /> Secure payment · Refundable within 24h
              </div>
            </div>

            {/* Sidebar step list (desktop) */}
            <div className="ba-sidebar-steps">
              {STEPS.map((s) => (
                <div
                  key={s.num}
                  className={`ba-sidebar-step ${currentStep === s.num ? "active" : ""} ${currentStep > s.num ? "done" : ""}`}
                >
                  <div className="ba-sidebar-step-circle">
                    {currentStep > s.num ? <FaCheck /> : s.num}
                  </div>
                  <div className="ba-sidebar-step-text">
                    <span className="ba-sidebar-step-num">Step {s.num}</span>
                    <span className="ba-sidebar-step-label">{s.label}</span>
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* ── FORM AREA ── */}
          <div className="ba-form-wrap" ref={formRef}>
            <form onSubmit={handleSubmit} noValidate>
              <div className={`ba-step-panel ${animDir}`} key={currentStep}>

                {/* ════ STEP 1 — Personal Info ════ */}
                {currentStep === 1 && (
                  <>
                    <div className="ba-step-head">
                      <span className="ba-step-overline">Step 1 of 4</span>
                      <h2 className="ba-step-title">Personal Information</h2>
                      <p className="ba-step-sub">Please provide your contact details so the lawyer can reach you.</p>
                    </div>

                    <div className="ba-field-stack">
                      {/* Full Name */}
                      <div className={`ba-field ${errors.fullName && touched.fullName ? "has-error" : ""} ${formData.fullName && !errors.fullName ? "is-valid" : ""}`}>
                        <label className="ba-label">
                          <FaUser className="ba-label-icon" />
                          Full Name <span className="ba-required">*</span>
                        </label>
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          onBlur={() => handleBlur("fullName")}
                          placeholder="e.g. Ahmed Raza Khan"
                          className="ba-input"
                          autoComplete="name"
                        />
                        {formData.fullName && !errors.fullName && <FaCheck className="ba-input-tick" />}
                        <FieldError msg={touched.fullName && errors.fullName} />
                      </div>

                      {/* Email */}
                      <div className={`ba-field ${errors.email && touched.email ? "has-error" : ""} ${formData.email && !errors.email ? "is-valid" : ""}`}>
                        <label className="ba-label">
                          <FaEnvelope className="ba-label-icon" />
                          Email Address <span className="ba-required">*</span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          onBlur={() => handleBlur("email")}
                          placeholder="your.email@example.com"
                          className="ba-input"
                          autoComplete="email"
                        />
                        {formData.email && !errors.email && <FaCheck className="ba-input-tick" />}
                        <FieldError msg={touched.email && errors.email} />
                      </div>

                      {/* Phone */}
                      <div className={`ba-field ${errors.phone && touched.phone ? "has-error" : ""} ${formData.phone && !errors.phone ? "is-valid" : ""}`}>
                        <label className="ba-label">
                          <FaPhone className="ba-label-icon" />
                          Phone Number <span className="ba-required">*</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          onBlur={() => handleBlur("phone")}
                          placeholder="+92 300 1234567"
                          className="ba-input"
                          autoComplete="tel"
                        />
                        {formData.phone && !errors.phone && <FaCheck className="ba-input-tick" />}
                        <FieldError msg={touched.phone && errors.phone} />
                      </div>
                    </div>
                  </>
                )}

                {/* ════ STEP 2 — Schedule ════ */}
                {currentStep === 2 && (
                  <>
                    <div className="ba-step-head">
                      <span className="ba-step-overline">Step 2 of 4</span>
                      <h2 className="ba-step-title">Schedule Your Consultation</h2>
                      <p className="ba-step-sub">Choose your preferred format, date, and time.</p>
                    </div>

                    {/* Consultation type */}
                    <div className="ba-field">
                      <label className="ba-label">
                        Consultation Type <span className="ba-required">*</span>
                      </label>
                      <div className="ba-consult-grid">
                        {CONSULTATION_TYPES.map(t => (
                          <div
                            key={t.value}
                            className={`ba-consult-card ${formData.consultationType === t.value ? "selected" : ""}`}
                            onClick={() => set("consultationType", t.value)}
                            role="radio"
                            aria-checked={formData.consultationType === t.value}
                            tabIndex={0}
                            onKeyDown={e => e.key === "Enter" && set("consultationType", t.value)}
                          >
                            {t.popular && <span className="ba-popular-badge">Popular</span>}
                            <div className="ba-consult-icon">{t.icon}</div>
                            <div className="ba-consult-label">{t.label}</div>
                            <div className="ba-consult-desc">{t.desc}</div>
                            <div className="ba-consult-check"><FaCheck /></div>
                          </div>
                        ))}
                      </div>
                      <FieldError msg={errors.consultationType} />
                    </div>

                    {/* Date + Duration */}
                    <div className="ba-two-col">
                      <div className={`ba-field ${errors.appointmentDate && touched.appointmentDate ? "has-error" : ""}`}>
                        <label className="ba-label">
                          <FaCalendarAlt className="ba-label-icon" />
                          Appointment Date <span className="ba-required">*</span>
                        </label>
                        <input
                          type="date"
                          name="appointmentDate"
                          value={formData.appointmentDate}
                          onChange={handleChange}
                          onBlur={() => handleBlur("appointmentDate")}
                          min={new Date().toISOString().split("T")[0]}
                          className="ba-input"
                        />
                        <FieldError msg={touched.appointmentDate && errors.appointmentDate} />
                      </div>

                      <div className="ba-field">
                        <label className="ba-label">
                          <FaClock className="ba-label-icon" />
                          Duration
                        </label>
                        <select name="duration" value={formData.duration} onChange={handleChange} className="ba-select">
                          <option value="30">30 minutes — PKR {(baseFee).toLocaleString()}</option>
                          <option value="60">1 hour — PKR {(baseFee * 2).toLocaleString()}</option>
                          <option value="90">1.5 hours — PKR {(baseFee * 3).toLocaleString()}</option>
                          <option value="120">2 hours — PKR {(baseFee * 4).toLocaleString()}</option>
                        </select>
                      </div>
                    </div>

                    {/* Time slots */}
                    <div className="ba-field">
                      <label className="ba-label">
                        <FaClock className="ba-label-icon" />
                        Available Time Slots <span className="ba-required">*</span>
                      </label>
                      <div className="ba-time-grid">
                        {TIME_SLOTS.map(({ time, available }) => (
                          <button
                            key={time}
                            type="button"
                            disabled={!available}
                            className={`ba-time-slot ${formData.appointmentTime === time ? "selected" : ""} ${!available ? "unavailable" : ""}`}
                            onClick={() => available && set("appointmentTime", time)}
                          >
                            {time}
                            {!available && <span className="ba-slot-booked">Booked</span>}
                          </button>
                        ))}
                      </div>
                      <FieldError msg={touched.appointmentTime && errors.appointmentTime} />
                    </div>
                  </>
                )}

                {/* ════ STEP 3 — Case Details ════ */}
                {currentStep === 3 && (
                  <>
                    <div className="ba-step-head">
                      <span className="ba-step-overline">Step 3 of 4</span>
                      <h2 className="ba-step-title">Case Details</h2>
                      <p className="ba-step-sub">Help the lawyer prepare by describing your legal matter.</p>
                    </div>

                    {/* Legal issue */}
                    <div className={`ba-field ${errors.legalIssue && touched.legalIssue ? "has-error" : ""}`}>
                      <label className="ba-label">
                        <FaGavel className="ba-label-icon" />
                        Legal Issue Category <span className="ba-required">*</span>
                      </label>
                      <select
                        name="legalIssue"
                        value={formData.legalIssue}
                        onChange={handleChange}
                        onBlur={() => handleBlur("legalIssue")}
                        className="ba-select"
                      >
                        <option value="">Select an issue…</option>
                        {LEGAL_ISSUES.map(i => <option key={i} value={i}>{i}</option>)}
                      </select>
                      <FieldError msg={touched.legalIssue && errors.legalIssue} />
                    </div>

                    {/* Description */}
                    <div className={`ba-field ${errors.caseDescription && touched.caseDescription ? "has-error" : ""}`}>
                      <label className="ba-label">
                        <FaFileAlt className="ba-label-icon" />
                        Case Description <span className="ba-required">*</span>
                      </label>
                      <textarea
                        name="caseDescription"
                        value={formData.caseDescription}
                        onChange={handleChange}
                        onBlur={() => handleBlur("caseDescription")}
                        placeholder="Describe your legal situation in detail. Include relevant dates, parties involved, and what outcome you're seeking…"
                        rows={6}
                        maxLength={500}
                        className="ba-textarea"
                      />
                      <div className="ba-char-bar-wrap">
                        <div
                          className={`ba-char-bar ${charOver ? "over" : ""}`}
                          style={{ width: `${charPct}%` }}
                        />
                      </div>
                      <div className="ba-char-count">
                        <span>{formData.caseDescription.length}</span> / 500
                        {formData.caseDescription.length < 20 && formData.caseDescription.length > 0 && (
                          <span className="ba-char-hint"> · {20 - formData.caseDescription.length} more to go</span>
                        )}
                      </div>
                      <FieldError msg={touched.caseDescription && errors.caseDescription} />
                    </div>

                    {/* Urgency */}
                    <div className="ba-field">
                      <label className="ba-label">
                        <FaBolt className="ba-label-icon" />
                        Urgency Level <span className="ba-required">*</span>
                      </label>
                      <div className="ba-urgency-grid">
                        {Object.entries(URGENCY_CONFIG).map(([key, cfg]) => (
                          <div
                            key={key}
                            className={`ba-urgency-card ${formData.urgency === key ? "selected" : ""}`}
                            onClick={() => set("urgency", key)}
                            role="radio"
                            aria-checked={formData.urgency === key}
                            tabIndex={0}
                            onKeyDown={e => e.key === "Enter" && set("urgency", key)}
                            style={{ "--urgency-color": cfg.color }}
                          >
                            <div className="ba-urgency-icon">{cfg.icon}</div>
                            <div className="ba-urgency-label">{cfg.label}</div>
                            <div className="ba-urgency-desc">{cfg.desc}</div>
                          </div>
                        ))}
                      </div>
                      <FieldError msg={errors.urgency} />
                    </div>
                  </>
                )}

                {/* ════ STEP 4 — Review & Confirm ════ */}
                {currentStep === 4 && (
                  <>
                    <div className="ba-step-head">
                      <span className="ba-step-overline">Step 4 of 4</span>
                      <h2 className="ba-step-title">Review & Confirm</h2>
                      <p className="ba-step-sub">Please review all details before confirming your booking.</p>
                    </div>

                    <ReviewBlock
                      title="Personal Information"
                      step={1}
                      onEdit={goTo}
                      items={[
                        { label: "Full Name", value: formData.fullName },
                        { label: "Email",     value: formData.email },
                        { label: "Phone",     value: formData.phone },
                      ]}
                    />

                    <ReviewBlock
                      title="Appointment Details"
                      step={2}
                      onEdit={goTo}
                      items={[
                        { label: "Type",     value: CONSULTATION_TYPES.find(t => t.value === formData.consultationType)?.label },
                        { label: "Date",     value: formatDate(formData.appointmentDate) },
                        { label: "Time",     value: formData.appointmentTime },
                        { label: "Duration", value: `${formData.duration} minutes` },
                      ]}
                    />

                    <ReviewBlock
                      title="Case Information"
                      step={3}
                      onEdit={goTo}
                      items={[
                        { label: "Legal Issue",  value: formData.legalIssue },
                        { label: "Urgency",      value: URGENCY_CONFIG[formData.urgency]?.label, accent: formData.urgency },
                        { label: "Description",  value: formData.caseDescription },
                      ]}
                    />

                    {/* Fee summary */}
                    <div className="ba-review-fee">
                      <div className="ba-review-fee-row">
                        <span>Consultation ({formData.duration} min)</span>
                        <span>PKR {durationFee.toLocaleString()}</span>
                      </div>
                      <div className="ba-review-fee-row">
                        <span>Platform fee (5%)</span>
                        <span>PKR {platformFee.toLocaleString()}</span>
                      </div>
                      <div className="ba-review-fee-divider" />
                      <div className="ba-review-fee-row total">
                        <span>Total Due</span>
                        <span>PKR {totalFee.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Additional notes */}
                    <div className="ba-field">
                      <label className="ba-label">
                        <FaPaperclip className="ba-label-icon" />
                        Additional Notes <span className="ba-optional">(optional)</span>
                      </label>
                      <textarea
                        name="additionalNotes"
                        value={formData.additionalNotes}
                        onChange={handleChange}
                        placeholder="Anything else the lawyer should know before the meeting…"
                        rows={3}
                        className="ba-textarea"
                      />
                    </div>

                    {/* Terms */}
                    <div className={`ba-terms-wrap ${errors.termsAccepted ? "has-error" : ""}`}>
                      <label className="ba-terms-label">
                        <input
                          type="checkbox"
                          name="termsAccepted"
                          checked={formData.termsAccepted}
                          onChange={handleChange}
                          className="ba-terms-checkbox"
                        />
                        <span className="ba-terms-custom-box">
                          {formData.termsAccepted && <FaCheck />}
                        </span>
                        <span className="ba-terms-text">
                          I agree to the{" "}
                          <a href="/terms" target="_blank" rel="noreferrer">Terms &amp; Conditions</a>
                          {" "}and{" "}
                          <a href="/privacy" target="_blank" rel="noreferrer">Privacy Policy</a>.
                          I understand that the consultation fee is non-refundable after 24 hours.
                        </span>
                      </label>
                      <FieldError msg={errors.termsAccepted} />
                    </div>

                    <div className="ba-secure-note">
                      <FaLock /> Your information is encrypted and secure
                    </div>
                  </>
                )}

              </div>{/* /.ba-step-panel */}

              {/* ── Navigation ── */}
              <div className="ba-nav">
                {currentStep > 1 && (
                  <button type="button" className="ba-btn-ghost" onClick={handlePrev}>
                    <FaArrowLeft /> Previous
                  </button>
                )}
                <div className="ba-nav-right">
                  <span className="ba-nav-step-hint">Step {currentStep} of 4</span>
                  {currentStep < 4 ? (
                    <button type="button" className="ba-btn-primary" onClick={handleNext}>
                      Continue <FaArrowRight />
                    </button>
                  ) : (
                    <button type="submit" className="ba-btn-primary ba-btn-submit" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <span className="ba-spinner" />
                          Processing…
                        </>
                      ) : (
                        <>
                          <FaCheckCircle /> Confirm Booking
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

            </form>
          </div>{/* /.ba-form-wrap */}
        </div>{/* /.ba-layout */}
      </div>{/* /.ba-inner */}
    </div>
  );
};

export default BookAppointment;
