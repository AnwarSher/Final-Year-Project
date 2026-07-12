/* eslint-disable no-unused-vars */
// src/pages/LawArticles.jsx
// Integrates with NavbarWithSearch via React Router + AuthContext

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams, useSearchParams, Link } from "react-router-dom";
import {
  FaGavel, FaMapMarkerAlt, FaBalanceScale, FaArrowLeft,
  FaArrowRight, FaBookOpen, FaClock, FaUser, FaSearch,
  FaFilter, FaChevronRight, FaTimes, FaShare, FaBookmark,
  FaPrint, FaExclamationTriangle, FaCheckCircle, FaInfoCircle,
  FaBuilding, FaHome, FaUsers, FaBriefcase, FaFileAlt,
  FaShieldAlt, FaHandshake, FaMoneyBillWave, FaGlobe,
  FaLandmark,
} from "react-icons/fa";
import "./LawArticles.css";

// ============================================================================
//  DATA
// ============================================================================

const PRACTICE_AREAS = [
  {
    value: "criminal",
    label: "Criminal Law",
    icon: FaShieldAlt,
    color: "#c0392b",
    description: "Pakistan Penal Code, FIR procedures, bail, trial rights.",
    articles: [
      {
        id: "cr-1",
        title: "Understanding the FIR: First Information Report in Pakistan",
        readTime: "8 min",
        author: "Adv. Kamran Mirza",
        date: "April 2025",
        summary: "An FIR is the cornerstone of criminal proceedings in Pakistan. Learn how it is filed, what rights you have, and when police can refuse.",
        keyPoints: [
          "An FIR can be lodged at any police station under Section 154 CrPC.",
          "Police cannot refuse to register an FIR for a cognizable offence.",
          "A free copy of the FIR must be given to the complainant immediately.",
          "If police refuse, a complaint can be made to the Superintendent of Police or directly to a Magistrate under Section 22-A CrPC.",
        ],
        sections: [
          {
            heading: "What is an FIR?",
            body: "A First Information Report (FIR) is a written document prepared by the police when they receive information about the commission of a cognizable offence. It sets the criminal justice process in motion and is governed by Section 154 of the Code of Criminal Procedure (CrPC) 1898.",
          },
          {
            heading: "Your Rights When Filing an FIR",
            body: "Every citizen has the right to file an FIR without paying any fee. The information can be given orally or in writing. If given orally, the police officer must reduce it to writing, read it back to the informant, and obtain their signature. A free certified copy must be given to the informant immediately.",
          },
          {
            heading: "Police Refusal & Remedies",
            body: "If a police officer refuses to register your FIR for a cognizable offence, you have multiple remedies. You may send the substance of the information by post to the Superintendent of Police, approach a Judicial Magistrate under Section 22-A CrPC, or file a Writ Petition in the High Court. The Supreme Court of Pakistan has repeatedly held that refusal to register an FIR is illegal.",
          },
          {
            heading: "Bailable vs Non-Bailable Offences",
            body: "Pakistani criminal law divides offences into bailable and non-bailable. For bailable offences, bail is a right and police must grant it. For non-bailable offences, only a court can grant bail. The nature of the offence is listed in the First Schedule of CrPC.",
          },
        ],
        tags: ["FIR", "CrPC", "Bail", "Police Rights"],
        relatedLaws: ["Section 154 CrPC", "Section 22-A CrPC", "Pakistan Penal Code 1860"],
      },
      {
        id: "cr-2",
        title: "Bail in Pakistan: Types, Procedure & Grounds",
        readTime: "10 min",
        author: "Adv. Sana Butt",
        date: "March 2025",
        summary: "From pre-arrest bail to post-arrest bail, understand the full spectrum of bail remedies available under Pakistani law.",
        keyPoints: [
          "Pre-arrest bail (Anticipatory Bail) under Section 498 CrPC protects against arbitrary arrest.",
          "Post-arrest bail is governed by Sections 496–497 CrPC.",
          "Bail can be refused if there is risk of flight, tampering with evidence, or repeating the offence.",
          "Bail in capital offences requires exceptional circumstances.",
        ],
        sections: [
          {
            heading: "Types of Bail",
            body: "Pakistani law recognizes several types of bail: (1) Bail Before Arrest (pre-arrest/anticipatory bail) under Section 498 CrPC, which is granted by Sessions Courts or High Courts to protect a person who reasonably apprehends arrest. (2) Bail After Arrest under Sections 496–497 CrPC, granted by police for bailable offences and by courts for non-bailable offences. (3) Bail Pending Appeal under Section 426 CrPC.",
          },
          {
            heading: "Grounds for Granting Bail",
            body: "Courts consider several factors: the nature and gravity of the offence, the accused's antecedents, likelihood of flight risk, possibility of evidence tampering, and the accused's health. In non-bailable offences, courts have discretion but are guided by judicial precedents from the Supreme Court and High Courts.",
          },
          {
            heading: "Bail in Capital Offences",
            body: "In offences punishable by death, life imprisonment, or imprisonment for ten years, bail is generally not granted unless the court is satisfied that there are reasonable grounds to believe the accused is not guilty of such an offence. This high threshold reflects the seriousness of capital crimes.",
          },
        ],
        tags: ["Bail", "Pre-arrest Bail", "CrPC", "High Court"],
        relatedLaws: ["Section 496 CrPC", "Section 497 CrPC", "Section 498 CrPC"],
      },
    ],
  },
  {
    value: "family",
    label: "Family Law",
    icon: FaHome,
    color: "#8e44ad",
    description: "Divorce, child custody, maintenance, and inheritance under Muslim Family Laws.",
    articles: [
      {
        id: "fl-1",
        title: "Divorce in Pakistan: Talaq, Khula & Court Dissolution",
        readTime: "12 min",
        author: "Adv. Ayesha Naqvi",
        date: "April 2025",
        summary: "Pakistani divorce law is governed by the Muslim Family Laws Ordinance 1961. Learn the correct procedures for talaq, khula, and court-granted dissolution.",
        keyPoints: [
          "A husband must send a written notice of talaq to the Union Council and the wife.",
          "Talaq becomes effective after 90 days unless revoked.",
          "A wife can seek khula through court by returning the dower (haq mehr).",
          "For non-Muslims, the Divorce Act 1869 applies.",
        ],
        sections: [
          {
            heading: "Talaq by Husband",
            body: "Under the Muslim Family Laws Ordinance 1961, a husband who wishes to divorce his wife must send written notice to the Chairman of the Union Council (now Union Committee) and a copy to the wife. The Union Council then constitutes an arbitration council. If reconciliation fails, talaq becomes effective after 90 days from the date of notice.",
          },
          {
            heading: "Khula by Wife",
            body: "A wife may seek dissolution of marriage through khula by approaching the Family Court. In khula proceedings, the wife typically returns the dower (haq mehr) received at the time of marriage. The court is not required to force the return of mehr if it would cause undue hardship. Under Section 10 of the West Pakistan Family Courts Act 1964, the court shall pass a decree for khula if satisfied that reconciliation is not possible.",
          },
          {
            heading: "Judicial Dissolution",
            body: "Under the Dissolution of Muslim Marriages Act 1939, a wife can seek court-based dissolution on grounds including: husband missing for four years, failure to maintain for two years, husband imprisoned for seven or more years, husband's cruelty, impotency, insanity, or leprosy. The court may grant dissolution even without the husband's consent.",
          },
          {
            heading: "Iddat Period",
            body: "After talaq, the wife must observe iddat — generally three menstrual cycles. During iddat, the husband is liable to provide maintenance. If the wife is pregnant, iddat continues until delivery. After iddat ends, the divorce is irrevocable if not already revoked.",
          },
        ],
        tags: ["Divorce", "Talaq", "Khula", "Family Court", "MFLO"],
        relatedLaws: ["Muslim Family Laws Ordinance 1961", "Dissolution of Muslim Marriages Act 1939", "West Pakistan Family Courts Act 1964"],
      },
      {
        id: "fl-2",
        title: "Child Custody Laws in Pakistan",
        readTime: "9 min",
        author: "Adv. Bilal Cheema",
        date: "February 2025",
        summary: "Courts in Pakistan apply the principle of child welfare above all else when deciding custody. Here is what the law says and how courts decide.",
        keyPoints: [
          "Custody (hizanat) of young children is ordinarily given to the mother.",
          "The father's right to guardianship (wilayat) is distinct from custody.",
          "Courts can vary custody if the mother remarries.",
          "The child's welfare is the paramount consideration under Section 25 of the Guardians and Wards Act.",
        ],
        sections: [
          {
            heading: "Hizanat vs Wilayat",
            body: "Islamic jurisprudence distinguishes between hizanat (physical custody/care) and wilayat (guardianship over property and major decisions). Under traditional Hanafi law, which Pakistani courts follow, the mother has the primary right of hizanat for young children — boys until puberty and girls until puberty or marriage in different scholarly views. The father remains the natural guardian (wali).",
          },
          {
            heading: "Best Interest of the Child",
            body: "Section 25 of the Guardians and Wards Act 1890 empowers courts to award custody to any person it considers best for the child's welfare. Pakistani superior courts have consistently held that this welfare principle overrides technicalities of personal law. Courts consider: age, sex, education, religious upbringing, and the child's own wishes if mature.",
          },
          {
            heading: "Visitation Rights",
            body: "The non-custodial parent has the right to meet and visit the child at reasonable intervals. Courts typically include a detailed visitation schedule in custody orders, including holiday arrangements. Denial of court-ordered visitation rights is treated as contempt of court.",
          },
        ],
        tags: ["Custody", "Child Welfare", "Guardians Act", "Hizanat"],
        relatedLaws: ["Guardians and Wards Act 1890", "West Pakistan Family Courts Act 1964", "Constitution Art. 35"],
      },
    ],
  },
  {
    value: "corporate",
    label: "Corporate Law",
    icon: FaBuilding,
    color: "#2980b9",
    description: "Company incorporation, SECP regulations, corporate governance.",
    articles: [
      {
        id: "co-1",
        title: "Incorporating a Company in Pakistan: Step-by-Step Guide",
        readTime: "11 min",
        author: "Adv. Zubair Hussain",
        date: "April 2025",
        summary: "The Companies Act 2017 simplified registration. This guide walks you through incorporating a Private Limited Company from name reservation to certificate of incorporation.",
        keyPoints: [
          "Company registration is done online through SECP's eServices portal.",
          "Minimum one director and one shareholder required for private companies.",
          "Registration fee depends on the authorized capital.",
          "Certificate of Incorporation is typically issued within 2–5 working days.",
        ],
        sections: [
          {
            heading: "Choosing the Right Business Structure",
            body: "Pakistan offers several business structures: Sole Proprietorship (no separate registration; registered with tax authorities), Partnership (Partnership Act 1932), Private Limited Company (Companies Act 2017), Public Limited Company, and Single Member Company (SMC). For most entrepreneurs, a Private Limited Company offers the best combination of limited liability and operational flexibility.",
          },
          {
            heading: "Step 1: Name Reservation",
            body: "Visit SECP's eServices portal (eservices.secp.gov.pk) and reserve your proposed company name. The name must not be identical or confusingly similar to an existing company, offensive, or restricted. Name reservation costs PKR 200 and is valid for 60 days.",
          },
          {
            heading: "Step 2: Filing Incorporation Documents",
            body: "Submit Form-I (Memorandum and Articles of Association), Form-21 (registered office address), and Form-29 (particulars of directors/CEO) through the SECP eServices portal. You will also need CNIC copies of all directors and shareholders. Electronic signatures are accepted.",
          },
          {
            heading: "Post-Incorporation Compliance",
            body: "After incorporation, register with the Federal Board of Revenue (FBR) for NTN and Sales Tax (if applicable), open a corporate bank account, register with EOBI and PESSI for employee social security, and obtain any sector-specific licenses. Annual filing requirements include financial statements and returns to SECP.",
          },
        ],
        tags: ["SECP", "Companies Act 2017", "Incorporation", "Private Limited"],
        relatedLaws: ["Companies Act 2017", "Income Tax Ordinance 2001", "Sales Tax Act 1990"],
      },
    ],
  },
  {
    value: "property",
    label: "Property Law",
    icon: FaLandmark,
    color: "#27ae60",
    description: "Land transfer, registration, tenancy, and property disputes.",
    articles: [
      {
        id: "pr-1",
        title: "Buying Property in Pakistan: Legal Checklist",
        readTime: "10 min",
        author: "Adv. Hina Javed",
        date: "March 2025",
        summary: "Property fraud is widespread. This checklist ensures you perform proper due diligence before purchasing any real estate in Pakistan.",
        keyPoints: [
          "Always verify title through the relevant Revenue Department (Patwari/Sub-Registrar).",
          "Ensure no encumbrance, mortgage or court order exists on the property.",
          "Stamp duty and registration fees must be paid to complete a valid transfer.",
          "Oral agreements for property transfer are not legally enforceable.",
        ],
        sections: [
          {
            heading: "Title Verification",
            body: "Before any purchase, obtain the Fard (record of rights) from the relevant Patwar Khana or Revenue Department. The Fard shows who the registered owner is and whether the property is encumbered. Also obtain a certified copy of the mutation (intiqal) records going back at least 30 years. In urban areas, check with the relevant Development Authority (LDA, KDA, CDA) for plots in housing schemes.",
          },
          {
            heading: "Stamp Duty & Registration",
            body: "Under the Stamp Act 1899 and Transfer of Property Act 1882, all instruments transferring immovable property must be stamped and registered. Stamp duty rates vary by province (typically 3–5% of property value). Registration must be done before the relevant Sub-Registrar within four months of execution. Unregistered documents cannot be received as evidence of transfer.",
          },
          {
            heading: "Common Frauds & Red Flags",
            body: "Watch out for: Fake Fards or mutated records, properties with disputed possession, GPA (General Power of Attorney) sales which have been restricted by superior courts, properties with unpaid utility dues, and properties falling under court injunctions. Always physically inspect the property and verify possession independently.",
          },
          {
            heading: "Transfer of Property Act 1882",
            body: "Section 5 of the Transfer of Property Act defines a valid transfer of property. A sale deed must be in writing, signed by the transferor, attested by two witnesses, and registered. An agreement to sell (bainama) creates contractual rights but does not transfer title until a formal sale deed is executed and registered.",
          },
        ],
        tags: ["Property", "Title", "Stamp Duty", "Registration", "Fard"],
        relatedLaws: ["Transfer of Property Act 1882", "Stamp Act 1899", "Registration Act 1908"],
      },
    ],
  },
  {
    value: "employment",
    label: "Employment Law",
    icon: FaBriefcase,
    color: "#e67e22",
    description: "Labour rights, EOBI, termination, and workplace protection laws.",
    articles: [
      {
        id: "em-1",
        title: "Employee Rights in Pakistan: A Complete Overview",
        readTime: "13 min",
        author: "Adv. Fawad Akhtar",
        date: "April 2025",
        summary: "From minimum wages to unfair dismissal, Pakistani labour law protects workers through multiple statutes. Know your rights.",
        keyPoints: [
          "The minimum wage is set by each province annually — currently PKR 32,000/month in Punjab.",
          "Workers with 180+ days of continuous service are entitled to gratuity.",
          "Employers cannot terminate workers without following the Industrial Relations Act procedures.",
          "EOBI registration is mandatory for establishments with 5+ employees.",
        ],
        sections: [
          {
            heading: "Contract of Employment",
            body: "Under the Industrial and Commercial Employment (Standing Orders) Ordinance 1968, every employer must issue a formal appointment letter containing terms and conditions. Verbal contracts are valid but practically difficult to enforce. Contracts cannot waive statutory minimum rights.",
          },
          {
            heading: "Termination & Unfair Dismissal",
            body: "Section 11 of the Standing Orders Ordinance requires one month's notice (or pay in lieu) for termination. Workers can challenge unfair dismissal before Labour Courts or National Industrial Relations Commission (NIRC) under the Industrial Relations Act 2012. Reinstatement with back pay is a common remedy.",
          },
          {
            heading: "Gratuity & End-of-Service Benefits",
            body: "Workers who have completed 180 days (6 months) of continuous service are entitled to gratuity at the rate of 30 days' wages for each completed year of service. EOBI (Employees Old-Age Benefits Institution) provides old-age pension, invalidity pension, and survivor's pension to registered workers.",
          },
        ],
        tags: ["Labour Law", "Minimum Wage", "Termination", "EOBI", "Standing Orders"],
        relatedLaws: ["Industrial Relations Act 2012", "Standing Orders Ordinance 1968", "EOBI Act 1976"],
      },
    ],
  },
  {
    value: "tax",
    label: "Tax Law",
    icon: FaMoneyBillWave,
    color: "#16a085",
    description: "Income tax, sales tax, FBR compliance, and tax appeals.",
    articles: [
      {
        id: "tx-1",
        title: "Income Tax in Pakistan: Filing, Returns & FBR Compliance",
        readTime: "11 min",
        author: "Adv. Tariq Mahmood",
        date: "April 2025",
        summary: "Whether you are a salaried individual, business owner, or company, understanding your income tax obligations under the Income Tax Ordinance 2001 is essential.",
        keyPoints: [
          "Tax returns must be filed by September 30 each year for the preceding fiscal year.",
          "Active taxpayer status brings benefits including reduced withholding tax rates.",
          "FBR can conduct audit proceedings up to 5 years after the assessment year.",
          "First appeals against FBR orders lie before the Commissioner (Appeals).",
        ],
        sections: [
          {
            heading: "Who Must File a Tax Return",
            body: "Under Section 114 of the Income Tax Ordinance 2001, every person whose income exceeds the tax-free threshold (PKR 600,000 for individuals), companies, AOPs, and persons owning immovable property above a certain threshold must file annual returns. NTN registration is mandatory for all taxpayers.",
          },
          {
            heading: "Tax Rates for Individuals",
            body: "Pakistan follows a slab-based tax system for individuals. The Finance Act 2024 sets rates from 0% on income up to PKR 600,000 to progressive rates reaching 35% on income above PKR 6,000,000. Salaried individuals and business individuals have separate slabs. Withholding tax on various transactions is adjustable against the final tax liability.",
          },
          {
            heading: "FBR Audit & Appeals",
            body: "FBR may select returns for audit under Section 177 on the basis of risk parameters or random selection. During audit, the taxpayer must produce books of accounts and documents. Adverse orders can be appealed first to the Commissioner Inland Revenue (Appeals) under Section 127, then to the Appellate Tribunal Inland Revenue (ATIR), and further to the High Court on questions of law.",
          },
        ],
        tags: ["Income Tax", "FBR", "Tax Return", "NTN", "Audit"],
        relatedLaws: ["Income Tax Ordinance 2001", "Sales Tax Act 1990", "Finance Act 2024"],
      },
    ],
  },
  {
    value: "immigration",
    label: "Immigration Law",
    icon: FaGlobe,
    color: "#2c3e50",
    description: "Visas, citizenship, asylum, and travel document laws.",
    articles: [
      {
        id: "im-1",
        title: "Pakistani Citizenship: Acquisition, Renunciation & Dual Nationality",
        readTime: "9 min",
        author: "Adv. Nadia Islam",
        date: "March 2025",
        summary: "The Pakistan Citizenship Act 1951 governs who can acquire Pakistani nationality and under what conditions dual nationality is permitted.",
        keyPoints: [
          "Citizenship by birth, descent, registration, or naturalization is available.",
          "Pakistan allows dual nationality with 19 specified countries.",
          "NICOP (National Identity Card for Overseas Pakistanis) is issued by NADRA.",
          "Renunciation of citizenship requires formal declaration before a designated authority.",
        ],
        sections: [
          {
            heading: "Citizenship by Birth & Descent",
            body: "Under the Pakistan Citizenship Act 1951, every person born in Pakistan is a citizen at birth, as long as at least one parent is a citizen. Children born abroad to Pakistani citizen fathers acquire citizenship by descent. Citizenship is transmitted through the paternal line for children born after the commencement of the Act.",
          },
          {
            heading: "Dual Nationality",
            body: "Pakistan permits dual nationality with 19 countries including the UK, USA, Canada, Australia, France, and others under bilateral agreements. Dual nationals must enter and exit Pakistan on their Pakistani passport when traveling to Pakistan. Holding the nationality of a non-listed country requires renouncing Pakistani citizenship.",
          },
          {
            heading: "Naturalization",
            body: "Foreign nationals may apply for Pakistani citizenship after 7 years of lawful residence (reduced to 4 years for persons of Pakistani origin or those who have rendered services to Pakistan). The applicant must pass a basic language test, demonstrate good character, and intend to remain domiciled in Pakistan.",
          },
        ],
        tags: ["Citizenship", "Dual Nationality", "NADRA", "NICOP", "Naturalization"],
        relatedLaws: ["Pakistan Citizenship Act 1951", "NADRA Ordinance 2000", "Foreigners Act 1946"],
      },
    ],
  },
  {
    value: "civil",
    label: "Civil Litigation",
    icon: FaHandshake,
    color: "#7f8c8d",
    description: "Civil suits, court procedures, limitation periods, and remedies.",
    articles: [
      {
        id: "cv-1",
        title: "Filing a Civil Suit in Pakistan: Procedure Under CPC",
        readTime: "10 min",
        author: "Adv. Usman Tariq",
        date: "February 2025",
        summary: "The Code of Civil Procedure 1908 governs all civil litigation in Pakistan. This guide explains the key stages from filing a plaint to obtaining a decree.",
        keyPoints: [
          "Civil suits must be filed in the court having territorial and pecuniary jurisdiction.",
          "The Limitation Act 1908 prescribes time limits for filing suits.",
          "Written statements must be filed within 30 days of service of summons.",
          "Alternative Dispute Resolution (ADR) is actively encouraged by Pakistani courts.",
        ],
        sections: [
          {
            heading: "Jurisdiction & Choice of Court",
            body: "Before filing, determine the correct court. Territorial jurisdiction is based on where the defendant resides or the cause of action arose (Section 20 CPC). Pecuniary jurisdiction determines whether a suit should go to Civil Court, District Court, or High Court. Family matters go to dedicated Family Courts under the West Pakistan Family Courts Act 1964.",
          },
          {
            heading: "The Plaint",
            body: "A plaint must contain: the name of the court, names and addresses of parties, facts constituting the cause of action, the relief claimed, and a statement that the suit is within limitation. Under Order VII CPC, a plaint may be rejected if it does not disclose a cause of action. Court fees are paid based on the value of the subject matter.",
          },
          {
            heading: "Interim Injunctions",
            body: "A plaintiff may seek a temporary injunction under Order XXXIX CPC to prevent the defendant from altering the status quo pending trial. The court applies three tests: prima facie case, balance of convenience, and irreparable harm. Injunctions are a powerful remedy but require full disclosure of all relevant facts (duty of uberrimae fidei).",
          },
        ],
        tags: ["CPC", "Civil Suit", "Plaint", "Injunction", "Jurisdiction"],
        relatedLaws: ["Code of Civil Procedure 1908", "Limitation Act 1908", "Qanun-e-Shahadat Order 1984"],
      },
    ],
  },
];

const CITIES = [
  {
    value: "lahore",
    label: "Lahore",
    province: "Punjab",
    courts: ["Lahore High Court", "District Courts Lahore", "Family Courts", "Labour Courts"],
    description: "Capital of Punjab, home to Pakistan's second-largest High Court with over 50 benches.",
    articles: [
      {
        id: "lhr-1",
        title: "Lahore High Court: Jurisdiction & How to File a Writ Petition",
        readTime: "9 min",
        author: "Adv. Rohan Malik",
        date: "April 2025",
        summary: "The Lahore High Court (LHC) is one of Pakistan's most powerful courts. Learn its jurisdiction, how to approach it, and when a writ petition is the right remedy.",
        keyPoints: [
          "LHC has original jurisdiction over constitutional matters (Articles 199 & 203) within Punjab.",
          "Writ petitions for fundamental rights violations can be filed directly without exhausting lower remedies in urgent matters.",
          "LHC has divisional benches in Multan, Rawalpindi, Bahawalpur, and Dera Ghazi Khan.",
          "E-filing is available through LHC's online portal.",
        ],
        sections: [
          {
            heading: "Constitutional Jurisdiction",
            body: "Under Article 199 of the Constitution of Pakistan 1973, the Lahore High Court can issue writs of mandamus, prohibition, certiorari, habeas corpus, and quo warranto against any person or authority performing functions in connection with the affairs of the Province of Punjab or the Federation within Punjab. This makes the LHC a vital guardian of citizens' rights.",
          },
          {
            heading: "Types of Writ Petitions",
            body: "Habeas Corpus petitions challenge unlawful detention and are heard with urgency. Mandamus petitions compel a public authority to perform a legal duty. Certiorari petitions quash illegal orders of inferior courts or administrative bodies. Quo Warranto challenges the right of a person to hold a public office. Each writ has different requirements and standards.",
          },
          {
            heading: "Filing Process at LHC",
            body: "A writ petition is filed through an advocate enrolled with the LHC. It must contain the petitioner's details, respondents, facts, legal grounds, prayer, and supporting documents. The petition is presented at the filing counter, assigned a diary number, and placed before the appropriate bench. An urgency application can be moved for immediate hearing in cases of imminent harm.",
          },
        ],
        tags: ["Lahore High Court", "Writ Petition", "Constitutional Rights", "Punjab"],
        relatedLaws: ["Constitution of Pakistan Art. 199", "High Court Rules and Orders", "CPC 1908"],
      },
    ],
  },
  {
    value: "karachi",
    label: "Karachi",
    province: "Sindh",
    courts: ["Sindh High Court", "District Courts Karachi", "Commercial Courts", "Banking Courts"],
    description: "Pakistan's commercial capital with specialized Commercial and Banking Courts.",
    articles: [
      {
        id: "khi-1",
        title: "Commercial Disputes in Karachi: Specialized Courts & Arbitration",
        readTime: "8 min",
        author: "Adv. Meeral Shah",
        date: "March 2025",
        summary: "Karachi hosts specialized Commercial Courts and a thriving arbitration ecosystem. Here's how to navigate commercial dispute resolution in Pakistan's financial hub.",
        keyPoints: [
          "Sindh's Commercial Courts hear disputes above PKR 5 million.",
          "International arbitration is governed by the Recognition and Enforcement Act 2011.",
          "KCCI (Karachi Chamber of Commerce) offers mediation services.",
          "Banking disputes are heard by Banking Courts established under the Financial Institutions (Recovery of Finances) Ordinance 2001.",
        ],
        sections: [
          {
            heading: "Commercial Courts in Sindh",
            body: "Sindh has established dedicated Commercial Courts under the Commercial Courts, Commercial Division and Commercial Appellate Division of High Courts Act to fast-track commercial disputes. These courts have strict timelines — case management hearings, early case assessment, and a maximum 365-day timeline for disposal.",
          },
          {
            heading: "Banking Courts",
            body: "Under the Financial Institutions (Recovery of Finances) Ordinance (FIFO) 2001, Banking Courts have exclusive jurisdiction over recovery suits by financial institutions. These courts are designed for speed — defendants must file their written statement within 30 days and the suit must be decided within 6 months.",
          },
          {
            heading: "International Arbitration",
            body: "Pakistan ratified the New York Convention in 2005 and enacted the Recognition and Enforcement (Arbitration Agreements and Foreign Arbitral Awards) Act 2011. Foreign arbitral awards can be enforced in Pakistani courts. Domestic arbitration is governed by the Arbitration Act 1940. International contracts often specify DIFC-LCIA, ICC, or SIAC arbitration.",
          },
        ],
        tags: ["Commercial Courts", "Banking Courts", "Arbitration", "Sindh"],
        relatedLaws: ["FIFO 2001", "Arbitration Act 1940", "Recognition and Enforcement Act 2011"],
      },
    ],
  },
  {
    value: "islamabad",
    label: "Islamabad",
    province: "Federal Territory",
    courts: ["Islamabad High Court", "Federal Shariat Court", "Service Tribunal", "Federal Courts"],
    description: "Pakistan's capital hosts the Islamabad High Court and all federal judicial bodies.",
    articles: [
      {
        id: "isb-1",
        title: "Islamabad High Court: Federal Jurisdiction & Service Matters",
        readTime: "8 min",
        author: "Adv. Omar Farooq",
        date: "April 2025",
        summary: "The IHC has unique federal jurisdiction covering all federal government servants and constitutional matters in the ICT.",
        keyPoints: [
          "IHC exercises jurisdiction over the Islamabad Capital Territory.",
          "Service matters of federal government employees can be agitated before the Federal Service Tribunal.",
          "Federal Ombudsman decisions can be challenged before the President, whose orders are final.",
          "Constitutional petitions regarding federal laws are best filed in IHC.",
        ],
        sections: [
          {
            heading: "IHC's Unique Position",
            body: "Established under the Islamabad High Court Act 2010, the IHC exercises jurisdiction within the Islamabad Capital Territory. As Pakistan's capital, IHC handles a disproportionately large number of constitutional petitions affecting federal legislation and federal government actions, making it highly influential in shaping administrative and constitutional law.",
          },
          {
            heading: "Federal Service Tribunal",
            body: "Federal civil servants aggrieved by departmental orders (dismissal, demotion, suspension) must first approach the Federal Service Tribunal (FST) before going to the High Court. The FST's appellate jurisdiction covers all civil servants employed by the federal government. Appeals against FST decisions lie to the Supreme Court of Pakistan.",
          },
        ],
        tags: ["Islamabad High Court", "IHC", "Service Tribunal", "Federal Law"],
        relatedLaws: ["Islamabad High Court Act 2010", "Service Tribunals Act 1973", "Constitution Art. 212"],
      },
    ],
  },
  {
    value: "peshawar",
    label: "Peshawar",
    province: "Khyber Pakhtunkhwa",
    courts: ["Peshawar High Court", "District Courts", "Jirga System", "Custom & Tribal Courts"],
    description: "KP's capital with unique tribal justice traditions and the Peshawar High Court.",
    articles: [
      {
        id: "pew-1",
        title: "Legal System in KP: Courts, Jirga & Tribal Law",
        readTime: "9 min",
        author: "Adv. Shahid Afridi",
        date: "February 2025",
        summary: "Khyber Pakhtunkhwa has a dual legal identity — formal courts coexist with traditional Jirga institutions. Here is how both systems operate.",
        keyPoints: [
          "After FATA merger in 2018, KP courts now have full jurisdiction over former tribal areas.",
          "Jirga decisions are not legally binding but carry significant community weight.",
          "PHC (Peshawar High Court) benches operate in Abbottabad and Mingora.",
          "PATA (Provincially Administered Tribal Areas) has its own administrative regulations.",
        ],
        sections: [
          {
            heading: "Post-FATA Merger Legal Changes",
            body: "The 25th Constitutional Amendment (2018) merged FATA (Federally Administered Tribal Areas) into KP. This brought former tribal areas under the full jurisdiction of Pakistani courts, the constitution, and statutory law. The transition is ongoing — courts are being established, legal aid services expanded, and lawyers trained for the region.",
          },
          {
            heading: "The Jirga System",
            body: "The Jirga is a council of elders that resolves disputes in Pashtun communities through consensus. While not recognized as a formal court under Pakistani law, Jirga decisions have de facto enforcement in many communities. In 2019, the Supreme Court ruled that Jirgas cannot try formal criminal cases or impose punishments — only recognized courts can.",
          },
        ],
        tags: ["KP", "FATA Merger", "Jirga", "Peshawar High Court", "Tribal Law"],
        relatedLaws: ["25th Constitutional Amendment 2018", "KP Courts Act", "Riwaj Act"],
      },
    ],
  },
  {
    value: "quetta",
    label: "Quetta",
    province: "Balochistan",
    courts: ["Balochistan High Court", "District Courts", "Mining Tribunals"],
    description: "Capital of Balochistan, home to BHC which covers Pakistan's largest province by area.",
    articles: [
      {
        id: "qta-1",
        title: "Property & Mining Rights in Balochistan",
        readTime: "8 min",
        author: "Adv. Nazeer Mengal",
        date: "March 2025",
        summary: "Balochistan is rich in mineral resources. Understanding mining and property rights is critical for businesses and individuals operating in the province.",
        keyPoints: [
          "Balochistan has its own Mineral Rules and Mining Act governing extraction rights.",
          "Land disputes in former PATA areas involve complex tribal land tenure systems.",
          "BHC covers the entire province of Balochistan from its single bench in Quetta.",
          "Foreign investment in mining requires approval from both provincial and federal authorities.",
        ],
        sections: [
          {
            heading: "Balochistan Mineral Rules",
            body: "The Balochistan Mineral Rules 2002 govern exploration and mining licenses in the province. The Directorate General of Mines & Minerals (DGMM) issues exploration licenses, mining leases, and quarry licenses. Disputes between license holders and the DGMM can be appealed to Mining Tribunals established under the rules.",
          },
          {
            heading: "Land Tenure in Balochistan",
            body: "Balochistan has diverse land tenure systems: Khalsa (state land), Shamilaat (communal/tribal land), and privately owned land. Tribal land rights are recognized through Sardar (chief) jurisdiction in some areas. Post-18th Amendment, land policy is now a provincial subject, giving BHC and provincial authorities primary jurisdiction over land disputes.",
          },
        ],
        tags: ["Mining", "Balochistan", "Mineral Rights", "BHC", "Land Tenure"],
        relatedLaws: ["Balochistan Mineral Rules 2002", "Land Acquisition Act 1894", "Constitution Art. 172"],
      },
    ],
  },
  {
    value: "multan",
    label: "Multan",
    province: "Punjab",
    courts: ["LHC Multan Bench", "District Courts", "Banking Courts", "Accountability Courts"],
    description: "City of Saints with LHC Multan Bench covering South Punjab's judicial needs.",
    articles: [
      {
        id: "mul-1",
        title: "Agriculture Land Disputes in South Punjab",
        readTime: "8 min",
        author: "Adv. Rashid Qureshi",
        date: "February 2025",
        summary: "South Punjab is Pakistan's agricultural heartland. Land disputes — tenancy, partition, mutation fraud — are extremely common. Here are your legal remedies.",
        keyPoints: [
          "Tenancy disputes are governed by the West Pakistan Tenancy Act 1950.",
          "Revenue Courts (Collector, Commissioner) have jurisdiction over mutation disputes.",
          "Consolidation of Holdings Act helps resolve fragmented land ownership.",
          "LHC Multan Bench has original jurisdiction over South Punjab.",
        ],
        sections: [
          {
            heading: "Tenancy Rights in Punjab",
            body: "Under the West Pakistan Tenancy Act 1950, tenants (cultivating farmers) have rights including security of tenure, right to sub-tenancy, and compensation for improvements. Landlords cannot evict tenants without following the legal procedure before Revenue Officers. Disputes are initially decided by Assistant Collectors (Revenue) and appeal lies to the Commissioner.",
          },
          {
            heading: "Mutation Fraud",
            body: "Mutation (intiqal) is the process of recording a change in ownership in revenue records. Fraudulent mutations — obtained by forgery, impersonation, or bribery — are a major problem in rural Punjab. Affected parties can challenge fraudulent mutations before Revenue Courts and the High Court. Time limits are important — delay can defeat a claim.",
          },
        ],
        tags: ["Tenancy", "Agriculture Land", "Mutation", "Revenue Court", "South Punjab"],
        relatedLaws: ["West Pakistan Tenancy Act 1950", "Land Revenue Act 1967", "CPC 1908"],
      },
    ],
  },
];

// ============================================================================
//  MAIN COMPONENT
// ============================================================================

const LawArticles = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab]       = useState("areas"); // "areas" | "cities"
  const [selectedItem, setSelectedItem] = useState(null);    // { type, value }
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [searchQuery, setSearchQuery]   = useState("");
  const [isTransitioning, setIsTransitioning] = useState(false);
  const contentRef = useRef(null);

  // Sync with URL params
  useEffect(() => {
    const area  = searchParams.get("practiceArea");
    const city  = searchParams.get("location");
    if (area) {
      const found = PRACTICE_AREAS.find((a) => a.value === area);
      if (found) { setActiveTab("areas"); setSelectedItem({ type: "area", value: found }); }
    } else if (city) {
      const found = CITIES.find((c) => c.value === city);
      if (found) { setActiveTab("cities"); setSelectedItem({ type: "city", value: found }); }
    }
  }, [searchParams]);

  const transition = useCallback((fn) => {
    setIsTransitioning(true);
    setTimeout(() => { fn(); setIsTransitioning(false); }, 200);
  }, []);

  const handleItemClick = useCallback((type, item) => {
    transition(() => {
      setSelectedItem({ type, value: item });
      setSelectedArticle(null);
      contentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [transition]);

  const handleArticleClick = useCallback((article) => {
    transition(() => {
      setSelectedArticle(article);
      contentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, [transition]);

  const handleBack = useCallback(() => {
    transition(() => {
      if (selectedArticle) setSelectedArticle(null);
      else { setSelectedItem(null); setSearchParams({}); }
    });
  }, [selectedArticle, transition, setSearchParams]);

  const filteredAreas = PRACTICE_AREAS.filter((a) =>
    a.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.description.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredCities = CITIES.filter((c) =>
    c.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.province.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="la-page">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="la-hero">
        <div className="la-hero__bg" aria-hidden="true">
          <div className="la-hero__grid" />
          <div className="la-hero__glow la-hero__glow--1" />
          <div className="la-hero__glow la-hero__glow--2" />
        </div>
        <div className="la-hero__content">
          <div className="la-hero__badge">
            <FaBookOpen aria-hidden="true" />
            <span>Pakistan Legal Library</span>
          </div>
          <h1 className="la-hero__title">
            Law Articles &<br />
            <span className="la-hero__title-accent">Legal Guides</span>
          </h1>
          <p className="la-hero__subtitle">
            Authoritative articles on Pakistani law — organized by practice area and city.
            Written by experienced advocates, updated for 2025.
          </p>

          {/* Search */}
          <div className="la-hero__search">
            <FaSearch aria-hidden="true" />
            <input
              type="text"
              placeholder="Search laws, rights, courts…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search law articles"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} aria-label="Clear search">
                <FaTimes />
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="la-hero__stats">
            <div className="la-hero__stat">
              <span className="la-hero__stat-num">{PRACTICE_AREAS.length}</span>
              <span className="la-hero__stat-label">Practice Areas</span>
            </div>
            <div className="la-hero__stat-divider" />
            <div className="la-hero__stat">
              <span className="la-hero__stat-num">{CITIES.length}</span>
              <span className="la-hero__stat-label">Cities Covered</span>
            </div>
            <div className="la-hero__stat-divider" />
            <div className="la-hero__stat">
              <span className="la-hero__stat-num">
                {PRACTICE_AREAS.reduce((s, a) => s + a.articles.length, 0) +
                  CITIES.reduce((s, c) => s + c.articles.length, 0)}
              </span>
              <span className="la-hero__stat-label">Expert Articles</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tabs & Grid ──────────────────────────────────────────────────── */}
      <section className="la-browse" ref={contentRef}>
        <div className="la-browse__container">

          {/* Breadcrumb */}
          {selectedItem && (
            <nav className="la-breadcrumb" aria-label="Breadcrumb">
              <button className="la-breadcrumb__back" onClick={handleBack}>
                <FaArrowLeft aria-hidden="true" />
                {selectedArticle ? selectedItem.value.label : "All Articles"}
              </button>
              <FaChevronRight className="la-breadcrumb__sep" aria-hidden="true" />
              <span className="la-breadcrumb__current">
                {selectedArticle ? selectedArticle.title : selectedItem.value.label}
              </span>
            </nav>
          )}

          {/* Tab bar */}
          {!selectedItem && (
            <div className="la-tabs" role="tablist">
              <button
                className={`la-tab${activeTab === "areas" ? " la-tab--active" : ""}`}
                onClick={() => setActiveTab("areas")}
                role="tab"
                aria-selected={activeTab === "areas"}
              >
                <FaGavel aria-hidden="true" />
                <span>By Practice Area</span>
              </button>
              <button
                className={`la-tab${activeTab === "cities" ? " la-tab--active" : ""}`}
                onClick={() => setActiveTab("cities")}
                role="tab"
                aria-selected={activeTab === "cities"}
              >
                <FaMapMarkerAlt aria-hidden="true" />
                <span>By City</span>
              </button>
            </div>
          )}

          {/* Content */}
          <div className={`la-content${isTransitioning ? " la-content--fade" : ""}`}>

            {/* ── Article detail view ── */}
            {selectedArticle ? (
              <ArticleDetail article={selectedArticle} onBack={handleBack} onSearchLawyer={() => navigate("/search")} />
            ) : selectedItem ? (
              /* ── Article list for selected area / city ── */
              <ArticleList
                item={selectedItem}
                onArticleClick={handleArticleClick}
                onBack={handleBack}
                onSearchLawyer={() => navigate(`/search?${selectedItem.type === "area" ? "practiceArea" : "location"}=${selectedItem.value.value}`)}
              />
            ) : (
              /* ── Main grid ── */
              activeTab === "areas" ? (
                <PracticeAreaGrid areas={filteredAreas} onSelect={(a) => handleItemClick("area", a)} />
              ) : (
                <CityGrid cities={filteredCities} onSelect={(c) => handleItemClick("city", c)} />
              )
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

// ============================================================================
//  PRACTICE AREA GRID
// ============================================================================

const PracticeAreaGrid = ({ areas, onSelect }) => (
  <div className="la-grid la-grid--areas">
    {areas.length === 0 ? (
      <div className="la-empty">
        <FaSearch aria-hidden="true" />
        <p>No practice areas match your search.</p>
      </div>
    ) : (
      areas.map((area, i) => {
        const Icon = area.icon;
        return (
          <button
            key={area.value}
            className="la-card la-card--area"
            style={{ "--card-color": area.color, "--delay": `${i * 0.05}s` }}
            onClick={() => onSelect(area)}
            aria-label={`Explore ${area.label} articles`}
          >
            <div className="la-card__accent" />
            <div className="la-card__icon-wrap">
              <Icon aria-hidden="true" />
            </div>
            <div className="la-card__body">
              <h3 className="la-card__title">{area.label}</h3>
              <p className="la-card__desc">{area.description}</p>
              <div className="la-card__meta">
                <span className="la-card__count">
                  <FaFileAlt aria-hidden="true" />
                  {area.articles.length} article{area.articles.length !== 1 ? "s" : ""}
                </span>
                <span className="la-card__arrow">
                  <FaArrowRight aria-hidden="true" />
                </span>
              </div>
            </div>
          </button>
        );
      })
    )}
  </div>
);

// ============================================================================
//  CITY GRID
// ============================================================================

const CityGrid = ({ cities, onSelect }) => (
  <div className="la-grid la-grid--cities">
    {cities.length === 0 ? (
      <div className="la-empty">
        <FaSearch aria-hidden="true" />
        <p>No cities match your search.</p>
      </div>
    ) : (
      cities.map((city, i) => (
        <button
          key={city.value}
          className="la-card la-card--city"
          style={{ "--delay": `${i * 0.05}s` }}
          onClick={() => onSelect(city)}
          aria-label={`Explore ${city.label} legal articles`}
        >
          <div className="la-card__body">
            <div className="la-card__city-top">
              <FaMapMarkerAlt className="la-card__pin" aria-hidden="true" />
              <span className="la-card__province">{city.province}</span>
            </div>
            <h3 className="la-card__title">{city.label}</h3>
            <p className="la-card__desc">{city.description}</p>
            <div className="la-card__courts">
              {city.courts.slice(0, 3).map((c) => (
                <span key={c} className="la-tag">{c}</span>
              ))}
              {city.courts.length > 3 && (
                <span className="la-tag la-tag--more">+{city.courts.length - 3}</span>
              )}
            </div>
            <div className="la-card__meta">
              <span className="la-card__count">
                <FaFileAlt aria-hidden="true" />
                {city.articles.length} article{city.articles.length !== 1 ? "s" : ""}
              </span>
              <span className="la-card__arrow"><FaArrowRight aria-hidden="true" /></span>
            </div>
          </div>
        </button>
      ))
    )}
  </div>
);

// ============================================================================
//  ARTICLE LIST
// ============================================================================

const ArticleList = ({ item, onArticleClick, onBack, onSearchLawyer }) => {
  const { type, value } = item;
  const Icon = type === "area" ? (value.icon ?? FaGavel) : FaMapMarkerAlt;
  const articles = value.articles;

  return (
    <div className="la-article-list">
      {/* Header */}
      <div className="la-list-header" style={{ "--card-color": value.color || "#1a3a5c" }}>
        <div className="la-list-header__icon">
          <Icon aria-hidden="true" />
        </div>
        <div className="la-list-header__info">
          <p className="la-list-header__type">{type === "area" ? "Practice Area" : `${value.province} · City`}</p>
          <h2 className="la-list-header__title">{value.label}</h2>
          <p className="la-list-header__desc">{value.description}</p>
          {type === "city" && (
            <div className="la-list-header__courts">
              {value.courts.map((c) => (
                <span key={c} className="la-tag la-tag--light">{c}</span>
              ))}
            </div>
          )}
        </div>
        <button className="la-list-header__cta" onClick={onSearchLawyer}>
          <FaSearch aria-hidden="true" />
          Find a {type === "area" ? value.label : value.label} Lawyer
        </button>
      </div>

      {/* Articles */}
      <div className="la-articles">
        {articles.map((article, i) => (
          <button
            key={article.id}
            className="la-article-card"
            style={{ "--delay": `${i * 0.07}s` }}
            onClick={() => onArticleClick(article)}
            aria-label={`Read: ${article.title}`}
          >
            <div className="la-article-card__body">
              <h3 className="la-article-card__title">{article.title}</h3>
              <p className="la-article-card__summary">{article.summary}</p>
              <div className="la-article-card__tags">
                {article.tags.slice(0, 4).map((tag) => (
                  <span key={tag} className="la-tag">{tag}</span>
                ))}
              </div>
              <div className="la-article-card__meta">
                <span><FaClock aria-hidden="true" /> {article.readTime}</span>
                <span><FaUser aria-hidden="true" /> {article.author}</span>
                <span>{article.date}</span>
              </div>
            </div>
            <div className="la-article-card__arrow">
              <FaArrowRight aria-hidden="true" />
            </div>
          </button>
        ))}
      </div>

      {articles.length === 0 && (
        <div className="la-empty">
          <FaBookOpen aria-hidden="true" />
          <p>No articles available yet for this selection.</p>
        </div>
      )}
    </div>
  );
};

// ============================================================================
//  ARTICLE DETAIL
// ============================================================================

const ArticleDetail = ({ article, onBack, onSearchLawyer }) => {
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <article className="la-article-detail">
      {/* Article header */}
      <header className="la-detail-header">
        <div className="la-detail-header__actions">
          <button
            className={`la-icon-btn${bookmarked ? " la-icon-btn--active" : ""}`}
            onClick={() => setBookmarked((p) => !p)}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark article"}
            title={bookmarked ? "Bookmarked" : "Bookmark"}
          >
            <FaBookmark />
          </button>
          <button
            className="la-icon-btn"
            onClick={() => window.print()}
            aria-label="Print article"
            title="Print"
          >
            <FaPrint />
          </button>
          <button
            className="la-icon-btn"
            onClick={() => navigator.share?.({ title: article.title, url: window.location.href })}
            aria-label="Share article"
            title="Share"
          >
            <FaShare />
          </button>
        </div>

        <h1 className="la-detail-header__title">{article.title}</h1>

        <div className="la-detail-header__meta">
          <span><FaUser aria-hidden="true" /> {article.author}</span>
          <span><FaClock aria-hidden="true" /> {article.readTime} read</span>
          <span>{article.date}</span>
        </div>

        <p className="la-detail-header__summary">{article.summary}</p>

        <div className="la-detail-header__tags">
          {article.tags.map((tag) => (
            <span key={tag} className="la-tag">{tag}</span>
          ))}
        </div>
      </header>

      {/* Key Points */}
      <div className="la-key-points">
        <div className="la-key-points__header">
          <FaCheckCircle aria-hidden="true" />
          <h2>Key Points at a Glance</h2>
        </div>
        <ul className="la-key-points__list">
          {article.keyPoints.map((pt, i) => (
            <li key={i} className="la-key-points__item">
              <span className="la-key-points__num">{i + 1}</span>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Sections */}
      <div className="la-sections">
        {article.sections.map((sec, i) => (
          <section key={i} className="la-section">
            <h2 className="la-section__heading">
              <span className="la-section__num">§{i + 1}</span>
              {sec.heading}
            </h2>
            <p className="la-section__body">{sec.body}</p>
          </section>
        ))}
      </div>

      {/* Related Laws */}
      <div className="la-related-laws">
        <div className="la-related-laws__header">
          <FaBalanceScale aria-hidden="true" />
          <h2>Relevant Laws & Statutes</h2>
        </div>
        <div className="la-related-laws__list">
          {article.relatedLaws.map((law) => (
            <div key={law} className="la-related-laws__item">
              <FaFileAlt aria-hidden="true" />
              <span>{law}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="la-disclaimer">
        <FaExclamationTriangle aria-hidden="true" />
        <p>
          <strong>Legal Disclaimer:</strong> These articles are for informational purposes only and do
          not constitute legal advice. Laws and regulations change frequently. Always consult a qualified
          advocate for advice specific to your situation.
        </p>
      </div>

      {/* CTA */}
      <div className="la-detail-cta">
        <div className="la-detail-cta__text">
          <h3>Need Expert Legal Help?</h3>
          <p>Connect with experienced advocates across Pakistan for a consultation.</p>
        </div>
        <button className="la-detail-cta__btn" onClick={onSearchLawyer}>
          <FaSearch aria-hidden="true" />
          Find a Lawyer
          <FaArrowRight aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};

export default LawArticles;