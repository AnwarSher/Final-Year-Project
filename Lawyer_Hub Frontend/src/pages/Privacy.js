// src/pages/Privacy.js
import React, { useState, useEffect, useRef } from "react";
import { FaShieldAlt, FaDatabase, FaCog, FaShareAlt, FaLock, FaUserShield, FaEnvelope, FaChevronRight } from "react-icons/fa";
import "./Privacy.css";

const sections = [
  {
    id: "section-1",
    number: "01",
    title: "Information We Collect",
    icon: <FaDatabase />,
    content: (
      <>
        <p>
          We collect information you provide directly to us when you create an account,
          search for lawyers, or contact us. This may include your name, email address,
          phone number, and any other information you choose to provide.
        </p>
        <p>
          We also collect certain information automatically when you use our platform,
          including log data, device information, and usage patterns to improve your
          experience.
        </p>
      </>
    ),
  },
  {
    id: "section-2",
    number: "02",
    title: "How We Use Your Information",
    icon: <FaCog />,
    content: (
      <>
        <p>We use the information we collect to:</p>
        <ul>
          <li>Provide, maintain, and improve our services</li>
          <li>Connect you with qualified legal professionals</li>
          <li>Send you updates and relevant communications</li>
          <li>Respond to your inquiries and provide customer support</li>
          <li>Monitor and analyze usage trends to enhance platform performance</li>
        </ul>
      </>
    ),
  },
  {
    id: "section-3",
    number: "03",
    title: "Information Sharing",
    icon: <FaShareAlt />,
    content: (
      <>
        <p>
          We do not sell your personal information. We may share your information with
          lawyers when you request consultations or with service providers who help us
          operate our platform under strict confidentiality agreements.
        </p>
        <p>
          We may also disclose information if required by law or to protect the rights,
          property, or safety of Your Lawyer Hub, our users, or others.
        </p>
      </>
    ),
  },
  {
    id: "section-4",
    number: "04",
    title: "Data Security",
    icon: <FaLock />,
    content: (
      <>
        <p>
          We implement appropriate technical and organisational security measures to protect
          your personal information from unauthorised access, alteration, disclosure, or
          destruction. These include encrypted data transmission, access controls, and
          regular security audits.
        </p>
        <p>
          While we strive to protect your information, no method of transmission over the
          internet is 100% secure. We encourage you to use strong, unique passwords and
          keep your credentials confidential.
        </p>
      </>
    ),
  },
  {
    id: "section-5",
    number: "05",
    title: "Your Rights",
    icon: <FaUserShield />,
    content: (
      <>
        <p>
          You have the right to access, update, or delete your personal information at any
          time. You may also object to or restrict certain types of data processing. To
          exercise any of these rights, please contact our support team.
        </p>
        <ul>
          <li>Right to access your stored personal data</li>
          <li>Right to correct inaccurate information</li>
          <li>Right to request deletion of your data</li>
          <li>Right to withdraw consent at any time</li>
        </ul>
      </>
    ),
  },
  {
    id: "section-6",
    number: "06",
    title: "Contact Us",
    icon: <FaEnvelope />,
    content: (
      <>
        <p>
          If you have questions, concerns, or requests regarding this Privacy Policy or our
          data practices, please reach out to our dedicated privacy team.
        </p>
        <a href="mailto:contact@yourlawyerhub.com" className="pp-contact-link">
          <FaEnvelope />
          contact@yourlawyerhub.com
        </a>
      </>
    ),
  },
];

const Privacy = () => {
  const [activeId, setActiveId] = useState("section-1");
  const observerRef = useRef(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observerRef.current.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, []);

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="pp-page">
      {/* ── Hero Header ── */}
      <header className="pp-hero">
        <div className="pp-hero-inner">
          <div className="pp-hero-badge">
            <FaShieldAlt />
            <span>Legal Document</span>
          </div>
          <h1 className="pp-hero-title">Privacy Policy</h1>
          <p className="pp-hero-sub">
            Your data, handled with the same care we expect from the law.
          </p>
          <p className="pp-hero-date">
            Last updated:{" "}
            {new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </header>

      {/* ── Body: TOC sidebar + content ── */}
      <div className="pp-body">
        <div className="pp-container">
          <div className="pp-layout">

            {/* Sticky TOC */}
            <aside className="pp-toc">
              <p className="pp-toc-label">Contents</p>
              <nav>
                {sections.map(({ id, number, title }) => (
                  <button
                    key={id}
                    onClick={() => scrollTo(id)}
                    className={`pp-toc-item ${activeId === id ? "pp-toc-item--active" : ""}`}
                  >
                    <span className="pp-toc-num">{number}</span>
                    <span className="pp-toc-title">{title}</span>
                    <FaChevronRight className="pp-toc-arrow" />
                  </button>
                ))}
              </nav>

              <div className="pp-toc-footer">
                <FaShieldAlt />
                <span>PDPC Compliant</span>
              </div>
            </aside>

            {/* Sections */}
            <main className="pp-content">
              {sections.map(({ id, number, title, icon, content }, i) => (
                <section
                  key={id}
                  id={id}
                  className="pp-section"
                  style={{ animationDelay: `${i * 0.07}s` }}
                >
                  <div className="pp-section-header">
                    <div className="pp-section-icon">{icon}</div>
                    <div className="pp-section-meta">
                      <span className="pp-section-number">{number}</span>
                      <h2 className="pp-section-title">{title}</h2>
                    </div>
                  </div>
                  <div className="pp-section-body">{content}</div>
                </section>
              ))}

              {/* Closing note */}
              <div className="pp-closing">
                <FaShieldAlt className="pp-closing-icon" />
                <p>
                  <em>
                    Your privacy is important to us. We are committed to protecting your
                    data with the highest standard of care and transparency.
                  </em>
                </p>
              </div>
            </main>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;