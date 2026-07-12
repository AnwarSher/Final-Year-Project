import React, { useState } from 'react';
import { 
  FaFilter, 
  FaMapMarkerAlt, 
  FaGavel, 
  FaStar, 
  FaDollarSign, 
  FaTimes,
  FaChevronDown,
  FaChevronUp,
  FaCheck,
  FaSearch
} from 'react-icons/fa';

const FilterPanel = ({ 
  filters, 
  setFilters, 
  availableLocations = [], 
  availablePracticeAreas = [],
  onApplyFilters,
  onResetFilters
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [tempFilters, setTempFilters] = useState(filters);

  // Common practice areas
  const defaultPracticeAreas = [
    'Family Law', 'Criminal Defense', 'Corporate Law', 'Immigration',
    'Personal Injury', 'Real Estate', 'Intellectual Property', 'Tax Law',
    'Employment Law', 'Bankruptcy', 'Estate Planning', 'Civil Rights'
  ];

  // Rating options
  const ratingOptions = [
    { value: 4.5, label: '4.5+ Stars' },
    { value: 4, label: '4+ Stars' },
    { value: 3.5, label: '3.5+ Stars' },
    { value: 3, label: '3+ Stars' },
  ];

  // Experience options
  const experienceOptions = [
    { value: 20, label: '20+ Years' },
    { value: 15, label: '15+ Years' },
    { value: 10, label: '10+ Years' },
    { value: 5, label: '5+ Years' },
    { value: 0, label: 'Any' },
  ];

  // Fee range options
  const feeOptions = [
    { value: 'free', label: 'Free Consultation' },
    { value: 'low', label: 'Under $100' },
    { value: 'medium', label: '$100 - $500' },
    { value: 'high', label: '$500+' },
    { value: 'any', label: 'Any Fee' },
  ];

  const handleApply = () => {
    setFilters(tempFilters);
    onApplyFilters?.(tempFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      location: '',
      practiceArea: '',
      minRating: 0,
      minExperience: 0,
      feeRange: 'any',
      isVerified: false,
      availability: []
    };
    setTempFilters(resetFilters);
    setFilters(resetFilters);
    onResetFilters?.();
  };

  const handleLocationSelect = (location) => {
    setTempFilters(prev => ({
      ...prev,
      location: prev.location === location ? '' : location
    }));
  };

  const handlePracticeAreaSelect = (area) => {
    setTempFilters(prev => ({
      ...prev,
      practiceArea: prev.practiceArea === area ? '' : area
    }));
  };

  const handleRatingSelect = (rating) => {
    setTempFilters(prev => ({
      ...prev,
      minRating: prev.minRating === rating ? 0 : rating
    }));
  };

  const handleExperienceSelect = (exp) => {
    setTempFilters(prev => ({
      ...prev,
      minExperience: prev.minExperience === exp ? 0 : exp
    }));
  };

  const handleFeeSelect = (fee) => {
    setTempFilters(prev => ({
      ...prev,
      feeRange: prev.feeRange === fee ? 'any' : fee
    }));
  };

  const toggleAvailability = (day) => {
    setTempFilters(prev => {
      const newAvailability = prev.availability.includes(day)
        ? prev.availability.filter(d => d !== day)
        : [...prev.availability, day];
      return { ...prev, availability: newAvailability };
    });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (tempFilters.location) count++;
    if (tempFilters.practiceArea) count++;
    if (tempFilters.minRating > 0) count++;
    if (tempFilters.minExperience > 0) count++;
    if (tempFilters.feeRange !== 'any') count++;
    if (tempFilters.isVerified) count++;
    if (tempFilters.availability.length > 0) count++;
    return count;
  };

  const availableDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className={`filter-panel ${isExpanded ? 'expanded' : ''}`}>
      <div className="filter-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="filter-header-content">
          <FaFilter className="filter-icon" />
          <span className="filter-title">Filters</span>
          {getActiveFiltersCount() > 0 && (
            <span className="filter-count-badge">{getActiveFiltersCount()}</span>
          )}
        </div>
        <div className="filter-toggle">
          {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
        </div>
      </div>

      <div className="filter-content">
        {/* Location Filter */}
        <div className="filter-section">
          <div className="filter-section-header">
            <FaMapMarkerAlt className="section-icon" />
            <span className="section-title">Location</span>
          </div>
          <div className="filter-input-group">
            <FaSearch className="search-icon" />
            <input
              type="text"
              className="filter-input"
              placeholder="Search location..."
              value={tempFilters.location}
              onChange={(e) => setTempFilters(prev => ({ ...prev, location: e.target.value }))}
            />
            {tempFilters.location && (
              <button 
                className="clear-btn"
                onClick={() => setTempFilters(prev => ({ ...prev, location: '' }))}
              >
                <FaTimes />
              </button>
            )}
          </div>
          
          {/* Popular locations */}
          <div className="filter-chips">
            {availableLocations.slice(0, 5).map((location, idx) => (
              <button
                key={idx}
                className={`filter-chip ${tempFilters.location === location ? 'active' : ''}`}
                onClick={() => handleLocationSelect(location)}
              >
                {location}
                {tempFilters.location === location && <FaCheck className="check-icon" />}
              </button>
            ))}
          </div>
        </div>

        {/* Practice Area Filter */}
        <div className="filter-section">
          <div className="filter-section-header">
            <FaGavel className="section-icon" />
            <span className="section-title">Practice Area</span>
          </div>
          <div className="filter-input-group">
            <FaSearch className="search-icon" />
            <input
              type="text"
              className="filter-input"
              placeholder="Search practice area..."
              value={tempFilters.practiceArea}
              onChange={(e) => setTempFilters(prev => ({ ...prev, practiceArea: e.target.value }))}
            />
            {tempFilters.practiceArea && (
              <button 
                className="clear-btn"
                onClick={() => setTempFilters(prev => ({ ...prev, practiceArea: '' }))}
              >
                <FaTimes />
              </button>
            )}
          </div>
          
          {/* Common practice areas */}
          <div className="filter-chips">
            {(availablePracticeAreas.length > 0 ? availablePracticeAreas : defaultPracticeAreas)
              .slice(0, 8)
              .map((area, idx) => (
              <button
                key={idx}
                className={`filter-chip ${tempFilters.practiceArea === area ? 'active' : ''}`}
                onClick={() => handlePracticeAreaSelect(area)}
              >
                {area}
                {tempFilters.practiceArea === area && <FaCheck className="check-icon" />}
              </button>
            ))}
          </div>
        </div>

        {/* Rating Filter */}
        <div className="filter-section">
          <div className="filter-section-header">
            <FaStar className="section-icon" />
            <span className="section-title">Minimum Rating</span>
          </div>
          <div className="filter-options">
            {ratingOptions.map((option, idx) => (
              <button
                key={idx}
                className={`filter-option ${tempFilters.minRating === option.value ? 'active' : ''}`}
                onClick={() => handleRatingSelect(option.value)}
              >
                <div className="rating-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FaStar 
                      key={star}
                      className={`star ${star <= option.value ? 'filled' : 'empty'}`}
                    />
                  ))}
                </div>
                <span>{option.label}</span>
                {tempFilters.minRating === option.value && <FaCheck className="check-icon" />}
              </button>
            ))}
          </div>
        </div>

        {/* Experience Filter */}
        <div className="filter-section">
          <div className="filter-section-header">
            <span className="section-icon">⏳</span>
            <span className="section-title">Experience</span>
          </div>
          <div className="filter-chips">
            {experienceOptions.map((option, idx) => (
              <button
                key={idx}
                className={`filter-chip ${tempFilters.minExperience === option.value ? 'active' : ''}`}
                onClick={() => handleExperienceSelect(option.value)}
              >
                {option.label}
                {tempFilters.minExperience === option.value && <FaCheck className="check-icon" />}
              </button>
            ))}
          </div>
        </div>

        {/* Consultation Fee Filter */}
        <div className="filter-section">
          <div className="filter-section-header">
            <FaDollarSign className="section-icon" />
            <span className="section-title">Consultation Fee</span>
          </div>
          <div className="filter-chips">
            {feeOptions.map((option, idx) => (
              <button
                key={idx}
                className={`filter-chip ${tempFilters.feeRange === option.value ? 'active' : ''}`}
                onClick={() => handleFeeSelect(option.value)}
              >
                {option.label}
                {tempFilters.feeRange === option.value && <FaCheck className="check-icon" />}
              </button>
            ))}
          </div>
        </div>

        {/* Availability Filter */}
        <div className="filter-section">
          <div className="filter-section-header">
            <span className="section-icon">📅</span>
            <span className="section-title">Availability</span>
          </div>
          <div className="availability-grid">
            {availableDays.map((day, idx) => (
              <button
                key={idx}
                className={`availability-day ${tempFilters.availability.includes(day) ? 'selected' : ''}`}
                onClick={() => toggleAvailability(day)}
              >
                {day.slice(0, 3)}
                {tempFilters.availability.includes(day) && <FaCheck className="day-check" />}
              </button>
            ))}
          </div>
        </div>

        {/* Verified Lawyers Only */}
        <div className="filter-section">
          <div className="checkbox-filter">
            <input
              type="checkbox"
              id="verifiedOnly"
              checked={tempFilters.isVerified}
              onChange={(e) => setTempFilters(prev => ({ ...prev, isVerified: e.target.checked }))}
            />
            <label htmlFor="verifiedOnly">
              <span className="checkbox-label">Verified Lawyers Only</span>
              <span className="checkbox-description">Show only verified and background-checked lawyers</span>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="filter-actions">
          <button 
            className="apply-btn"
            onClick={handleApply}
          >
            <FaFilter className="me-2" />
            Apply Filters
          </button>
          <button 
            className="reset-btn"
            onClick={handleReset}
          >
            <FaTimes className="me-2" />
            Reset All
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;