// src/data/lawyers.js
// ─────────────────────────────────────────────────────────────
//  Chambers Directory — Attorney Profiles
//  Full dataset: used by LawyerCard, LawyerProfile, and Home
// ─────────────────────────────────────────────────────────────

export const lawyers = [
  {
    // ── Identity ──────────────────────────────────────────────
    id: 1,
    name: "Ahmad Abbas Khan",
    title: "Partner, Head of Litigation",
    specialization: "Corporate Litigation",
    badge: "Top Rated",
    badgeColor: "#1e2220",

    // ── Location & Availability ───────────────────────────────
    location: "Swat Kabal",
    officeAddress: "200 Park Avenue, 45th Floor, kabal, NY 10166",
    contactHours: "9:00 AM – 6:00 PM EST",
    available: true,
    verified: true,

    // ── Experience ────────────────────────────────────────────
    experience: "18 Years",
    yearsAdmitted: 2005,
    barNumber: "NY Bar #4567821",
    casesHandled: 250,
    successRate: 92,

    // ── Media ─────────────────────────────────────────────────
    photo: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=687&q=80",
    avatar: "JM",
    avatarBg: "linear-gradient(135deg,#1e2220,#4a4f4c)",

    // ── Contact ───────────────────────────────────────────────
    phone: "212-555-0123",
    email: "anwarsher976@gmail.com",
    socialMedia: {
      linkedin: "https://linkedin.com/in/jamesmorrison",
      website: "https://morrisonlaw.com",
    },

    // ── Ratings ───────────────────────────────────────────────
    rating: 4.9,
    reviews: 250,

    // ── Fees ─────────────────────────────────────────────────
    fee: "Free Consultation",
    feeDetail: "Hourly thereafter — contact for rates",

    // ── Bio ───────────────────────────────────────────────────
    bio: "Ahmad Abbas Khan is a seasoned litigator with over 18 years of experience representing Fortune 500 companies in complex commercial disputes. He has successfully led trial teams in multi-million dollar cases and has a reputation for strategic thinking and meticulous preparation.",

    // ── Education & Credentials ──────────────────────────────
    // ── kept as original string for backward compatibility ────────
    education: "Harvard Law School, J.D. cum laude; Princeton University, A.B. in Politics",
    // ── structured version for richer display ─────────────────────
    educationList: [
      { degree: "J.D. cum laude", school: "Harvard Law School", year: 2004 },
      { degree: "A.B. in Politics", school: "Princeton University", year: 2001 },
    ],
    barAdmissions: ["swat", "kabal", "swat District Court, S.D.N.Y."],
    certifications: [
      "Certified Civil Trial Advocate",
      "Securities Arbitration Specialist",
    ],
    awards: [
      "Chambers USA — Corporate Litigation, Band 1 (2018–2025)",
      "New York Super Lawyer (8 consecutive years)",
      "Best Lawyers in America — Litigation (2020–2025)",
    ],
    languages: ["English", "Spanish"],

    // ── Practice Areas ────────────────────────────────────────
    practiceAreas: [
      "Commercial Litigation",
      "Securities Litigation",
      "M&A Disputes",
      "Shareholder Derivative Actions",
      "Appellate Law",
      "White Collar Defense",
    ],
    categories: ["Corporate", "Civil", "Criminal"],

    // ── Notable Matters ───────────────────────────────────────
    // ── string array kept for backward compatibility ──────────────
    notableMatters: [
      "Represented GlobalTech Inc. in a $450 million patent infringement lawsuit, securing a favorable settlement after 3 weeks of trial",
      "Defended board of directors in shareholder derivative action alleging breach of fiduciary duty - case dismissed with prejudice",
      "Lead counsel in multi-district litigation involving 23 consolidated cases against pharmaceutical manufacturer",
    ],
    // ── rich objects for card display ─────────────────────────────
    notableMattersDetail: [
      { title: "GlobalTech Patent Infringement", description: "Represented GlobalTech Inc. in a $450 million patent infringement lawsuit, securing a favorable settlement after 3 weeks of trial.", amount: "$450M" },
      { title: "Shareholder Derivative Defense", description: "Defended board of directors in shareholder derivative action alleging breach of fiduciary duty — case dismissed with prejudice.", amount: null },
      { title: "Multi-District Pharmaceutical Litigation", description: "Lead counsel in multi-district litigation involving 23 consolidated cases against a pharmaceutical manufacturer.", amount: null },
    ],

    // ── Testimonials ──────────────────────────────────────────
    testimonials: [
      {
        text: "James navigated our $200M dispute with remarkable precision. We prevailed at every stage.",
        author: "General Counsel, Fortune 100 Company",
        rating: 5,
      },
      {
        text: "His courtroom presence is unmatched. The opposing side settled rather than face him at trial.",
        author: "CFO, Global Financial Institution",
        rating: 5,
      },
    ],
  },

  {
    // ── Identity ──────────────────────────────────────────────
    id: 2,
    name: "Sarah Khan",
    title: "Partner, Intellectual Property",
    specialization: "IP & Technology Law",
    badge: "Expert",
    badgeColor: "#9a7d4a",

    // ── Location & Availability ───────────────────────────────
    location: "San Francisco, CA",
    officeAddress: "One Market Plaza, Suite 3000, San Francisco, CA 94105",
    contactHours: "8:30 AM – 5:30 PM PST",
    available: true,
    verified: true,

    // ── Experience ────────────────────────────────────────────
    experience: "15 Years",
    yearsAdmitted: 2008,
    barNumber: "CA Bar #312456",
    casesHandled: 175,
    successRate: 95,

    // ── Media ─────────────────────────────────────────────────
    photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=688&q=80",
    avatar: "SC",
    avatarBg: "linear-gradient(135deg,#9a7d4a,#6b5635)",

    // ── Contact ───────────────────────────────────────────────
    phone: "415-555-0789",
    email: "s.chen@chamberslegal.com",
    socialMedia: {
      linkedin: "https://linkedin.com/in/sarahchen",
      website: "https://cheniplaw.com",
    },

    // ── Ratings ───────────────────────────────────────────────
    rating: 4.8,
    reviews: 175,

    // ── Fees ─────────────────────────────────────────────────
    fee: "Free Consultation",
    feeDetail: "Flat-fee patent packages available",

    // ── Bio ───────────────────────────────────────────────────
    bio: "Sarah Chen is a leading intellectual property attorney specializing in patent prosecution and technology transactions. With a background in electrical engineering, she brings rare technical depth to complex IP matters for companies ranging from seed-stage startups to publicly-traded corporations.",

    // ── Education & Credentials ──────────────────────────────
    education: "Stanford Law School, J.D.; MIT, B.S. Electrical Engineering",
    educationList: [
      { degree: "J.D.", school: "Stanford Law School", year: 2007 },
      { degree: "B.S. Electrical Engineering", school: "MIT", year: 2004 },
    ],
    barAdmissions: ["California", "USPTO (Patent Bar)", "Federal Circuit"],
    certifications: [
      "Registered Patent Attorney (USPTO)",
      "Certified Information Privacy Professional (CIPP)",
    ],
    awards: [
      "Managing IP — Top 50 Women in IP (2023)",
      "IAM Patent 1000 — Recommended Attorney",
      "Legal 500 US — IP: Patents (2021–2025)",
    ],
    languages: ["English", "Mandarin"],

    // ── Practice Areas ────────────────────────────────────────
    practiceAreas: [
      "Patent Prosecution",
      "IP Licensing",
      "Technology Transactions",
      "Trade Secrets",
      "Copyright Law",
      "Trademark Law",
    ],
    categories: ["Intellectual Property", "Technology", "Corporate"],

    // ── Notable Matters ───────────────────────────────────────
    notableMatters: [
      "Secured patent portfolio for AI startup acquired for $650 million",
      "Negotiated cross-licensing agreement between two Fortune 500 tech companies valued at $200 million",
      "Successfully defended trade secret claims for semiconductor manufacturer",
    ],
    notableMattersDetail: [
      { title: "AI Startup Patent Portfolio", description: "Secured comprehensive patent portfolio for an AI startup that was subsequently acquired for $650 million.", amount: "$650M acquisition" },
      { title: "Fortune 500 Cross-Licensing Deal", description: "Negotiated a cross-licensing agreement between two Fortune 500 technology companies valued at $200 million.", amount: "$200M" },
      { title: "Semiconductor Trade Secret Defense", description: "Successfully defended trade secret misappropriation claims for a leading semiconductor manufacturer, avoiding injunctive relief.", amount: null },
    ],

    // ── Testimonials ──────────────────────────────────────────
    testimonials: [
      {
        text: "Sarah's engineering background means she actually understands our patents — she doesn't just file them.",
        author: "CTO, Series C AI Company",
        rating: 5,
      },
      {
        text: "Our IP portfolio is worth 10x what it was before we engaged Sarah. She thinks strategically, not just legally.",
        author: "CEO, Semiconductor Startup",
        rating: 5,
      },
    ],
  },

  {
    // ── Identity ──────────────────────────────────────────────
    id: 3,
    name: "Irfan Ullah Khan",
    title: "Partner, Real Estate",
    specialization: "Real Estate Law",
    badge: "Premium",
    badgeColor: "#16a085",

    // ── Location & Availability ───────────────────────────────
    location: "Chicago, IL",
    officeAddress: "110 North Wacker Drive, Suite 3800, Chicago, IL 60606",
    contactHours: "9:00 AM – 6:00 PM CST",
    available: false,         // currently unavailable — shown on card
    verified: true,

    // ── Experience ────────────────────────────────────────────
    experience: "22 Years",
    yearsAdmitted: 2001,
    barNumber: "IL Bar #891234",
    casesHandled: 450,
    successRate: 98,

    // ── Media ─────────────────────────────────────────────────
    photo: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1170&q=80",
    avatar: "MO",
    avatarBg: "linear-gradient(135deg,#16a085,#0e6655)",

    // ── Contact ───────────────────────────────────────────────
    phone: "312-555-0456",
    email: "m.obrien@chamberslegal.com",
    socialMedia: {
      linkedin: "https://linkedin.com/in/michaelobrien",
      website: "https://obrienrealestatelaw.com",
    },

    // ── Ratings ───────────────────────────────────────────────
    rating: 4.7,
    reviews: 450,

    // ── Fees ─────────────────────────────────────────────────
    fee: "Free Consultation",
    feeDetail: "Transaction-based fee structures available",

    // ── Bio ───────────────────────────────────────────────────
    bio: "Irfan Ullah Khan leads our real estate practice with over two decades of experience in commercial real estate transactions, development, and financing. He has represented developers, lenders, and institutional investors in some of Chicago's most significant landmark projects.",

    // ── Education & Credentials ──────────────────────────────
    education: "University of Chicago Law School, J.D.; Notre Dame, B.A. Economics",
    educationList: [
      { degree: "J.D.", school: "University of Chicago Law School", year: 2000 },
      { degree: "B.A. Economics", school: "University of Notre Dame", year: 1997 },
    ],
    barAdmissions: ["Illinois", "Wisconsin", "U.S. District Court, N.D. Ill."],
    certifications: [
      "LEED Green Associate",
      "Certified Commercial Investment Member (CCIM)",
    ],
    awards: [
      "Chambers USA — Real Estate, Band 1 (2015–2025)",
      "IREJ Real Estate Lawyer of the Year (2022)",
      "Leading Lawyers Network — Top Real Estate Attorney",
    ],
    languages: ["English"],

    // ── Practice Areas ────────────────────────────────────────
    practiceAreas: [
      "Commercial Real Estate",
      "Development",
      "Real Estate Finance",
      "Leasing",
      "Construction Law",
      "Zoning & Land Use",
    ],
    categories: ["Property", "Finance", "Corporate"],

    // ── Notable Matters ───────────────────────────────────────
    notableMatters: [
      "Lead counsel for $850 million mixed-use development in Chicago Loop",
      "Represented institutional lender in $300 million portfolio financing",
      "Negotiated ground lease for 50-story office tower",
    ],
    notableMattersDetail: [
      { title: "Chicago Loop Mixed-Use Development", description: "Lead counsel for an $850 million mixed-use development in the Chicago Loop — one of the largest in the city's history.", amount: "$850M" },
      { title: "Institutional Portfolio Financing", description: "Represented a national institutional lender in a $300 million commercial real estate portfolio financing.", amount: "$300M" },
      { title: "50-Story Office Tower Ground Lease", description: "Negotiated a complex 99-year ground lease for a 50-story office tower in downtown Chicago.", amount: null },
    ],

    // ── Testimonials ──────────────────────────────────────────
    testimonials: [
      {
        text: "Irfan Ullah Khan closed our most complex development deal in under 60 days. Exceptional deal-making ability.",
        author: "Managing Partner, Real Estate Development Firm",
        rating: 5,
      },
      {
        text: "His lender-side experience makes him invaluable when structuring financing — he knows exactly what they need.",
        author: "VP of Acquisitions, REIT",
        rating: 5,
      },
    ],
  },

  {
    // ── Identity ──────────────────────────────────────────────
    id: 4,
    name: "Elena M. Rodriguez",
    title: "Partner, Family Law",
    specialization: "Family & International Law",
    badge: "Verified",
    badgeColor: "#c0392b",

    // ── Location & Availability ───────────────────────────────
    location: "Miami, FL",
    officeAddress: "1221 Brickell Avenue, Suite 1600, Miami, FL 33131",
    contactHours: "9:00 AM – 6:00 PM EST",
    available: true,
    verified: true,

    // ── Experience ────────────────────────────────────────────
    experience: "14 Years",
    yearsAdmitted: 2009,
    barNumber: "FL Bar #567890",
    casesHandled: 320,
    successRate: 94,

    // ── Media ─────────────────────────────────────────────────
    photo: "https://images.unsplash.com/photo-1580489944761-15a19d654956?ixlib=rb-4.0.3&auto=format&fit=crop&w=761&q=80",
    avatar: "ER",
    avatarBg: "linear-gradient(135deg,#c0392b,#922b21)",

    // ── Contact ───────────────────────────────────────────────
    phone: "305-555-0234",
    email: "e.rodriguez@chamberslegal.com",
    socialMedia: {
      linkedin: "https://linkedin.com/in/elenarodriguez",
      website: "https://rodriguezfamilylaw.com",
    },

    // ── Ratings ───────────────────────────────────────────────
    rating: 4.9,
    reviews: 320,

    // ── Fees ─────────────────────────────────────────────────
    fee: "Free Consultation",
    feeDetail: "Flexible fee arrangements for complex cases",

    // ── Bio ───────────────────────────────────────────────────
    bio: "Elena Rodriguez is a compassionate yet tenacious family law attorney who helps clients navigate the most sensitive personal transitions. She handles high-net-worth divorces, complex custody matters, and cross-border family disputes with discretion and strategic precision.",

    // ── Education & Credentials ──────────────────────────────
    education: "University of Miami School of Law, J.D.; Columbia University, B.A. Psychology",
    educationList: [
      { degree: "J.D.", school: "University of Miami School of Law", year: 2008 },
      { degree: "B.A. Psychology", school: "Columbia University", year: 2005 },
    ],
    barAdmissions: ["Florida", "New York", "International Family Law"],
    certifications: [
      "Board Certified Family Law Specialist (Florida Bar)",
      "Collaborative Law Certified Professional",
    ],
    awards: [
      "Florida Super Lawyers — Family Law (2018–2025)",
      "AV Preeminent Rated — Martindale-Hubbell",
      "Best Family Lawyers in Miami — Expertise.com (2023)",
    ],
    languages: ["English", "Spanish"],

    // ── Practice Areas ────────────────────────────────────────
    practiceAreas: [
      "Divorce",
      "Child Custody",
      "Prenuptial Agreements",
      "International Family Law",
      "High-Net-Worth Asset Division",
      "Adoption",
    ],
    categories: ["Family", "Estate", "International"],

    // ── Notable Matters ───────────────────────────────────────
    notableMatters: [
      "Represented CEO in complex, multi-jurisdictional divorce involving assets in 5 countries",
      "Successfully mediated high-conflict custody case avoiding 2-week trial",
      "Drafted prenuptial agreement for professional athlete with complex intellectual property assets",
    ],
    notableMattersDetail: [
      { title: "Multi-Jurisdictional CEO Divorce", description: "Represented a CEO in a complex divorce involving assets across 5 countries, including real estate, business interests, and offshore accounts.", amount: null },
      { title: "High-Conflict Custody Mediation", description: "Successfully mediated a high-conflict custody dispute, reaching a comprehensive parenting plan and avoiding a 2-week trial.", amount: null },
      { title: "Athlete Prenuptial Agreement", description: "Drafted a sophisticated prenuptial agreement for a professional athlete with complex NIL rights, business interests, and IP assets.", amount: null },
    ],

    // ── Testimonials ──────────────────────────────────────────
    testimonials: [
      {
        text: "Elena was my advocate, my counselor, and my strategist all at once. I couldn't have done this without her.",
        author: "Private Client (High-Net-Worth Divorce)",
        rating: 5,
      },
      {
        text: "She handled my international custody case with expertise I didn't know existed in family law.",
        author: "Executive, International Corporation",
        rating: 5,
      },
    ],
  },
  {
    id: 5,
    name: "David Kim",
    title: "Partner, Criminal Defense",
    specialization: "Criminal Defense",
    badge: "Top Rated",
    badgeColor: "#1e2220",
    location: "Los Angeles, CA",
    officeAddress: "444 Flower Street, 20th Floor, Los Angeles, CA 90071",
    contactHours: "9:00 AM – 6:00 PM PST",
    available: true,
    verified: true,
    experience: "20 Years",
    yearsAdmitted: 2003,
    barNumber: "CA Bar #789012",
    casesHandled: 300,
    successRate: 96,
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=687&q=80",
    avatar: "DK",
    avatarBg: "linear-gradient(135deg,#1e2220,#4a4f4c)",
    phone: "213-555-0678",
    email: "d.kim@chamberslegal.com",
    socialMedia: {
      linkedin: "https://linkedin.com/in/davidkim",
      website: "https://kimcriminallaw.com",
    },
    rating: 4.9,
    reviews: 300,
    fee: "Free Consultation",
    feeDetail: "Payment plans available",
    bio: "David Kim is a formidable criminal defense attorney with two decades of experience defending clients in high-stakes federal and state cases.",
    education: "UCLA School of Law, J.D.; UC Berkeley, B.A. Political Science",
    educationList: [
      { degree: "J.D.", school: "UCLA School of Law", year: 2002 },
      { degree: "B.A. Political Science", school: "UC Berkeley", year: 1999 },
    ],
    barAdmissions: ["California", "Nevada", "U.S. Supreme Court"],
    certifications: ["Certified Criminal Trial Specialist", "NACDL Board Member"],
    awards: ["National Trial Lawyers Top 100", "California Super Lawyer (2015-2025)"],
    languages: ["English", "Korean"],
    practiceAreas: ["Criminal Defense", "White Collar Crime", "DUI Defense", "Federal Crimes", "Juvenile Law", "Expungements"],
    categories: ["Criminal", "Civil Rights", "Appellate"],
    notableMatters: [
      "Secured 'not guilty' verdict for executive in federal fraud case",
      "Successfully argued for sentence reduction in high-profile drug trafficking case",
      "Represented professional athlete in assault charges - case dismissed",
    ],
    notableMattersDetail: [
      { title: "Federal Fraud Defense", description: "Secured 'not guilty' verdict for Fortune 500 executive in multi-million dollar federal fraud case.", amount: null },
      { title: "Drug Trafficking Sentence Reduction", description: "Successfully argued for 60% sentence reduction in high-profile drug trafficking case.", amount: null },
    ],
    testimonials: [
      { text: "David saved my career. His strategic defense was impeccable.", author: "Acquitted Client", rating: 5 },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
//  Helper functions
// ─────────────────────────────────────────────────────────────

/** Get a single lawyer by ID (accepts string or number) */
export const getLawyerById = (id) => {
  const searchId = typeof id === "string" ? parseInt(id, 10) : id;
  return lawyers.find((l) => l.id === searchId) ?? null;
};

/** Get all available lawyers */
export const getAvailableLawyers = () =>
  lawyers.filter((l) => l.available);

/** Search lawyers by query (name, specialization, location, practice area) */
export const searchLawyers = (query = "") => {
  if (!query.trim()) return lawyers;
  const q = query.toLowerCase();
  return lawyers.filter(
    (l) =>
      l.name.toLowerCase().includes(q) ||
      l.specialization.toLowerCase().includes(q) ||
      l.location.toLowerCase().includes(q) ||
      l.practiceAreas.some((a) => a.toLowerCase().includes(q)) ||
      l.categories.some((c) => c.toLowerCase().includes(q))
  );
};

/** Filter by category */
export const getLawyersByCategory = (category) =>
  lawyers.filter((l) => l.categories.includes(category));

export default lawyers;