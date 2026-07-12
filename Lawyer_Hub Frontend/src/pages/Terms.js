// src/pages/Terms.js
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FaBalanceScale, 
  FaGavel, 
  FaFileContract, 
  FaEnvelope,
  FaArrowLeft,
  FaCheckCircle,
  FaExclamationTriangle,
  FaScroll,
  FaUserShield,
  FaBuilding,
  FaPhone,
  FaMapMarkerAlt
} from 'react-icons/fa';
import './Terms.css';

const Terms = () => {
  // Scroll to top on page load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const lastUpdated = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const sections = [
    {
      id: 1,
      title: "Acceptance of Terms",
      icon: FaFileContract,
      content: "By accessing and using Your Lawyer Hub, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to these terms, please do not use our services.",
      highlight: "Your use of the platform constitutes acceptance of these terms."
    },
    {
      id: 2,
      title: "Use of Service",
      icon: FaGavel,
      content: "You agree to use our service only for lawful purposes and in accordance with these Terms.",
      list: [
        "Use the service only for lawful purposes",
        "Do not impersonate or attempt to impersonate another person",
        "Do not engage in conduct that restricts others' use of the service",
        "Do not attempt to gain unauthorized access to our systems",
        "Do not use the service for any fraudulent activities"
      ],
      warning: "Violation of these terms may result in immediate account termination."
    },
    {
      id: 3,
      title: "User Accounts",
      icon: FaUserShield,
      content: "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.",
      list: [
        "Keep your password secure and confidential",
        "Notify us immediately of any unauthorized access",
        "You are liable for all activities under your account",
        "One user per account unless specified otherwise"
      ]
    },
    {
      id: 4,
      title: "Lawyer Listings",
      icon: FaBuilding,
      content: "We strive to provide accurate information about lawyers, but we do not guarantee the accuracy, completeness, or reliability of any lawyer information or reviews.",
      note: "Lawyers are independent professionals and not employees of Your Lawyer Hub."
    },
    {
      id: 5,
      title: "Limitation of Liability",
      icon: FaExclamationTriangle,
      content: "Your Lawyer Hub serves as a platform connecting clients with lawyers. We are not responsible for the services provided by lawyers listed on our platform.",
      list: [
        "We do not guarantee outcomes of legal matters",
        "We are not liable for disputes between users",
        "We do not provide legal advice",
        "Platform availability is not guaranteed"
      ]
    },
    {
      id: 6,
      title: "Changes to Terms",
      icon: FaScroll,
      content: "We reserve the right to modify these terms at any time. Continued use of the service after changes constitutes acceptance of the modified terms.",
      note: "Users will be notified of significant changes via email."
    }
  ];

  return (
    <div className="terms-page">
      {/* Animated Background Elements */}
      <div className="terms-bg">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
        <div className="grid-overlay"></div>
        <div className="particle-network"></div>
      </div>

      <div className="terms-wrapper">
        {/* Navigation */}
        <nav className="terms-nav animate-slide-down">
          <Link to="/" className="nav-back">
            <FaArrowLeft /> Back to Home
          </Link>
          <div className="nav-links">
            <Link to="/privacy" className="nav-link">Privacy Policy</Link>
            <Link to="/contact" className="nav-link">Contact</Link>
            <Link to="/faq" className="nav-link">FAQ</Link>
          </div>
        </nav>

        {/* Main Content */}
        <div className="terms-container animate-fade-in">
          
          {/* Header */}
          <header className="terms-header">
            <div className="header-icon animate-float">
              <FaBalanceScale />
            </div>
            <h1 className="animate-gradient-text">Terms & Conditions</h1>
            <p className="header-subtitle">
              Legal Agreement Between You and Your Lawyer Hub
            </p>
            <div className="last-updated">
              <span className="updated-label">Effective Date:</span>
              <span className="updated-date">{lastUpdated}</span>
            </div>
          </header>

          {/* Quick Navigation */}
          <div className="terms-quick-nav">
            <h4>Quick Navigation</h4>
            <div className="quick-links">
              {sections.map((section) => (
                <a 
                  key={section.id} 
                  href={`#section-${section.id}`}
                  className="quick-link"
                >
                  <span className="link-number">{section.id}</span>
                  <span className="link-text">{section.title}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Legal Notice */}
          <div className="legal-notice">
            <FaExclamationTriangle className="notice-icon" />
            <p>
              <strong>Please read these terms carefully</strong> before using our platform. 
              This document contains important information about your legal rights and obligations.
            </p>
          </div>

          {/* Sections */}
          <div className="terms-sections">
            {sections.map((section, index) => {
              const Icon = section.icon;
              return (
                <section 
                  key={section.id} 
                  id={`section-${section.id}`} 
                  className="terms-section animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="section-header">
                    <div className="section-icon">
                      <Icon />
                    </div>
                    <h2>
                      <span className="section-number">{section.id}.</span>
                      {section.title}
                    </h2>
                  </div>
                  
                  <div className="section-content">
                    <p className="section-main">{section.content}</p>
                    
                    {section.list && (
                      <ul className="section-list">
                        {section.list.map((item, idx) => (
                          <li key={idx}>
                            <FaCheckCircle className="list-icon" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}
                    
                    {section.highlight && (
                      <div className="section-highlight">
                        <FaCheckCircle className="highlight-icon" />
                        <p>{section.highlight}</p>
                      </div>
                    )}
                    
                    {section.note && (
                      <div className="section-note">
                        <strong>Note:</strong> {section.note}
                      </div>
                    )}
                    
                    {section.warning && (
                      <div className="section-warning">
                        <FaExclamationTriangle className="warning-icon" />
                        <p>{section.warning}</p>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Contact Information */}
          <section className="terms-contact">
            <h3>Have Questions?</h3>
            <p>
              Our legal team is here to help clarify any questions you may have 
              about these terms and conditions.
            </p>
            
            <div className="contact-grid">
              <div className="contact-card">
                <div className="contact-icon">
                  <FaEnvelope />
                </div>
                <h4>Email</h4>
                <a href="mailto:legal@yourlawyerhub.com" className="contact-link">
                  legal@yourlawyerhub.com
                </a>
                <p className="contact-response">Response within 24-48 hours</p>
              </div>

              <div className="contact-card">
                <div className="contact-icon">
                  <FaPhone />
                </div>
                <h4>Phone</h4>
                <a href="tel:+1234567890" className="contact-link">
                  +1 (234) 567-890
                </a>
                <p className="contact-response">Mon-Fri, 9am-6pm EST</p>
              </div>

              <div className="contact-card">
                <div className="contact-icon">
                  <FaMapMarkerAlt />
                </div>
                <h4>Office</h4>
                <address>
                  123 Legal Avenue<br />
                  Suite 100<br />
                  New York, NY 10001
                </address>
              </div>
            </div>
          </section>

          {/* Agreement Section */}
          <div className="terms-agreement">
            <div className="agreement-header">
              <FaCheckCircle className="agreement-icon" />
              <h3>Acknowledgment of Terms</h3>
            </div>
            
            <p className="agreement-text">
              By clicking "I Agree" or by accessing or using the Services, you acknowledge 
              that you have read, understood, and agree to be bound by these Terms. If you 
              are entering into these Terms on behalf of a company or other legal entity, 
              you represent that you have the authority to bind such entity to these Terms.
            </p>

            <div className="agreement-actions">
              <Link to="/register" className="btn btn-primary">
                I Agree & Continue
              </Link>
              <Link to="/" className="btn btn-secondary">
                Decline
              </Link>
            </div>

            <p className="agreement-note">
              By continuing, you also confirm that you have read and understood our{' '}
              <Link to="/privacy">Privacy Policy</Link>.
            </p>
          </div>

          {/* Footer */}
          <footer className="terms-footer">
            <div className="footer-content">
              <p>© {new Date().getFullYear()} Your Lawyer Hub. All rights reserved.</p>
              <div className="footer-links">
                <Link to="/privacy">Privacy Policy</Link>
                <span className="separator">•</span>
                <Link to="/disclaimer">Disclaimer</Link>
                <span className="separator">•</span>
                <Link to="/cookies">Cookie Policy</Link>
                <span className="separator">•</span>
                <Link to="/accessibility">Accessibility</Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default Terms;