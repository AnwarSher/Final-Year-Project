/* eslint-disable no-unused-vars */
// src/pages/LawyerProfile.js
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getLawyerById } from "../data/lawyers"; // Using the function now
import { lawyerAPI } from "../services/api";
import { normalizeLawyer } from "../utils/lawyerAdapters";
import {
  FaMapMarkerAlt, FaStar, FaBriefcase, FaArrowLeft, FaCheckCircle, 
  FaPhone, FaEnvelope, FaLinkedin, FaCalendarAlt, FaBalanceScale, 
  FaGraduationCap, FaAward, FaGlobe
} from "react-icons/fa";

/* ─────────────────────────────────────────────────────────────
   CONSTANTS & CONFIGURATION
───────────────────────────────────────────────────────────── */
const STYLES_ID = "lp-pro-styles";

const COLORS = {
  ink: "#0d0f0e",
  charcoal: "#1e2220",
  slate: "#4a4f4c",
  mist: "#8a908c",
  silver: "#c8cdc9",
  stone: "#e8ebe8",
  cream: "#f6f5f0",
  white: "#ffffff",
  gold: "#9a7d4a",
  goldLight: "#c4a265",
  goldDim: "rgba(154,125,74,0.18)",
  goldRule: "rgba(154,125,74,0.2)"
};

const FONTS = {
  serif: "'EB Garamond', Georgia, serif",
  display: "'Cormorant Garamond', Georgia, serif",
  sans: "'Jost', system-ui, sans-serif"
};

/* ─────────────────────────────────────────────────────────────
   STYLES INJECTION
───────────────────────────────────────────────────────────── */
const useProfileStyles = () => {
  useEffect(() => {
    if (document.getElementById(STYLES_ID)) return;

    const styleEl = document.createElement("style");
    styleEl.id = STYLES_ID;
    styleEl.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=Jost:wght@300;400;500;600&display=swap');

      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

      .lp-root {
        --ink: ${COLORS.ink};
        --charcoal: ${COLORS.charcoal};
        --slate: ${COLORS.slate};
        --mist: ${COLORS.mist};
        --silver: ${COLORS.silver};
        --stone: ${COLORS.stone};
        --cream: ${COLORS.cream};
        --white: ${COLORS.white};
        --gold: ${COLORS.gold};
        --gold-lt: ${COLORS.goldLight};
        --gold-dim: ${COLORS.goldDim};
        --rule-col: ${COLORS.goldRule};
        --serif: ${FONTS.serif};
        --display: ${FONTS.display};
        --sans: ${FONTS.sans};
        font-family: var(--sans);
        background: var(--cream);
        min-height: 100vh;
        color: var(--ink);
      }

      @keyframes fadeUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      
      .animate-up { animation: fadeUp 0.6s cubic-bezier(0.2,1,0.3,1) both; }

      .hover-lift { transition: transform 0.2s, box-shadow 0.2s; }
      .hover-lift:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.12); }

      @media (max-width: 860px) {
        .profile-grid { grid-template-columns: 1fr !important; }
        .profile-sidebar { border-right: none !important; border-bottom: 1px solid var(--rule-col) !important; }
      }
      
      @media (max-width: 640px) {
        .stats-grid { grid-template-columns: 1fr 1fr !important; }
        .action-row { flex-direction: column !important; }
        .contact-grid { grid-template-columns: 1fr !important; }
      }
    `;

    document.head.appendChild(styleEl);
  }, []);
};

/* ─────────────────────────────────────────────────────────────
   HELPER FUNCTIONS
───────────────────────────────────────────────────────────── */
const formatPhoneNumber = (phone) => {
  if (!phone) return "";
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0,3)}) ${cleaned.slice(3,6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

const getInitials = (name) => {
  if (!name) return "A";
  return name
    .split(" ")
    .map(part => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────── */
const LawyerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lawyer, setLawyer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const rootRef = useRef(null);

  useProfileStyles();

  useEffect(() => {
    const fetchLawyer = async () => {
      if (!id) {
        setLawyer(null);
        setLoading(false);
        return;
      }

      try {
        const res = await lawyerAPI.getById(id);
        setLawyer(normalizeLawyer(res.data));
      } catch (error) {
        const found = getLawyerById(id);
        setLawyer(found ? normalizeLawyer(found) : null);
      } finally {
        setLoading(false);
      }
    };

    fetchLawyer();
  }, [id]);

  // Handle navigation
  const handleGoBack = useCallback(() => {
    navigate(-1);
  }, [navigate]);

  const handleSchedule = useCallback(() => {
    if (lawyer?.id) {
      navigate(`/lawyer/${lawyer.id}/book-appointment`);
    }
  }, [navigate, lawyer?.id]);

  const handleCall = useCallback(() => {
    if (lawyer?.phone) {
      window.location.href = `tel:${lawyer.phone.replace(/\s/g, "")}`;
    }
  }, [lawyer?.phone]);

  const handleScrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Not found state - with better debugging info
  if (loading) {
    return (
      <div className="lp-root" ref={rootRef} style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <p style={{ color: "var(--mist)", fontFamily: "var(--sans)" }}>Loading profile...</p>
      </div>
    );
  }

  if (!lawyer) {
    return (
      <div 
        className="lp-root" 
        ref={rootRef}
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          gap: "24px",
          padding: "40px",
          textAlign: "center",
        }}
      >
        <div 
          style={{ 
            fontFamily: "var(--display)", 
            fontSize: "80px", 
            color: "var(--stone)", 
            lineHeight: 1, 
            fontStyle: "italic" 
          }}
        >
          §
        </div>
        
        <h1 style={{ 
          fontFamily: "var(--display)", 
          fontSize: "26px", 
          color: "var(--ink)", 
          fontWeight: 400 
        }}>
          Profile Unavailable
        </h1>
        
        <p style={{ 
          fontFamily: "var(--sans)", 
          fontSize: "13px", 
          color: "var(--mist)", 
          maxWidth: "300px", 
          lineHeight: 1.8 
        }}>
          The requested attorney profile could not be located in our directory.
        </p>

        {/* Debug info - remove in production */}
        {process.env.NODE_ENV === 'development' && (
          <div style={{
            marginTop: "20px",
            padding: "16px",
            background: "var(--stone)",
            borderRadius: "4px",
            fontFamily: "monospace",
            fontSize: "12px",
            textAlign: "left",
            maxWidth: "400px"
          }}>
            <div style={{ fontWeight: "bold", marginBottom: "8px" }}>Debug Info:</div>
            <div>Requested ID: {id || "none"}</div>
            <div>ID Type: {typeof id}</div>
            <div>Available IDs: 1, 2, 3, 4</div>
            <div>Try: /lawyer/1, /lawyer/2, /lawyer/3, or /lawyer/4</div>
          </div>
        )}

        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            fontFamily: "var(--sans)",
            fontSize: "10px",
            fontWeight: 600,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "var(--gold)",
            textDecoration: "none",
            marginTop: "8px",
          }}
          className="hover-lift"
        >
          <FaArrowLeft size={9} />
          Return to Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="lp-root" ref={rootRef}>
      {/* Navigation Bar */}
      <nav style={{ background: "var(--charcoal)", borderBottom: `1px solid ${COLORS.goldRule}` }}>
        <div style={{
          maxWidth: "1160px", margin: "0 auto",
          padding: "0 24px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: "56px",
        }}>
          <button
            onClick={handleGoBack}
            style={{
              display: "flex", alignItems: "center", gap: "8px",
              color: "rgba(255,255,255,0.45)", background: "transparent",
              border: "none", cursor: "pointer",
              fontFamily: "var(--sans)", fontSize: "10px",
              fontWeight: 500, letterSpacing: "0.16em", textTransform: "uppercase",
            }}
          >
            <FaArrowLeft size={8} /> Back
          </button>

          <div style={{
            fontFamily: "var(--display)", fontSize: "16px",
            fontStyle: "italic", fontWeight: 300,
            color: "rgba(255,255,255,0.3)", letterSpacing: "0.06em",
          }}>
            Chambers Directory
          </div>

          {lawyer.verified && (
            <div style={{
              display: "flex", alignItems: "center", gap: "7px",
              fontFamily: "var(--sans)", fontSize: "9px",
              fontWeight: 600, letterSpacing: "0.18em", textTransform: "uppercase",
              color: "var(--gold)",
            }}>
              <span style={{ 
                width: "6px", height: "6px", borderRadius: "50%", 
                background: "#5cb85c", display: "inline-block" 
              }} />
              Verified Member
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <header style={{ background: "var(--charcoal)", padding: "56px 24px 64px" }}>
        <div style={{ maxWidth: "1160px", margin: "0 auto" }}>
          <div className="animate-up" style={{
            fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
            letterSpacing: "0.24em", textTransform: "uppercase",
            color: "var(--gold)", marginBottom: "24px",
          }}>
            {lawyer.specialization}
          </div>

          <h1 className="animate-up" style={{
            fontFamily: "var(--display)",
            fontSize: "clamp(40px, 5.5vw, 72px)",
            fontWeight: 300, fontStyle: "italic",
            color: "var(--white)",
            lineHeight: 1.05, letterSpacing: "-0.5px",
            maxWidth: "640px",
          }}>
            {lawyer.name}
          </h1>

          {lawyer.title && (
            <div className="animate-up" style={{
              fontFamily: "var(--sans)", fontSize: "12px",
              color: "rgba(255,255,255,0.4)", marginTop: "8px",
              letterSpacing: "0.06em",
            }}>
              {lawyer.title}
            </div>
          )}

          <div className="animate-up" style={{
            display: "flex", alignItems: "center",
            marginTop: "28px", flexWrap: "wrap",
            borderTop: `1px solid ${COLORS.goldRule}`,
            paddingTop: "20px",
          }}>
            {[
              { icon: <FaMapMarkerAlt size={9} />, text: lawyer.location },
              { icon: <FaBriefcase size={9} />, text: lawyer.experience },
              { icon: <FaStar size={9} />, text: `${lawyer.rating} / 5.0` },
            ].map((item, index, array) => (
              <React.Fragment key={index}>
                <div style={{
                  display: "flex", alignItems: "center", gap: "7px",
                  fontFamily: "var(--sans)", fontSize: "11px",
                  color: "rgba(255,255,255,0.4)",
                  padding: index === 0 ? "0 28px 0 0" : "0 28px",
                }}>
                  <span style={{ color: "var(--gold)" }}>{item.icon}</span>
                  {item.text}
                </div>
                {index < array.length - 1 && (
                  <span style={{
                    width: "1px", height: "14px",
                    background: "rgba(255,255,255,0.12)", flexShrink: 0,
                  }} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </header>

      {/* Gold Accent */}
      <div style={{
        height: "2px",
        background: `linear-gradient(to right, var(--gold), var(--gold-lt) 40%, var(--stone))`,
      }} />

      {/* Main Content */}
      <main style={{ maxWidth: "1160px", margin: "0 auto", padding: "48px 24px 80px" }}>
        <div className="profile-grid" style={{
          display: "grid",
          gridTemplateColumns: "288px 1fr",
          background: "var(--white)",
          border: "1px solid var(--stone)",
          boxShadow: "0 8px 48px rgba(13,15,14,0.07)",
        }}>
          {/* Sidebar */}
          <aside className="profile-sidebar animate-up" style={{
            borderRight: "1px solid var(--stone)",
            padding: "36px 24px",
            display: "flex", flexDirection: "column", gap: "36px",
            background: "var(--cream)",
          }}>
            {/* Profile Image */}
            <div style={{ position: "relative", overflow: "hidden", aspectRatio: "3/4" }}>
              {imageError ? (
                <div style={{
                  width: "100%", height: "100%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: "var(--stone)", color: "var(--slate)",
                  fontFamily: "var(--display)", fontSize: "32px",
                }}>
                  {getInitials(lawyer.name)}
                </div>
              ) : (
                <img
                  src={lawyer.photo}
                  alt={lawyer.name}
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setImageError(true)}
                  style={{
                    width: "100%", height: "100%", objectFit: "cover",
                    opacity: imageLoaded ? 1 : 0,
                    transition: "opacity 0.3s",
                  }}
                  loading="lazy"
                />
              )}
              
              {lawyer.verified && (
                <div style={{
                  position: "absolute", bottom: 0, left: 0, right: 0,
                  background: "linear-gradient(transparent, rgba(13,15,14,0.65))",
                  padding: "32px 16px 14px",
                  display: "flex", alignItems: "center", gap: "6px",
                }}>
                  <FaCheckCircle style={{ color: "var(--gold)", fontSize: "10px" }} />
                  <span style={{
                    fontFamily: "var(--sans)", fontSize: "9px",
                    fontWeight: 600, letterSpacing: "0.18em",
                    textTransform: "uppercase", color: "rgba(255,255,255,0.75)",
                  }}>Verified Member</span>
                </div>
              )}
            </div>

            {/* Quick Facts */}
            <div>
              <div style={{
                fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                letterSpacing: "0.22em", textTransform: "uppercase",
                color: "var(--gold)", marginBottom: "20px",
              }}>At a Glance</div>
              
              {[
                { label: "Jurisdiction", value: lawyer.location },
                { label: "Practice Area", value: lawyer.specialization },
                ...(lawyer.yearsAdmitted ? [{ label: "Year of Call", value: String(lawyer.yearsAdmitted) }] : []),
                ...(lawyer.languages?.length ? [{ label: "Languages", value: lawyer.languages.join(", ") }] : []),
                { label: "Availability", value: lawyer.available ? "Accepting clients" : "Unavailable" },
              ].map((item, index, arr) => (
                <div key={item.label} style={{
                  display: "flex", flexDirection: "column", gap: "3px",
                  paddingBottom: index === arr.length - 1 ? 0 : "14px",
                  marginBottom: index === arr.length - 1 ? 0 : "14px",
                  borderBottom: index === arr.length - 1 ? "none" : "1px solid rgba(154,125,74,0.1)",
                }}>
                  <span style={{
                    fontFamily: "var(--sans)", fontSize: "8px", fontWeight: 600,
                    letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--mist)",
                  }}>{item.label}</span>
                  <span style={{
                    fontFamily: "var(--serif)", fontSize: "14px",
                    color: "var(--charcoal)", lineHeight: 1.5,
                  }}>{item.value}</span>
                </div>
              ))}
            </div>

            {/* Practice Areas */}
            <div>
              <div style={{
                fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                letterSpacing: "0.22em", textTransform: "uppercase",
                color: "var(--gold)", marginBottom: "20px",
              }}>Practice Areas</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {lawyer.practiceAreas?.map((area, i) => (
                  <span key={i} style={{
                    fontFamily: "var(--sans)", fontSize: "10px", fontWeight: 500,
                    letterSpacing: "0.06em", padding: "5px 11px",
                    border: "1px solid var(--stone)", color: "var(--slate)",
                    background: "var(--white)", borderRadius: "1px",
                  }}>
                    {area}
                  </span>
                ))}
              </div>
            </div>

            {/* Credentials Section */}
            {(lawyer.education || lawyer.certifications?.length > 0) && (
              <div>
                <div style={{
                  fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                  letterSpacing: "0.22em", textTransform: "uppercase",
                  color: "var(--gold)", marginBottom: "20px",
                }}>Credentials</div>
                
                {lawyer.education && (
                  <div style={{ marginBottom: "16px" }}>
                    <div style={{ fontSize: "11px", color: "var(--mist)", marginBottom: "4px" }}>Education</div>
                    <div style={{ fontFamily: "var(--serif)", fontSize: "14px" }}>{lawyer.education}</div>
                  </div>
                )}
                
                {lawyer.certifications?.length > 0 && (
                  <div>
                    <div style={{ fontSize: "11px", color: "var(--mist)", marginBottom: "4px" }}>Certifications</div>
                    {lawyer.certifications.map((cert, i) => (
                      <div key={i} style={{ fontFamily: "var(--serif)", fontSize: "14px", marginBottom: "2px" }}>• {cert}</div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </aside>

          {/* Main Content */}
          <div style={{ padding: "36px 48px", display: "flex", flexDirection: "column", gap: "40px" }}>
            {/* Stats */}
            <div>
              <div style={{
                fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                letterSpacing: "0.22em", textTransform: "uppercase",
                color: "var(--gold)", marginBottom: "20px",
              }}>Track Record</div>
              
              <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "16px" }}>
                <div style={{
                  padding: "22px 20px", background: "var(--white)",
                  border: "1px solid var(--stone)", borderTop: "2px solid var(--gold)",
                }}>
                  <div style={{ color: "var(--gold)", fontSize: "14px", marginBottom: "4px" }}><FaBriefcase /></div>
                  <div style={{
                    fontFamily: "var(--display)", fontSize: "24px", fontWeight: 600,
                    color: "var(--ink)", lineHeight: 1,
                  }}>{lawyer.experience}</div>
                  <div style={{
                    fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                    letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--mist)",
                  }}>Years</div>
                </div>
                
                <div style={{
                  padding: "22px 20px", background: "var(--white)",
                  border: "1px solid var(--stone)", borderTop: "2px solid var(--gold)",
                }}>
                  <div style={{ color: "var(--gold)", fontSize: "14px", marginBottom: "4px" }}><FaStar /></div>
                  <div style={{
                    fontFamily: "var(--display)", fontSize: "24px", fontWeight: 600,
                    color: "var(--ink)", lineHeight: 1,
                  }}>{lawyer.rating}</div>
                  <div style={{
                    fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                    letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--mist)",
                  }}>Rating</div>
                  <div style={{ fontSize: "11px", color: "var(--silver)", marginTop: "2px" }}>/5.0</div>
                </div>
                
                <div style={{
                  padding: "22px 20px", background: "var(--white)",
                  border: "1px solid var(--stone)", borderTop: "2px solid var(--gold)",
                }}>
                  <div style={{ color: "var(--gold)", fontSize: "14px", marginBottom: "4px" }}><FaCheckCircle /></div>
                  <div style={{
                    fontFamily: "var(--display)", fontSize: "24px", fontWeight: 600,
                    color: "var(--ink)", lineHeight: 1,
                  }}>{lawyer.casesHandled ? `${lawyer.casesHandled}+` : "N/A"}</div>
                  <div style={{
                    fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                    letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--mist)",
                  }}>Cases</div>
                </div>
              </div>
            </div>

            {/* Bio */}
            <div>
              <div style={{
                fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                letterSpacing: "0.22em", textTransform: "uppercase",
                color: "var(--gold)", marginBottom: "20px",
              }}>Biography</div>
              <p style={{
                fontFamily: "var(--serif)", fontSize: "16px",
                lineHeight: "1.9", color: "var(--slate)",
              }}>{lawyer.bio}</p>
            </div>

            {/* Notable Matters */}
            {lawyer.notableMatters?.length > 0 && (
              <div>
                <div style={{
                  fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                  letterSpacing: "0.22em", textTransform: "uppercase",
                  color: "var(--gold)", marginBottom: "20px",
                }}>Notable Matters</div>
                <ul style={{ listStyle: "none" }}>
                  {lawyer.notableMatters.map((matter, i) => (
                    <li key={i} style={{
                      padding: "12px 0",
                      borderBottom: i < lawyer.notableMatters.length - 1 ? "1px solid var(--stone)" : "none",
                      fontFamily: "var(--serif)", fontSize: "15px", lineHeight: 1.6
                    }}>
                      • {matter}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Contact */}
            <div>
              <div style={{
                fontFamily: "var(--sans)", fontSize: "9px", fontWeight: 600,
                letterSpacing: "0.22em", textTransform: "uppercase",
                color: "var(--gold)", marginBottom: "20px",
              }}>Contact</div>
              
              <div className="contact-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: "12px" }}>
                {lawyer.phone && (
                  <a href={`tel:${lawyer.phone.replace(/\s/g, "")}`} style={{
                    display: "flex", gap: "13px", padding: "14px 16px",
                    border: "1px solid var(--stone)", textDecoration: "none",
                    background: "var(--cream)", cursor: "pointer",
                  }}>
                    <span style={{
                      width: "34px", height: "34px", background: "var(--gold-dim)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "var(--gold)", fontSize: "12px", borderRadius: "1px",
                    }}><FaPhone /></span>
                    <div>
                      <div style={{ fontSize: "11px", fontWeight: 600 }}>{formatPhoneNumber(lawyer.phone)}</div>
                      <div style={{ fontSize: "11px", color: "var(--mist)" }}>Direct line</div>
                    </div>
                  </a>
                )}
                
                {lawyer.email && (
                  <a href={`mailto:${lawyer.email}`} style={{
                    display: "flex", gap: "13px", padding: "14px 16px",
                    border: "1px solid var(--stone)", textDecoration: "none",
                    background: "var(--cream)", cursor: "pointer",
                  }}>
                    <span style={{
                      width: "34px", height: "34px", background: "var(--gold-dim)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "var(--gold)", fontSize: "12px", borderRadius: "1px",
                    }}><FaEnvelope /></span>
                    <div>
                      <div style={{ fontSize: "11px", fontWeight: 600 }}>{lawyer.email}</div>
                      <div style={{ fontSize: "11px", color: "var(--mist)" }}>Respond within 24h</div>
                    </div>
                  </a>
                )}

                {lawyer.officeAddress && (
                  <a 
                    href={`https://maps.google.com/?q=${encodeURIComponent(lawyer.officeAddress)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex", gap: "13px", padding: "14px 16px",
                      border: "1px solid var(--stone)", textDecoration: "none",
                      background: "var(--cream)", cursor: "pointer",
                    }}
                  >
                    <span style={{
                      width: "34px", height: "34px", background: "var(--gold-dim)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "var(--gold)", fontSize: "12px", borderRadius: "1px",
                    }}><FaMapMarkerAlt /></span>
                    <div>
                      <div style={{ fontSize: "11px", fontWeight: 600 }}>Office</div>
                      <div style={{ fontSize: "11px", color: "var(--mist)" }}>{lawyer.officeAddress}</div>
                    </div>
                  </a>
                )}

                {lawyer.socialMedia?.linkedin && (
                  <a 
                    href={lawyer.socialMedia.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex", gap: "13px", padding: "14px 16px",
                      border: "1px solid var(--stone)", textDecoration: "none",
                      background: "var(--cream)", cursor: "pointer",
                    }}
                  >
                    <span style={{
                      width: "34px", height: "34px", background: "var(--gold-dim)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "var(--gold)", fontSize: "12px", borderRadius: "1px",
                    }}><FaLinkedin /></span>
                    <div>
                      <div style={{ fontSize: "11px", fontWeight: 600 }}>LinkedIn</div>
                      <div style={{ fontSize: "11px", color: "var(--mist)" }}>Professional profile</div>
                    </div>
                  </a>
                )}
              </div>
            </div>

            {/* CTA */}
            <div className="action-row" style={{ display: "flex", gap: "16px" }}>
              <button
                onClick={handleSchedule}
                style={{
                  flex: "2", padding: "17px 28px", background: "var(--gold)",
                  color: "var(--white)", border: "none", cursor: "pointer",
                  fontFamily: "var(--sans)", fontSize: "10px", fontWeight: 600,
                  letterSpacing: "0.22em", textTransform: "uppercase",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                }}
              >
                <FaCalendarAlt size={11} />
                Schedule Consultation
              </button>
              
              {lawyer.phone && (
                <button
                  onClick={handleCall}
                  style={{
                    flex: "1", padding: "17px 28px", background: "transparent",
                    color: "var(--ink)", border: "1px solid var(--silver)", cursor: "pointer",
                    fontFamily: "var(--sans)", fontSize: "10px", fontWeight: 600,
                    letterSpacing: "0.22em", textTransform: "uppercase",
                    display: "flex", alignItems: "center", justifyContent: "center", gap: "10px",
                  }}
                >
                  <FaPhone size={11} />
                  Call
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Scroll to Top */}
      <button
        onClick={handleScrollToTop}
        style={{
          position: "fixed", bottom: "28px", right: "28px",
          width: "44px", height: "44px", background: "var(--charcoal)",
          color: "var(--gold)", border: `1px solid ${COLORS.goldRule}`,
          cursor: "pointer", fontSize: "18px", borderRadius: "2px",
        }}
      >
        ↑
      </button>
    </div>
  );
};

export default LawyerProfile;
