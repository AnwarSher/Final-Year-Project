// src/pages/ForClients.js
import React from 'react';
import './ForClients.css';

const ForClients = () => {
  return (
    <div className="for-clients-page">
      <div className="for-clients-container">

        {/* Hero Header */}
        <header className="for-clients-hero">
          <div className="hero-content">
            <h1 className="hero-title">
              For Clients
            </h1>
            <p className="hero-subtitle">
              Find trusted, verified lawyers in minutes. Compare profiles, read real reviews, and get expert legal help with confidence.
            </p>
            <a href="/search" className="hero-cta">
              <i className="fas fa-search"></i>
              Start Your Search
            </a>
          </div>
          <div className="hero-visual">
            <div className="visual-placeholder">
              <i className="fas fa-balance-scale"></i>
            </div>
          </div>
        </header>

        {/* How It Works */}
        <section className="for-clients-section">
          <div className="section-header">
            <h2>How It Works</h2>
            <p>Get connected with the right lawyer in 4 simple steps.</p>
          </div>

          <div className="steps-grid">
            {[
              { icon: "fa-search", title: "Search", desc: "Browse by location, expertise, or legal issue" },
              { icon: "fa-users", title: "Compare", desc: "Review profiles, ratings, and verified client feedback" },
              { icon: "fa-phone", title: "Connect", desc: "Contact directly — phone, message, or book a consultation" },
              { icon: "fa-check-circle", title: "Get Help", desc: "Work with your lawyer to resolve your case" }
            ].map((step, idx) => (
              <div key={idx} className="step-card">
                <div className="step-icon">
                  <i className={`fas ${step.icon}`}></i>
                </div>
                <div className="step-number">{idx + 1}</div>
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="for-clients-section bg-light">
          <div className="section-header">
            <h2>Why Choose Your Lawyer Hub?</h2>
            <p>Trusted by thousands of clients across Pakistan.</p>
          </div>

          <div className="features-grid">
            {[
              { icon: "fa-shield-alt", title: "Verified Lawyers", desc: "Every lawyer is licensed and background-checked" },
              { icon: "fa-star", title: "Real Reviews", desc: "Read honest feedback from past clients" },
              { icon: "fa-dollar-sign", title: "Transparent Pricing", desc: "No hidden fees — know costs upfront" },
              { icon: "fa-headset", title: "24/7 Support", desc: "Our team is here to help anytime" },
              { icon: "fa-globe", title: "Nationwide Coverage", desc: "Lawyers in every city and province" },
              { icon: "fa-lock", title: "Secure & Private", desc: "Your data is encrypted and protected" }
            ].map((feature, idx) => (
              <div key={idx} className="feature-card">
                <div className="feature-icon">
                  <i className={`fas ${feature.icon}`}></i>
                </div>
                <h4>{feature.title}</h4>
                <p>{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="for-clients-cta-final">
          <div className="cta-content">
            <h3>Ready to Find Your Lawyer?</h3>
            <p>Start your search now — it's fast, free, and secure.</p>
            <a href="/search" className="btn-cta-large">
              <i className="fas fa-arrow-right"></i>
              Find a Lawyer Now
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ForClients;