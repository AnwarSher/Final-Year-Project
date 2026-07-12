const DEFAULT_AVATAR_BG = "linear-gradient(135deg, #1e2220, #4a4f4c)";

export const getLawyerPrimaryId = (lawyer) => lawyer?._id || lawyer?.id || "";

export const getLawyerInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "LH";

export const normalizeLawyer = (lawyer = {}) => {
  const area = lawyer.area || lawyer.specialization || "General Practice";
  const city = lawyer.city || lawyer.location || "Pakistan";
  const expValue =
    lawyer.exp !== undefined && lawyer.exp !== null && lawyer.exp !== ""
      ? `${Number(lawyer.exp)} Years`
      : lawyer.experience || "Experience not listed";
  const feeValue =
    lawyer.fee !== undefined && lawyer.fee !== null && lawyer.fee !== ""
      ? `PKR ${Number(lawyer.fee).toLocaleString()}`
      : lawyer.fee || "Contact for fee";
  const ratingValue = Number(lawyer.rating || 0);
  const casesValue = Number(lawyer.cases || lawyer.reviews || lawyer.casesHandled || 0);
  const name = lawyer.name || "Unnamed Lawyer";

  return {
    ...lawyer,
    id: getLawyerPrimaryId(lawyer),
    name,
    title: lawyer.title || `${area} Lawyer`,
    specialization: lawyer.specialization || area,
    location: lawyer.location || city,
    city,
    area,
    experience: expValue,
    exp: lawyer.exp !== undefined ? Number(lawyer.exp) : lawyer.exp,
    rating: ratingValue,
    reviews: Number(lawyer.reviews || casesValue || 0),
    cases: casesValue,
    casesHandled: Number(lawyer.casesHandled || casesValue || 0),
    phone: lawyer.phone || "",
    email: lawyer.email || "",
    photo: lawyer.photo || "",
    avatar: lawyer.avatar || getLawyerInitials(name),
    avatarBg: lawyer.avatarBg || DEFAULT_AVATAR_BG,
    badge:
      lawyer.badge ||
      (lawyer.status === "pending" ? "Pending" : lawyer.status === "rejected" ? "Rejected" : "Verified"),
    badgeColor:
      lawyer.badgeColor ||
      (lawyer.status === "pending" ? "#9a7d4a" : lawyer.status === "rejected" ? "#c0392b" : "#1e2220"),
    fee: typeof lawyer.fee === "string" && lawyer.fee.includes("Free") ? lawyer.fee : feeValue,
    feeNumeric: lawyer.fee !== undefined && lawyer.fee !== null && lawyer.fee !== "" ? Number(lawyer.fee) : 0,
    about: lawyer.about || lawyer.bio || "Profile details will be added soon.",
    bio: lawyer.bio || lawyer.about || "Profile details will be added soon.",
    practiceAreas:
      lawyer.practiceAreas && lawyer.practiceAreas.length > 0
        ? lawyer.practiceAreas
        : area
          ? [area]
          : [],
    categories:
      lawyer.categories && lawyer.categories.length > 0
        ? lawyer.categories
        : area
          ? [area]
          : [],
    verified:
      lawyer.verified !== undefined ? lawyer.verified : lawyer.status === "verified",
    available:
      lawyer.available !== undefined ? lawyer.available : lawyer.status === "verified",
    officeAddress: lawyer.officeAddress || "",
    contactHours: lawyer.contactHours || "",
    education: lawyer.education || "",
    educationList: lawyer.educationList || [],
    certifications: lawyer.certifications || [],
    awards: lawyer.awards || [],
    languages: lawyer.languages || [],
    notableMatters: lawyer.notableMatters || [],
    notableMattersDetail: lawyer.notableMattersDetail || [],
    socialMedia: lawyer.socialMedia || {},
  };
};
