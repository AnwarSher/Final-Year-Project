/* eslint-disable no-unused-vars */
// =============================================================================
//  src/pages/Admin/Admin.jsx  — v4.0
//
//  Key features
//  ─────────────
//  • Hard admin‑only guard – non‑admin users are bounced to /login
//  • Real API calls        – lawyers & users fetched from backend
//  • Lawyers tab           – approve / reject / edit / delete lawyer profiles
//  • Clients tab           – all users with role "client"
//  • Lawyer Accounts tab   – all users with role "lawyer"
//  • Activity log          – static (replace with API)
//  • Settings              – toggle switches
// =============================================================================

import {
  useState, useEffect, useCallback, useReducer,
  useRef, useMemo, memo,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  FaGavel, FaUsers, FaChartBar, FaCog, FaHistory,
  FaHome, FaBell, FaBars, FaPlus, FaEdit, FaTrash,
  FaEye, FaLock, FaUnlock, FaCheck, FaTimes, FaDownload,
  FaMapMarkerAlt, FaBriefcase, FaPhone, FaEnvelope,
  FaStar, FaStarHalfAlt, FaRegStar,
  FaChevronRight, FaChevronLeft, FaUserShield,
  FaExclamationCircle, FaCheckCircle, FaInfoCircle,
  FaExclamationTriangle, FaSignOutAlt, FaUserTie, FaUserFriends,
  FaSync,
} from "react-icons/fa";
import { lawyerAPI, authAPI } from "../services/api";
import { logAdminActivity, getAdminActivity, formatActivityTime } from "../utils/adminActivityLog";
import "./Admin.css";

// ============================================================================
//  1.  CONSTANTS
// ============================================================================

const PAGE_SIZE = 6;

const PRACTICE_AREAS = [
  "Criminal Defense", "Family & Divorce", "Corporate Law", "Immigration",
  "Real Estate", "Civil Litigation", "IP Law", "Personal Injury",
  "Tax Law", "Banking Law", "Environmental Law", "Labor Law",
];

const CITIES = [
  "Lahore", "Karachi", "Islamabad", "Peshawar", "Quetta",
  "Multan", "Faisalabad", "Rawalpindi", "Sialkot", "Gujranwala",
];

const NAV_ITEMS = [
  { id: "overview", label: "Overview",       Icon: FaChartBar,     group: "Dashboard"  },
  { id: "lawyers",  label: "Lawyers",        Icon: FaGavel,        group: "Dashboard"  },
  { id: "clients",  label: "Clients",        Icon: FaUserFriends,  group: "Dashboard"  },
  { id: "accounts", label: "Lawyer Accounts",Icon: FaUserTie,      group: "Dashboard"  },
  { id: "activity", label: "Activity Log",   Icon: FaHistory,      group: "Monitoring" },
  { id: "settings", label: "Settings",       Icon: FaCog,          group: "System"     },
];

const PAGE_SUBTITLES = {
  overview: "Your complete platform at a glance.",
  lawyers:  "Approve, manage and review all registered legal professionals.",
  clients:  "View and manage all client accounts on the platform.",
  accounts: "Manage registered lawyer user accounts.",
  activity: "A full audit trail of every admin action on the platform.",
  settings: "System-wide configuration, security settings and preferences.",
};

const LAWYER_CSV_COLS = [
  { header: "Name",   key: "name"   }, { header: "Email",  key: "email"  },
  { header: "Phone",  key: "phone"  }, { header: "City",   key: "city"   },
  { header: "Area",   key: "area"   }, { header: "Exp",    key: "exp"    },
  { header: "Rating", key: "rating" }, { header: "Cases",  key: "cases"  },
  { header: "Fee",    key: "fee"    }, { header: "Status", key: "status" },
];

const USER_CSV_COLS = [
  { header: "Name",   key: "name"      }, { header: "Email",  key: "email"     },
  { header: "Role",   key: "role"      }, { header: "Status", key: "status"    },
  { header: "City",   key: "city"      }, { header: "Phone",  key: "phone"     },
];

// ============================================================================
//  2.  ACTIVITY LOG  (replace with API call in production)
// ============================================================================

const useActivityLog = () => {
  const [entries, setEntries] = useState(() => getAdminActivity());
  const refresh = useCallback(() => setEntries(getAdminActivity()), []);
  return { entries, refresh };
};

// ============================================================================
//  3.  UTILITIES
// ============================================================================

const getInitials = (n = "") =>
  n.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

const getActivityMeta = (type) => ({
  success: { bg: "rgba(26,171,82,.10)",  icon: <FaCheckCircle        color="#1aab52" />, badge: "verified" },
  info:    { bg: "rgba(26,95,173,.10)",  icon: <FaInfoCircle         color="#1a5fad" />, badge: "info"     },
  warning: { bg: "rgba(212,134,12,.10)", icon: <FaExclamationTriangle color="#d4860c" />, badge: "pending" },
  danger:  { bg: "rgba(214,60,46,.10)",  icon: <FaTimes              color="#d63c2e" />, badge: "rejected" },
}[type] ?? { bg: "rgba(200,205,201,.15)", icon: "•", badge: "info" });

const exportToCSV = (rows, cols, filename) => {
  const csv = [
    cols.map((c) => c.header).join(","),
    ...rows.map((r) => cols.map((c) => `"${r[c.key] ?? ""}"`).join(",")),
  ].join("\n");
  const a = Object.assign(document.createElement("a"), {
    href: URL.createObjectURL(new Blob([csv], { type: "text/csv" })),
    download: filename,
  });
  a.click();
};

const isValidEmail = (v) => /\S+@\S+\.\S+/.test(v);

// id helper – handles both Mongo _id and numeric id
const lid = (obj) => obj?._id ?? obj?.id;

// ============================================================================
//  4.  HOOKS
// ============================================================================

function useDebounce(v, d = 220) {
  const [dv, setDv] = useState(v);
  useEffect(() => { const t = setTimeout(() => setDv(v), d); return () => clearTimeout(t); }, [v, d]);
  return dv;
}

function usePagination(list, pageSize = PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
  useEffect(() => setPage(1), [list.length]);
  return { page, setPage, totalPages, currentPageRows: list.slice((page - 1) * pageSize, page * pageSize) };
}

function useTableFilters(init = {}) {
  const [rawQuery, setRawQuery] = useState("");
  const [filters,  setFilters]  = useState(init);
  const query    = useDebounce(rawQuery);
  const setFilter = useCallback((k, v) => setFilters((p) => ({ ...p, [k]: v })), []);
  const clearAll  = useCallback(() => { setRawQuery(""); setFilters(init); }, []); // eslint-disable-line
  const hasActiveFilters = rawQuery !== "" || Object.values(filters).some((v) => v !== "all");
  return { rawQuery, setRawQuery, query, filters, setFilter, clearAll, hasActiveFilters };
}

function useEscapeKey(fn) {
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") fn(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [fn]);
}

// ============================================================================
//  5.  TOAST SYSTEM
// ============================================================================

let _addToast = () => {};

const ToastContainer = memo(function ToastContainer() {
  const [toasts,  setToasts]  = useState([]);
  const timers = useRef({});

  _addToast = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts((p) => [...p, { id, msg, type }]);
    timers.current[id] = setTimeout(() => {
      setToasts((p) => p.map((t) => t.id === id ? { ...t, exiting: true } : t));
      setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 320);
    }, 3200);
  }, []);

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  const ICONS = { success: <FaCheckCircle />, error: <FaTimes />, warning: <FaExclamationTriangle />, info: <FaInfoCircle /> };

  return (
    <div className="toast-container" role="region" aria-live="polite" aria-label="Notifications">
      {toasts.map(({ id, msg, type, exiting }) => (
        <div key={id} role="alert" className={`toast toast--${type}${exiting ? " toast-out" : ""}`}>
          <span className="toast__icon">{ICONS[type]}</span>
          <span className="toast__message">{msg}</span>
        </div>
      ))}
    </div>
  );
});

const toast = {
  success: (m) => _addToast(m, "success"),
  error:   (m) => _addToast(m, "error"),
  warning: (m) => _addToast(m, "warning"),
  info:    (m) => _addToast(m, "info"),
};

// ============================================================================
//  6.  SHARED UI
// ============================================================================

// ── Loading / Error ──────────────────────────────────────────────────────────

const LoadingSpinner = ({ label = "Loading…" }) => (
  <div style={{ padding: "60px", textAlign: "center", color: "#6b8aa8" }}>
    <div style={{
      display: "inline-block", width: 36, height: 36,
      border: "3px solid #1e3a5f", borderTopColor: "#c9a35b",
      borderRadius: "50%", animation: "spin 0.8s linear infinite",
    }} />
    <p style={{ marginTop: 14, fontFamily: "sans-serif", fontSize: 13 }}>{label}</p>
  </div>
);

const ErrorBanner = ({ message, onRetry }) => (
  <div style={{ padding: "40px", textAlign: "center", color: "#e05c5c", fontFamily: "sans-serif" }}>
    <p style={{ marginBottom: 14 }}>⚠️ {message}</p>
    {onRetry && (
      <button className="btn btn-ghost" onClick={onRetry}>
        <FaSync size={11} /> Retry
      </button>
    )}
  </div>
);

// ── Pagination ───────────────────────────────────────────────────────────────

const Pagination = memo(function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Table pagination">
      <button className="pagination__btn" onClick={() => onPageChange(page - 1)} disabled={page === 1}><FaChevronLeft size={10} /></button>
      <span className="pagination__info"><strong className="pagination__current">{page}</strong><span className="pagination__sep"> of </span><span className="pagination__total">{totalPages}</span></span>
      <button className="pagination__btn" onClick={() => onPageChange(page + 1)} disabled={page === totalPages}><FaChevronRight size={10} /></button>
    </nav>
  );
});

// ── Confirm Dialog ───────────────────────────────────────────────────────────

const ConfirmDialog = memo(function ConfirmDialog({ message, confirmLabel = "Confirm", confirmVariant = "btn-danger", onConfirm, onCancel }) {
  useEscapeKey(onCancel);
  return (
    <div className="modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true">
      <div className="modal-panel modal-panel--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title modal-title--danger"><FaExclamationCircle className="modal-title__icon" /> Confirm Action</span>
          <button className="modal-close" onClick={onCancel}><FaTimes size={12} /></button>
        </div>
        <div className="modal-body">
          <p className="modal-confirm-message">{message}</p>
          <div className="modal-footer">
            <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
            <button className={`btn ${confirmVariant}`} onClick={onConfirm}>{confirmLabel}</button>
          </div>
        </div>
      </div>
    </div>
  );
});

// ── Star Rating ──────────────────────────────────────────────────────────────

const StarRating = memo(function StarRating({ rating }) {
  return (
    <span aria-label={`${rating} out of 5`} className="star-rating">
      {[1,2,3,4,5].map((n) => {
        if (n <= Math.floor(rating)) return <FaStar        key={n} className="star star--full"  aria-hidden="true" />;
        if (n - 0.5 <= rating)       return <FaStarHalfAlt key={n} className="star star--half"  aria-hidden="true" />;
        return                                <FaRegStar    key={n} className="star star--empty" aria-hidden="true" />;
      })}
    </span>
  );
});

// ── Stat Card ────────────────────────────────────────────────────────────────

const StatCard = memo(function StatCard({ label, value, description, trend, trendDirection = "neutral", Icon }) {
  return (
    <div className="stat-card" role="listitem">
      <div className="stat-card__top">
        <span className="stat-card__label">{label}</span>
        {Icon && <div className="stat-card__icon"><Icon size={13} /></div>}
      </div>
      <div className="stat-card__value">{value}</div>
      <div className="stat-card__meta">
        <span className="stat-card__description">{description}</span>
        {trend && <span className={`stat-card__trend stat-card__trend--${trendDirection}`}>{trend}</span>}
      </div>
    </div>
  );
});

// ── Table Container ──────────────────────────────────────────────────────────

const TableContainer = memo(function TableContainer({
  title, totalCount, filteredCount, hasFilters, onClearFilters,
  onExport, emptyIcon, emptyTitle, emptyDescription, paginationProps, children,
}) {
  const isEmpty = filteredCount === 0;
  return (
    <div className="table-container">
      <div className="table-top-bar">
        <div className="table-top-bar__left">
          <span className="table-top-bar__title">{title}</span>
          <span className="table-top-bar__count">{filteredCount} of {totalCount}</span>
        </div>
        <div className="table-top-bar__actions">
          {hasFilters && <button className="btn btn-ghost btn-sm" onClick={onClearFilters}>Clear filters</button>}
          {onExport   && <button className="btn btn-ghost btn-sm" onClick={onExport}><FaDownload size={9} /> Export CSV</button>}
        </div>
      </div>
      {!isEmpty && <div className="table-scroll" tabIndex={0}>{children}</div>}
      {isEmpty && (
        <div className="empty-state">
          <div className="empty-state__icon">{emptyIcon}</div>
          <div className="empty-state__title">{emptyTitle}</div>
          <div className="empty-state__description">{emptyDescription}</div>
          {hasFilters && <button className="btn btn-ghost" onClick={onClearFilters}>Clear filters</button>}
        </div>
      )}
      {!isEmpty && paginationProps && <div className="table-footer"><Pagination {...paginationProps} /></div>}
    </div>
  );
});

// ── Filter Bar ───────────────────────────────────────────────────────────────

const FilterBar = memo(function FilterBar({ searchValue, onSearchChange, searchPlaceholder = "Search…", selects = [], primaryAction }) {
  return (
    <div className="filter-bar" role="search">
      <div className="filter-bar__search">
        <span className="filter-bar__search-icon">
          <svg viewBox="0 0 16 16" width="13" fill="currentColor">
            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.868-3.834ZM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0Z"/>
          </svg>
        </span>
        <input className="filter-bar__input" placeholder={searchPlaceholder} value={searchValue} onChange={(e) => onSearchChange(e.target.value)} />
      </div>
      <div className="filter-bar__divider" />
      {selects.map((s, i) => (
        <select key={i} className="filter-bar__select" value={s.value} onChange={(e) => s.onChange(e.target.value)} aria-label={s.ariaLabel}>
          {s.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ))}
      <div className="filter-bar__divider" />
      {primaryAction && (
        <button className={`btn ${primaryAction.className}`} onClick={primaryAction.onClick}>
          {primaryAction.icon && <span>{primaryAction.icon}</span>}
          {primaryAction.label}
        </button>
      )}
    </div>
  );
});

// ============================================================================
//  7.  LAWYER MODALS
// ============================================================================

const EMPTY_LAWYER = { name: "", email: "", phone: "", city: "", area: "", exp: "", fee: "", bio: "" };

const LawyerFormModal = memo(function LawyerFormModal({ title, initial = EMPTY_LAWYER, onClose, onSave }) {
  const [f, setF] = useState({ ...initial });
  const [err, setErr] = useState("");
  useEscapeKey(onClose);

  const set = useCallback((k) => (e) => setF((p) => ({ ...p, [k]: e.target.value })), []);

  const submit = useCallback(() => {
    if (!f.name.trim() || !f.email.trim() || !f.area || !f.city) { setErr("Name, email, city and practice area are required."); return; }
    if (!isValidEmail(f.email)) { setErr("Enter a valid email address."); return; }
    onSave(f); onClose();
  }, [f, onSave, onClose]);

  const TEXT_FIELDS = [
    { label: "Full Name *",          key: "name",  type: "text",   ph: "e.g. Adnan Yousaf" },
    { label: "Email Address *",      key: "email", type: "email",  ph: "lawyer@email.com"  },
    { label: "Phone Number",         key: "phone", type: "text",   ph: "+92 300 0000000"   },
    { label: "Experience (years)",   key: "exp",   type: "number", ph: "5"                 },
    { label: "Consultation Fee (₨)", key: "fee",   type: "number", ph: "5000"              },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel modal-panel--md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{title}</span>
          <button className="modal-close" onClick={onClose}><FaTimes size={12} /></button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            {TEXT_FIELDS.map(({ label, key, type, ph }) => (
              <div className="form-field" key={key}>
                <label className="form-label" htmlFor={`lf-${key}`}>{label}</label>
                <input id={`lf-${key}`} className="form-input" type={type} placeholder={ph} value={f[key]} onChange={set(key)} />
              </div>
            ))}
            <div className="form-field">
              <label className="form-label" htmlFor="lf-city">City *</label>
              <select id="lf-city" className="form-select" value={f.city} onChange={set("city")}>
                <option value="">Select city</option>
                {CITIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-field form-field--full">
              <label className="form-label" htmlFor="lf-area">Practice Area *</label>
              <select id="lf-area" className="form-select" value={f.area} onChange={set("area")}>
                <option value="">Select practice area</option>
                {PRACTICE_AREAS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div className="form-field form-field--full">
              <label className="form-label" htmlFor="lf-bio">Short Bio</label>
              <textarea id="lf-bio" className="form-textarea" placeholder="Briefly describe expertise…" value={f.bio} onChange={set("bio")} />
            </div>
          </div>
          {err && <p className="form-error" role="alert"><FaExclamationCircle size={11} /> {err}</p>}
          <div className="modal-footer">
            <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button className="btn btn-gold" onClick={submit}><FaCheck size={10} /> Save Lawyer</button>
          </div>
        </div>
      </div>
    </div>
  );
});

const ViewLawyerModal = memo(function ViewLawyerModal({ lawyer: l, onClose }) {
  useEscapeKey(onClose);
  const INFO = [
    { icon: <FaEnvelope     size={10} />, label: "Email",       value: l.email },
    { icon: <FaPhone        size={10} />, label: "Phone",       value: l.phone || "N/A" },
    { icon: <FaMapMarkerAlt size={10} />, label: "City",        value: l.city },
    { icon: <FaBriefcase    size={10} />, label: "Experience",  value: `${l.exp} years` },
    { icon: <FaChartBar     size={10} />, label: "Total Cases", value: l.cases },
    { icon: <FaStar         size={10} />, label: "Fee (PKR)",   value: `₨ ${Number(l.fee || 0).toLocaleString()}` },
  ];
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel modal-panel--md" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Lawyer Profile</span>
          <button className="modal-close" onClick={onClose}><FaTimes size={12} /></button>
        </div>
        <div className="modal-body">
          <div className="profile-hero">
            <div className="cell-avatar cell-avatar--lawyer cell-avatar--lg">{getInitials(l.name)}</div>
            <div className="profile-hero__info">
              <div className="profile-hero__name">{l.name}</div>
              <div className="profile-hero__subtitle">{l.area} · {l.city}</div>
              <div className="profile-hero__rating">
                <StarRating rating={l.rating} />
                <span className="profile-hero__rating-label">{l.rating} ({l.cases} cases)</span>
              </div>
            </div>
            <span className={`role-badge role-badge--${l.status}`}>{l.status}</span>
          </div>
          <dl className="profile-info-grid">
            {INFO.map(({ icon, label, value }) => (
              <div className="profile-info-item" key={label}>
                <dt className="profile-info-item__label">{icon} {label}</dt>
                <dd className="profile-info-item__value">{value}</dd>
              </div>
            ))}
          </dl>
          {l.bio && <p className="profile-bio">{l.bio}</p>}
        </div>
      </div>
    </div>
  );
});

// ============================================================================
//  8.  VIEW USER MODAL
// ============================================================================

const ViewUserModal = memo(function ViewUserModal({ user: u, onClose }) {
  useEscapeKey(onClose);
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-panel modal-panel--sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">User Profile</span>
          <button className="modal-close" onClick={onClose}><FaTimes size={12} /></button>
        </div>
        <div className="modal-body">
          <div className="profile-hero">
            <div className={`cell-avatar cell-avatar--${u.role === "lawyer" ? "lawyer" : "user"} cell-avatar--lg`}>
              {getInitials(u.name)}
            </div>
            <div className="profile-hero__info">
              <div className="profile-hero__name">{u.name}</div>
              <div className="profile-hero__subtitle">{u.email}</div>
            </div>
            <span className={`role-badge role-badge--${u.status || "active"}`}>{u.status || "active"}</span>
          </div>
          <dl className="profile-info-grid">
            {[
              { label: "Role",  value: u.role  },
              { label: "City",  value: u.city || "N/A" },
              { label: "Phone", value: u.phone || "N/A" },
              { label: "Joined", value: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "N/A" },
            ].map(({ label, value }) => (
              <div className="profile-info-item" key={label}>
                <dt className="profile-info-item__label">{label}</dt>
                <dd className="profile-info-item__value">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
});

// ============================================================================
//  9.  OVERVIEW TAB
// ============================================================================

const OverviewTab = memo(function OverviewTab({ lawyers, clients, lawyerAccounts, activityLog, onGoToLawyers, onApproveLawyer }) {
  const pending  = useMemo(() => lawyers.filter((l) => l.status === "pending"),  [lawyers]);
  const verified = useMemo(() => lawyers.filter((l) => l.status === "verified"), [lawyers]);
  const topLawyers = useMemo(() => [...lawyers].sort((a, b) => b.cases - a.cases).slice(0, 5), [lawyers]);

  const RANK_COLORS = [
    { bg: "#d4860c", text: "#fff" }, { bg: "#9ca3af", text: "#fff" },
    { bg: "#cd7f32", text: "#fff" }, { bg: "#e4e7e4", text: "#666" },
    { bg: "#e4e7e4", text: "#666" },
  ];

  const STATS = [
    { label: "Total Clients",         value: clients.length,         description: "Registered clients",       trend: "All time",     trendDirection: "up",   Icon: FaUserFriends },
    { label: "Lawyer Profiles",       value: lawyers.length,         description: "On platform",              trend: `${verified.length} verified`, trendDirection: "up", Icon: FaGavel },
    { label: "Pending Approvals",     value: pending.length,         description: "Need your action",         trend: pending.length > 0 ? "⚠ Review now" : "✓ All clear", trendDirection: pending.length > 0 ? "down" : "up", Icon: FaExclamationCircle },
    { label: "Lawyer Accounts",       value: lawyerAccounts.length,  description: "Registered lawyer users",  trend: "All time",     trendDirection: "up",   Icon: FaUserTie },
  ];

  return (
    <div>
      <div className="stats-grid" role="list">
        {STATS.map((s) => <StatCard key={s.label} {...s} />)}
      </div>
      <div className="overview-grid">
        {/* Pending approvals */}
        <div className="card">
          <div className="card-header">
            <span className="card-header__title">Pending Approvals</span>
            {pending.length > 0 && <span className="card-badge">{pending.length} waiting</span>}
          </div>
          {pending.length === 0 ? (
            <div className="card-empty-note">All approvals complete ✦</div>
          ) : pending.map((l) => (
            <div className="list-row" key={lid(l)}>
              <div className="cell-avatar cell-avatar--lawyer cell-avatar--sm">{getInitials(l.name)}</div>
              <div className="list-row__body">
                <div className="list-row__title">{l.name}</div>
                <div className="list-row__subtitle">{l.area} · {l.city}</div>
              </div>
              <div className="actions-cell">
                <button className="action-btn action-btn--verify" title="Approve" onClick={() => onApproveLawyer(lid(l))}>
                  <FaCheck size={12} />
                </button>
                <button className="btn btn-ghost btn-sm" onClick={onGoToLawyers}>Review</button>
              </div>
            </div>
          ))}
        </div>

        {/* Top lawyers */}
        <div className="card">
          <div className="card-header"><span className="card-header__title">Top Lawyers by Cases</span></div>
          {topLawyers.map((l, i) => (
            <div className="list-row" key={lid(l)}>
              <span className="rank-badge" style={{ background: RANK_COLORS[i].bg, color: RANK_COLORS[i].text }}>{i + 1}</span>
              <div className="cell-avatar cell-avatar--lawyer cell-avatar--xs">{getInitials(l.name)}</div>
              <div className="list-row__body">
                <div className="list-row__title">{l.name}</div>
                <div className="list-row__subtitle">{l.area}</div>
              </div>
              <div className="list-row__stat">
                <div className="list-row__stat-value">{l.cases}</div>
                <div className="list-row__stat-label">{l.rating}★</div>
              </div>
            </div>
          ))}
        </div>

        {/* Activity */}
        <div className="card card--full-width">
          <div className="card-header">
            <span className="card-header__title">Recent Activity</span>
            <span className="card-badge card-badge--green">{activityLog.length} entries</span>
          </div>
          {activityLog.length === 0 ? (
            <div className="card-empty-note">Admin actions will appear here as you manage the platform.</div>
          ) : activityLog.slice(0, 6).map((e) => {
            const m = getActivityMeta(e.type);
            return (
              <div className="log-row" key={e.id}>
                <div className="log-row__dot" style={{ background: m.bg }}>{m.icon}</div>
                <div className="log-row__body">
                  <span className="log-row__action">{e.action}</span>
                  <span className="log-row__subject"> — {e.subject}</span>
                </div>
                <time className="log-row__time">{formatActivityTime(e.time)}</time>
                <span className={`role-badge role-badge--${m.badge}`}>{e.type}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

// ============================================================================
//  10.  LAWYERS TAB  (profiles: approve / reject / add / edit / delete)
// ============================================================================

const lawyerModalR = (s, a) => {
  switch (a.type) {
    case "VIEW":    return { ...s, view: a.lawyer };
    case "EDIT":    return { ...s, edit: a.lawyer };
    case "ADD":     return { ...s, adding: true };
    case "DEL":     return { ...s, confirmDelete: a.id };
    case "REJ":     return { ...s, confirmReject: a.id };
    case "CLOSE":   return { view: null, edit: null, adding: false, confirmDelete: null, confirmReject: null };
    default:        return s;
  }
};

function LawyersTab({ lawyers, setLawyers, addTriggered, onRequestAdd, onRefresh, onActivity }) {
  const [m, dm] = useReducer(lawyerModalR, { view: null, edit: null, adding: false, confirmDelete: null, confirmReject: null });
  const close   = useCallback(() => dm({ type: "CLOSE" }), []);

  useEffect(() => { if (addTriggered) { dm({ type: "ADD" }); onRequestAdd(); } }, [addTriggered, onRequestAdd]);

  const { rawQuery, setRawQuery, query, filters, setFilter, clearAll, hasActiveFilters } =
    useTableFilters({ area: "all", status: "all" });

  const filtered = useMemo(() => lawyers.filter((l) => {
    const t = query.toLowerCase();
    return (
      (l.name.toLowerCase().includes(t) || l.area?.toLowerCase().includes(t) || l.email?.toLowerCase().includes(t)) &&
      (filters.area   === "all" || l.area   === filters.area)   &&
      (filters.status === "all" || l.status === filters.status)
    );
  }), [lawyers, query, filters]);

  const { page, setPage, totalPages, currentPageRows } = usePagination(filtered);

  const patch = useCallback((id, p) =>
    setLawyers((prev) => prev.map((l) => lid(l) === id ? { ...l, ...p } : l)), [setLawyers]);

  // ── CRUD ─────────────────────────────────────────────────────────────────
  const handleAdd = useCallback(async (form) => {
    try {
      const res = await lawyerAPI.add({ ...form, exp: +form.exp || 0, fee: +form.fee || 0, status: "verified" });
      setLawyers((p) => [res.data, ...p]);
      onActivity?.("Lawyer added", form.name, "success");
      toast.success(`"${form.name}" added and is now live on the home page.`);
    } catch (e) { toast.error(e.message || "Failed to add lawyer."); }
  }, [setLawyers, onActivity]);

  const handleEdit = useCallback(async (form) => {
    const id = lid(m.edit);
    try {
      const res = await lawyerAPI.update(id, { ...form, exp: +form.exp || 0, fee: +form.fee || 0 });
      patch(id, res.data);
      onActivity?.("Lawyer updated", form.name, "info");
      toast.success(`"${form.name}" updated.`);
    } catch (e) { toast.error(e.message || "Failed to update."); }
  }, [m.edit, patch, onActivity]);

  const handleVerify = useCallback(async (id) => {
    try {
      await lawyerAPI.update(id, { status: "verified" });
      const name = lawyers.find((l) => lid(l) === id)?.name || "Lawyer";
      patch(id, { status: "verified" });
      onActivity?.("Lawyer approved", name, "success");
      toast.success("Lawyer approved — now visible on the home page.");
    } catch (e) { toast.error(e.message || "Failed to approve."); }
  }, [patch, lawyers, onActivity]);

  const handleReject = useCallback(async (id) => {
    try {
      await lawyerAPI.update(id, { status: "rejected" });
      const name = lawyers.find((l) => lid(l) === id)?.name || "Lawyer";
      patch(id, { status: "rejected" });
      onActivity?.("Lawyer rejected", name, "danger");
      toast.warning("Lawyer rejected.");
      close();
    } catch (e) { toast.error(e.message || "Failed to reject."); }
  }, [patch, close, lawyers, onActivity]);

  const handleDelete = useCallback(async (id) => {
    const name = lawyers.find((l) => lid(l) === id)?.name;
    try {
      await lawyerAPI.remove(id);
      setLawyers((p) => p.filter((l) => lid(l) !== id));
      onActivity?.("Lawyer deleted", name, "warning");
      toast.warning(`"${name}" removed from the platform.`);
      close();
    } catch (e) { toast.error(e.message || "Failed to delete."); }
  }, [lawyers, setLawyers, close, onActivity]);

  const STATS = useMemo(() => [
    { label: "Total",    value: lawyers.length,                                        description: "All profiles",    Icon: FaGavel },
    { label: "Verified", value: lawyers.filter((l) => l.status === "verified").length, description: "Live on homepage",Icon: FaGavel },
    { label: "Pending",  value: lawyers.filter((l) => l.status === "pending").length,  description: "Awaiting review", Icon: FaGavel },
    { label: "Rejected", value: lawyers.filter((l) => l.status === "rejected").length, description: "Not approved",    Icon: FaGavel },
  ], [lawyers]);

  return (
    <div>
      {/* Modals */}
      {m.view        && <ViewLawyerModal lawyer={m.view} onClose={close} />}
      {m.adding      && <LawyerFormModal title="Add New Lawyer" onClose={close} onSave={handleAdd} />}
      {m.edit        && <LawyerFormModal title="Edit Lawyer" initial={m.edit} onClose={close} onSave={handleEdit} />}
      {m.confirmDelete != null && (
        <ConfirmDialog
          message={`Permanently delete "${lawyers.find((l) => lid(l) === m.confirmDelete)?.name}"? This cannot be undone.`}
          confirmLabel="Delete" confirmVariant="btn-danger"
          onConfirm={() => handleDelete(m.confirmDelete)} onCancel={close}
        />
      )}
      {m.confirmReject != null && (
        <ConfirmDialog
          message={`Reject "${lawyers.find((l) => lid(l) === m.confirmReject)?.name}"? They will be notified.`}
          confirmLabel="Reject" confirmVariant="btn-danger"
          onConfirm={() => handleReject(m.confirmReject)} onCancel={close}
        />
      )}

      <div className="stats-grid" role="list">{STATS.map((s) => <StatCard key={s.label} {...s} />)}</div>

      <FilterBar
        searchValue={rawQuery} onSearchChange={setRawQuery}
        searchPlaceholder="Search by name, email or area…"
        selects={[
          { value: filters.area,   onChange: (v) => setFilter("area", v),   ariaLabel: "Area",   options: [{ value: "all", label: "All Areas" },   ...PRACTICE_AREAS.map((a) => ({ value: a, label: a }))] },
          { value: filters.status, onChange: (v) => setFilter("status", v), ariaLabel: "Status", options: [{ value: "all", label: "All Status" }, { value: "verified", label: "Verified" }, { value: "pending", label: "Pending" }, { value: "rejected", label: "Rejected" }] },
        ]}
        primaryAction={{ label: "Add Lawyer", icon: <FaPlus size={9} />, className: "btn-gold", onClick: () => dm({ type: "ADD" }) }}
      />

      <TableContainer
        title="Lawyer Profiles" totalCount={lawyers.length} filteredCount={filtered.length}
        hasFilters={hasActiveFilters} onClearFilters={clearAll}
        onExport={() => { exportToCSV(filtered, LAWYER_CSV_COLS, "lawyers.csv"); toast.info("Exported."); }}
        emptyIcon={<FaGavel />} emptyTitle="No lawyers found" emptyDescription="Try adjusting filters or add a new lawyer."
        paginationProps={{ page, totalPages, onPageChange: setPage }}
      >
        <table>
          <thead>
            <tr>
              <th>Lawyer</th><th>Practice Area</th><th>City</th>
              <th>Rating / Cases</th><th>Fee (₨)</th><th>Joined</th>
              <th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentPageRows.map((l) => {
              const id = lid(l);
              return (
                <tr key={id}>
                  <td>
                    <div className="user-cell">
                      <div className="cell-avatar cell-avatar--lawyer">{getInitials(l.name)}</div>
                      <div><div className="cell-name">{l.name}</div><div className="cell-email">{l.email}</div></div>
                    </div>
                  </td>
                  <td><span className="role-badge role-badge--manager">{l.area}</span></td>
                  <td><span className="city-cell"><FaMapMarkerAlt size={10} className="city-cell__icon" /> {l.city}</span></td>
                  <td>
                    <div className="cases-cell"><span className="cases-cell__count">{l.cases}</span><span className="cases-cell__label"> cases</span></div>
                    <div className="cases-cell__rating">{"★".repeat(Math.floor(l.rating))} {l.rating}</div>
                  </td>
                  <td><span className="fee-cell">{Number(l.fee || 0).toLocaleString()}</span></td>
                  <td><span className="last-login">{l.joined || "—"}</span></td>
                  <td><span className={`role-badge role-badge--${l.status}`}>{l.status}</span></td>
                  <td>
                    <div className="actions-cell">
                      <button className="action-btn action-btn--view"   title="View"   onClick={() => dm({ type: "VIEW", lawyer: l })}><FaEye   size={12} /></button>
                      <button className="action-btn action-btn--edit"   title="Edit"   onClick={() => dm({ type: "EDIT", lawyer: l })}><FaEdit  size={12} /></button>
                      {l.status === "pending" && (
                        <>
                          <button className="action-btn action-btn--verify" title="Approve" onClick={() => handleVerify(id)}><FaCheck size={12} /></button>
                          <button className="action-btn action-btn--delete" title="Reject"  onClick={() => dm({ type: "REJ", id })}><FaTimes size={12} /></button>
                        </>
                      )}
                      {l.status === "rejected" && (
                        <button className="action-btn action-btn--verify" title="Re-approve" onClick={() => handleVerify(id)}><FaCheck size={12} /></button>
                      )}
                      <button className="action-btn action-btn--delete" title="Delete" onClick={() => dm({ type: "DEL", id })}><FaTrash size={11} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}

// ============================================================================
//  11.  GENERIC USERS TABLE  (used for both Clients and Lawyer Accounts tabs)
// ============================================================================

const userModalR = (s, a) => {
  switch (a.type) {
    case "VIEW":  return { ...s, view: a.user };
    case "DEL":   return { ...s, confirmDelete: a.id };
    case "CLOSE": return { view: null, confirmDelete: null };
    default:      return s;
  }
};

function UsersTable({ users, setUsers, tabLabel, addTriggered, onRequestAdd, onRefresh, onActivity }) {
  const [m, dm] = useReducer(userModalR, { view: null, confirmDelete: null });
  const close   = useCallback(() => dm({ type: "CLOSE" }), []);

  const { rawQuery, setRawQuery, query, filters, setFilter, clearAll, hasActiveFilters } =
    useTableFilters({ status: "all", city: "all" });

  const filtered = useMemo(() => users.filter((u) => {
    const t = query.toLowerCase();
    return (
      (u.name?.toLowerCase().includes(t) || u.email?.toLowerCase().includes(t)) &&
      (filters.status === "all" || (u.status || "active") === filters.status) &&
      (filters.city   === "all" || u.city?.toLowerCase() === filters.city)
    );
  }), [users, query, filters]);

  const { page, setPage, totalPages, currentPageRows } = usePagination(filtered);

  // ── toggle suspend / activate ────────────────────────────────────────────
  const handleToggle = useCallback(async (id) => {
    const u = users.find((x) => lid(x) === id);
    const next = (u.status || "active") === "active" ? "suspended" : "active";
    try {
      await authAPI.updateUser(id, { status: next });
      setUsers((p) => p.map((x) => lid(x) === id ? { ...x, status: next } : x));
      onActivity?.(`User ${next}`, u.name, next === "active" ? "success" : "warning");
      toast.info(`${u.name} marked as ${next}.`);
    } catch (e) { toast.error(e.message || "Failed to update status."); }
  }, [users, setUsers, onActivity]);

  // ── delete ───────────────────────────────────────────────────────────────
  const handleDelete = useCallback(async (id) => {
    const name = users.find((x) => lid(x) === id)?.name;
    try {
      await authAPI.deleteUser(id);
      setUsers((p) => p.filter((x) => lid(x) !== id));
      onActivity?.("User deleted", name, "danger");
      toast.warning(`"${name}" removed.`);
      close();
    } catch (e) { toast.error(e.message || "Failed to delete user."); }
  }, [users, setUsers, close, onActivity]);

  const cityOptions = useMemo(() => {
    const unique = [...new Set(users.map((u) => u.city).filter(Boolean))];
    return [{ value: "all", label: "All Cities" }, ...unique.map((c) => ({ value: c.toLowerCase(), label: c }))];
  }, [users]);

  const STATS = useMemo(() => [
    { label: "Total",     value: users.length,                                                  description: `All ${tabLabel.toLowerCase()}s`, Icon: FaUsers },
    { label: "Active",    value: users.filter((u) => !u.status || u.status === "active").length, description: "Active accounts",               Icon: FaUsers },
    { label: "Suspended", value: users.filter((u) => u.status === "suspended").length,           description: "Suspended",                     Icon: FaUsers },
  ], [users, tabLabel]);

  return (
    <div>
      {m.view        && <ViewUserModal user={m.view} onClose={close} />}
      {m.confirmDelete != null && (
        <ConfirmDialog
          message={`Permanently delete "${users.find((u) => lid(u) === m.confirmDelete)?.name}"? This cannot be undone.`}
          confirmLabel="Delete" onConfirm={() => handleDelete(m.confirmDelete)} onCancel={close}
        />
      )}

      <div className="stats-grid" role="list">{STATS.map((s) => <StatCard key={s.label} {...s} />)}</div>

      <FilterBar
        searchValue={rawQuery} onSearchChange={setRawQuery}
        searchPlaceholder={`Search ${tabLabel.toLowerCase()}s by name or email…`}
        selects={[
          { value: filters.status, onChange: (v) => setFilter("status", v), ariaLabel: "Status", options: [{ value: "all", label: "All Status" }, { value: "active", label: "Active" }, { value: "suspended", label: "Suspended" }] },
          { value: filters.city,   onChange: (v) => setFilter("city", v),   ariaLabel: "City",   options: cityOptions },
        ]}
        primaryAction={{ label: `Refresh`, icon: <FaSync size={9} />, className: "btn-ghost", onClick: onRefresh }}
      />

      <TableContainer
        title={`${tabLabel} Directory`} totalCount={users.length} filteredCount={filtered.length}
        hasFilters={hasActiveFilters} onClearFilters={clearAll}
        onExport={() => { exportToCSV(filtered, USER_CSV_COLS, `${tabLabel.toLowerCase()}s.csv`); toast.info("Exported."); }}
        emptyIcon={<FaUsers />} emptyTitle={`No ${tabLabel.toLowerCase()}s found`} emptyDescription="Try adjusting your search or filters."
        paginationProps={{ page, totalPages, onPageChange: setPage }}
      >
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>City</th><th>Phone</th><th>Status</th><th>Joined</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {currentPageRows.map((u) => {
              const id     = lid(u);
              const status = u.status || "active";
              return (
                <tr key={id}>
                  <td>
                    <div className="user-cell">
                      <div className={`cell-avatar cell-avatar--${u.role === "lawyer" ? "lawyer" : "user"}`}>{getInitials(u.name)}</div>
                      <div className="cell-name">{u.name}</div>
                    </div>
                  </td>
                  <td><span className="cell-email">{u.email}</span></td>
                  <td>{u.city || "—"}</td>
                  <td>{u.phone || "—"}</td>
                  <td>
                    <div className="status-cell">
                      <span className={`status-dot status-dot--${status}`} />
                      <span className="status-cell__label">{status}</span>
                    </div>
                  </td>
                  <td><span className="last-login">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</span></td>
                  <td>
                    <div className="actions-cell">
                      <button className="action-btn action-btn--view"   title="View profile"  onClick={() => dm({ type: "VIEW", user: u })}><FaEye size={12} /></button>
                      <button
                        className={`action-btn ${status === "active" ? "action-btn--lock" : "action-btn--verify"}`}
                        title={status === "active" ? "Suspend" : "Activate"}
                        onClick={() => handleToggle(id)}
                      >
                        {status === "active" ? <FaLock size={11} /> : <FaUnlock size={11} />}
                      </button>
                      <button className="action-btn action-btn--delete" title="Delete account" onClick={() => dm({ type: "DEL", id })}><FaTrash size={11} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableContainer>
    </div>
  );
}

// ============================================================================
//  12.  ACTIVITY TAB
// ============================================================================

const ActivityTab = memo(function ActivityTab({ activityLog }) {
  return (
    <div className="table-container">
      <div className="table-top-bar">
        <div className="table-top-bar__left">
          <span className="table-top-bar__title">Full Activity Log</span>
          <span className="table-top-bar__count">{activityLog.length} entries</span>
        </div>
      </div>
      {activityLog.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon"><FaHistory /></div>
          <div className="empty-state__title">No activity yet</div>
          <div className="empty-state__description">Approve lawyers, manage users, and your actions will be recorded here.</div>
        </div>
      ) : (
        <ol className="activity-list" aria-label="Activity log">
          {activityLog.map((e) => {
            const m = getActivityMeta(e.type);
            return (
              <li key={e.id}>
                <div className="log-row">
                  <div className="log-row__dot" style={{ background: m.bg }}>{m.icon}</div>
                  <div className="log-row__body">
                    <span className="log-row__action">{e.action}</span>
                    <span className="log-row__subject"> — {e.subject}</span>
                  </div>
                  <time className="log-row__time">{formatActivityTime(e.time)}</time>
                  <span className={`role-badge role-badge--${m.badge}`}>{e.type}</span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
});

// ============================================================================
//  13.  SETTINGS TAB
// ============================================================================

const SettingsTab = memo(function SettingsTab() {
  const [prefs, setPrefs] = useState({
    emailNotifications: true, smsAlerts: false, autoVerify: false,
    darkMode: false, twoFactorAuth: true, activityLogging: true,
  });
  const toggle = useCallback((k) => { setPrefs((p) => ({ ...p, [k]: !p[k] })); toast.success("Setting updated."); }, []);

  const SECTIONS = [
    { title: "Notifications", items: [
      { key: "emailNotifications", label: "Email Notifications", desc: "Receive admin alerts via email" },
      { key: "smsAlerts",          label: "SMS Alerts",          desc: "Send critical alerts via SMS"   },
      { key: "activityLogging",    label: "Activity Log",        desc: "Log all admin actions"          },
    ]},
    { title: "Security", items: [
      { key: "twoFactorAuth", label: "Two-Factor Auth",     desc: "Require 2FA for admin login"              },
      { key: "autoVerify",    label: "Auto-Verify Lawyers", desc: "Skip manual review for new registrations" },
    ]},
    { title: "Appearance", items: [
      { key: "darkMode", label: "Dark Mode", desc: "Use dark theme across the dashboard" },
    ]},
  ];

  return (
    <div className="settings-grid">
      {SECTIONS.map((s) => (
        <div className="settings-card" key={s.title}>
          <div className="card-header"><span className="card-header__title">{s.title}</span></div>
          <div className="settings-section">
            {s.items.map((item) => (
              <div className="settings-row" key={item.key}>
                <div>
                  <div className="settings-row__label">{item.label}</div>
                  <div className="settings-row__description">{item.desc}</div>
                </div>
                <label className="toggle">
                  <input type="checkbox" checked={prefs[item.key]} onChange={() => toggle(item.key)} />
                  <span className="toggle__slider" />
                </label>
              </div>
            ))}
          </div>
        </div>
      ))}
      <div className="settings-card">
        <div className="card-header"><span className="card-header__title">Platform Info</span></div>
        <div className="settings-section">
          {[["Version","4.0.0"],["Last Updated","May 2026"],["Environment","Production"],["License","Enterprise"]].map(([l,v]) => (
            <div className="settings-row" key={l}>
              <dt className="settings-row__label">{l}</dt>
              <dd className="settings-row__value">{v}</dd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

// ============================================================================
//  14.  ROOT — ADMIN APPLICATION SHELL
// ============================================================================

export default function Admin() {
  const navigate = useNavigate();

  // ── ADMIN GUARD ──────────────────────────────────────────────────────────
  // Runs synchronously before any render; non-admins are bounced immediately.
  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      const token  = localStorage.getItem("token");
      if (!stored || !token) { navigate("/login", { replace: true }); return; }
      const u = JSON.parse(stored);
      if (!u || u.role?.toLowerCase() !== "admin") {
        navigate("/home", { replace: true });
      }
    } catch (_) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  // ── Layout ───────────────────────────────────────────────────────────────
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab,   setActiveTab]   = useState("overview");

  // ── Data ─────────────────────────────────────────────────────────────────
  const [lawyers,        setLawyers]        = useState([]);
  const [clients,        setClients]        = useState([]);   // role === "client"
  const [lawyerAccounts, setLawyerAccounts] = useState([]);   // role === "lawyer"

  const [lawyersLoading, setLawyersLoading] = useState(true);
  const [usersLoading,   setUsersLoading]   = useState(true);
  const [lawyersError,   setLawyersError]   = useState("");
  const [usersError,     setUsersError]     = useState("");

  // ── Fetch lawyers ────────────────────────────────────────────────────────
  const fetchLawyers = useCallback(async () => {
    setLawyersLoading(true); setLawyersError("");
    try {
      const res = await lawyerAPI.getAll({ params: { all: true } });
      setLawyers(Array.isArray(res.data) ? res.data : res.data?.lawyers ?? []);
    } catch (e) {
      setLawyersError(e.message || "Failed to load lawyers.");
      setLawyers([]);
    } finally { setLawyersLoading(false); }
  }, []);

  // ── Fetch users (split by role) ──────────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    setUsersLoading(true); setUsersError("");
    try {
      const res = await authAPI.getAllUsers();
      const all = Array.isArray(res.data) ? res.data : res.data?.users ?? [];
      setClients(all.filter((u) => u.role?.toLowerCase() === "client"));
      setLawyerAccounts(all.filter((u) => u.role?.toLowerCase() === "lawyer"));
    } catch (e) {
      setUsersError(e.message || "Failed to load users.");
    } finally { setUsersLoading(false); }
  }, []);

  useEffect(() => { fetchLawyers(); fetchUsers(); }, [fetchLawyers, fetchUsers]);

  const { entries: activityLog, refresh: refreshActivity } = useActivityLog();

  const recordActivity = useCallback((action, subject, type = "info") => {
    logAdminActivity(action, subject, type);
    refreshActivity();
  }, [refreshActivity]);

  const handleRefreshAll = useCallback(() => {
    fetchLawyers();
    fetchUsers();
    refreshActivity();
    toast.info("Dashboard refreshed.");
  }, [fetchLawyers, fetchUsers, refreshActivity]);

  const handleQuickApprove = useCallback(async (id) => {
    try {
      await lawyerAPI.update(id, { status: "verified" });
      setLawyers((p) => p.map((l) => lid(l) === id ? { ...l, status: "verified" } : l));
      const name = lawyers.find((l) => lid(l) === id)?.name || "Lawyer";
      recordActivity("Lawyer approved", name, "success");
      toast.success("Lawyer approved — now live on home page.");
    } catch (e) {
      toast.error(e.message || "Failed to approve.");
    }
  }, [lawyers, recordActivity]);

  // ── Add triggers ─────────────────────────────────────────────────────────
  const [lawyerAddTriggered, setLawyerAddTriggered] = useState(false);

  // ── Admin user info ───────────────────────────────────────────────────────
  const adminUser = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("user") || "{}"); } catch (_) { return {}; }
  }, []);
  const adminInitials = adminUser.name
    ? adminUser.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
    : "AD";

  const pendingCount = useMemo(() => lawyers.filter((l) => l.status === "pending").length, [lawyers]);
  const navGroups    = useMemo(() => [...new Set(NAV_ITEMS.map((n) => n.group))], []);
  const pageTitle    = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? "";

  const handleTopbarAdd = useCallback(() => {
    if (activeTab === "lawyers") setLawyerAddTriggered(true);
  }, [activeTab]);

  const handleSignOut = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  }, [navigate]);

  const showAdd = activeTab === "lawyers";

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="admin-root">

      {/* ══ SIDEBAR ══════════════════════════════════════════════════════════ */}
      <aside className={`sidebar${sidebarOpen ? "" : " sidebar--collapsed"}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div className="sidebar-brand__logo">
            <div className="sidebar-brand__mark"><FaGavel size={14} /></div>
            <span className="sidebar-brand__wordmark">Lawyers Hub</span>
          </div>
          <div className="sidebar-brand__tagline">Admin Control Suite</div>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group) => (
            <div className="sidebar-nav__section" key={group}>
              <div className="sidebar-nav__section-label">{group}</div>
              {NAV_ITEMS.filter((n) => n.group === group).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  className={`nav-item${activeTab === id ? " nav-item--active" : ""}`}
                  onClick={() => setActiveTab(id)}
                  aria-current={activeTab === id ? "page" : undefined}
                >
                  <span className="nav-item__icon"><Icon size={14} /></span>
                  {label}
                  {id === "lawyers" && pendingCount > 0 && (
                    <span className="nav-item__badge">{pendingCount}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-profile" role="button" tabIndex={0}>
            <div className="sidebar-profile__avatar">{adminInitials}</div>
            <div className="sidebar-profile__info">
              <div className="sidebar-profile__name">{adminUser.name || "Super Admin"}</div>
              <div className="sidebar-profile__role">Administrator</div>
            </div>
            <FaChevronRight size={10} className="sidebar-profile__arrow" />
          </div>
        </div>
      </aside>

      {/* ══ MAIN CONTENT ═════════════════════════════════════════════════════ */}
      <div className="main-content">
        <header className="topbar">
          <div className="topbar__left">
            <button className="topbar__icon-btn" onClick={() => setSidebarOpen((p) => !p)} aria-label="Toggle sidebar">
              <FaBars size={14} />
            </button>
            <nav className="topbar__breadcrumb">
              <span className="topbar__breadcrumb-root">Admin</span>
              <span className="topbar__breadcrumb-sep">/</span>
              <span className="topbar__breadcrumb-current">{pageTitle}</span>
            </nav>
          </div>

          <div className="topbar__right">
            <button className="topbar__icon-btn" onClick={handleRefreshAll} aria-label="Refresh data" title="Refresh">
              <FaSync size={13} />
            </button>
            <button className="topbar__home-btn" onClick={() => navigate("/home")} aria-label="Go to homepage">
              <FaHome size={13} /><span className="topbar__home-label">Home</span>
            </button>
            {showAdd && (
              <button className="btn btn-gold" onClick={handleTopbarAdd}>
                <FaPlus size={9} /> Add Lawyer
              </button>
            )}
            <button className="topbar__icon-btn" onClick={() => setActiveTab("settings")} aria-label="Settings">
              <FaCog size={14} />
            </button>
            <button className="topbar__icon-btn" onClick={handleSignOut} aria-label="Sign out" title="Sign out">
              <FaSignOutAlt size={14} />
            </button>
          </div>
        </header>

        <main className="page-content" id="main-content">
          {pendingCount > 0 && (
            <div className="admin-alert-banner" role="alert">
              <FaExclamationCircle />
              <span><strong>{pendingCount} lawyer{pendingCount > 1 ? "s" : ""}</strong> awaiting approval — they will appear on the home page once verified.</span>
              <button className="btn btn-gold btn-sm" onClick={() => setActiveTab("lawyers")}>Review Now</button>
            </div>
          )}
          <div className="page-header">
            <div className="page-header__text">
              <div className="page-header__eyebrow"><FaUserShield size={9} /> Admin Panel</div>
              <h1 className="page-header__title">{pageTitle}</h1>
              <p className="page-header__subtitle">{PAGE_SUBTITLES[activeTab]}</p>
            </div>
          </div>

          {/* ── Overview ── */}
          {activeTab === "overview" && (
            <OverviewTab
              lawyers={lawyers}
              clients={clients}
              lawyerAccounts={lawyerAccounts}
              activityLog={activityLog}
              onGoToLawyers={() => setActiveTab("lawyers")}
              onApproveLawyer={handleQuickApprove}
            />
          )}

          {/* ── Lawyers ── */}
          {activeTab === "lawyers" && (
            lawyersLoading
              ? <LoadingSpinner label="Loading lawyer profiles…" />
              : lawyersError
                ? <ErrorBanner message={lawyersError} onRetry={fetchLawyers} />
                : <LawyersTab
                    lawyers={lawyers} setLawyers={setLawyers}
                    addTriggered={lawyerAddTriggered}
                    onRequestAdd={() => setLawyerAddTriggered(false)}
                    onRefresh={fetchLawyers}
                    onActivity={recordActivity}
                  />
          )}

          {/* ── Clients ── */}
          {activeTab === "clients" && (
            usersLoading
              ? <LoadingSpinner label="Loading client accounts…" />
              : usersError
                ? <ErrorBanner message={usersError} onRetry={fetchUsers} />
                : <UsersTable
                    users={clients} setUsers={setClients}
                    tabLabel="Client" onRefresh={fetchUsers}
                    onActivity={recordActivity}
                  />
          )}

          {/* ── Lawyer Accounts ── */}
          {activeTab === "accounts" && (
            usersLoading
              ? <LoadingSpinner label="Loading lawyer accounts…" />
              : usersError
                ? <ErrorBanner message={usersError} onRetry={fetchUsers} />
                : <UsersTable
                    users={lawyerAccounts} setUsers={setLawyerAccounts}
                    tabLabel="Lawyer Account" onRefresh={fetchUsers}
                    onActivity={recordActivity}
                  />
          )}

          {activeTab === "activity" && <ActivityTab activityLog={activityLog} />}
          {activeTab === "settings" && <SettingsTab />}
        </main>
      </div>

      <ToastContainer />
    </div>
  );
}