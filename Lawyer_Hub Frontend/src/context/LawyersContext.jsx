/* eslint-disable no-dupe-keys */
// src/context/LawyersContext.jsx
// ─────────────────────────────────────────────────────────────────────────────
//  Single source-of-truth for the lawyers list.
//  • Seeded from the LAWYERS constant on first load (localStorage key absent).
//  • All mutations (add / update / remove) persist to localStorage immediately.
//  • Home.jsx and Admin.jsx both consume this context — changes are instant.
// ─────────────────────────────────────────────────────────────────────────────
import React, {
  createContext, useContext, useState, useCallback, useEffect,
} from "react";

// ── Seed data ─────────────────────────────────────────────────────────────────
export const SEED_LAWYERS = [
  {
    id:             1,
    name:           "Ahmad Abbas Khan",
    title:          "Partner, Head of Litigation",
    specialization: "Corporate Litigation",
    location:       "Swat, Kabal",
    experience:     "18 Years",
    rating:         4.9,
    reviews:        250,
    phone:          "212-555-0123",
    email:          "anwarsher976@gmail.com",
    photo:          "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80",
    avatar:         "AAK",
    avatarBg:       "linear-gradient(135deg, #1e2220, #4a4f4c)",
    badge:          "Top Rated",
    badgeColor:     "#1e2220",
    fee:            "Free Consultation",
    about:          "Seasoned litigator with 18 years representing Fortune 500 companies in complex commercial disputes. Named a Kabal Swat Super Lawyer for eight consecutive years.",
    practiceAreas:  ["Commercial Litigation","Securities Litigation","M&A Disputes","Shareholder Actions","Corporate Law","Business Litigation","Civil Litigation","Appellate Law","Fraud","White Collar Crime"],
    categories:     ["Corporate", "Civil", "Criminal"],
  },
  {
    id:             2,
    name:           "Sarah Khan",
    title:          "Partner, Intellectual Property",
    specialization: "Intellectual Property Law",
    location:       "Mingora, Swat",
    experience:     "15 Years",
    rating:         4.8,
    reviews:        175,
    phone:          "415-555-0789",
    email:          "s.Khan@lawyerslegal.com",
    photo:          "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    avatar:         "SK",
    avatarBg:       "linear-gradient(135deg, #9a7d4a, #6b5635)",
    badge:          "Expert",
    badgeColor:     "#9a7d4a",
    fee:            "Free Consultation",
    about:          "Leading IP attorney with an engineering background. Recognized by Managing IP as one of the top 50 women in IP law.",
    practiceAreas:  ["Patent Prosecution","IP Licensing","Technology Transactions","Trade Secrets","Copyright Law","Trademark Law","Patent Law","Software Law","Domain Name Disputes","Biotechnology Law"],
    categories:     ["Intellectual Property", "Technology", "Corporate"],
  },
  {
    id:             3,
    name:           "Irfan Ullah Khan",
    title:          "Partner, Real Estate",
    specialization: "Real Estate Law",
    location:       "Manai, Swat",
    experience:     "22 Years",
    rating:         4.7,
    reviews:        450,
    phone:          "312-555-0456",
    email:          "irfan@lawyerhubslegal.com",
    photo:          "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80",
    avatar:         "IUK",
    avatarBg:       "linear-gradient(135deg, #16a085, #0e6655)",
    badge:          "Premium",
    badgeColor:     "#16a085",
    fee:            "Free Consultation",
    about:          "Over two decades in commercial real estate transactions, development and financing. Ranked in Chambers Real Estate.",
    practiceAreas:  ["Commercial Real Estate","Development","Real Estate Finance","Leasing","Property Law","Mortgage Law","Foreclosure","Construction Law","Land Use Law","Zoning Law"],
    categories:     ["Property", "Finance", "Corporate"],
  },
  {
    id:             4,
    name:           "Elena M. Rodriguez",
    title:          "Partner, Family Law",
    specialization: "Family & International Law",
    location:       "Miami, FL",
    experience:     "14 Years",
    rating:         4.9,
    reviews:        320,
    phone:          "305-555-0234",
    email:          "e.rodriguez@chamberslegal.com",
    photo:          "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80",
    avatar:         "ER",
    avatarBg:       "linear-gradient(135deg, #c0392b, #922b21)",
    badge:          "Verified",
    badgeColor:     "#c0392b",
    fee:            "Free Consultation",
    about:          "Compassionate yet tenacious family attorney handling high-net-worth divorces, complex custody matters and cross-border disputes. Bilingual English/Spanish.",
    practiceAreas:  ["Divorce","Child Custody","Prenuptial Agreements","International Family Law","Family Law","Child Support","Adoption","Guardianship","Parental Rights","Estate Planning"],
    categories:     ["Family", "Estate", "International"],
  },
];

const STORAGE_KEY = "lawyersHub_lawyers";

// ── Helpers ───────────────────────────────────────────────────────────────────
const load = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return null;
};

const save = (list) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (_) {}
};

// ── Context ───────────────────────────────────────────────────────────────────
const LawyersContext = createContext(null);

export const LawyersProvider = ({ children }) => {
  const [lawyers, setLawyers] = useState(() => load() ?? SEED_LAWYERS);

  // Persist every change
  useEffect(() => { save(lawyers); }, [lawyers]);

  const addLawyer = useCallback((data) => {
    setLawyers((prev) => {
      const newId = prev.length ? Math.max(...prev.map((l) => l.id)) + 1 : 1;
      const initials = data.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 3);
      const hue = (newId * 73) % 360;
      const newLawyer = {
        avatar:         initials,
        avatarBg:       `linear-gradient(135deg,hsl(${hue},40%,25%),hsl(${hue},30%,15%))`,
        badgeColor:     `hsl(${hue},40%,30%)`,
        badge:          "Verified",
        fee:            "Free Consultation",
        rating:         5.0,
        reviews:        0,
        photo:          "",
        practiceAreas:  data.practiceAreas
          ? data.practiceAreas.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        categories:     data.categories
          ? data.categories.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        ...data,
        id: newId,
      };
      return [...prev, newLawyer];
    });
  }, []);

  const updateLawyer = useCallback((id, patch) => {
    setLawyers((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        const merged = { ...l, ...patch };
        if (typeof patch.practiceAreas === "string") {
          merged.practiceAreas = patch.practiceAreas.split(",").map((s) => s.trim()).filter(Boolean);
        }
        if (typeof patch.categories === "string") {
          merged.categories = patch.categories.split(",").map((s) => s.trim()).filter(Boolean);
        }
        return merged;
      })
    );
  }, []);

  const removeLawyer = useCallback((id) => {
    setLawyers((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const resetToSeed = useCallback(() => {
    setLawyers(SEED_LAWYERS);
  }, []);

  return (
    <LawyersContext.Provider value={{ lawyers, addLawyer, updateLawyer, removeLawyer, resetToSeed }}>
      {children}
    </LawyersContext.Provider>
  );
};

export const useLawyers = () => {
  const ctx = useContext(LawyersContext);
  if (!ctx) throw new Error("useLawyers must be used inside <LawyersProvider>");
  return ctx;
};

export default LawyersContext;