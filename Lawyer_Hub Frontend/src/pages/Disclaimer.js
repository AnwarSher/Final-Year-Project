// src/pages/Disclaimer.js
import React from 'react';
import './Disclaimer.css';

const Disclaimer = () => {
  return (
    <div className="disclaimer-page">
      <div className="disclaimer-container">

        {/* Header */}
        <header className="disclaimer-header">
          <h1>Disclaimer</h1>
        </header>

        {/* Important Alert */}
        <div className="disclaimer-alert">
          <i className="fas fa-exclamation-triangle"></i>
          <div>
            <strong>Important Notice:</strong>
            <p>Please read this disclaimer carefully before using our services.</p>
          </div>
        </div>

        {/* Sections */}
        <section className="disclaimer-section">
          <h3>No Attorney-Client Relationship</h3>
          <p>Your use of Your Lawyer Hub does not create an attorney-client relationship between you and Your Lawyer Hub or any lawyer listed on our platform. An attorney-client relationship is only formed when you directly retain a lawyer's services.</p>
        </section>

        <section className="disclaimer-section">
          <h3>Not Legal Advice</h3>
          <p>Information provided on this platform is for general informational purposes only and should not be construed as legal advice. Always consult with a qualified attorney for advice regarding your specific legal situation.</p>
        </section>

        <section className="disclaimer-section">
          <h3>Third-Party Information</h3>
          <p>Lawyer profiles, reviews, and ratings are provided by third parties. While we strive to maintain accurate information, we cannot guarantee the accuracy, completeness, or reliability of such information.</p>
        </section>

        <section className="disclaimer-section">
          <h3>No Endorsement</h3>
          <p>Listing of lawyers on our platform does not constitute an endorsement or recommendation. You should conduct your own due diligence before engaging any lawyer's services.</p>
        </section>

        <section className="disclaimer-section">
          <h3>Independent Contractors</h3>
          <p>Lawyers listed on our platform are independent contractors. Your Lawyer Hub is not responsible for the services they provide or any advice they give.</p>
        </section>

        <section className="disclaimer-section">
          <h3>Jurisdiction</h3>
          <p>Laws vary by jurisdiction. Information on this platform may not be applicable to your specific location or situation.</p>
        </section>

        <section className="disclaimer-section">
          <h3>Use at Your Own Risk</h3>
          <p>You acknowledge that your use of this platform and any reliance on information provided is at your own risk.</p>
        </section>

        {/* Footer Note */}
        <div className="disclaimer-footer">
          <p><em>Last updated: November 2025</em></p>
        </div>
      </div>
    </div>
  );
};

export default Disclaimer;