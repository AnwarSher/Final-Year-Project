// =============================================================================
//  src/pages/LawyerDashboard.jsx
//
//  Route:  <Route path="/lawyer-dashboard" element={<LawyerDashboard />} />
//
//  Shows only when user.role === "lawyer".
//  Non-lawyers are redirected to /home.
//
//  Reuses all CSS tokens from UserProfile.jsx (same design system).
//  Adds one extra block of CSS at the bottom for dashboard-specific styles.
// =============================================================================

import { useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authAPI, lawyerAPI } from "../services/api";
import {
  PanelLawyerOverview,
  LawyerPanelProfile,
  LawyerPanelAvailability,
} from "./LawyerProfileTabs";

/* ─── Re-export so the route file only needs one import ─── */
/* ─── Inline icons ─────────────────────────────────────── */
const S = { width:15, height:15 };
const I = {
  Scale:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M3 9l4-4 5 3 5-3 4 4M3 15l4 4 5-3 5 3 4-4"/></svg>,
  Brief:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  Bell:     p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  User:     p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>,
  Chev:     p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
  Shield:   p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  Clock:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Logout:   p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  Camera:   p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  Eye:      p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>,
  Mail:     p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>,
  Map:      p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>,
};

const ini = n => n.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();

/* ── CSS (extends UserProfile tokens) ── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400&family=IBM+Plex+Sans:wght@300;400;500;600&display=swap');

  :root {
    --bg:         #0e1014;
    --surface:    #161920;
    --surface2:   #1c2028;
    --border:     rgba(255,255,255,0.07);
    --border2:    rgba(255,255,255,0.04);
    --gold:       #c9a84c;
    --gold-light: #e8c97a;
    --gold-dim:   rgba(201,168,76,0.15);
    --gold-glow:  rgba(201,168,76,0.08);
    --text:       #e2ddd6;
    --text-2:     #8a8a96;
    --text-3:     #505060;
    --danger:     #e05555;
    --success:    #4caf82;
    --radius:     14px;
    --radius-sm:  9px;
    --transition: 0.22s cubic-bezier(0.4,0,0.2,1);
  }
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

  /* ── grain ── */
  .ld-root{min-height:100vh;background:var(--bg);font-family:'IBM Plex Sans',sans-serif;color:var(--text);display:flex;flex-direction:column;position:relative}
  .ld-root::before{content:'';position:fixed;inset:0;pointer-events:none;z-index:0;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");opacity:.5}

  /* ── header ── */
  .ld-header{position:relative;z-index:10;height:64px;background:rgba(14,16,20,0.95);border-bottom:1px solid var(--border);backdrop-filter:blur(20px);display:flex;align-items:center;padding:0 40px;gap:16px;flex-shrink:0}
  .ld-logo{display:flex;align-items:center;gap:10px;font-family:'Playfair Display',serif;font-size:17px;color:var(--text);text-decoration:none;letter-spacing:0.3px}
  .ld-logo-mark{width:32px;height:32px;border-radius:8px;background:linear-gradient(135deg,var(--gold),var(--gold-light));display:flex;align-items:center;justify-content:center;color:#0e1014;font-size:15px}
  .ld-sep{width:1px;height:22px;background:var(--border);margin:0 4px}
  .ld-crumb{font-size:13px;color:var(--text-2);display:flex;align-items:center;gap:6px}
  .ld-crumb b{color:var(--text);font-weight:500}
  .ld-back{margin-left:auto;display:flex;align-items:center;gap:7px;padding:7px 16px;border-radius:var(--radius-sm);background:transparent;border:1px solid var(--border);color:var(--text-2);font-family:'IBM Plex Sans',sans-serif;font-size:13px;cursor:pointer;transition:all var(--transition)}
  .ld-back:hover{border-color:rgba(201,168,76,0.5);color:var(--gold-light);background:var(--gold-glow)}

  /* ── hero ── */
  .ld-hero{position:relative;z-index:1;flex-shrink:0;background:linear-gradient(180deg,#12151c 0%,var(--bg) 100%);border-bottom:1px solid var(--border);padding:40px 40px 0;overflow:hidden}
  .ld-hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent 5%,var(--gold) 40%,transparent 95%);opacity:.25}
  .ld-hero-glow{position:absolute;top:-80px;right:-80px;width:380px;height:380px;border-radius:50%;background:radial-gradient(circle,rgba(201,168,76,0.07) 0%,transparent 65%);pointer-events:none}
  .ld-hero-inner{max-width:1200px;margin:0 auto;display:flex;align-items:flex-end;gap:28px;padding-bottom:28px}

  /* ── avatar ── */
  .ld-avatar-wrap{position:relative;flex-shrink:0}
  .ld-avatar{width:96px;height:96px;border-radius:50%;background:linear-gradient(135deg,#2a2340,#1a2a3a);border:3px solid rgba(201,168,76,0.3);overflow:hidden;position:relative;box-shadow:0 0 0 5px rgba(201,168,76,0.05),0 12px 40px rgba(0,0,0,0.5)}
  .ld-avatar img{width:100%;height:100%;object-fit:cover}
  .ld-avatar-initials{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Playfair Display',serif;font-size:34px;font-weight:500;color:var(--gold-light)}
  .ld-status{position:absolute;bottom:4px;right:4px;width:14px;height:14px;border-radius:50%;border:2px solid var(--bg);box-shadow:0 0 8px rgba(201,168,76,0.5)}
  .ld-status--pending{background:var(--gold)}
  .ld-status--verified{background:var(--success)}
  .ld-status--rejected{background:var(--danger)}

  /* ── hero info ── */
  .ld-hero-info{flex:1;padding-bottom:6px}
  .ld-hero-badge{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:20px;font-size:10px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:10px}
  .ld-hero-badge--pending{background:var(--gold-dim);border:1px solid rgba(201,168,76,0.2);color:var(--gold)}
  .ld-hero-badge--verified{background:rgba(76,175,130,0.1);border:1px solid rgba(76,175,130,0.25);color:var(--success)}
  .ld-hero-badge--rejected{background:rgba(224,85,85,0.1);border:1px solid rgba(224,85,85,0.25);color:var(--danger)}
  .ld-hero-name{font-family:'Playfair Display',serif;font-size:32px;font-weight:500;color:var(--text);line-height:1.15;margin-bottom:8px;letter-spacing:-.3px}
  .ld-hero-meta{display:flex;align-items:center;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--text-2)}
  .ld-hero-meta-item{display:flex;align-items:center;gap:5px}
  .ld-hero-meta-dot{width:3px;height:3px;border-radius:50%;background:var(--text-3)}

  /* ── layout ── */
  .ld-layout{flex:1;position:relative;z-index:1;max-width:1200px;width:100%;margin:0 auto;padding:32px 40px 60px;display:grid;grid-template-columns:220px 1fr;gap:24px;align-items:start}
  .ld-sidebar{position:sticky;top:24px;background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden}
  .ld-sb-section{padding:8px}
  .ld-sb-label{font-size:9px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:var(--text-3);padding:10px 12px 6px}
  .ld-sb-btn{width:100%;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:var(--radius-sm);border:none;background:transparent;color:var(--text-2);font-family:'IBM Plex Sans',sans-serif;font-size:13px;cursor:pointer;transition:all var(--transition);text-align:left;position:relative}
  .ld-sb-btn:hover{background:rgba(255,255,255,0.04);color:var(--text)}
  .ld-sb-btn.on{background:var(--gold-dim);color:var(--gold-light)}
  .ld-sb-btn.on::before{content:'';position:absolute;left:0;top:22%;bottom:22%;width:2px;border-radius:0 2px 2px 0;background:var(--gold)}
  .ld-sb-ico{width:16px;flex-shrink:0}
  .ld-sb-divider{height:1px;background:var(--border);margin:4px 12px}
  .ld-sb-btn.danger{color:rgba(224,85,85,.5)}
  .ld-sb-btn.danger:hover{background:rgba(224,85,85,.07);color:var(--danger)}

  /* ── panel (shared with UserProfile) ── */
  .up-panel{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;animation:slideIn 0.28s cubic-bezier(0.4,0,0.2,1) both}
  @keyframes slideIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
  .up-panel-hdr{padding:28px 32px 22px;border-bottom:1px solid var(--border2);position:relative}
  .up-panel-hdr::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--gold) 0%,rgba(201,168,76,0.15) 50%,transparent 100%)}
  .up-eyebrow{font-size:9px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:var(--gold);display:block;margin-bottom:6px}
  .up-panel-title{font-family:'Playfair Display',serif;font-size:22px;font-weight:400;color:var(--text);margin-bottom:4px;letter-spacing:-.2px}
  .up-panel-sub{font-size:13px;color:var(--text-2);line-height:1.6}
  .up-panel-body{padding:28px 32px}
  .up-sep{display:flex;align-items:center;gap:12px;margin:28px 0 20px}
  .up-sep:first-child{margin-top:0}
  .up-sep-lbl{font-size:9px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase;color:var(--text-3);white-space:nowrap}
  .up-sep-line{flex:1;height:1px;background:var(--border)}
  .up-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:16px}
  .up-field{display:flex;flex-direction:column;gap:6px}
  .up-f-label{font-size:11px;font-weight:500;letter-spacing:0.6px;text-transform:uppercase;color:var(--text-2)}
  .up-f-wrap{position:relative}
  .up-f-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--text-3);pointer-events:none;display:flex;align-items:center}
  .up-input{width:100%;height:44px;padding:0 14px 0 42px;background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text);font-family:'IBM Plex Sans',sans-serif;font-size:14px;font-weight:300;outline:none;transition:all var(--transition)}
  .up-input-plain{padding-left:14px}
  .up-input::placeholder{color:var(--text-3)}
  .up-input:focus{border-color:rgba(201,168,76,0.5);background:rgba(201,168,76,0.04);box-shadow:0 0 0 3px rgba(201,168,76,0.08)}
  .up-input.err{border-color:rgba(224,85,85,0.5)}
  .up-textarea{width:100%;padding:12px 14px;background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text);font-family:'IBM Plex Sans',sans-serif;font-size:14px;font-weight:300;outline:none;resize:vertical;min-height:110px;line-height:1.65;transition:all var(--transition)}
  .up-textarea:focus{border-color:rgba(201,168,76,0.5);background:rgba(201,168,76,0.04);box-shadow:0 0 0 3px rgba(201,168,76,0.08)}
  .up-select{width:100%;height:44px;padding:0 14px 0 42px;background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius-sm);color:var(--text);font-family:'IBM Plex Sans',sans-serif;font-size:14px;font-weight:300;outline:none;appearance:none;cursor:pointer;transition:all var(--transition)}
  .up-select:focus{border-color:rgba(201,168,76,0.5);box-shadow:0 0 0 3px rgba(201,168,76,0.08)}
  .up-select option{background:#1c2028}
  .up-f-err{font-size:11px;color:var(--danger);margin-top:2px}
  .up-actions{display:flex;gap:10px;justify-content:flex-end;padding:18px 32px 24px;border-top:1px solid var(--border2)}
  .up-btn{display:inline-flex;align-items:center;gap:7px;padding:10px 22px;border-radius:var(--radius-sm);font-family:'IBM Plex Sans',sans-serif;font-size:13px;font-weight:500;cursor:pointer;transition:all var(--transition);letter-spacing:.1px}
  .up-btn-primary{background:linear-gradient(135deg,var(--gold) 0%,var(--gold-light) 100%);border:none;color:#0e1014;box-shadow:0 4px 16px rgba(201,168,76,0.22)}
  .up-btn-primary:hover{transform:translateY(-1px);box-shadow:0 8px 24px rgba(201,168,76,0.35)}
  .up-btn-ghost{background:transparent;border:1px solid var(--border);color:var(--text-2)}
  .up-btn-ghost:hover{border-color:rgba(255,255,255,0.15);color:var(--text);background:rgba(255,255,255,0.04)}
  .up-btn-danger{background:rgba(224,85,85,0.1);border:1px solid rgba(224,85,85,0.25);color:var(--danger)}
  .up-btn:disabled{opacity:.45;cursor:not-allowed;transform:none!important;box-shadow:none!important}
  .up-spinner{width:12px;height:12px;border-radius:50%;border:2px solid rgba(14,16,20,0.3);border-top-color:#0e1014;animation:spin 0.65s linear infinite;display:inline-block}
  @keyframes spin{to{transform:rotate(360deg)}}
  .up-info-table{display:flex;flex-direction:column;gap:2px}
  .up-info-row{display:flex;align-items:center;justify-content:space-between;padding:11px 16px;border-radius:8px;transition:background var(--transition)}
  .up-info-row:hover{background:rgba(255,255,255,0.025)}
  .up-info-key{font-size:12px;color:var(--text-2)}
  .up-info-val{font-size:13px;color:var(--text)}
  .up-toggle-row{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-radius:var(--radius-sm);transition:background var(--transition)}
  .up-toggle-row:hover{background:rgba(255,255,255,0.02)}
  .up-tgl-info{flex:1;padding-right:24px}
  .up-tgl-lbl{font-size:13px;color:var(--text);margin-bottom:2px}
  .up-tgl-sub{font-size:11px;color:var(--text-2)}
  .up-track{width:40px;height:22px;border-radius:11px;flex-shrink:0;cursor:pointer;background:rgba(255,255,255,0.08);border:1px solid var(--border);position:relative;transition:all var(--transition)}
  .up-track.on{background:linear-gradient(135deg,#9a7a30,var(--gold));border-color:transparent;box-shadow:0 0 12px rgba(201,168,76,0.22)}
  .up-thumb{position:absolute;width:16px;height:16px;border-radius:50%;background:#fff;top:2px;left:2px;transition:transform var(--transition);box-shadow:0 1px 4px rgba(0,0,0,0.4);pointer-events:none}
  .up-track.on .up-thumb{transform:translateX(18px)}

  /* ── toast ── */
  .ld-toast{position:fixed;bottom:32px;right:32px;z-index:9999;padding:13px 20px;border-radius:var(--radius-sm);display:flex;align-items:center;gap:10px;font-size:13px;backdrop-filter:blur(20px);animation:toastUp 0.28s cubic-bezier(0.4,0,0.2,1);box-shadow:0 12px 40px rgba(0,0,0,0.5)}
  .ld-toast.ok{background:rgba(76,175,130,0.14);border:1px solid rgba(76,175,130,0.28);color:#6ed4a4}
  .ld-toast.err{background:rgba(224,85,85,0.14);border:1px solid rgba(224,85,85,0.28);color:#f08080}
  @keyframes toastUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}

  /* ── responsive ── */
  @media(max-width:860px){
    .ld-layout{grid-template-columns:1fr;padding:20px 20px 48px}
    .ld-sidebar{position:static;display:flex;flex-direction:row;flex-wrap:wrap;padding:10px}
    .ld-sb-section{display:contents}
    .ld-sb-label{display:none}
    .ld-sb-btn{flex:none;padding:8px 14px;font-size:12px}
    .ld-sb-btn.on::before{display:none}
    .ld-sb-divider{display:none}
    .ld-hero{padding:28px 20px 0}
    .ld-hero-inner{flex-direction:column;align-items:flex-start;gap:20px}
    .ld-header{padding:0 20px}
    .up-grid-2{grid-template-columns:1fr}
    .up-panel-hdr,.up-panel-body,.up-actions{padding-left:20px;padding-right:20px}
  }
  @media(max-width:480px){
    .ld-hero-name{font-size:24px}
  }
`;

const TABS = [
  { id:"overview",      Icon:I.Brief,  label:"My Profile"       },
  { id:"professional",  Icon:I.Scale,  label:"Professional Info" },
  { id:"availability",  Icon:I.Clock,  label:"Availability"      },
];

export default function LawyerDashboard() {
  const navigate = useNavigate();
  const { user, updateUser, logout: contextLogout } = useAuth();
  const [tab,    setTab]    = useState("overview");
  const [saving, setSaving] = useState(false);
  const [toast,  setToast]  = useState(null);

  const [lawyerProfileId, setLawyerProfileId] = useState(null);

  useEffect(() => {
    if (user && user.role !== "lawyer") navigate("/home", { replace:true });
  }, [user, navigate]);

  useEffect(() => {
    const loadLawyerProfile = async () => {
      if (!user?.isAuthenticated || user.role !== "lawyer") return;
      try {
        const res = await lawyerAPI.getMe();
        const profile = res.data;
        setLawyerProfileId(profile._id);
        updateUser({
          lawyerStatus: profile.status,
          area: profile.area,
          exp: profile.exp,
          fee: profile.fee,
          bio: profile.bio,
          city: profile.city,
          cases: profile.cases,
          rating: profile.rating,
          reviews: profile.cases,
        });
      } catch (_) {}
    };
    loadLawyerProfile();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id]);

  const flash = useCallback((msg, type="ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const save = useCallback(async patch => {
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(patch);
      updateUser({ ...res.data, ...patch });
      flash("Changes saved successfully");
    } catch (err) {
      flash(err.message || "Failed to save changes", "err");
    } finally {
      setSaving(false);
    }
  }, [flash, updateUser]);

  if (!user) return null;

  const full   = `${user.firstName} ${user.lastName}`;
  const status = user.lawyerStatus || "pending";

  const badgeLabel = {
    pending:  "⏳ Pending Verification",
    verified: "✓ Verified Lawyer",
    rejected: "✕ Profile Rejected",
  }[status] ?? "Lawyer";

  return (
    <>
      <style>{CSS}</style>
      <div className="ld-root">

        {/* Header */}
        <header className="ld-header">
          <a className="ld-logo" href="/">
            <div className="ld-logo-mark"><I.Scale width={15} height={15}/></div>
            Lawyers Hub
          </a>
          <div className="ld-sep"/>
          <div className="ld-crumb">Lawyer Dashboard / <b>My Profile</b></div>
          <button className="ld-back" onClick={() => navigate(-1)}>
            <I.Chev width={13} height={13}/> Back
          </button>
        </header>

        {/* Hero */}
        <div className="ld-hero">
          <div className="ld-hero-glow"/>
          <div className="ld-hero-inner">
            <div className="ld-avatar-wrap">
              <div className="ld-avatar">
                {user.photo || user.avatar
                  ? <img src={user.photo || user.avatar} alt={full}/>
                  : <div className="ld-avatar-initials">{ini(full)}</div>}
              </div>
              <div className={`ld-status ld-status--${status}`}/>
            </div>

            <div className="ld-hero-info">
              <div className={`ld-hero-badge ld-hero-badge--${status}`}>
                <I.Shield width={9} height={9}/> {badgeLabel}
              </div>
              <div className="ld-hero-name">{full}</div>
              <div className="ld-hero-meta">
                <div className="ld-hero-meta-item"><I.Scale width={11} height={11}/>{user.area || "Practice area not set"}</div>
                <div className="ld-hero-meta-dot"/>
                <div className="ld-hero-meta-item"><I.Map width={11} height={11}/>{user.city || "—"}</div>
                <div className="ld-hero-meta-dot"/>
                <div className="ld-hero-meta-item"><I.Mail width={11} height={11}/>{user.email}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Layout */}
        <div className="ld-layout">
          <aside className="ld-sidebar">
            <div className="ld-sb-section">
              <div className="ld-sb-label">My Profile</div>
              {TABS.map(({ id, Icon, label }) => (
                <button key={id} className={`ld-sb-btn ${tab===id?"on":""}`} onClick={() => setTab(id)}>
                  <span className="ld-sb-ico"><Icon {...S}/></span>{label}
                </button>
              ))}
            </div>
            <div className="ld-sb-divider"/>
            <div className="ld-sb-section">
              <button className="ld-sb-btn" onClick={() => navigate("/profile")}>
                <span className="ld-sb-ico"><I.User {...S}/></span>Account Settings
              </button>
              <button
                className="ld-sb-btn"
                onClick={() => lawyerProfileId && navigate(`/lawyer/${lawyerProfileId}`)}
                disabled={!lawyerProfileId || status !== "verified"}
                title={status !== "verified" ? "Available after admin approval" : "View your public profile"}
              >
                <span className="ld-sb-ico"><I.Eye {...S}/></span>View Public Profile
              </button>
              <button className="ld-sb-btn danger" onClick={() => { contextLogout(); navigate("/"); }}>
                <span className="ld-sb-ico"><I.Logout {...S}/></span>Sign Out
              </button>
            </div>
          </aside>

          <div key={tab}>
            {tab==="overview"     && <PanelLawyerOverview     user={user}/>}
            {tab==="professional" && <LawyerPanelProfile      user={user} onSave={save} saving={saving}/>}
            {tab==="availability" && <LawyerPanelAvailability user={user} onSave={save} saving={saving}/>}
          </div>
        </div>

        {toast && <div className={`ld-toast ${toast.type}`}>{toast.type==="ok"?"✓":"✕"} {toast.msg}</div>}
      </div>
    </>
  );
}