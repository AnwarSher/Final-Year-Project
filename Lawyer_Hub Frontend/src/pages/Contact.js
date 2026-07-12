// src/pages/Contact.js
import React, { useState } from "react";
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaClock,
  FaArrowRight,
  FaCheckCircle,
  FaPaperPlane,
  FaShieldAlt,
} from "react-icons/fa";
import "./Contact.css";

const infoCards = [
  {
    icon: <FaEnvelope />,
    label: "Email Us",
    value: "contact@yourlawyerhub.com",
    href: "mailto:contact@yourlawyerhub.com",
    sub: "We respond within 24 hours",
  },
  {
    icon: <FaPhone />,
    label: "Call Us",
    value: "+92 300 1234567",
    href: "tel:+923001234567",
    sub: "Mon–Sat, 9 AM – 6 PM PKT",
  },
  {
    icon: <FaMapMarkerAlt />,
    label: "Visit Us",
    value: "Swat, KP, Pakistan",
    href: null,
    sub: "By appointment only",
  },
  {
    icon: <FaClock />,
    label: "Office Hours",
    value: "Mon – Sat",
    href: null,
    sub: "9:00 AM – 6:00 PM PKT",
  },
];

const subjects = [
  "Legal Consultation",
  "Lawyer Registration",
  "Account Support",
  "Partnership Inquiry",
  "Press & Media",
  "Other",
];

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [focused, setFocused] = useState(null);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSent(true);
      setSubmitting(false);
      setTimeout(() => {
        setSent(false);
        setForm({ name: "", email: "", subject: "", message: "" });
      }, 4000);
    }, 1200);
  };

  return (
    <div className="cp-page">

      {/* ── Hero ── */}
      <header className="cp-hero">
        <div className="cp-hero-inner">
          <div className="cp-hero-badge">
            <FaShieldAlt />
            <span>Verified Secure Channel</span>
          </div>
          <h1 className="cp-hero-title">Get In Touch</h1>
          <p className="cp-hero-sub">
            A question about legal services? Want to list your practice?<br />
            Our team is ready to help — fast, professionally, confidentially.
          </p>
        </div>
      </header>

      {/* ── Body ── */}
      <div className="cp-body">
        <div className="cp-container">
          <div className="cp-layout">

            {/* ── LEFT: Info sidebar ── */}
            <aside className="cp-sidebar">
              <div className="cp-sidebar-intro">
                <h2 className="cp-sidebar-title">Contact Details</h2>
                <p className="cp-sidebar-desc">
                  Reach us through any channel. All communications are handled with
                  strict professional confidentiality.
                </p>
              </div>

              <div className="cp-info-list">
                {infoCards.map((card, i) => {
                  const Tag = card.href ? "a" : "div";
                  return (
                    <Tag
                      key={i}
                      href={card.href || undefined}
                      className={`cp-info-card ${card.href ? "cp-info-card--link" : ""}`}
                      style={{ animationDelay: `${i * 0.07}s` }}
                    >
                      <div className="cp-info-icon">{card.icon}</div>
                      <div className="cp-info-text">
                        <span className="cp-info-label">{card.label}</span>
                        <span className="cp-info-value">{card.value}</span>
                        <span className="cp-info-sub">{card.sub}</span>
                      </div>
                      {card.href && <FaArrowRight className="cp-info-arrow" />}
                    </Tag>
                  );
                })}
              </div>

              {/* Trust note */}
              <div className="cp-trust-note">
                <FaShieldAlt className="cp-trust-icon" />
                <p>
                  Your information is encrypted and never shared with third parties
                  without explicit consent.
                </p>
              </div>
            </aside>

            {/* ── RIGHT: Form ── */}
            <section className="cp-form-panel">
              <div className="cp-form-header">
                <h2 className="cp-form-title">Send a Message</h2>
                <p className="cp-form-desc">
                  Fill in the details below and we'll get back to you within one business day.
                </p>
              </div>

              <form className="cp-form" onSubmit={handleSubmit} noValidate>
                {/* Row: Name + Email */}
                <div className="cp-form-row">
                  <div className={`cp-field ${focused === "name" ? "cp-field--focused" : ""} ${form.name ? "cp-field--filled" : ""}`}>
                    <label className="cp-label" htmlFor="name">Full Name</label>
                    <input
                      id="name"
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      onFocus={() => setFocused("name")}
                      onBlur={() => setFocused(null)}
                      placeholder="Anwar Sher"
                      required
                      disabled={submitting || sent}
                      className="cp-input"
                    />
                  </div>

                  <div className={`cp-field ${focused === "email" ? "cp-field--focused" : ""} ${form.email ? "cp-field--filled" : ""}`}>
                    <label className="cp-label" htmlFor="email">Email Address</label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      onFocus={() => setFocused("email")}
                      onBlur={() => setFocused(null)}
                      placeholder="you@example.com"
                      required
                      disabled={submitting || sent}
                      className="cp-input"
                    />
                  </div>
                </div>

                {/* Subject dropdown */}
                <div className={`cp-field ${focused === "subject" ? "cp-field--focused" : ""} ${form.subject ? "cp-field--filled" : ""}`}>
                  <label className="cp-label" htmlFor="subject">Subject</label>
                  <select
                    id="subject"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    onFocus={() => setFocused("subject")}
                    onBlur={() => setFocused(null)}
                    required
                    disabled={submitting || sent}
                    className="cp-input cp-select"
                  >
                    <option value="" disabled>Select a subject…</option>
                    {subjects.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                {/* Message */}
                <div className={`cp-field ${focused === "message" ? "cp-field--focused" : ""} ${form.message ? "cp-field--filled" : ""}`}>
                  <label className="cp-label" htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    onFocus={() => setFocused("message")}
                    onBlur={() => setFocused(null)}
                    placeholder="Describe your inquiry in detail…"
                    required
                    disabled={submitting || sent}
                    className="cp-input cp-textarea"
                  />
                </div>

                {/* Submit */}
                <div className="cp-form-footer">
                  <button
                    type="submit"
                    className={`cp-submit ${submitting ? "cp-submit--loading" : ""} ${sent ? "cp-submit--sent" : ""}`}
                    disabled={submitting || sent}
                  >
                    {sent ? (
                      <>
                        <FaCheckCircle />
                        Message Sent!
                      </>
                    ) : submitting ? (
                      <>
                        <span className="cp-spinner" />
                        Sending…
                      </>
                    ) : (
                      <>
                        <FaPaperPlane />
                        Send Message
                      </>
                    )}
                  </button>

                  <p className="cp-privacy-note">
                    By submitting you agree to our{" "}
                    <a href="/privacy">Privacy Policy</a>.
                  </p>
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;