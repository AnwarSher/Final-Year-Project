import React from "react";
import { useNavigate } from "react-router-dom";
import {
  FaStar, FaStarHalfAlt, FaRegStar, FaCheckCircle,
  FaMapMarkerAlt, FaBriefcase, FaBalanceScale,
  FaPhone, FaEnvelope, FaArrowRight,
} from "react-icons/fa";
import { getLawyerPrimaryId } from "../utils/lawyerAdapters";
import "./LawyerCard.css";

const StarRating = ({ rating = 0 }) => (
  <div className="stars-container">
    {[1, 2, 3, 4, 5].map((n) => {
      if (rating >= n) return <FaStar key={n} className="star-icon filled" />;
      if (rating >= n - 0.5) return <FaStarHalfAlt key={n} className="star-icon half" />;
      return <FaRegStar key={n} className="star-icon empty" />;
    })}
  </div>
);

const LawyerCard = ({ lawyer }) => {
  const navigate = useNavigate();
  const id = getLawyerPrimaryId(lawyer);
  const areas = (lawyer.practiceAreas?.length
    ? lawyer.practiceAreas
    : [lawyer.specialization || lawyer.area]).filter(Boolean);
  const extra = areas.length - 3;

  const handleView = (e) => {
    e.stopPropagation();
    navigate(`/lawyer/${id}`);
  };

  return (
    <article
      className="professional-lawyer-card"
      onClick={() => navigate(`/lawyer/${id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(`/lawyer/${id}`)}
    >
      <div className="card-band" />
      {lawyer.verified !== false && (
        <span className="verified-badge">
          <FaCheckCircle /> Verified
        </span>
      )}

      <div className="lawyer-photo-container">
        <div className="photo-wrapper">
          {lawyer.photo ? (
            <img className="lawyer-photo" src={lawyer.photo} alt={lawyer.name} />
          ) : (
            <div
              className="lawyer-photo"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: lawyer.avatarBg || "linear-gradient(135deg,#1e2220,#4a4f4c)",
                color: "#c4a265",
                fontFamily: "var(--c-serif)",
                fontSize: "1.4rem",
                fontWeight: 600,
              }}
            >
              {lawyer.avatar || lawyer.name?.charAt(0)}
            </div>
          )}
        </div>
        <span className={`status-indicator ${lawyer.available !== false ? "available" : "busy"}`}>
          <span className="status-dot" />
          {lawyer.available !== false ? "Available" : "Busy"}
        </span>
      </div>

      <div className="lawyer-info">
        <h3 className="lawyer-name">{lawyer.name}</h3>
        <div className="lawyer-specialization">
          <FaBalanceScale className="spec-icon" />
          {lawyer.specialization || lawyer.area || "General Practice"}
        </div>
        <div className="lawyer-rating">
          <StarRating rating={lawyer.rating || 0} />
          <span className="rating-value">{lawyer.rating || "—"}</span>
          <span className="rating-count">({lawyer.reviews || lawyer.cases || 0} reviews)</span>
        </div>
        <div className="lawyer-location">
          <FaMapMarkerAlt className="location-icon" />
          {lawyer.location || lawyer.city || "Pakistan"}
        </div>
        <div className="lawyer-experience">
          <span className="experience-badge">
            <FaBriefcase /> {lawyer.experience || "Experience N/A"}
          </span>
        </div>
        <div className="practice-areas">
          {areas.slice(0, 3).map((area) => (
            <span key={area} className="practice-tag">{area}</span>
          ))}
          {extra > 0 && <span className="practice-tag more">+{extra} more</span>}
        </div>
      </div>

      <div className="fee-row">
        <span className="fee-label">Consultation</span>
        <span className="fee-value">{lawyer.fee || "Contact for fee"}</span>
      </div>

      <button type="button" className="view-profile-btn" onClick={handleView}>
        View Profile <FaArrowRight className="btn-icon" />
      </button>

      <div className="contact-row">
        {lawyer.phone && (
          <a href={`tel:${lawyer.phone}`} className="contact-link" onClick={(e) => e.stopPropagation()}>
            <FaPhone /> {lawyer.phone}
          </a>
        )}
        {lawyer.email && (
          <a href={`mailto:${lawyer.email}`} className="contact-link" onClick={(e) => e.stopPropagation()}>
            <FaEnvelope /> {lawyer.email}
          </a>
        )}
      </div>
    </article>
  );
};

export default LawyerCard;
