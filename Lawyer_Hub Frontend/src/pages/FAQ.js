// src/pages/FAQ.js
import React, { useState } from 'react';
import './FAQ.css';

const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const allFaqs = [
    // CLIENT QUESTIONS
    { category: "For Clients", question: "How do I find a lawyer?", answer: "Use our advanced search by location, legal issue, or practice area. Filter by ratings, experience, and fees to find the perfect match." },
    { category: "For Clients", question: "Is the service free for clients?", answer: "Yes! Searching, comparing, and contacting lawyers is 100% free. You only pay the lawyer directly for their services." },
    { category: "For Clients", question: "Can I read reviews before choosing?", answer: "Absolutely. Every lawyer profile shows verified client reviews, star ratings, and detailed feedback." },
    { category: "For Clients", question: "How do I contact a lawyer?", answer: "Click 'Contact' on their profile to send a secure message, call, or schedule a consultation instantly." },
    { category: "For Clients", question: "What if I'm not satisfied?", answer: "Leave honest feedback and easily find another lawyer. All lawyers are independent — you're in control." },
    { category: "For Clients", question: "Can I get a free consultation?", answer: "Many lawyers offer free initial consultations. Check their profile for availability and book directly." },
    { category: "For Clients", question: "How fast can I get help?", answer: "Most lawyers respond within 24 hours. Urgent cases? Use our 'Priority Contact' feature." },
    { category: "For Clients", question: "Is my case confidential?", answer: "Yes. All communications are encrypted and protected under attorney-client privilege once engaged." },

    // LAWYER QUESTIONS
    { category: "For Lawyers", question: "How can lawyers join?", answer: "Sign up on our 'For Lawyers' page. Submit credentials for verification — go live in 48 hours." },
    { category: "For Lawyers", question: "How are lawyers verified?", answer: "We manually review bar licenses, certifications, and professional history before approval." },
    { category: "For Lawyers", question: "What does it cost to join?", answer: "Free to create a profile. Premium visibility plans start at $49/month — cancel anytime." },
    { category: "For Lawyers", question: "Can I set my own fees?", answer: "Yes! You control consultation fees, hourly rates, and fixed-price services." },
    { category: "For Lawyers", question: "How do I get paid?", answer: "Clients pay you directly. We never take a cut of your fees." },
    { category: "For Lawyers", question: "Can I manage availability?", answer: "Update your calendar in real-time. Sync with Google Calendar for seamless scheduling." },

    // GENERAL QUESTIONS
    { category: "General", question: "What areas of law are covered?", answer: "Family, Criminal, Corporate, Immigration, Property, Personal Injury, Tax, and 20+ more specialties." },
    { category: "General", question: "Is my information secure?", answer: "We use bank-level 256-bit encryption and comply with GDPR & CCPA. See our Privacy Policy." },
    { category: "General", question: "Can I use the app on mobile?", answer: "Yes! Our progressive web app works perfectly on iOS and Android — no download needed." },
    { category: "General", question: "Do you offer video consultations?", answer: "Yes. Lawyers can enable secure video calls directly through the platform." },
    { category: "General", question: "How do I reset my password?", answer: "Click 'Forgot Password' on login. We'll send a secure reset link to your email." },
    { category: "General", question: "Where are you located?", answer: "Headquartered in Swat, Pakistan with lawyers nationwide." },
    { category: "General", question: "Can I save favorite lawyers?", answer: "Yes! Bookmark lawyers to compare and contact later." },
    { category: "General", question: "Do you provide legal advice?", answer: "No. We connect you with licensed lawyers who provide advice. We're a marketplace, not a law firm." }
  ];

  // Filter FAQs based on search
  const filteredFaqs = allFaqs.filter(faq =>
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleAccordion = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="faq-page">
      <div className="faq-container">

        {/* Header */}
        <header className="faq-header">
          <h1>Frequently Asked Questions</h1>
          <p className="lead">Everything you need to know about Your Lawyer Hub</p>
        </header>

        {/* Search Bar */}
        <div className="faq-search-wrapper">
          <div className="faq-search">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button className="clear-search" onClick={() => setSearchTerm('')}>
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
          <p className="search-results">
            {filteredFaqs.length} {filteredFaqs.length === 1 ? 'question' : 'questions'} found
          </p>
        </div>

        {/* Category Tabs */}
        <div className="faq-tabs">
          {['All', 'For Clients', 'For Lawyers', 'General'].map(tab => (
            <button
              key={tab}
              className={`tab ${searchTerm ? '' : 'active'}`}
              onClick={() => setSearchTerm(tab === 'All' ? '' : tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Accordion */}
        <div className="faq-accordion">
          {filteredFaqs.length === 0 ? (
            <div className="no-results">
              <i className="fas fa-search fa-3x"></i>
              <p>No questions found. Try a different search term.</p>
            </div>
          ) : (
            filteredFaqs.map((faq, index) => (
              <div key={index} className="faq-item">
                <div
                  className={`faq-header-trigger ${activeIndex === index ? 'active' : ''}`}
                  onClick={() => toggleAccordion(index)}
                >
                  <div className="faq-question-wrapper">
                    <span className="faq-category">{faq.category}</span>
                    <h5 className="faq-question">{faq.question}</h5>
                  </div>
                  <i className={`fas fa-chevron-down faq-icon ${activeIndex === index ? 'active' : ''}`}></i>
                </div>
                {activeIndex === index && (
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* CTA */}
        <div className="faq-cta">
          <div className="cta-icon">
            <i className="fas fa-headset"></i>
          </div>
          <h4>Still have questions?</h4>
          <p>Our support team is here 24/7 to help you.</p>
          <a href="/contact" className="btn-cta">
            <i className="fas fa-envelope"></i>
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
};

export default FAQ;