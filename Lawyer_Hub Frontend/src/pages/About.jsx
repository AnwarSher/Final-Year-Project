// src/pages/About.js
import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./About.css";

const About = () => {
  /* ── Scroll reveal ────────────────────────── */
  const revealRefs = useRef([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("revealed"); io.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    revealRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  const ref = (el) => { if (el && !revealRefs.current.includes(el)) revealRefs.current.push(el); };

  /* ── Pillar data ──────────────────────────── */
  const pillars = [
    { icon: "fas fa-user-check", title: "Verified Professionals",   desc: "Every lawyer is independently verified for licensure, credentials, and professional standing before joining our network." },
    { icon: "fas fa-search",     title: "Intelligent Search",       desc: "Advanced filters by practice area, location, experience, and language ensure you find the precise expertise you need." },
    { icon: "fas fa-balance-scale", title: "Breadth of Practice",   desc: "From family law to corporate litigation, our platform spans over twelve distinct areas of legal practice." },
    { icon: "fas fa-lock",       title: "Secure Profiles",          desc: "Lawyer profiles are professionally maintained with secure, up-to-date information you can rely on." },
  ];

  return (
    <div className="about-page">

      {/* ══ HERO ══════════════════════════════════════════ */}
      <section className="about-hero">
        {/* Ambient layers (pure CSS handles them via classes) */}
        <div className="hero-pattern" />
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />

        {/* Badge */}
        <div className="about-hero-badge">
          <span className="about-hero-badge-dot" />
          Established · Trusted · Verified
        </div>

        <h1>
          About <strong className="gradient-text">Your Lawyer Hub</strong>
        </h1>

        <p>
          Pakistan's premier platform connecting individuals and businesses with
          rigorously verified legal professionals across every practice area.
        </p>
      </section>

      {/* ══ WHO WE ARE ════════════════════════════════════ */}
      <section className="about-section reveal" ref={ref}>
        <div className="about-section-inner">
          <span className="about-section-eyebrow eyebrow--left">
            01 — Who We Are
          </span>
          <h2>A New Standard in Legal Access</h2>
          <p>
            Your Lawyer Hub is a professional platform that connects clients with
            verified lawyers across Pakistan's leading practice areas — Divorce,
            Immigration, Criminal Defense, Corporate Law, and beyond. We eliminate
            the friction of finding qualified legal counsel by placing transparency
            and trust at the centre of every interaction.
          </p>
          <p>
            Every attorney on our platform undergoes a thorough verification
            process, ensuring you engage only with licensed, experienced
            professionals who meet our exacting standards.
          </p>
        </div>
      </section>

      {/* ══ MISSION ═══════════════════════════════════════ */}
      <section className="about-section reveal" ref={ref}>
        <div className="about-section-inner">
          <span className="about-section-eyebrow eyebrow--left">
            02 — Our Mission
          </span>
          <h2>Simplifying Justice, One Connection at a Time</h2>
          <p>
            We believe access to quality legal help should never be complicated.
            Our mission is to deliver a platform so intuitive and trustworthy that
            finding the right lawyer feels effortless — because when legal matters
            arise, your focus should be on resolution, not research.
          </p>
        </div>
      </section>

      {/* ══ WHY CHOOSE US ════════════════════════════════ */}
      <section className="about-section reveal" ref={ref}>
        <div className="about-section-inner">
          <span className="about-section-eyebrow" style={{ justifyContent: "center" }}>
            03 — Why Choose Us
          </span>
          <h2 className="heading--center">Built on Four Pillars</h2>

          <ul className="pillars-list reveal-group" ref={ref}>
            {pillars.map((p) => (
              <li key={p.title}>
                <div className="pillar-icon-box">
                  <i className={p.icon} />
                </div>
                <span className="pillar-title">{p.title}</span>
                <p className="pillar-desc">{p.desc}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ══ CONNECT ═══════════════════════════════════════ */}
      <section className="about-section connect-section reveal" ref={ref}>
        <div className="about-section-inner">
          <span className="about-section-eyebrow" style={{ justifyContent: "center" }}>
            04 — Connect With Us
          </span>
          <h2 className="heading--center">We're Ready to Assist You</h2>
          <p style={{ textAlign: "center", maxWidth: 540, margin: "0 auto 0" }}>
            Whether you have questions about our platform or simply want to connect,
            our team is available through the channels below.
          </p>

          {/* Contact cards */}
          <div className="connect-info">
            <div className="connect-item">
              <i className="fas fa-envelope" />
              <strong>Email</strong>
              <p><a href="mailto:contact@yourlawyerhub.com">contact@yourlawyerhub.com</a></p>
            </div>
            <div className="connect-item">
              <i className="fas fa-phone" />
              <strong>Phone</strong>
              <p>+92 300 1234567</p>
            </div>
            <div className="connect-item">
              <i className="fas fa-map-marker-alt" />
              <strong>Location</strong>
              <p>Swat, Khyber Pakhtunkhwa, Pakistan</p>
            </div>
          </div>

          {/* Social */}
          <div className="social-connect">
            <h3>Follow Us</h3>
            <div className="social-icons-about">
              {[
                { href: "https://facebook.com",  label: "Facebook",  cls: "fab fa-facebook-f" },
                { href: "https://twitter.com",   label: "Twitter",   cls: "fab fa-twitter" },
                { href: "https://linkedin.com",  label: "LinkedIn",  cls: "fab fa-linkedin-in" },
                { href: "https://instagram.com", label: "Instagram", cls: "fab fa-instagram" },
                { href: "https://whatsapp.com",  label: "WhatsApp",  cls: "fab fa-whatsapp" },
                { href: "https://youtube.com",   label: "YouTube",   cls: "fab fa-youtube" },
                { href: "https://tiktok.com",    label: "TikTok",    cls: "fab fa-tiktok" },
              ].map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}>
                  <i className={s.cls} />
                </a>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="contact-cta">
            <p>Want to send us a message?</p>
            <Link to="/contact" className="btn btn-primary">
              Contact Us &nbsp;→
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
};

export default About;