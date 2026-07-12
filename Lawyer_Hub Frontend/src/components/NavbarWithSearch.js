/* eslint-disable jsx-a11y/no-redundant-roles */
/* eslint-disable no-unused-vars */
// src/components/NavbarWithSearch.jsx

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  FaSearch, FaMapMarkerAlt, FaGavel, FaUser, FaTimes, FaShieldAlt,
  FaHome, FaInfoCircle, FaChevronDown, FaBell, FaUserCircle, FaCog,
  FaSignOutAlt, FaUserPlus, FaSignInAlt, FaBalanceScale, FaBriefcase,
  FaEnvelope, FaCheck, FaArrowRight, FaCalendarAlt, FaExclamationCircle,
  FaBookOpen,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import "./NavbarWithSearch.css";

// ============================================================================
//  CONSTANTS
// ============================================================================

const SCROLL_THRESHOLD    = 10;
const HIDDEN_SEARCH_PATHS = ["/admin", "/login", "/register"];

const PRACTICE_AREAS = [
  { value: "",                      label: "All Practice Areas"    },
  { value: "criminal",              label: "Criminal Law"          },
  { value: "family",                label: "Family Law"            },
  { value: "corporate",             label: "Corporate Law"         },
  { value: "immigration",           label: "Immigration Law"       },
  { value: "tax",                   label: "Tax Law"               },
  { value: "property",              label: "Property Law"          },
  { value: "intellectual-property", label: "Intellectual Property" },
  { value: "employment",            label: "Employment Law"        },
  { value: "civil",                 label: "Civil Litigation"      },
];

const CITIES = [
  { value: "",           label: "All Cities"  },
  { value: "islamabad",  label: "Islamabad"   },
  { value: "karachi",    label: "Karachi"     },
  { value: "lahore",     label: "Lahore"      },
  { value: "peshawar",   label: "Peshawar"    },
  { value: "quetta",     label: "Quetta"      },
  { value: "multan",     label: "Multan"      },
  { value: "faisalabad", label: "Faisalabad"  },
  { value: "rawalpindi", label: "Rawalpindi"  },
  { value: "gujranwala", label: "Gujranwala"  },
];

const NAV_LINKS = [
  { to: "/",        icon: FaHome,      label: "Home",     end: true },
  { to: "/about",   icon: FaInfoCircle,label: "About"              },
  { to: "/articles",icon: FaBookOpen,  label: "Articles"           },
];

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    type: "appointment",
    // Ahmad Abbas Khan — Corporate Litigation (id: 1)
    message: "Your consultation with Adv. Ahmad Abbas Khan is confirmed for tomorrow at 10:00 AM.",
    time: "5 min ago",
    read: false,
    link: "/lawyers/1",
  },
  {
    id: 2,
    type: "message",
    // Sarah Khan — IP & Technology Law (id: 2)
    message: "You have a new message from Adv. Sarah Khan regarding your IP case.",
    time: "1 hr ago",
    read: false,
    link: "/lawyers/2",
  },
  {
    id: 3,
    type: "update",
    // Irfan Ullah Khan — Real Estate Law (id: 3)
    message: "Adv. Irfan Ullah Khan has updated the status of your property case to 'In Review'.",
    time: "3 hrs ago",
    read: true,
    link: "/lawyers/3",
  },
  {
    id: 4,
    type: "alert",
    // Elena M. Rodriguez — Family & International Law (id: 4)
    message: "Document submission deadline is tomorrow — please contact Adv. Elena M. Rodriguez.",
    time: "Yesterday",
    read: true,
    link: "/lawyers/4",
  },
];

// ============================================================================
//  ROOT COMPONENT
// ============================================================================

const NavbarWithSearch = ({ onLogout: externalLogout }) => {
  const { user: authUser, logout: contextLogout } = useAuth();

  const [practiceArea,      setPracticeArea]     = useState("");
  const [searchLocation,    setSearchLocation]   = useState("");
  const [isScrolled,        setIsScrolled]       = useState(false);
  const [isMobileMenuOpen,  setIsMobileMenuOpen] = useState(false);
  const [showSearchBar,     setShowSearchBar]    = useState(true);
  const [isUserMenuOpen,    setIsUserMenuOpen]   = useState(false);
  const [isNotifOpen,       setIsNotifOpen]      = useState(false);
  const [notifications,     setNotifications]    = useState(INITIAL_NOTIFICATIONS);
  const [searchFocused,     setSearchFocused]    = useState(false);

  const userMenuRef = useRef(null);
  const notifRef    = useRef(null);
  const navigate    = useNavigate();
  const location    = useLocation();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const closeAll = useCallback(() => {
    setIsUserMenuOpen(false);
    setIsNotifOpen(false);
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > SCROLL_THRESHOLD);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const hide = HIDDEN_SEARCH_PATHS.some((p) => location.pathname.startsWith(p));
    setShowSearchBar(!hide);
    closeAll();
  }, [location.pathname, closeAll]);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handler = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target))
        setIsUserMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target))
        setIsNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") closeAll(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [closeAll]);

  const scrollToTop = useCallback(() =>
    window.scrollTo({ top: 0, behavior: "smooth" }), []);

  const handleNavigation = useCallback((path) => {
    navigate(path);
    scrollToTop();
    closeAll();
  }, [navigate, scrollToTop, closeAll]);

  const handleSearch = useCallback((e) => {
    e?.preventDefault();
    if (!practiceArea && !searchLocation) return;
    const params = new URLSearchParams();
    if (practiceArea)   params.set("practiceArea", practiceArea);
    if (searchLocation) params.set("location", searchLocation);
    navigate(`/search?${params.toString()}`);
    setIsMobileMenuOpen(false);
  }, [practiceArea, searchLocation, navigate]);

  const clearSearch = useCallback(() => {
    setPracticeArea("");
    setSearchLocation("");
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const handleNotifClick = useCallback((notif) => {
    setNotifications((prev) =>
      prev.map((n) => n.id === notif.id ? { ...n, read: true } : n)
    );
    setIsNotifOpen(false);
    navigate(notif.link);
  }, [navigate]);

  const dismissNotif = useCallback((id, e) => {
    e.stopPropagation();
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const handleLogout = useCallback(() => {
    externalLogout?.();
    contextLogout();
    setIsUserMenuOpen(false);
    navigate("/");
  }, [externalLogout, contextLogout, navigate]);

  return (
    <>
      <nav
        className={[
          "lh-navbar",
          isScrolled       ? "lh-navbar--scrolled"  : "",
          isMobileMenuOpen ? "lh-navbar--menu-open"  : "",
        ].join(" ").trim()}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="lh-navbar__container">

          {/* ── Brand / Logo ──────────────────────────────────────────────── */}
          <Link
            className="lh-brand"
            to="/"
            onClick={scrollToTop}
            aria-label="Lawyers Hub – Return to homepage"
          >
            <div className="lh-brand__icon">
              <FaBalanceScale aria-hidden="true" />
            </div>
            <div className="lh-brand__text">
              <span className="lh-brand__title">Lawyers Hub</span>
              <span className="lh-brand__tagline">Legal Excellence</span>
            </div>
          </Link>

          {/* ── Desktop search bar ────────────────────────────────────────── */}
          {showSearchBar && (
            <SearchForm
              id="desktop"
              className="lh-search-form lh-search-form--desktop"
              practiceArea={practiceArea}
              searchLocation={searchLocation}
              isFocused={searchFocused}
              onPracticeAreaChange={setPracticeArea}
              onLocationChange={setSearchLocation}
              onSubmit={handleSearch}
              onClear={clearSearch}
              onFocusChange={setSearchFocused}
              practiceAreas={PRACTICE_AREAS}
              cities={CITIES}
            />
          )}

          {/* ── Desktop nav links ─────────────────────────────────────────── */}
          <nav className="lh-nav-links" aria-label="Site links">
            {NAV_LINKS.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to} to={to} end={end}
                onClick={scrollToTop}
                className={({ isActive }) =>
                  `lh-nav-link${isActive ? " lh-nav-link--active" : ""}`}
              >
                <Icon aria-hidden="true" /><span>{label}</span>
              </NavLink>
            ))}
            <NavLink
              to="/admin"
              onClick={scrollToTop}
              className={({ isActive }) =>
                `lh-nav-link lh-nav-link--admin${isActive ? " lh-nav-link--active" : ""}`}
            >
              <FaShieldAlt aria-hidden="true" /><span>Admin</span>
            </NavLink>
            <NavLink
              to="/contact"
              onClick={scrollToTop}
              className={({ isActive }) =>
                `lh-nav-link${isActive ? " lh-nav-link--active" : ""}`}
            >
              <FaEnvelope aria-hidden="true" /><span>Contact Us</span>
            </NavLink>
          </nav>

          {/* ── Right action buttons ──────────────────────────────────────── */}
          <div className="lh-actions">

            {authUser.isAuthenticated && (
              <div className="lh-notif" ref={notifRef}>
                <button
                  className={`lh-notif__trigger${isNotifOpen ? " lh-notif__trigger--active" : ""}`}
                  onClick={() => {
                    setIsNotifOpen((p) => !p);
                    setIsUserMenuOpen(false);
                  }}
                  aria-label={`Notifications – ${unreadCount} unread`}
                  aria-expanded={isNotifOpen}
                  aria-haspopup="dialog"
                  type="button"
                >
                  <FaBell />
                  {unreadCount > 0 && (
                    <span className="lh-notif__badge" aria-hidden="true">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                <NotificationPanel
                  isOpen={isNotifOpen}
                  notifications={notifications}
                  onMarkAllRead={markAllRead}
                  onItemClick={handleNotifClick}
                  onDismiss={dismissNotif}
                  onViewAll={() => handleNavigation("/notifications")}
                />
              </div>
            )}

            {authUser.isAuthenticated ? (
              <div className="lh-user-menu" ref={userMenuRef}>
                <button
                  className={`lh-user-menu__trigger${isUserMenuOpen ? " lh-user-menu__trigger--active" : ""}`}
                  onClick={() => {
                    setIsUserMenuOpen((p) => !p);
                    setIsNotifOpen(false);
                  }}
                  aria-expanded={isUserMenuOpen}
                  aria-haspopup="menu"
                  aria-label="Open user menu"
                  type="button"
                >
                  <div className="lh-user-menu__avatar">
                    {authUser.avatar
                      ? <img src={authUser.avatar} alt="" width="32" height="32" style={{ borderRadius: "50%", objectFit: "cover" }} />
                      : <FaUserCircle aria-hidden="true" />}
                  </div>
                  <div className="lh-user-menu__info">
                    <span className="lh-user-menu__name">{authUser.name}</span>
                    <span className="lh-user-menu__role">{authUser.role}</span>
                  </div>
                  <FaChevronDown
                    className={`lh-user-menu__chevron${isUserMenuOpen ? " lh-user-menu__chevron--open" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                <UserDropdown
                  isOpen={isUserMenuOpen}
                  user={authUser}
                  onNavigate={handleNavigation}
                  onLogout={handleLogout}
                />
              </div>
            ) : (
              <div className="lh-auth-buttons">
                <Link to="/login"    className="lh-btn lh-btn--ghost"   onClick={scrollToTop}>
                  <FaSignInAlt aria-hidden="true" /><span>Sign In</span>
                </Link>
                <Link to="/register" className="lh-btn lh-btn--primary" onClick={scrollToTop}>
                  <FaUserPlus aria-hidden="true" /><span>Register</span>
                </Link>
              </div>
            )}

            <button
              className={`lh-hamburger${isMobileMenuOpen ? " lh-hamburger--active" : ""}`}
              onClick={() => {
                setIsMobileMenuOpen((p) => !p);
                setIsUserMenuOpen(false);
                setIsNotifOpen(false);
              }}
              aria-expanded={isMobileMenuOpen}
              aria-controls="lh-mobile-menu"
              aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              type="button"
            >
              <span className="lh-hamburger__bar" />
              <span className="lh-hamburger__bar" />
              <span className="lh-hamburger__bar" />
            </button>
          </div>
        </div>
      </nav>

      <MobileMenu
        id="lh-mobile-menu"
        isOpen={isMobileMenuOpen}
        showSearchBar={showSearchBar}
        practiceArea={practiceArea}
        searchLocation={searchLocation}
        onPracticeAreaChange={setPracticeArea}
        onLocationChange={setSearchLocation}
        onSearchSubmit={handleSearch}
        onClearSearch={clearSearch}
        onNavigate={handleNavigation}
        practiceAreas={PRACTICE_AREAS}
        cities={CITIES}
        user={authUser}
        unreadCount={unreadCount}
        onLogout={handleLogout}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {isMobileMenuOpen && (
        <div
          className="lh-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
};

// ============================================================================
//  SEARCH FORM
// ============================================================================

const SearchForm = ({
  id, className, practiceArea, searchLocation,
  isFocused, onPracticeAreaChange, onLocationChange,
  onSubmit, onClear, onFocusChange, practiceAreas, cities,
}) => {
  const hasValue = practiceArea || searchLocation;

  return (
    <form
      className={[
        className,
        isFocused ? "lh-search-form--focused" : "",
        hasValue  ? "lh-search-form--has-value" : "",
      ].join(" ").trim()}
      onSubmit={onSubmit}
      role="search"
      aria-label="Search for lawyers"
    >
      <div className="lh-search-form__inner">
        <div className="lh-search-field">
          <FaGavel className="lh-search-field__icon" aria-hidden="true" />
          <label htmlFor={`${id}-practice`} className="sr-only">Practice Area</label>
          <select
            id={`${id}-practice`}
            className="lh-search-field__select"
            value={practiceArea}
            onChange={(e) => onPracticeAreaChange(e.target.value)}
            onFocus={() => onFocusChange?.(true)}
            onBlur={() => onFocusChange?.(false)}
          >
            {practiceAreas.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="lh-search-divider" aria-hidden="true" />

        <div className="lh-search-field">
          <FaMapMarkerAlt className="lh-search-field__icon" aria-hidden="true" />
          <label htmlFor={`${id}-location`} className="sr-only">City</label>
          <select
            id={`${id}-location`}
            className="lh-search-field__select"
            value={searchLocation}
            onChange={(e) => onLocationChange(e.target.value)}
            onFocus={() => onFocusChange?.(true)}
            onBlur={() => onFocusChange?.(false)}
          >
            {cities.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {hasValue && (
          <button
            type="button"
            className="lh-search-form__clear"
            onClick={onClear}
            aria-label="Clear search fields"
          >
            <FaTimes aria-hidden="true" />
          </button>
        )}

        <button
          type="submit"
          className="lh-search-form__submit"
          aria-label="Search for lawyers"
          disabled={!hasValue}
        >
          <FaSearch aria-hidden="true" />
          <span className="lh-search-form__submit-text">Search</span>
        </button>
      </div>
    </form>
  );
};

// ============================================================================
//  NOTIFICATION PANEL
// ============================================================================

const NOTIF_ICONS = {
  appointment: FaCalendarAlt,
  message:     FaEnvelope,
  update:      FaCheck,
  alert:       FaExclamationCircle,
};

const NotificationPanel = ({
  isOpen, notifications, onMarkAllRead, onItemClick, onDismiss, onViewAll,
}) => (
  <div
    className={`lh-notif__panel${isOpen ? " lh-notif__panel--open" : ""}`}
    role="dialog"
    aria-label="Notifications"
    aria-hidden={!isOpen}
  >
    <div className="lh-notif__header">
      <h3 className="lh-notif__title">Notifications</h3>
      <button
        className="lh-notif__mark-read"
        onClick={onMarkAllRead}
        type="button"
        aria-label="Mark all notifications as read"
      >
        Mark all read
      </button>
    </div>

    <ul className="lh-notif__list" role="list">
      {notifications.length === 0 ? (
        <li className="lh-notif__empty">
          <FaBell aria-hidden="true" />
          <span>You're all caught up!</span>
        </li>
      ) : (
        notifications.map((n) => {
          const Icon = NOTIF_ICONS[n.type] ?? FaBell;
          return (
            <li key={n.id} className={`lh-notif__item${!n.read ? " lh-notif__item--unread" : ""}`}>
              <button
                className="lh-notif__item-btn"
                onClick={() => onItemClick(n)}
                type="button"
                aria-label={n.message}
              >
                <div className={`lh-notif__item-icon lh-notif__item-icon--${n.type}`}>
                  <Icon aria-hidden="true" />
                </div>
                <div className="lh-notif__item-body">
                  <p className="lh-notif__item-msg">{n.message}</p>
                  <span className="lh-notif__item-time">{n.time}</span>
                </div>
              </button>
              <button
                className="lh-notif__item-dismiss"
                onClick={(e) => onDismiss(n.id, e)}
                type="button"
                aria-label="Dismiss this notification"
              >
                <FaTimes aria-hidden="true" />
              </button>
            </li>
          );
        })
      )}
    </ul>

    <div className="lh-notif__footer">
      <button className="lh-notif__view-all" onClick={onViewAll} type="button">
        View all notifications
        <FaArrowRight aria-hidden="true" />
      </button>
    </div>
  </div>
);

// ============================================================================
//  USER DROPDOWN
// ============================================================================

const UserDropdown = ({ isOpen, user, onNavigate, onLogout }) => (
  <div
    className={`lh-user-dropdown${isOpen ? " lh-user-dropdown--open" : ""}`}
    role="menu"
    aria-hidden={!isOpen}
  >
    <button
      className="lh-user-dropdown__profile lh-user-dropdown__profile-btn"
      onClick={() => onNavigate("/profile")}
      type="button"
      aria-label="View my profile"
    >
      <div className="lh-user-dropdown__avatar-lg">
        {user.avatar
          ? <img src={user.avatar} alt="" width="48" height="48" style={{ borderRadius: "50%", objectFit: "cover" }} />
          : <FaUserCircle aria-hidden="true" />}
      </div>
      <div className="lh-user-dropdown__profile-info">
        <p className="lh-user-dropdown__name">{user.name}</p>
        <p className="lh-user-dropdown__email">{user.email}</p>
        <span className={`lh-user-dropdown__badge lh-user-dropdown__badge--${user.role}`}>
          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
        </span>
      </div>
    </button>

    <div className="lh-user-dropdown__divider" />

    <ul className="lh-user-dropdown__list" role="none">
      <DropdownItem icon={FaUser}      label="My Profile"    onClick={() => onNavigate("/profile")} />
      <DropdownItem icon={FaBriefcase} label="My Cases"      onClick={() => onNavigate("/cases")} />
      <DropdownItem icon={FaBookOpen}  label="Law Articles"  onClick={() => onNavigate("/articles")} />
      <DropdownItem icon={FaBell}      label="Notifications" onClick={() => onNavigate("/notifications")} />
      <DropdownItem icon={FaCog}       label="Settings"      onClick={() => onNavigate("/settings")} />
      {user.role === "admin" && (
        <>
          <div className="lh-user-dropdown__divider" />
          <DropdownItem
            icon={FaShieldAlt}
            label="Admin Panel"
            onClick={() => onNavigate("/admin")}
            accent
          />
        </>
      )}
    </ul>

    <div className="lh-user-dropdown__divider" />

    <button
      className="lh-user-dropdown__logout"
      onClick={onLogout}
      role="menuitem"
      type="button"
      aria-label="Sign out of your account"
    >
      <FaSignOutAlt aria-hidden="true" /><span>Sign Out</span>
    </button>
  </div>
);

const DropdownItem = ({ icon: Icon, label, onClick, accent = false }) => (
  <li role="none">
    <button
      className={`lh-user-dropdown__item${accent ? " lh-user-dropdown__item--accent" : ""}`}
      onClick={onClick}
      role="menuitem"
      type="button"
    >
      <Icon aria-hidden="true" /><span>{label}</span>
      <FaArrowRight className="lh-user-dropdown__item-arrow" aria-hidden="true" />
    </button>
  </li>
);

// ============================================================================
//  MOBILE MENU
// ============================================================================

const MobileMenu = ({
  id, isOpen, showSearchBar,
  practiceArea, searchLocation,
  onPracticeAreaChange, onLocationChange,
  onSearchSubmit, onClearSearch,
  onNavigate, practiceAreas, cities,
  user, unreadCount, onLogout, onClose,
}) => (
  <div
    id={id}
    className={`lh-mobile-menu${isOpen ? " lh-mobile-menu--open" : ""}`}
    aria-hidden={!isOpen}
  >
    <div className="lh-mobile-menu__header">
      <div className="lh-mobile-menu__brand">
        <FaBalanceScale aria-hidden="true" />
        <span>Lawyers Hub</span>
      </div>
      <button
        className="lh-mobile-menu__close"
        onClick={onClose}
        aria-label="Close navigation menu"
        type="button"
      >
        <FaTimes aria-hidden="true" />
      </button>
    </div>

    <div className="lh-mobile-menu__user">
      <button
        className="lh-mobile-menu__user-avatar-btn"
        onClick={() => onNavigate(user.isAuthenticated ? "/profile" : "/login")}
        type="button"
        aria-label={user.isAuthenticated ? "View profile" : "Sign in"}
      >
        <div className="lh-mobile-menu__user-avatar">
          {user.isAuthenticated && user.avatar
            ? <img src={user.avatar} alt="" width="44" height="44" style={{ borderRadius: "50%", objectFit: "cover" }} />
            : <FaUserCircle aria-hidden="true" />}
        </div>
      </button>
      <div className="lh-mobile-menu__user-info">
        <p className="lh-mobile-menu__user-name">
          {user.isAuthenticated ? user.name : "Welcome, Guest"}
        </p>
        <p className="lh-mobile-menu__user-sub">
          {user.isAuthenticated ? user.email : "Sign in to access all features"}
        </p>
      </div>
      {user.isAuthenticated && unreadCount > 0 && (
        <button
          className="lh-mobile-menu__notif-badge-btn"
          onClick={() => onNavigate("/notifications")}
          type="button"
          aria-label={`${unreadCount} unread notifications`}
        >
          <span className="lh-mobile-menu__notif-badge">{unreadCount}</span>
        </button>
      )}
    </div>

    {showSearchBar && (
      <div className="lh-mobile-menu__search">
        <form
          className="lh-search-form__inner lh-search-form__inner--mobile"
          onSubmit={onSearchSubmit}
          role="search"
          aria-label="Search for lawyers"
        >
          <div className="lh-search-field">
            <FaGavel className="lh-search-field__icon" aria-hidden="true" />
            <label htmlFor="mobile-practice" className="sr-only">Practice Area</label>
            <select
              id="mobile-practice"
              className="lh-search-field__select"
              value={practiceArea}
              onChange={(e) => onPracticeAreaChange(e.target.value)}
            >
              {practiceAreas.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="lh-search-divider" />

          <div className="lh-search-field">
            <FaMapMarkerAlt className="lh-search-field__icon" aria-hidden="true" />
            <label htmlFor="mobile-location" className="sr-only">City</label>
            <select
              id="mobile-location"
              className="lh-search-field__select"
              value={searchLocation}
              onChange={(e) => onLocationChange(e.target.value)}
            >
              {cities.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          {(practiceArea || searchLocation) && (
            <button
              type="button"
              className="lh-search-form__clear"
              onClick={onClearSearch}
              aria-label="Clear search"
            >
              <FaTimes aria-hidden="true" />
            </button>
          )}

          <button
            type="submit"
            className="lh-search-form__submit lh-search-form__submit--mobile"
            disabled={!practiceArea && !searchLocation}
            aria-label="Search for lawyers"
          >
            <FaSearch aria-hidden="true" /><span>Search Lawyers</span>
          </button>
        </form>
      </div>
    )}

    <nav className="lh-mobile-menu__nav" aria-label="Mobile navigation">
      <ul className="lh-mobile-menu__list" role="menu">

        {NAV_LINKS.map(({ to, icon: Icon, label, end }) => (
          <li key={to} role="none">
            <NavLink
              to={to} end={end}
              className={({ isActive }) =>
                `lh-mobile-menu__link${isActive ? " lh-mobile-menu__link--active" : ""}`}
              onClick={() => onNavigate(to)}
              role="menuitem"
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
              <FaArrowRight className="lh-mobile-menu__link-arrow" aria-hidden="true" />
            </NavLink>
          </li>
        ))}

        <li className="lh-mobile-menu__divider" role="separator" />

        {user.isAuthenticated ? (
          <>
            <MobileNavItem to="/profile"       icon={FaUser}      label="My Profile"    onClick={() => onNavigate("/profile")} />
            <MobileNavItem to="/cases"         icon={FaBriefcase} label="My Cases"      onClick={() => onNavigate("/cases")} />
            <MobileNavItem to="/articles"      icon={FaBookOpen}  label="Law Articles"  onClick={() => onNavigate("/articles")} />
            <MobileNavItem to="/notifications" icon={FaBell}      label="Notifications" badge={unreadCount} onClick={() => onNavigate("/notifications")} />
            <MobileNavItem to="/settings"      icon={FaCog}       label="Settings"      onClick={() => onNavigate("/settings")} />
            {user.role === "admin" && (
              <MobileNavItem to="/admin" icon={FaShieldAlt} label="Admin Panel" onClick={() => onNavigate("/admin")} accent />
            )}
            <MobileNavItem to="/contact" icon={FaEnvelope} label="Contact Us" onClick={() => onNavigate("/contact")} />
            <li className="lh-mobile-menu__divider" role="separator" />
            <li role="none">
              <button
                className="lh-mobile-menu__link lh-mobile-menu__link--danger"
                onClick={onLogout}
                role="menuitem"
                type="button"
              >
                <FaSignOutAlt aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </li>
          </>
        ) : (
          <>
            <li role="none">
              <button
                className="lh-mobile-menu__link lh-mobile-menu__link--primary"
                onClick={() => onNavigate("/login")}
                role="menuitem"
                type="button"
              >
                <FaSignInAlt aria-hidden="true" /><span>Sign In</span>
              </button>
            </li>
            <li role="none">
              <button
                className="lh-mobile-menu__link lh-mobile-menu__link--secondary"
                onClick={() => onNavigate("/register")}
                role="menuitem"
                type="button"
              >
                <FaUserPlus aria-hidden="true" /><span>Create Account</span>
              </button>
            </li>
            <li className="lh-mobile-menu__divider" role="separator" />
            <MobileNavItem to="/articles" icon={FaBookOpen}  label="Law Articles" onClick={() => onNavigate("/articles")} />
            <MobileNavItem to="/admin"    icon={FaShieldAlt} label="Admin Access" onClick={() => onNavigate("/admin")} />
            <MobileNavItem to="/contact"  icon={FaEnvelope}  label="Contact Us"   onClick={() => onNavigate("/contact")} />
          </>
        )}

      </ul>
    </nav>

    <div className="lh-mobile-menu__footer">
      © 2025 Lawyers Hub · All rights reserved
    </div>
  </div>
);

const MobileNavItem = ({ to, icon: Icon, label, onClick, accent = false, badge = 0 }) => (
  <li role="none">
    <NavLink
      to={to}
      className={({ isActive }) =>
        `lh-mobile-menu__link${isActive ? " lh-mobile-menu__link--active" : ""}${accent ? " lh-mobile-menu__link--accent" : ""}`}
      onClick={onClick}
      role="menuitem"
    >
      <Icon aria-hidden="true" />
      <span>{label}</span>
      {badge > 0 && (
        <span className="lh-mobile-menu__item-badge" aria-label={`${badge} unread`}>
          {badge}
        </span>
      )}
      <FaArrowRight className="lh-mobile-menu__link-arrow" aria-hidden="true" />
    </NavLink>
  </li>
);

export default NavbarWithSearch;