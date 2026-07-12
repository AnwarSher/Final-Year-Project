// src/pages/Search.jsx
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { lawyers } from "../data/lawyers"; // Import actual data

const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

const Search = () => {
  const query = useQuery();
  const [filteredLawyers, setFilteredLawyers] = useState([]);

  useEffect(() => {
    const practiceArea = query.get("practiceArea") || "";
    const location = query.get("location") || "";
    const language = query.get("language") || ""; // Changed from "type"

    let results = [...lawyers];

    // Filter by practice area/specialization
    if (practiceArea) {
      const searchTerm = practiceArea.toLowerCase();
      results = results.filter((lawyer) =>
        lawyer.specialization?.toLowerCase().includes(searchTerm) ||
        lawyer.practiceAreas?.some(area => area.toLowerCase().includes(searchTerm))
      );
    }

    // Filter by location (handles "New York, NY" format)
    if (location) {
      const searchLocation = location.toLowerCase();
      results = results.filter((lawyer) =>
        lawyer.location?.toLowerCase().includes(searchLocation)
      );
    }

    // Filter by language (replaces the old "type" filter)
    if (language) {
      results = results.filter((lawyer) =>
        lawyer.languages?.some(lang => lang.toLowerCase() === language.toLowerCase())
      );
    }

    setFilteredLawyers(results);
  }, [query]);

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Search Results</h2>

      {filteredLawyers.length === 0 ? (
        <div className="alert alert-info">No lawyers found for your criteria.</div>
      ) : (
        <>
          <p className="text-muted mb-4">Found {filteredLawyers.length} lawyer(s)</p>
          <div className="row">
            {filteredLawyers.map((lawyer) => (
              <div key={lawyer.id} className="col-md-6 col-lg-4 mb-4">
                <div className="card h-100 shadow-sm border-0">
                  <div className="card-body">
                    <div className="d-flex align-items-center mb-3">
                      <div 
                        className="rounded-circle d-flex align-items-center justify-content-center me-3"
                        style={{
                          width: 50,
                          height: 50,
                          background: lawyer.avatarBg || "#1e2220",
                          color: "white",
                          fontWeight: "bold"
                        }}
                      >
                        {lawyer.avatar}
                      </div>
                      <div>
                        <h5 className="card-title mb-0">{lawyer.name}</h5>
                        <small className="text-muted">{lawyer.title}</small>
                      </div>
                    </div>
                    
                    <p className="card-text">
                      <strong>Practice:</strong> {lawyer.specialization}
                    </p>
                    <p className="card-text">
                      <strong>Location:</strong> {lawyer.location}
                    </p>
                    <p className="card-text">
                      <strong>Experience:</strong> {lawyer.experience}
                    </p>
                    <p className="card-text">
                      <strong>Languages:</strong> {lawyer.languages?.join(", ")}
                    </p>
                    
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <span className="badge bg-warning text-dark">
                        ★ {lawyer.rating} ({lawyer.reviews} reviews)
                      </span>
                      <span className={`badge ${lawyer.available ? 'bg-success' : 'bg-secondary'}`}>
                        {lawyer.available ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Search;