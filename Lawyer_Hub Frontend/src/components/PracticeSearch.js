// src/components/PracticeSearch.js
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const PracticeSearch = ({ areas }) => {
  const [practice, setPractice] = useState("");
  const [location, setLocation] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const slug = practice.toLowerCase().replace(/ /g, "-");
    // Navigate to search page or issue/category detail
    navigate(`/search?practice=${slug}&location=${location}`);
  };

  return (
    <div className="practice-search container my-4 p-4 bg-white rounded shadow-sm">
      <h3 className="mb-3 text-center">Browse All Law Firm Areas of Practice</h3>
      <form className="d-flex flex-wrap gap-2 justify-content-center" onSubmit={handleSearch}>
        <select
          className="form-select"
          value={practice}
          onChange={(e) => setPractice(e.target.value)}
          required
        >
          <option value="">Select Practice Area</option>
          {areas.map((area, index) => (
            <option key={index} value={area}>
              {area}
            </option>
          ))}
        </select>

        <input
          type="text"
          className="form-control"
          placeholder="City or Location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>
    </div>
  );
};

export default PracticeSearch;
