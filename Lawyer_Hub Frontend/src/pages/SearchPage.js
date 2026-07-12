/* eslint-disable no-unused-vars */
import React, { useCallback, useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LawyerCard from "../components/LawyerCard";
import { lawyerAPI } from "../services/api";
import { normalizeLawyer } from "../utils/lawyerAdapters";
import { useSearchFilters } from "../Hooks/useSearchFilters";
import "./SearchPage.css";

const SORT_OPTIONS = [
  { value: "relevance",  label: "Relevance" },
  { value: "rating",     label: "Highest Rated" },
  { value: "reviews",    label: "Most Reviews" },
  { value: "experience", label: "Most Experienced" },
  { value: "name",       label: "Name (A–Z)" },
];

const MAX_QUICK_AREAS = 6;

const extractExperienceYears = (lawyer) => {
  if (lawyer.exp) return Number(lawyer.exp);
  const match = String(lawyer.experience || "").match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
};

const sortLawyers = (results, sortType) => {
  const copy = [...results];
  switch (sortType) {
    case "rating":
      return copy.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    case "reviews":
      return copy.sort((a, b) => (b.reviews || b.cases || 0) - (a.reviews || a.cases || 0));
    case "experience":
      return copy.sort((a, b) => extractExperienceYears(b) - extractExperienceYears(a));
    case "name":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case "relevance":
    default:
      return copy;
  }
};

const applyFilters = (lawyers, { issue, location, language, minRating, availableOnly }) =>
  lawyers.filter((lawyer) => {
    if (issue) {
      const term = issue.toLowerCase();
      const matchesSpec = lawyer.specialization?.toLowerCase().includes(term);
      const matchesArea = lawyer.area?.toLowerCase().includes(term);
      const matchesAreas = lawyer.practiceAreas?.some((a) => a.toLowerCase().includes(term));
      const matchesCats = lawyer.categories?.some((c) => c.toLowerCase().includes(term));
      if (!matchesSpec && !matchesArea && !matchesAreas && !matchesCats) return false;
    }
    if (location) {
      const loc = (lawyer.location || lawyer.city || "").toLowerCase();
      if (!loc.includes(location.toLowerCase())) return false;
    }
    if (language && !lawyer.languages?.some((l) =>
      l.toLowerCase().includes(language.toLowerCase())
    )) return false;
    if (minRating && minRating > 0 && (lawyer.rating || 0) < minRating) return false;
    if (availableOnly && lawyer.available === false) return false;
    return true;
  });

const LoadingState = () => (
  <div className="search-page" role="status" aria-live="polite" aria-label="Loading results">
    <div className="loading-container">
      <div className="loading-spinner" aria-hidden="true" />
      <p className="loading-text">Loading verified lawyers…</p>
    </div>
  </div>
);

const FilterBadge = ({ label, onRemove }) => (
  <span className="filter-badge">
    {label}
    <button className="filter-badge__remove" onClick={onRemove} aria-label={`Remove filter: ${label}`}>×</button>
  </span>
);

const ActiveFilters = ({ filters, onRemove, onClearAll }) => {
  const badges = [
    filters.issue && { key: "issue", label: `Issue: ${filters.issue}` },
    filters.location && { key: "location", label: `Location: ${filters.location}` },
    filters.language && { key: "language", label: `Language: ${filters.language}` },
    filters.minRating > 0 && { key: "minRating", label: `★ ${filters.minRating}+ rating` },
    filters.availableOnly && { key: "availableOnly", label: "Available only" },
  ].filter(Boolean);

  if (badges.length === 0) return null;

  return (
    <div className="active-filters" role="region" aria-label="Active filters">
      <span className="active-filters__label">Active filters:</span>
      {badges.map(({ key, label }) => (
        <FilterBadge key={key} label={label} onRemove={() => onRemove(key)} />
      ))}
      <button className="clear-all-btn" onClick={onClearAll}>Clear all</button>
    </div>
  );
};

const EmptyState = ({ practiceAreas, locations, onNavigate }) => (
  <div className="empty-state" role="region" aria-label="No results found">
    <div className="empty-state-icon" aria-hidden="true">🔍</div>
    <h3 className="empty-state-title">No lawyers found</h3>
    <p className="empty-state-message">We couldn't find any verified lawyers matching your criteria.</p>
    <ul className="suggestions-list">
      <li>Use different keywords for your legal issue</li>
      <li>Broaden your location search</li>
      <li>Remove some filters</li>
    </ul>
    {practiceAreas.length > 0 && (
      <div className="quick-filters">
        <div className="quick-filter-group">
          <h6>Popular practice areas</h6>
          <div className="filter-chips">
            {practiceAreas.slice(0, MAX_QUICK_AREAS).map((area) => (
              <button
                key={area}
                className="filter-chip"
                onClick={() => onNavigate(`/search?practiceArea=${encodeURIComponent(area)}`)}
              >
                {area}
              </button>
            ))}
          </div>
        </div>
        {locations.length > 0 && (
          <div className="quick-filter-group">
            <h6>Popular locations</h6>
            <div className="filter-chips">
              {locations.map((loc) => (
                <button
                  key={loc}
                  className="filter-chip"
                  onClick={() => onNavigate(`/search?location=${encodeURIComponent(loc)}`)}
                >
                  {loc}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    )}
  </div>
);

const ConsultationCTA = ({ onContact }) => (
  <div className="consultation-card">
    <h3 className="consultation-title">Need help finding the right lawyer?</h3>
    <p className="consultation-text">Our team can help match you with the perfect attorney for your case.</p>
    <button className="consultation-btn" onClick={onContact}>Get Free Consultation →</button>
  </div>
);

const SearchPage = () => {
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState("relevance");
  const [lawyers, setLawyers] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const { filters, removeFilter, clearAllFilters, isLoading } = useSearchFilters();

  useEffect(() => {
    const load = async () => {
      setFetching(true);
      setFetchError("");
      try {
        const res = await lawyerAPI.getAll();
        const list = Array.isArray(res.data) ? res.data.map(normalizeLawyer) : [];
        setLawyers(list);
      } catch (err) {
        setFetchError(err.message || "Failed to load lawyers.");
        setLawyers([]);
      } finally {
        setFetching(false);
      }
    };
    load();
  }, []);

  const filteredLawyers = useMemo(
    () => sortLawyers(applyFilters(lawyers, filters), sortBy),
    [lawyers, filters, sortBy]
  );

  const uniqueLocations = useMemo(() => {
    const locs = lawyers.map((l) => l.location || l.city).filter(Boolean);
    return [...new Set(locs)].sort();
  }, [lawyers]);

  const uniquePracticeAreas = useMemo(() => {
    const all = lawyers.flatMap((l) => l.practiceAreas?.length ? l.practiceAreas : [l.area]).filter(Boolean);
    return [...new Set(all)].sort();
  }, [lawyers]);

  const stats = useMemo(() => {
    if (!lawyers.length) return { total: 0, available: 0, avgRating: "0.0" };
    const available = lawyers.filter((l) => l.available !== false).length;
    const avg = lawyers.reduce((sum, l) => sum + (l.rating || 0), 0) / lawyers.length;
    return { total: lawyers.length, available, avgRating: avg.toFixed(1) };
  }, [lawyers]);

  const handleNavigate = useCallback((path) => navigate(path), [navigate]);
  const handleContact = useCallback(() => navigate("/contact"), [navigate]);

  if (isLoading || fetching) return <LoadingState />;

  const resultCount = filteredLawyers.length;

  return (
    <div className="search-page">
      <div className="search-container">
        <header className="search-header">
          <h1 className="search-title">Search Results</h1>
          <p className="search-subtitle">Browse verified legal professionals approved by our admin team</p>
          {fetchError && <p className="search-subtitle" style={{ color: "#c0392b" }}>{fetchError}</p>}
          <div className="stats-bar">
            <span className="stat">{stats.total} Verified Lawyers</span>
            <span className="stat-divider">•</span>
            <span className="stat">{stats.available} Available Now</span>
            <span className="stat-divider">•</span>
            <span className="stat">★ {stats.avgRating} Avg Rating</span>
          </div>
        </header>

        <ActiveFilters filters={filters} onRemove={removeFilter} onClearAll={clearAllFilters} />

        <div className="search-summary" role="status" aria-live="polite">
          <p className="results-count">
            Found <strong>{resultCount}</strong> {resultCount === 1 ? "lawyer" : "lawyers"}
            {filters.issue && <> matching <span className="search-query-highlight">"{filters.issue}"</span></>}
            {filters.location && <> in <span className="search-query-highlight">"{filters.location}"</span></>}
          </p>
          {resultCount > 0 && (
            <div className="sort-control">
              <label htmlFor="sortBy" className="sort-label">Sort by:</label>
              <select id="sortBy" className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                {SORT_OPTIONS.map(({ value, label }) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {resultCount === 0 ? (
          <EmptyState
            practiceAreas={uniquePracticeAreas}
            locations={uniqueLocations.slice(0, 6)}
            onNavigate={handleNavigate}
          />
        ) : (
          <>
            <section className="results-grid" aria-label={`${resultCount} lawyer results`}>
              {filteredLawyers.map((lawyer) => (
                <LawyerCard key={lawyer.id} lawyer={lawyer} />
              ))}
            </section>
            <div className="results-footer">
              <p className="text-muted">
                Showing <strong>{resultCount}</strong> of <strong>{lawyers.length}</strong> verified lawyers
              </p>
            </div>
          </>
        )}

        <footer className="search-footer">
          <ConsultationCTA onContact={handleContact} />
        </footer>
      </div>
    </div>
  );
};

export default SearchPage;
