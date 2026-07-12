import React from "react";
import LawyerCard from "./LawyerCard";
import { lawyers } from "../data/lawyers";

const LawyerGrid = () => {
  return (
    <div className="row g-4">
      {lawyers.map((lawyer) => (
        <div className="col-md-3 col-sm-6" key={lawyer.id}>
          <LawyerCard lawyer={lawyer} />
        </div>
      ))}
    </div>
  );
};

export default LawyerGrid;
