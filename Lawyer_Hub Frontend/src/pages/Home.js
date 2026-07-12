/* eslint-disable no-unused-vars */
// ============================================================================
//  src/pages/Home.jsx
//  Chambers Directory — Home Page
//
//  CHANGE v3 (inline profile panel on issue/search click):
//    ✅ Added IssueResultPanel component — renders matched lawyer inline
//       at the top of the page (between Stats and Features sections).
//    ✅ handleIssueClick  — sets activeLawyer/activeIssue state + scrolls
//       to the panel instead of navigating away.
//    ✅ handleSearch      — same inline behaviour as handleIssueClick.
//    ✅ "View Full Profile" inside the panel still navigates to /lawyer/:id.
//    ✅ Added useRef for smooth scroll-to-panel.
//    ✅ Added fadeSlideDown inline style animation on the panel.
// ============================================================================
import React, { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaSearch, FaMapMarkerAlt, FaGavel, FaShieldAlt, FaUsers, FaAward,
  FaCheckCircle, FaStar, FaStarHalfAlt, FaArrowRight, FaClock,
  FaHandshake, FaBalanceScale, FaChevronDown, FaChevronUp,
  FaPhoneAlt, FaEnvelope, FaBriefcase, FaMapPin, FaMedal, FaUserTie,
  FaTimes,
} from "react-icons/fa";
import { lawyerAPI } from "../services/api";
import { normalizeLawyer } from "../utils/lawyerAdapters";
import "./Home.css";

// ============================================================================
//  SECTION 1 — STATIC CONFIGURATION DATA
// ============================================================================

const POPULAR_SEARCHES = [
  "Divorce", "Criminal Defense", "Property Law",
  "Tax Law",  "Immigration Law", "Corporate Law",
];

const STATISTICS = [
  { icon: FaGavel,        value: "1,200+",  label: "Expert Lawyers"    },
  { icon: FaUsers,        value: "15,000+", label: "Happy Clients"     },
  { icon: FaAward,        value: "98%",     label: "Success Rate"      },
  { icon: FaShieldAlt,    value: "24/7",    label: "Support Available" },
  { icon: FaBalanceScale, value: "50+",     label: "Years Experience"  },
];

const FEATURES = [
  {
    icon: FaCheckCircle,
    title: "Verified Professionals",
    description: "Every lawyer is thoroughly vetted, licensed and background-checked before listing.",
  },
  {
    icon: FaStar,
    title: "Top-Rated Experts",
    description: "Real client ratings and detailed testimonials you can trust.",
  },
  {
    icon: FaShieldAlt,
    title: "Secure & Confidential",
    description: "Your information and case details are fully encrypted and protected.",
  },
  {
    icon: FaGavel,
    title: "Free First Consultation",
    description: "Connect with a lawyer and get initial advice at absolutely no cost.",
  },
  {
    icon: FaClock,
    title: "Quick Response",
    description: "Get matched with the right lawyer and hear back within 24 hours.",
  },
];

// ============================================================================
//  SECTION 2 — THE FOUR FEATURED LAWYERS
// ============================================================================

const LAWYERS = [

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
    about:
      "Seasoned litigator with 18 years representing Fortune 500 companies in complex commercial disputes. Named a KAbal Swat Super Lawyer for eight consecutive years.",
    practiceAreas: [
      "Commercial Litigation",   "Securities Litigation",
      "M&A Disputes",            "Shareholder Actions",
      "Corporate Law",           "Business Litigation",
      "Civil Litigation",        "Appellate Law",
      "Fraud",                   "White Collar Crime",
    ],
    categories: ["Corporate", "Civil", "Criminal"],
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
    about:
      "Leading IP attorney with an engineering background. Recognized by Managing IP as one of the top 50 women in IP law. Specializes in patent prosecution and technology transactions.",
    practiceAreas: [
      "Patent Prosecution",      "IP Licensing",
      "Technology Transactions", "Trade Secrets",
      "Copyright Law",           "Trademark Law",
      "Patent Law",              "Software Law",
      "Domain Name Disputes",    "Biotechnology Law",
    ],
    categories: ["Intellectual Property", "Technology", "Corporate"],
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
    avatar:         "MO",
    avatarBg:       "linear-gradient(135deg, #16a085, #0e6655)",
    badge:          "Premium",
    badgeColor:     "#16a085",
    fee:            "Free Consultation",
    about:
      "Over two decades in commercial real estate transactions, development and financing. Ranked in Chambers Real Estate. Lead counsel on Chicago's most significant development projects.",
    practiceAreas: [
      "Commercial Real Estate",  "Development",
      "Real Estate Finance",     "Leasing",
      "Property Law",            "Mortgage Law",
      "Foreclosure",             "Construction Law",
      "Land Use Law",            "Zoning Law",
    ],
    categories: ["Property", "Finance", "Corporate"],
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
    about:
      "Compassionate yet tenacious family attorney handling high-net-worth divorces, complex custody matters and cross-border disputes. Bilingual English/Spanish.",
    practiceAreas: [
      "Divorce",                 "Child Custody",
      "Prenuptial Agreements",   "International Family Law",
      "Family Law",              "Child Support",
      "Adoption",                "Guardianship",
      "Parental Rights",         "Estate Planning",
    ],
    categories: ["Family", "Estate", "International"],
  },

];

// ============================================================================
//  SECTION 3 — ISSUE → LAWYER ROUTING TABLE
// ============================================================================

const CATEGORY_TO_LAWYER_ID = {
  Corporate:               1,
  Civil:                   1,
  Criminal:                1,
  Employment:              1,
  "Personal Injury":       1,
  Constitutional:          1,
  Medical:                 1,
  Professional:            1,
  Education:               1,
  Administrative:          1,

  "Intellectual Property": 2,
  Technology:              2,
  Media:                   2,
  Entertainment:           2,
  Regulatory:              2,

  Property:                3,
  Finance:                 3,
  Agricultural:            3,
  Maritime:                3,
  Environmental:           3,
  Insurance:               3,
  Tax:                     3,
  Consumer:                3,
  Business:                3,

  Family:                  4,
  Estate:                  4,
  International:           4,
  "Human Rights":          4,
  Immigration:             4,
  Government:              4,
};

// ============================================================================
//  SECTION 4 — ALL LEGAL ISSUES  (A → Z)
// ============================================================================

const ALL_ISSUES = [
  // A
  { name: "Admiralty Law",                  icon: "⚓", categories: ["Corporate",  "Maritime"]           },
  { name: "Adoption",                       icon: "👶", categories: ["Family"]                           },
  { name: "Administrative Law",             icon: "📋", categories: ["Corporate",  "Administrative"]     },
  { name: "Agency Law",                     icon: "🤝", categories: ["Corporate",  "Business"]           },
  { name: "Agricultural Law",               icon: "🚜", categories: ["Property",   "Agricultural"]       },
  { name: "Alternative Dispute Resolution", icon: "⚖️", categories: ["Corporate",  "Civil"]             },
  { name: "Animal Law",                     icon: "🐾", categories: ["Civil",      "Property"]           },
  { name: "Antitrust Law",                  icon: "📊", categories: ["Corporate",  "Business"]           },
  { name: "Appellate Law",                  icon: "⚖️", categories: ["Criminal",   "Civil"]             },
  { name: "Arbitration",                    icon: "⚖️", categories: ["Corporate",  "Civil"]             },
  { name: "Art Law",                        icon: "🎨", categories: ["Intellectual Property", "Corporate"]},
  { name: "Asylum Law",                     icon: "🛂", categories: ["Immigration"]                      },
  { name: "Automobile Law",                 icon: "🚗", categories: ["Criminal",   "Personal Injury"]    },
  { name: "Aviation Law",                   icon: "✈️", categories: ["Corporate",  "Personal Injury"]   },
  // B
  { name: "Banking Law",                    icon: "🏦", categories: ["Corporate",  "Finance"]            },
  { name: "Bankruptcy",                     icon: "📊", categories: ["Corporate",  "Finance"]            },
  { name: "Bicycle Law",                    icon: "🚲", categories: ["Personal Injury", "Criminal"]      },
  { name: "Biotechnology Law",              icon: "🧬", categories: ["Corporate",  "Intellectual Property"]},
  { name: "Border Law",                     icon: "🛃", categories: ["Immigration","Criminal"]           },
  { name: "Breach of Contract",             icon: "📝", categories: ["Corporate",  "Business"]           },
  { name: "Business Law",                   icon: "🏢", categories: ["Corporate",  "Business"]           },
  { name: "Business Litigation",            icon: "⚖️", categories: ["Corporate",  "Civil"]             },
  // C
  { name: "Capital Punishment",             icon: "⚖️", categories: ["Criminal"]                        },
  { name: "Car Accident",                   icon: "🚗", categories: ["Personal Injury", "Criminal"]      },
  { name: "Child Abuse",                    icon: "🚫", categories: ["Criminal",   "Family"]             },
  { name: "Child Custody",                  icon: "👨‍👩‍👧", categories: ["Family"]                     },
  { name: "Child Support",                  icon: "💰", categories: ["Family"]                           },
  { name: "Civil Appeals",                  icon: "⚖️", categories: ["Civil"]                           },
  { name: "Civil Litigation",               icon: "⚖️", categories: ["Civil"]                           },
  { name: "Civil Rights",                   icon: "✊", categories: ["Civil",      "Constitutional"]     },
  { name: "Class Action",                   icon: "👥", categories: ["Corporate",  "Civil"]              },
  { name: "Commercial Law",                 icon: "💼", categories: ["Corporate",  "Business"]           },
  { name: "Communications Law",             icon: "📡", categories: ["Corporate",  "Media"]              },
  { name: "Computer Law",                   icon: "💻", categories: ["Corporate",  "Technology"]         },
  { name: "Construction Law",               icon: "🏗️", categories: ["Corporate",  "Property"]         },
  { name: "Consumer Bankruptcy",            icon: "💰", categories: ["Finance",    "Consumer"]           },
  { name: "Consumer Rights",                icon: "🛒", categories: ["Civil",      "Consumer"]           },
  { name: "Contract Law",                   icon: "📝", categories: ["Corporate",  "Business"]           },
  { name: "Copyright Law",                  icon: "©️", categories: ["Intellectual Property", "Corporate"]},
  { name: "Corporate Law",                  icon: "💼", categories: ["Corporate",  "Business"]           },
  { name: "Criminal Appeals",               icon: "⚖️", categories: ["Criminal"]                        },
  { name: "Criminal Defense",               icon: "⚖️", categories: ["Criminal"]                        },
  { name: "Cybercrime",                     icon: "💻", categories: ["Criminal",   "Technology"]         },
  { name: "Cybersecurity Law",              icon: "🛡️", categories: ["Corporate",  "Technology"]        },
  // D
  { name: "Data Privacy",                   icon: "🔒", categories: ["Corporate",  "Technology"]         },
  { name: "Debt Collection",                icon: "💰", categories: ["Corporate",  "Finance"]            },
  { name: "Defamation",                     icon: "🗣️", categories: ["Civil",      "Media"]            },
  { name: "Digital Media Law",              icon: "📱", categories: ["Corporate",  "Media"]              },
  { name: "Disability Law",                 icon: "♿", categories: ["Civil",      "Employment"]         },
  { name: "Discrimination",                 icon: "🚫", categories: ["Civil",      "Employment"]         },
  { name: "Divorce",                        icon: "💔", categories: ["Family"]                           },
  { name: "Domain Name Disputes",           icon: "🌐", categories: ["Intellectual Property", "Technology"]},
  { name: "Drone Law",                      icon: "🚁", categories: ["Corporate",  "Technology"]         },
  { name: "Drug Crimes",                    icon: "💊", categories: ["Criminal"]                         },
  { name: "DUI/DWI",                        icon: "🚔", categories: ["Criminal"]                         },
  // E
  { name: "E-Commerce Law",                 icon: "🛒", categories: ["Corporate",  "Technology"]         },
  { name: "Education Law",                  icon: "🎓", categories: ["Civil",      "Education"]          },
  { name: "Elder Law",                      icon: "👴", categories: ["Family",     "Estate"]             },
  { name: "Election Law",                   icon: "🗳️", categories: ["Civil",      "Government"]       },
  { name: "Employee Benefits",              icon: "🎁", categories: ["Employment", "Corporate"]          },
  { name: "Employment Law",                 icon: "👔", categories: ["Employment", "Corporate"]          },
  { name: "Energy Law",                     icon: "⚡", categories: ["Corporate",  "Environmental"]      },
  { name: "Entertainment Law",              icon: "🎬", categories: ["Corporate",  "Entertainment"]      },
  { name: "Environmental Law",              icon: "🌍", categories: ["Corporate",  "Environmental"]      },
  { name: "Estate Litigation",              icon: "⚖️", categories: ["Estate",     "Family"]            },
  { name: "Estate Planning",                icon: "🏛️", categories: ["Estate",     "Family"]           },
  { name: "Evidence Law",                   icon: "📄", categories: ["Criminal",   "Civil"]              },
  { name: "Extradition Law",                icon: "🛂", categories: ["Criminal",   "Immigration"]        },
  // F
  { name: "False Advertising",              icon: "📢", categories: ["Corporate",  "Consumer"]           },
  { name: "Family Law",                     icon: "👨‍👩‍👧", categories: ["Family"]                     },
  { name: "Federal Crimes",                 icon: "🏛️", categories: ["Criminal"]                       },
  { name: "Film Law",                       icon: "🎥", categories: ["Corporate",  "Intellectual Property"]},
  { name: "Finance Law",                    icon: "💹", categories: ["Corporate",  "Finance"]            },
  { name: "Firearms Law",                   icon: "🔫", categories: ["Criminal",   "Constitutional"]     },
  { name: "Fishing Law",                    icon: "🎣", categories: ["Environmental","Corporate"]        },
  { name: "Food Law",                       icon: "🍎", categories: ["Corporate",  "Consumer"]           },
  { name: "Foreclosure",                    icon: "🏠", categories: ["Property",   "Finance"]            },
  { name: "Franchise Law",                  icon: "🏪", categories: ["Corporate",  "Business"]           },
  { name: "Fraud",                          icon: "🎭", categories: ["Criminal",   "Corporate"]          },
  { name: "Freedom of Information",         icon: "📰", categories: ["Civil",      "Government"]         },
  { name: "Futures Law",                    icon: "📈", categories: ["Corporate",  "Finance"]            },
  // G
  { name: "Gaming Law",                     icon: "🎰", categories: ["Corporate",  "Entertainment"]      },
  { name: "Gaming Regulation",              icon: "🎮", categories: ["Corporate",  "Regulatory"]         },
  { name: "Geneva Convention",              icon: "🌍", categories: ["International","Human Rights"]     },
  { name: "Government Contracts",           icon: "📋", categories: ["Corporate",  "Government"]         },
  { name: "Government Law",                 icon: "🏛️", categories: ["Government", "Administrative"]   },
  { name: "Green Card",                     icon: "🟩", categories: ["Immigration"]                      },
  { name: "Guardianship",                   icon: "👨‍👧", categories: ["Family",     "Estate"]          },
  { name: "Gun Law",                        icon: "🔫", categories: ["Criminal",   "Constitutional"]     },
  // H
  { name: "Harassment",                     icon: "🚫", categories: ["Criminal",   "Employment"]         },
  { name: "Health Law",                     icon: "🏥", categories: ["Corporate",  "Medical"]            },
  { name: "Hedge Fund Law",                 icon: "💰", categories: ["Corporate",  "Finance"]            },
  { name: "Historic Preservation",          icon: "🏛️", categories: ["Property",   "Environmental"]    },
  { name: "Housing Law",                    icon: "🏘️", categories: ["Property",   "Civil"]            },
  { name: "Human Rights",                   icon: "🤝", categories: ["Civil",      "Human Rights"]       },
  { name: "Human Trafficking",              icon: "🚫", categories: ["Criminal",   "Human Rights"]       },
  // I
  { name: "Identity Theft",                 icon: "🆔", categories: ["Criminal",   "Technology"]         },
  { name: "Immigration Law",                icon: "🛂", categories: ["Immigration"]                      },
  { name: "Import/Export Law",              icon: "📦", categories: ["Corporate",  "International"]      },
  { name: "Inheritance Law",                icon: "🏛️", categories: ["Estate",     "Family"]           },
  { name: "Insurance Law",                  icon: "🛡️", categories: ["Corporate",  "Insurance"]        },
  { name: "Intellectual Property",          icon: "💡", categories: ["Intellectual Property","Corporate"]},
  { name: "International Business",         icon: "🌐", categories: ["Corporate",  "International"]      },
  { name: "International Law",              icon: "🌐", categories: ["International","Corporate"]        },
  { name: "Internet Law",                   icon: "🌐", categories: ["Corporate",  "Technology"]         },
  { name: "Investment Law",                 icon: "📈", categories: ["Corporate",  "Finance"]            },
  // J
  { name: "Journalism Law",                 icon: "📰", categories: ["Media",      "Constitutional"]     },
  { name: "Judicial Review",                icon: "⚖️", categories: ["Constitutional","Government"]     },
  { name: "Jury Law",                       icon: "⚖️", categories: ["Criminal",   "Civil"]             },
  { name: "Juvenile Law",                   icon: "👦", categories: ["Criminal",   "Family"]             },
  // L
  { name: "Labor Law",                      icon: "⚒️", categories: ["Employment", "Corporate"]         },
  { name: "Land Use Law",                   icon: "🗺️", categories: ["Property",   "Environmental"]    },
  { name: "Landlord-Tenant",                icon: "🔑", categories: ["Property",   "Civil"]              },
  { name: "Law Enforcement",                icon: "👮", categories: ["Criminal",   "Government"]         },
  { name: "Legal Ethics",                   icon: "⚖️", categories: ["Professional","Civil"]            },
  { name: "Legal Malpractice",              icon: "⚖️", categories: ["Professional","Civil"]            },
  { name: "Libel Law",                      icon: "📰", categories: ["Civil",      "Media"]              },
  { name: "Licensing Law",                  icon: "📋", categories: ["Corporate",  "Regulatory"]         },
  { name: "Life Insurance",                 icon: "🛡️", categories: ["Finance",    "Estate"]           },
  { name: "Livestock Law",                  icon: "🐄", categories: ["Property",   "Agricultural"]       },
  { name: "Loan Law",                       icon: "💰", categories: ["Finance",    "Corporate"]          },
  { name: "Lobbying Law",                   icon: "🏛️", categories: ["Government", "Corporate"]        },
  // M
  { name: "Malpractice",                    icon: "⚠️", categories: ["Professional","Medical"]          },
  { name: "Maritime Law",                   icon: "⚓", categories: ["Corporate",  "Maritime"]           },
  { name: "Marriage Law",                   icon: "💍", categories: ["Family"]                           },
  { name: "Media Law",                      icon: "📺", categories: ["Media",      "Corporate"]          },
  { name: "Medical Law",                    icon: "🏥", categories: ["Medical",    "Professional"]       },
  { name: "Medical Malpractice",            icon: "🏥", categories: ["Medical",    "Professional"]       },
  { name: "Merger & Acquisition",           icon: "🤝", categories: ["Corporate",  "Finance"]            },
  { name: "Military Law",                   icon: "🎖️", categories: ["Government", "Criminal"]         },
  { name: "Mineral Rights",                 icon: "⛏️", categories: ["Property",   "Environmental"]    },
  { name: "Mortgage Law",                   icon: "🏠", categories: ["Property",   "Finance"]            },
  { name: "Motor Vehicle Law",              icon: "🚗", categories: ["Criminal",   "Personal Injury"]    },
  { name: "Music Law",                      icon: "🎵", categories: ["Intellectual Property","Entertainment"]},
  // N
  { name: "Nationality Law",                icon: "🌐", categories: ["Immigration","Constitutional"]     },
  { name: "Natural Resources",              icon: "🌿", categories: ["Environmental","Property"]         },
  { name: "Negligence",                     icon: "⚠️", categories: ["Personal Injury","Civil"]         },
  { name: "Negotiation",                    icon: "🤝", categories: ["Corporate",  "Business"]           },
  { name: "Nonprofit Law",                  icon: "🎗️", categories: ["Corporate",  "Tax"]              },
  { name: "Notary Law",                     icon: "📋", categories: ["Professional","Civil"]             },
  { name: "Nursing Home Law",               icon: "🏥", categories: ["Medical",    "Estate"]             },
  // O
  { name: "Oil & Gas Law",                  icon: "🛢️", categories: ["Corporate",  "Environmental"]    },
  { name: "Online Defamation",              icon: "💻", categories: ["Civil",      "Media"]              },
  { name: "Organizational Law",             icon: "🏢", categories: ["Corporate",  "Business"]           },
  // P
  { name: "Parental Rights",                icon: "👪", categories: ["Family"]                           },
  { name: "Patent Law",                     icon: "📜", categories: ["Intellectual Property","Corporate"]},
  { name: "Paternity Law",                  icon: "👨", categories: ["Family"]                           },
  { name: "Pension Law",                    icon: "💰", categories: ["Employment", "Finance"]            },
  { name: "Personal Injury",                icon: "🤕", categories: ["Personal Injury","Civil"]          },
  { name: "Pharmaceutical Law",             icon: "💊", categories: ["Corporate",  "Medical"]            },
  { name: "Police Misconduct",              icon: "👮", categories: ["Civil",      "Criminal"]           },
  { name: "Privacy Law",                    icon: "🔒", categories: ["Technology", "Corporate"]          },
  { name: "Product Liability",              icon: "📦", categories: ["Corporate",  "Consumer"]           },
  { name: "Professional Liability",         icon: "⚖️", categories: ["Professional","Corporate"]        },
  { name: "Property Law",                   icon: "🏠", categories: ["Property"]                         },
  { name: "Public Interest Law",            icon: "🎗️", categories: ["Civil",      "Constitutional"]   },
  { name: "Public Law",                     icon: "🏛️", categories: ["Government", "Administrative"]   },
  // R
  { name: "Railroad Law",                   icon: "🚂", categories: ["Corporate",  "Personal Injury"]    },
  { name: "Real Estate",                    icon: "🏠", categories: ["Property"]                         },
  { name: "Refugee Law",                    icon: "🛂", categories: ["Immigration","Human Rights"]       },
  { name: "Regulatory Law",                 icon: "📋", categories: ["Government", "Regulatory"]         },
  { name: "Religious Law",                  icon: "🕌", categories: ["Constitutional","Family"]          },
  { name: "Restaurant Law",                 icon: "🍽️", categories: ["Corporate",  "Business"]         },
  { name: "Retirement Law",                 icon: "👵", categories: ["Employment", "Finance"]            },
  // S
  { name: "Safe Driving Law",               icon: "🚗", categories: ["Criminal",   "Personal Injury"]    },
  { name: "School Law",                     icon: "🏫", categories: ["Education",  "Employment"]         },
  { name: "Securities Law",                 icon: "📈", categories: ["Corporate",  "Finance"]            },
  { name: "Sex Crimes",                     icon: "🚫", categories: ["Criminal"]                         },
  { name: "Sexual Harassment",              icon: "🚫", categories: ["Criminal",   "Employment"]         },
  { name: "Social Security",                icon: "👥", categories: ["Government", "Employment"]         },
  { name: "Software Law",                   icon: "💻", categories: ["Technology", "Intellectual Property"]},
  { name: "Space Law",                      icon: "🚀", categories: ["International","Corporate"]        },
  { name: "Sports Law",                     icon: "⚽", categories: ["Corporate",  "Entertainment"]      },
  { name: "Startup Law",                    icon: "🚀", categories: ["Corporate",  "Technology"]         },
  { name: "Stock Market Law",               icon: "📈", categories: ["Corporate",  "Finance"]            },
  { name: "Student Rights",                 icon: "🎓", categories: ["Education",  "Civil"]              },
  { name: "Subrogation Law",                icon: "⚖️", categories: ["Insurance",  "Corporate"]         },
  // T
  { name: "Tax Law",                        icon: "💰", categories: ["Corporate",  "Tax"]                },
  { name: "Technology Law",                 icon: "💻", categories: ["Technology", "Corporate"]          },
  { name: "Telecommunications",             icon: "📞", categories: ["Corporate",  "Technology"]         },
  { name: "Tenant Rights",                  icon: "🏠", categories: ["Property",   "Civil"]              },
  { name: "Theft Law",                      icon: "👮", categories: ["Criminal"]                         },
  { name: "Tobacco Law",                    icon: "🚬", categories: ["Corporate",  "Regulatory"]         },
  { name: "Tort Law",                       icon: "⚖️", categories: ["Civil",      "Personal Injury"]   },
  { name: "Tourism Law",                    icon: "🏖️", categories: ["Corporate",  "International"]    },
  { name: "Toxic Tort",                     icon: "☣️", categories: ["Environmental","Personal Injury"] },
  { name: "Trademark Law",                  icon: "™️", categories: ["Intellectual Property","Corporate"]},
  { name: "Traffic Violations",             icon: "🚦", categories: ["Criminal"]                         },
  { name: "Transportation Law",             icon: "🚚", categories: ["Corporate",  "Personal Injury"]    },
  { name: "Travel Law",                     icon: "✈️", categories: ["Corporate",  "International"]     },
  { name: "Trust Law",                      icon: "🔐", categories: ["Estate",     "Finance"]            },
  // U
  { name: "Unfair Competition",             icon: "⚖️", categories: ["Corporate",  "Consumer"]          },
  { name: "Unemployment Law",               icon: "👨‍💼", categories: ["Employment", "Government"]      },
  { name: "Uniform Code",                   icon: "📚", categories: ["Government", "Administrative"]     },
  { name: "Utilities Law",                  icon: "⚡", categories: ["Corporate",  "Government"]         },
  // V
  { name: "Venture Capital",                icon: "💰", categories: ["Corporate",  "Finance"]            },
  { name: "Veterans Law",                   icon: "🎖️", categories: ["Government", "Employment"]       },
  { name: "Victim Rights",                  icon: "🛡️", categories: ["Criminal",   "Civil"]            },
  { name: "Video Game Law",                 icon: "🎮", categories: ["Intellectual Property","Entertainment"]},
  { name: "Visitation Rights",              icon: "👨‍👧", categories: ["Family"]                       },
  { name: "Voting Rights",                  icon: "🗳️", categories: ["Constitutional","Civil"]         },
  // W
  { name: "Wage Law",                       icon: "💰", categories: ["Employment", "Corporate"]          },
  { name: "Water Law",                      icon: "💧", categories: ["Environmental","Property"]         },
  { name: "Wealth Management",              icon: "💰", categories: ["Finance",    "Estate"]             },
  { name: "Welfare Law",                    icon: "🎗️", categories: ["Government", "Civil"]            },
  { name: "Whistleblower",                  icon: "📢", categories: ["Employment", "Corporate"]          },
  { name: "White Collar Crime",             icon: "💼", categories: ["Criminal",   "Corporate"]          },
  { name: "Wills & Probate",                icon: "📜", categories: ["Estate",     "Family"]             },
  { name: "Witness Law",                    icon: "👨‍⚖️", categories: ["Criminal",   "Civil"]          },
  { name: "Workers Compensation",           icon: "👷", categories: ["Employment", "Personal Injury"]    },
  { name: "Workplace Injury",               icon: "🚑", categories: ["Employment", "Personal Injury"]    },
  { name: "Wrongful Death",                 icon: "⚰️", categories: ["Personal Injury","Criminal"]      },
  { name: "Wrongful Termination",           icon: "👔", categories: ["Employment", "Civil"]              },
  // Y
  { name: "Youth Law",                      icon: "👦", categories: ["Family",     "Criminal"]           },
  // Z
  { name: "Zoning Law",                     icon: "🗺️", categories: ["Property",   "Government"]       },
];

// ============================================================================
//  SECTION 5 — UTILITY FUNCTIONS
// ============================================================================

const groupIssuesByLetter = (issues) =>
  issues.reduce((map, issue) => {
    const letter = issue.name[0].toUpperCase();
    if (!map[letter]) map[letter] = [];
    map[letter].push(issue);
    return map;
  }, {});

/**
 * findLawyerForIssue(issueName, lawyers) → matched lawyer object or null
 */
const findLawyerForIssue = (issueName, lawyers = []) => {
  if (!lawyers.length) return null;
  const lower = issueName.toLowerCase();

  let best = null;
  let bestScore = 0;
  lawyers.forEach((lawyer) => {
    const areas = lawyer.practiceAreas?.length
      ? lawyer.practiceAreas
      : [lawyer.specialization, lawyer.area].filter(Boolean);
    const score = areas.reduce((s, area) => {
      const a = String(area).toLowerCase();
      if (a === lower) return s + 10;
      if (a.includes(lower) || lower.includes(a)) return s + 5;
      return s;
    }, 0);
    if (score > bestScore) {
      bestScore = score;
      best = lawyer;
    }
  });
  if (best) return best;

  const issue = ALL_ISSUES.find((i) => i.name === issueName);
  if (issue?.categories) {
    for (const cat of issue.categories) {
      const match = lawyers.find((l) =>
        l.categories?.includes(cat) ||
        l.practiceAreas?.some((a) => a.toLowerCase().includes(cat.toLowerCase()))
      );
      if (match) return match;
    }
  }

  const hash = issueName.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return lawyers[hash % lawyers.length];
};

// ============================================================================
//  SECTION 6 — SMALL REUSABLE COMPONENTS
// ============================================================================

const StarRating = ({ rating }) => (
  <div className="star-row">
    {[1, 2, 3, 4, 5].map((n) => {
      if (rating >= n)       return <FaStar        key={n} size={12} style={{ color: "#9a7d4a" }} />;
      if (rating >= n - 0.5) return <FaStarHalfAlt key={n} size={12} style={{ color: "#9a7d4a" }} />;
      return                        <FaStar        key={n} size={12} style={{ color: "#e8ebe8" }} />;
    })}
  </div>
);

// ============================================================================
//  SECTION 7 — HERO SECTION
// ============================================================================

/**
 * Pakistani cities / provinces for the location datalist autocomplete.
 * Covers all major cities and all 4 provinces + AJK + GB + ICT.
 */
const PAKISTAN_LOCATIONS = [
  // Provinces / territories
  "Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan",
  "Azad Kashmir", "Gilgit-Baltistan", "Islamabad Capital Territory",
  // Punjab cities
  "Lahore", "Faisalabad", "Rawalpindi", "Gujranwala", "Multan",
  "Sialkot", "Bahawalpur", "Sargodha", "Sheikhupura", "Jhang",
  "Rahim Yar Khan", "Gujrat", "Kasur", "Sahiwal", "Okara",
  "Wah Cantonment", "Dera Ghazi Khan", "Mirpur Khas", "Chiniot",
  "Kamoke", "Hafizabad", "Khanewal", "Sadiqabad", "Pakpattan",
  // Sindh cities
  "Karachi", "Hyderabad", "Sukkur", "Larkana", "Nawabshah",
  "Mirpurkhas", "Jacobabad", "Shikarpur", "Dadu", "Thatta",
  "Badin", "Khairpur", "Kotri",
  // KPK cities
  "Peshawar", "Mardan", "Mingora", "Kohat", "Abbottabad",
  "Mansehra", "Dera Ismail Khan", "Swabi", "Nowshera", "Charsadda",
  "Bannu", "Haripur", "Swat",
  // Balochistan cities
  "Quetta", "Turbat", "Khuzdar", "Hub", "Chaman",
  "Gwadar", "Zhob", "Dera Murad Jamali", "Loralai",
  // AJK / GB / Federal
  "Islamabad", "Muzaffarabad", "Mirpur", "Gilgit", "Skardu",
  "Rawalakot", "Kotli",
];

/**
 * validateLocation(value) → { valid: boolean, error: string }
 *
 * Rules applied to the optional City / State field:
 *   ✅  Empty string is always valid   (field is optional)
 *   ✅  Letters, spaces, hyphens, commas, periods, apostrophes allowed
 *   ❌  Any digit or other special character → invalid
 *   ❌  Less than 2 characters if non-empty → too short
 *   ❌  More than 50 characters             → too long
 */
const validateLocation = (value) => {
  if (!value.trim()) return { valid: true, error: "" };                        // optional — blank is fine
  if (value.trim().length < 2)
    return { valid: false, error: "Location must be at least 2 characters." };
  if (value.length > 50)
    return { valid: false, error: "Location must be 50 characters or fewer." };
  if (/[^a-zA-Z\s\-,.'']/.test(value))
    return { valid: false, error: "Location can only contain letters, spaces, hyphens and commas." };
  return { valid: true, error: "" };
};

const HeroSection = ({ onSearch, isSearching }) => {
  const [legalIssue,   setLegalIssue]   = useState("");
  const [location,     setLocation]     = useState("");
  const [locationError, setLocationError] = useState("");   // ← NEW
  const [locationTouched, setLocationTouched] = useState(false); // ← NEW — only show error after blur

  // ── Location change handler ───────────────────────────────────────────────
  const handleLocationChange = (e) => {
    const val = e.target.value;
    setLocation(val);
    // Show error live only after the user has already left the field once
    if (locationTouched) {
      const { error } = validateLocation(val);
      setLocationError(error);
    }
  };

  // ── Location blur handler — marks field as touched ────────────────────────
  const handleLocationBlur = () => {
    setLocationTouched(true);
    const { error } = validateLocation(location);
    setLocationError(error);
  };

  // ── Form submit ────────────────────────────────────────────────────────────
  const handleSubmit = (e) => {
    e.preventDefault();
    setLocationTouched(true);
    const { valid, error } = validateLocation(location);
    if (!valid) { setLocationError(error); return; }   // block submit if invalid
    setLocationError("");
    onSearch(legalIssue, location);
  };

  const handlePillClick = (term) => {
    setLegalIssue(term);
    // Pills don't carry a location; validate whatever is already in the field
    const { valid } = validateLocation(location);
    if (!valid) return;                                // don't fire if location is bad
    setTimeout(() => onSearch(term, location), 80);
  };

  const locationHasError = locationTouched && !!locationError;

  return (
    <section className="hero-section">
      <div className="hero-overlay" />
      <div className="hero-decoration hero-decoration-1" />
      <div className="hero-decoration hero-decoration-2" />
      <div className="hero-decoration hero-decoration-3" />

      <div className="container-wide">
        <div className="hero-content">

          <div className="hero-badge">
            <span className="hero-badge-dot" />
            Trusted Legal Platform
          </div>

          <h1 className="hero-title">
            Find Your Perfect<br />
            <strong><span className="gradient-text">Legal Expert</span></strong>
          </h1>

          <p className="hero-subtitle">
            Connect with verified, experienced attorneys across the Pakistan.
            Expert legal help — fast, reliable, and fully transparent.
          </p>

          <form className="hero-search-form" onSubmit={handleSubmit}>
            <div className="search-input-group">

              <div className="search-input-wrapper">
                <FaSearch className="search-icon" />
                <input
                  type="text"
                  className="search-input"
                  placeholder="What legal issue do you need help with?"
                  value={legalIssue}
                  onChange={(e) => setLegalIssue(e.target.value)}
                  list="legal-issues-datalist"
                  required
                />
                <datalist id="legal-issues-datalist">
                  {ALL_ISSUES.map((issue, i) => <option key={i} value={issue.name} />)}
                </datalist>
              </div>

              {/* ── Location field with validation ──────────────────────── */}
              <div className={`location-field-wrapper${locationHasError ? " location-field-wrapper--error" : ""}`}>
                <div className="search-input-wrapper">
                  <FaMapMarkerAlt className="search-icon" />
                  <input
                    type="text"
                    className="search-input"
                    placeholder="City or State (optional)"
                    value={location}
                    onChange={handleLocationChange}
                    onBlur={handleLocationBlur}
                    maxLength={51}
                    list="location-datalist"
                    autoComplete="off"
                    aria-invalid={locationHasError}
                    aria-describedby={locationHasError ? "location-error" : undefined}
                  />
                  <datalist id="location-datalist">
                    {PAKISTAN_LOCATIONS.map((loc, i) => <option key={i} value={loc} />)}
                  </datalist>

                  {/* Character counter — appears when something is typed */}
                  {location.length > 0 && (
                    <span className={`loc-char-count${location.length > 50 ? " loc-char-count--error" : location.length > 40 ? " loc-char-count--warn" : ""}`}>
                      {location.length}/50
                    </span>
                  )}
                </div>

                {/* Animated error message */}
                {locationHasError && (
                  <p id="location-error" role="alert" className="location-error-msg">
                    <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor">
                      <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zm0 3.5a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-1.5 0v-3A.75.75 0 0 1 8 4.5zm0 6.5a.875.875 0 1 1 0-1.75A.875.875 0 0 1 8 11z"/>
                    </svg>
                    {locationError}
                  </p>
                )}
              </div>
              {/* ── /Location field ─────────────────────────────────────── */}

              <button type="submit" className="search-submit-btn" disabled={isSearching || locationHasError}>
                {isSearching ? (
                  <><span className="spinner-border spinner-border-sm" style={{ marginRight: 8 }} />Searching…</>
                ) : (
                  <><FaSearch style={{ marginRight: 8 }} />Find Lawyers</>
                )}
              </button>
            </div>

            <div className="popular-searches">
              <span className="popular-label">Popular:</span>
              {POPULAR_SEARCHES.map((term, i) => (
                <button key={i} type="button" className="popular-tag" onClick={() => handlePillClick(term)}>
                  {term}
                </button>
              ))}
            </div>
          </form>

        </div>
      </div>
    </section>
  );
};

// ============================================================================
//  SECTION 8 — STATISTICS STRIP
// ============================================================================

const StatisticsSection = () => (
  <section className="statistics-section">
    <div className="statistics-grid">
      {STATISTICS.map(({ icon: Icon, value, label }, i) => (
        <div key={i} className="stat-card">
          <div className="stat-icon"><Icon size={20} /></div>
          <div className="stat-value">{value}</div>
          <div className="stat-label">{label}</div>
        </div>
      ))}
    </div>
  </section>
);

// ============================================================================
//  SECTION 9 — FEATURES GRID
// ============================================================================

const FeaturesSection = () => (
  <section className="features-section">
    <div className="container-wide">
      <div className="section-header">
        <p className="section-eyebrow">Why Us</p>
        <h2 className="section-title">Why Choose Your Lawyers Hub?</h2>
        <p className="section-subtitle">
          We connect you with the most qualified legal professionals — quickly and confidently.
        </p>
      </div>
      <div className="features-grid">
        {FEATURES.map(({ icon: Icon, title, description }, i) => (
          <div key={i} className="feature-card">
            <div className="feature-icon"><Icon size={17} /></div>
            <h3 className="feature-title">{title}</h3>
            <p className="feature-description">{description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

// ============================================================================
//  SECTION 10 — LAWYER PROFILE CARD
// ============================================================================

const LawyerCard = React.memo(({ lawyer, onViewProfile, onContact }) => {
  const avatarStyle = lawyer.photo
    ? { backgroundImage: `url(${lawyer.photo})`, backgroundSize: "cover", backgroundPosition: "center top", fontSize: 0 }
    : { background: lawyer.avatarBg };

  const extraTags = lawyer.practiceAreas.length - 5;

  return (
    <div className="lawyer-profile-card">

      <div className="lc-header-band">
        <div className="lc-badge" style={{ background: lawyer.badgeColor }}>
          <FaMedal size={9} style={{ marginRight: 4 }} />
          {lawyer.badge}
        </div>
      </div>

      <div className="lc-avatar-wrap">
        <div className="lc-avatar" style={avatarStyle}>
          {!lawyer.photo && lawyer.avatar}
        </div>
        <span className="lc-online" title="Available now" />
      </div>

      <h3 className="lc-name">{lawyer.name}</h3>
      <p className="lc-title">{lawyer.title}</p>
      <div className="lc-divider" />

      <div className="lc-meta">
        <span className="lc-chip">
          <FaMapPin size={9} style={{ marginRight: 3 }} />
          {lawyer.location}
        </span>
        <span className="lc-chip">
          <FaBriefcase size={9} style={{ marginRight: 3 }} />
          {lawyer.experience}
        </span>
      </div>

      <div className="lc-rating">
        <StarRating rating={lawyer.rating} />
        <span className="lc-rating-val">{lawyer.rating}</span>
        <span className="lc-rating-count">({lawyer.reviews} reviews)</span>
      </div>

      <div className="lc-spec">
        <FaUserTie size={10} style={{ marginRight: 5 }} />
        {lawyer.specialization}
      </div>

      <p className="lc-about">{lawyer.about}</p>

      <div className="lc-tags">
        {lawyer.practiceAreas.slice(0, 5).map((area, i) => (
          <span key={i} className="lc-tag">{area}</span>
        ))}
        {extraTags > 0 && (
          <span className="lc-tag lc-tag-more">+{extraTags} more</span>
        )}
      </div>

      <div className="lc-fee-box">
        <span className="lc-fee-label">Consultation Fee</span>
        <span className="lc-fee-val">{lawyer.fee}</span>
      </div>

      <div className="lc-actions">
        <button className="lc-btn lc-btn-primary" onClick={() => onViewProfile(lawyer.id)}>
          View Profile <FaArrowRight size={10} style={{ marginLeft: 6 }} />
        </button>
        <button className="lc-btn lc-btn-secondary" onClick={() => onContact(lawyer)}>
          <FaPhoneAlt size={10} style={{ marginRight: 5 }} /> Contact
        </button>
      </div>

      <div className="lc-contact-row">
        <a href={`tel:${lawyer.phone}`} className="lc-contact-link">
          <FaPhoneAlt size={10} style={{ marginRight: 5 }} />{lawyer.phone}
        </a>
        <a href={`mailto:${lawyer.email}`} className="lc-contact-link">
          <FaEnvelope size={10} style={{ marginRight: 5 }} />{lawyer.email}
        </a>
      </div>

    </div>
  );
});
LawyerCard.displayName = "LawyerCard";

// ============================================================================
//  SECTION 11 — FEATURED LAWYERS GRID
// ============================================================================

const FeaturedLawyersSection = ({ navigate, lawyers }) => {
  const handleViewProfile = useCallback((id) => navigate(`/lawyer/${id}`), [navigate]);

  const handleContact = useCallback((lawyer) => {
    window.open(
      `mailto:${lawyer.email}?subject=Legal Consultation Request – ${lawyer.specialization}`,
      "_blank"
    );
  }, []);

  return (
    <section className="featured-lawyers-section">
      <div className="container-wide">

        <div className="section-header">
          <p className="section-eyebrow">Our Attorneys</p>
          <h2 className="section-title">Meet Our Top-Rated Lawyers</h2>
          <p className="section-subtitle">
            Verified legal professionals ready to take your case.
          </p>
        </div>

        {lawyers.length === 0 ? (
          <div className="featured-empty-state">
            <p>No verified lawyers are live yet. New lawyer registrations appear here after admin approval.</p>
          </div>
        ) : (
          <div className="lawyers-profile-grid">
            {lawyers.map((lawyer) => (
              <LawyerCard
                key={lawyer.id}
                lawyer={lawyer}
                onViewProfile={handleViewProfile}
                onContact={handleContact}
              />
            ))}
          </div>
        )}

        <div className="text-center mt-5">
          <button className="view-all-btn" onClick={() => navigate("/search")}>
            Browse All Lawyers
            <FaArrowRight size={12} style={{ marginLeft: 8 }} />
          </button>
        </div>

      </div>
    </section>
  );
};

// ============================================================================
//  SECTION 12 — SINGLE ISSUE TILE
// ============================================================================

const IssueCard = React.memo(({ issue, onIssueClick, lawyers }) => {
  const handleClick = () => {
    const lawyer = findLawyerForIssue(issue.name, lawyers);
    if (lawyer) onIssueClick(issue.name, lawyer);
  };

  return (
    <button
      className="issue-card"
      onClick={handleClick}
      aria-label={`Find a lawyer for ${issue.name}`}
    >
      <div className="issue-icon" style={{ backgroundColor: "var(--gold-dim)" }}>
        {issue.icon}
      </div>
      <div className="issue-name">{issue.name}</div>
      <div className="issue-categories">
        {issue.categories.slice(0, 2).map((cat, i) => (
          <span key={i} className="issue-category-tag">{cat}</span>
        ))}
      </div>
      <FaArrowRight className="issue-arrow" />
    </button>
  );
});
IssueCard.displayName = "IssueCard";

// ============================================================================
//  SECTION 13 — LEGAL ISSUES A–Z BROWSER
// ============================================================================

const INITIAL_VISIBLE = 12;

const LegalIssuesSection = ({ groupedIssues, sortedLetters, onIssueClick, lawyers }) => {
  const [expanded, setExpanded] = useState([]);

  const toggleLetter = useCallback((letter) => {
    setExpanded((prev) =>
      prev.includes(letter) ? prev.filter((l) => l !== letter) : [...prev, letter]
    );
  }, []);

  return (
    <section className="legal-issues-section">
      <div className="container-wide">
        <div className="section-header">
          <p className="section-eyebrow">Practice Areas</p>
          <h2 className="section-title">Browse by Legal Practice Area</h2>
          <p className="section-subtitle">
            200+ legal topics organised A–Z. Click any tile to instantly open the right attorney's profile.
          </p>
        </div>

        <div className="issues-container">
          {sortedLetters.map((letter) => {
            const issues  = groupedIssues[letter];
            if (!issues)  return null;
            const isOpen  = expanded.includes(letter);
            const visible = isOpen ? issues : issues.slice(0, INITIAL_VISIBLE);
            const hasMore = issues.length > INITIAL_VISIBLE;

            return (
              <div key={letter} id={`letter-${letter}`} className="letter-section">

                <div className="letter-header">
                  <h3 className="letter-title">{letter}</h3>
                  <div className="letter-stats">
                    <span className="letter-issue-count">
                      {issues.length} Legal Issue{issues.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  {hasMore && (
                    <button
                      className="letter-toggle-btn"
                      onClick={() => toggleLetter(letter)}
                      aria-expanded={isOpen}
                    >
                      {isOpen
                        ? <><FaChevronUp   size={10} style={{ marginRight: 6 }} />Show Less</>
                        : <><FaChevronDown size={10} style={{ marginRight: 6 }} />Show All {issues.length}</>}
                    </button>
                  )}
                </div>

                <div className="issues-grid">
                  {visible.map((issue, idx) => (
                    <IssueCard
                      key={`${letter}-${idx}`}
                      issue={issue}
                      onIssueClick={onIssueClick}
                      lawyers={lawyers}
                    />
                  ))}
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// ============================================================================
//  SECTION 14 — CALL TO ACTION BANNER
// ============================================================================

const CTASection = ({ onFindLawyer, onContactSupport }) => (
  <section className="cta-section">
    <div className="container-wide">
      <div className="cta-content">
        <h2 className="cta-title">Need Legal Help Right Away?</h2>
        <p className="cta-subtitle">
          Our verified attorneys are available now. Search any legal issue or
          browse the complete directory above.
        </p>
        <div className="cta-buttons">
          <button className="cta-btn cta-btn-primary" onClick={onFindLawyer}>
            <FaSearch style={{ marginRight: 8 }} />Find a Lawyer Now
          </button>
          <button className="cta-btn cta-btn-secondary" onClick={onContactSupport}>
            Contact Support
          </button>
        </div>
      </div>
    </div>
  </section>
);

// ============================================================================
//  SECTION 15 — INLINE ISSUE RESULT PANEL  ← NEW COMPONENT
//
//  Renders the matched lawyer's profile as a rich inline banner.
//  Appears between StatisticsSection and FeaturesSection after any
//  issue tile click or hero search.
//
//  Props:
//    lawyer     — matched LAWYERS object (null = hidden)
//    issueName  — the search/issue string for display
//    onClose    — clears activeLawyer state in Home
//    navigate   — react-router navigate function
// ============================================================================

const IssueResultPanel = ({ lawyer, issueName, onClose, navigate }) => {
  if (!lawyer) return null;

  const avatarStyle = lawyer.photo
    ? { backgroundImage: `url(${lawyer.photo})`, backgroundSize:"cover", backgroundPosition:"center top", fontSize:0 }
    : { background: lawyer.avatarBg };

  return (
    <section className="issue-result-panel">
      <div className="container-wide">

        {/* ── Top bar ── */}
        <div className="irp-topbar">
          <div>
            <p className="irp-label">Best Match For</p>
            <h2 className="irp-issue-name">"{issueName}"</h2>
          </div>
          <button className="irp-close-btn" onClick={onClose} aria-label="Close result panel">
            <FaTimes size={11} /> Close
          </button>
        </div>

        {/* ── Profile row ── */}
        <div className="irp-body">

          {/* Avatar */}
          <div className="irp-avatar-wrap">
            <div className="irp-avatar" style={avatarStyle}>
              {!lawyer.photo && lawyer.avatar}
            </div>
            <span className="irp-online-dot" title="Available now" />
          </div>

          {/* Details */}
          <div className="irp-details">

            <div className="irp-name-row">
              <h3 className="irp-name">{lawyer.name}</h3>
              <span className="irp-badge" style={{ background: lawyer.badgeColor }}>
                <FaMedal size={8} /> {lawyer.badge}
              </span>
            </div>

            <p className="irp-title">{lawyer.title}</p>

            <div className="irp-meta-row">
              <span className="irp-meta-chip"><FaMapPin size={10} />{lawyer.location}</span>
              <span className="irp-meta-chip"><FaBriefcase size={10} />{lawyer.experience} Experience</span>
              <span className="irp-meta-chip"><FaUserTie size={10} />{lawyer.specialization}</span>
            </div>

            <div className="irp-rating-row">
              <StarRating rating={lawyer.rating} />
              <span className="irp-rating-val">{lawyer.rating}</span>
              <span className="irp-rating-count">({lawyer.reviews} reviews)</span>
            </div>

            <p className="irp-about">{lawyer.about}</p>

            <div className="irp-tags">
              {lawyer.practiceAreas.slice(0, 7).map((area, i) => (
                <span key={i} className="irp-tag">{area}</span>
              ))}
              {lawyer.practiceAreas.length > 7 && (
                <span className="irp-tag">+{lawyer.practiceAreas.length - 7} more</span>
              )}
            </div>

            <div className="irp-fee">
              <FaCheckCircle size={11} /> {lawyer.fee}
            </div>

            <div className="irp-actions">
              <button
                className="irp-btn-primary"
                onClick={() => navigate(`/lawyer/${lawyer.id}?issue=${encodeURIComponent(issueName)}`)}
              >
                View Full Profile <FaArrowRight size={10} />
              </button>
              <a href={`tel:${lawyer.phone}`} className="irp-btn-secondary">
                <FaPhoneAlt size={10} /> {lawyer.phone}
              </a>
              <a
                href={`mailto:${lawyer.email}?subject=Legal Consultation – ${encodeURIComponent(issueName)}`}
                className="irp-btn-secondary"
              >
                <FaEnvelope size={10} /> Email
              </a>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

// ============================================================================
//  SECTION 16 — HOME PAGE ROOT COMPONENT
//
//  Key changes vs v2:
//    • activeLawyer / activeIssue state drives IssueResultPanel visibility.
//    • profileRef  attached to the panel wrapper for smooth scroll-to.
//    • handleIssueClick → sets state + scrolls  (no navigate).
//    • handleSearch     → sets state + scrolls  (no navigate).
//    • "View Full Profile" inside IssueResultPanel still navigates to /lawyer/:id.
// ============================================================================

const Home = () => {
  const [isSearching,  setIsSearching]  = useState(false);
  const [activeLawyer, setActiveLawyer] = useState(null);   // ← NEW
  const [activeIssue,  setActiveIssue]  = useState("");     // ← NEW
  const [featuredLawyers, setFeaturedLawyers] = useState([]);
  const navigate   = useNavigate();
  const profileRef = useRef(null);                          // ← NEW

  const groupedIssues = useMemo(() => groupIssuesByLetter(ALL_ISSUES), []);
  const sortedLetters = useMemo(() => Object.keys(groupedIssues).sort(), [groupedIssues]);

  useEffect(() => {
    const fetchFeaturedLawyers = async () => {
      try {
        const res = await lawyerAPI.getAll();
        if (Array.isArray(res.data)) {
          setFeaturedLawyers(res.data.map(normalizeLawyer));
        }
      } catch (_) {
        setFeaturedLawyers([]);
      }
    };

    // Initial fetch
    fetchFeaturedLawyers();

    // Re-fetch whenever the tab becomes visible again (admin changes reflected instantly)
    const handleVisibility = () => {
      if (document.visibilityState === "visible") fetchFeaturedLawyers();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // ── Smooth-scroll helper ──────────────────────────────────────────────────
  const scrollToPanel = useCallback(() => {
    setTimeout(() => {
      profileRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }, []);

  // ── Hero search → show panel inline ──────────────────────────────────────
  const handleSearch = useCallback((legalIssue, location) => {
    if (!legalIssue.trim()) return;
    if (!featuredLawyers.length) {
      navigate(`/search?issue=${encodeURIComponent(legalIssue)}${location ? `&location=${encodeURIComponent(location)}` : ""}`);
      return;
    }
    setIsSearching(true);
    const lawyer = findLawyerForIssue(legalIssue, featuredLawyers);
    setTimeout(() => {
      setActiveLawyer(lawyer);
      setActiveIssue(legalIssue);
      setIsSearching(false);
      if (lawyer) scrollToPanel();
      else navigate(`/search?issue=${encodeURIComponent(legalIssue)}`);
    }, 400);
  }, [featuredLawyers, scrollToPanel, navigate]);

  const handleIssueClick = useCallback((issueName, lawyer) => {
    setActiveLawyer(lawyer);
    setActiveIssue(issueName);
    scrollToPanel();
  }, [scrollToPanel]);

  // ── Close panel ───────────────────────────────────────────────────────────
  const handleClosePanel = useCallback(() => {
    setActiveLawyer(null);
    setActiveIssue("");
  }, []);

  return (
    <div className="home-page">

      <HeroSection onSearch={handleSearch} isSearching={isSearching} />

      <StatisticsSection />

      {/*
        ── INLINE RESULT PANEL ──────────────────────────────────────────────
        Sits between Statistics and Features so it appears near the top of
        the page after a search or issue-tile click.
        ref is used for smooth scroll-to behaviour.
      */}
      <div ref={profileRef}>
        <IssueResultPanel
          lawyer={activeLawyer}
          issueName={activeIssue}
          onClose={handleClosePanel}
          navigate={navigate}
        />
      </div>

      <FeaturesSection />

      <FeaturedLawyersSection navigate={navigate} lawyers={featuredLawyers} />

      <LegalIssuesSection
        groupedIssues={groupedIssues}
        sortedLetters={sortedLetters}
        onIssueClick={handleIssueClick}
        lawyers={featuredLawyers}
      />

      <CTASection
        onFindLawyer={() => navigate("/search")}
        onContactSupport={() => navigate("/contact")}
      />

    </div>
  );
};

export default Home;
