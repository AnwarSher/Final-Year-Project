import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FaEnvelope,
  FaPhone,
  FaGlobe,
  FaMapMarkerAlt,
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaInstagram,
  FaWhatsapp,
  FaYoutube,
  FaTiktok,
  FaArrowRight,
  FaCheckCircle,
  FaGavel,
  FaHeart,
} from "react-icons/fa";
import "./Footer.css";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setIsSubmitting(true);

      // Simulate API call
      setTimeout(() => {
        setIsSubscribed(true);
        setIsSubmitting(false);
        setEmail("");

        // Reset success message after 3 seconds
        setTimeout(() => {
          setIsSubscribed(false);
        }, 3000);
      }, 1000);
    }
  };

  // Function to scroll smoothly to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const usefulLinks = [
    { to: "/about", label: "About Us" },
    { to: "/clients", label: "For Clients" },
    { to: "/lawyers", label: "For Lawyers" },
    { to: "/contact", label: "Contact Us" },
    { to: "/privacy", label: "Privacy Policy" },
    { to: "/terms", label: "Terms & Conditions" },
    { to: "/disclaimer", label: "Disclaimer" },
    { to: "/faq", label: "FAQ" },
  ];

  const socialLinks = [
    { href: "https://facebook.com", icon: <FaFacebookF />, label: "Facebook", color: "#1877f2" },
    { href: "https://twitter.com", icon: <FaTwitter />, label: "Twitter", color: "#1da1f2" },
    { href: "https://linkedin.com", icon: <FaLinkedinIn />, label: "LinkedIn", color: "#0077b5" },
    { href: "https://instagram.com", icon: <FaInstagram />, label: "Instagram", color: "#e4405f" },
    { href: "https://whatsapp.com", icon: <FaWhatsapp />, label: "WhatsApp", color: "#25d366" },
    { href: "https://youtube.com", icon: <FaYoutube />, label: "YouTube", color: "#ff0000" },
    { href: "https://tiktok.com", icon: <FaTiktok />, label: "TikTok", color: "#000000" },
  ];

  return (
    <footer className="professional-footer">
      {/* Main Footer Content */}
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            {/* About Section */}
            <div className="footer-section footer-about">
              <div className="footer-logo">
                <FaGavel className="footer-logo-icon" />
                <h5 className="footer-brand">Your Lawyer Hub</h5>
              </div>
              <p className="footer-text">
                Your Lawyer Hub is a trusted platform connecting clients with experienced legal professionals
                across Pakistan. We specialize in various practice areas including family law, criminal defense,
                corporate matters, property disputes, and civil litigation.
              </p>
              <div className="footer-badge">
                <FaCheckCircle />
                <span>Verified Legal Professionals</span>
              </div>
            </div>

            {/* Useful Links */}
            <div className="footer-section">
              <h6 className="footer-heading">Useful Links</h6>
              <ul className="footer-links">
                {usefulLinks.map((link, index) => (
                  <li key={index}>
                    <Link
                      to={link.to}
                      onClick={() => scrollToTop()} // ✅ scrolls to top when clicked
                    >
                      <FaArrowRight className="link-icon" />
                      <span>{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div className="footer-section">
              <h6 className="footer-heading">Get In Touch</h6>

              <div className="footer-contact-list">
                <a href="mailto:contact@yourlawyerhub.com" className="footer-contact-item">
                  <div className="contact-icon">
                    <FaEnvelope />
                  </div>
                  <div className="contact-info">
                    <span className="contact-label">Email Us</span>
                    <span className="contact-value">contact@yourlawyerhub.com</span>
                  </div>
                </a>

                <a href="tel:+923001234567" className="footer-contact-item">
                  <div className="contact-icon">
                    <FaPhone />
                  </div>
                  <div className="contact-info">
                    <span className="contact-label">Call Us</span>
                    <span className="contact-value">+92 300 1234567</span>
                  </div>
                </a>

                <a
                  href="https://www.yourlawyerhub.com"
                  target="_blank"
                  rel="noreferrer"
                  className="footer-contact-item"
                >
                  <div className="contact-icon">
                    <FaGlobe />
                  </div>
                  <div className="contact-info">
                    <span className="contact-label">Website</span>
                    <span className="contact-value">www.yourlawyerhub.com</span>
                  </div>
                </a>

                <div className="footer-contact-item">
                  <div className="contact-icon">
                    <FaMapMarkerAlt />
                  </div>
                  <div className="contact-info">
                    <span className="contact-label">Location</span>
                    <span className="contact-value">Swat, KPK, Pakistan</span>
                  </div>
                </div>
              </div>

              {/* Social Media Icons */}
              <div className="footer-social">
                <h6 className="social-heading">Follow Us</h6>
                <div className="social-icons">
                  {socialLinks.map((social, index) => (
                    <a
                      key={index}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      className="social-icon"
                      style={{ "--social-color": social.color }}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Newsletter + Map */}
            <div className="footer-section">
              <h6 className="footer-heading">Stay Updated</h6>
              <p className="newsletter-description">
                Subscribe to our newsletter for the latest legal insights, updates, and expert advice.
              </p>

              <form className="newsletter-form" onSubmit={handleSubscribe}>
                {isSubscribed ? (
                  <div className="success-message">
                    <FaCheckCircle />
                    <span>Successfully subscribed!</span>
                  </div>
                ) : (
                  <>
                    <div className="newsletter-input-wrapper">
                      <FaEnvelope className="newsletter-icon" />
                      <input
                        type="email"
                        className="newsletter-input"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={isSubmitting}
                      />
                    </div>
                    <button
                      type="submit"
                      className="newsletter-btn"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Subscribing...
                        </>
                      ) : (
                        <>
                          Subscribe
                          <FaArrowRight className="ms-2" />
                        </>
                      )}
                    </button>
                  </>
                )}
              </form>

              {/* Location Map */}
              <div className="footer-map">
                <h6 className="map-heading">Our Location</h6>
                <div className="map-wrapper">
                  <iframe
                    title="Lawyer Hub Swat Location"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d26228.26303899292!2d72.35419768080123!3d34.77173456338445!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38dbf13a70f041a1%3A0x6f7ab04115f8ee9e!2sSwat%2C%20Khyber%20Pakhtunkhwa%2C%20Pakistan!5e0!3m2!1sen!2s!4v1730226158459!5m2!1sen!2s"
                    width="100%"
                    height="200"
                    style={{ border: 0, borderRadius: "12px" }}
                    allowFullScreen
                    loading="lazy"
                  ></iframe>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <div className="container">
          <div className="footer-bottom-content">
            <p className="copyright">
              © {new Date().getFullYear()} Your Lawyer Hub. All rights reserved.
            </p>
            <p className="developer-credit">
              Made with <FaHeart className="heart-icon" /> by
              <strong> Ox Anwar</strong> in Swat, Pakistan
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
