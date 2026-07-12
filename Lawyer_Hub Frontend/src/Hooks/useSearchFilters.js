// src/hooks/useSearchFilters.js
import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

/**
 * Reads search-filter state from the URL query string and exposes
 * helpers to mutate it. Components stay in sync automatically via
 * React Router's location subscription.
 *
 * @returns {{
 *   filters: {
 *     issue: string,
 *     location: string,
 *     language: string,
 *     minRating: number,
 *     availableOnly: boolean
 *   },
 *   removeFilter: (key: string) => void,
 *   clearAllFilters: () => void,
 *   isLoading: boolean
 * }}
 */
export const useSearchFilters = () => {
  const location = useLocation();
  const navigate  = useNavigate();

  const params = useMemo(
    () => new URLSearchParams(location.search),
    [location.search]
  );

  const filters = useMemo(() => {
    const issue       = params.get("issue")?.toLowerCase()
                     || params.get("practiceArea")?.toLowerCase()
                     || "";
    const loc         = params.get("location")?.toLowerCase()  || "";
    const language    = params.get("language")?.toLowerCase()  || "";
    const minRating   = parseFloat(params.get("minRating"))    || 0;
    const availableOnly = params.get("availableOnly") === "true";

    return { issue, location: loc, language, minRating, availableOnly };
  }, [params]);

  /**
   * Remove a single filter from the URL.
   * "issue" maps to either the "issue" or "practiceArea" param,
   * whichever is currently set.
   */
  const removeFilter = useCallback(
    (key) => {
      const next = new URLSearchParams(params);
      if (key === "issue") {
        next.delete("issue");
        next.delete("practiceArea");
      } else {
        next.delete(key);
      }
      navigate(`/search?${next.toString()}`);
    },
    [navigate, params]
  );

  const clearAllFilters = useCallback(
    () => navigate("/search"),
    [navigate]
  );

  return {
    filters,
    removeFilter,
    clearAllFilters,
    isLoading: false, // extend here if you fetch lawyers asynchronously
  };
};