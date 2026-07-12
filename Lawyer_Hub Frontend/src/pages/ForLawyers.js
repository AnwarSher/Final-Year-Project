// src/pages/ForLawyers.js
import React from 'react';
import './ForLawyers.css'; // Import CSS

const ForLawyers = () => {
  return (
    <div className="for-lawyers-page">
      <div className="for-lawyers-container">

        {/* Header */}
        <header className="for-lawyers-header">
          <h1>For Lawyers</h1>
          <p>Grow your practice. Reach more clients. Build your reputation.</p>
        </header>

        {/* Main Grid */}
        <div className="for-lawyers-grid">

          {/* Left: Content */}
          <main className="for-lawyers-content">
            <section className="content-section">
              <h3>
                <i className="fas fa-network-wired me-2"></i>
                Join Our Network
              </h3>
              <p>
                Expand your practice and connect with clients who need your expertise. 
                Your Lawyer Hub helps legal professionals grow their business and reach more clients.
              </p>
            </section>

            <section className="content-section">
              <h4>
                <i className="fas fa-star me-2"></i>
                Benefits of Joining:
              </h4>
              <ul className="benefits-list">
                <li>Increase your visibility to potential clients</li>
                <li>Build your online reputation with client reviews</li>
                <li>Manage your profile and practice areas</li>
                <li>Receive direct inquiries from clients</li>
                <li>No upfront costs — flexible pricing plans</li>
              </ul>
            </section>

            <section className="content-section">
              <h4>
                <i className="fas fa-rocket me-2"></i>
                How to Get Started:
              </h4>
              <ol className="steps-list">
                <li>Create your lawyer profile</li>
                <li>Add your credentials and expertise</li>
                <li>Set your availability and consultation fees</li>
                <li>Start receiving client inquiries</li>
              </ol>
            </section>
          </main>

          {/* Right: CTA Card */}
          <aside className="for-lawyers-cta-card">
            <div className="cta-icon">
              <i className="fas fa-user-tie"></i>
            </div>
            <h5>Ready to Join?</h5>
            <p>Create your profile today and start connecting with clients.</p>
            <a href="/lawyer-signup" className="btn-cta">
              <i className="fas fa-user-plus"></i>
              Sign Up Now
            </a>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ForLawyers;