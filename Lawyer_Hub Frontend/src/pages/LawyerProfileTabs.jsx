// =============================================================================
//  LawyerProfileTabs.jsx
//
//  Drop-in lawyer-specific panels for UserProfile.jsx.
//
//  USAGE inside UserProfile.jsx:
//  ─────────────────────────────
//  1. Import at top:
//       import { LawyerPanelProfile, LawyerPanelAvailability, PanelLawyerOverview }
//              from "./LawyerProfileTabs";
//
//  2. Add these entries to the TABS array (only when user.role === "lawyer"):
//       { id:"lp-overview",      Icon:I.Brief,    label:"My Lawyer Profile" },
//       { id:"lp-professional",  Icon:I.Scale,    label:"Professional Info"  },
//       { id:"lp-availability",  Icon:I.Bell,     label:"Availability"       },
//
//  3. Add to the panel switch block:
//       {tab==="lp-overview"     && <PanelLawyerOverview     user={user} />}
//       {tab==="lp-professional" && <LawyerPanelProfile      user={user} onSave={save} saving={saving}/>}
//       {tab==="lp-availability" && <LawyerPanelAvailability user={user} onSave={save} saving={saving}/>}
// =============================================================================

import { useState } from "react";

/* ── Reuse the same design tokens as UserProfile ── */
const PRACTICE_AREAS = [
  "Criminal Defense","Family & Divorce","Corporate Law","Immigration",
  "Real Estate","Civil Litigation","IP Law","Personal Injury",
  "Tax Law","Banking Law","Environmental Law","Labor Law",
  "Constitutional Law","Administrative Law","Contract Law",
  "Commercial Litigation","Securities Litigation","Patent Law",
  "Trademark Law","Technology Law",
];

const CITIES = [
  "Islamabad","Karachi","Lahore","Peshawar","Quetta",
  "Multan","Faisalabad","Rawalpindi","Gujranwala","Sialkot",
];

const S = { width:15, height:15 };

/* ── Inline icons (matching UserProfile style) ── */
const I = {
  Check:  p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Scale:  p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M3 9l4-4 5 3 5-3 4 4M3 15l4 4 5-3 5 3 4-4"/></svg>,
  Brief:  p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  Star:   p=><svg {...p} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
  Clock:  p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  Dollar: p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  Map:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>,
  Globe:  p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  Shield: p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
};

/* ── Shared field used by all panels ── */
function Field({ label, Icon, type="text", value, onChange, placeholder, disabled, error, suffix, plain, children }) {
  return (
    <div className="up-field">
      {label && <label className="up-f-label">{label}</label>}
      {children ?? (
        <div className="up-f-wrap">
          {Icon && !plain && <span className="up-f-icon"><Icon {...S}/></span>}
          <input
            className={`up-input ${plain?"up-input-plain":""} ${error?"err":""}`}
            type={type} value={value} placeholder={placeholder} disabled={disabled}
            onChange={e=>onChange(e.target.value)}
          />
          {suffix}
        </div>
      )}
      {error && <span className="up-f-err">{error}</span>}
    </div>
  );
}

function Sep({ label }) {
  return (
    <div className="up-sep">
      <span className="up-sep-lbl">{label}</span>
      <div className="up-sep-line"/>
    </div>
  );
}

/* ── Status pill shown at top of lawyer overview ── */
function VerificationBadge({ status }) {
  const cfg = {
    pending:  { bg:"rgba(201,168,76,0.12)",  border:"rgba(201,168,76,0.3)",  color:"#c9a84c", label:"⏳ Pending Verification",  sub:"Your profile is under admin review. Once approved, you will appear on the home page and search results." },
    verified: { bg:"rgba(76,175,130,0.10)",  border:"rgba(76,175,130,0.25)", color:"#4caf82", label:"✓ Verified Lawyer",         sub:"Your profile is verified and fully live on the platform."       },
    rejected: { bg:"rgba(224,85,85,0.10)",   border:"rgba(224,85,85,0.25)",  color:"#e05555", label:"✕ Profile Rejected",        sub:"Contact support or update your information and resubmit."       },
  }[status] ?? { bg:"rgba(255,255,255,0.04)", border:"rgba(255,255,255,0.08)", color:"#8a8a96", label:"Unverified", sub:"" };

  return (
    <div style={{ padding:"16px 20px", borderRadius:10, background:cfg.bg, border:`1px solid ${cfg.border}`, marginBottom:24 }}>
      <div style={{ fontFamily:"'IBM Plex Sans',sans-serif", fontSize:13, fontWeight:600, color:cfg.color, marginBottom:4 }}>{cfg.label}</div>
      <div style={{ fontFamily:"'IBM Plex Sans',sans-serif", fontSize:12, color:"var(--text-2)", lineHeight:1.6 }}>{cfg.sub}</div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PANEL 1 — Lawyer Overview (read-only summary + verification status)
───────────────────────────────────────────────────────────────────────────── */
export function PanelLawyerOverview({ user }) {
  const rows = [
    ["Verification Status", user.lawyerStatus || "pending"],
    ["Practice Area",       user.area          || "—"],
    ["Experience",          user.exp ? `${user.exp} years` : "—"],
    ["Consultation Fee",    user.fee ? `PKR ${Number(user.fee).toLocaleString()}` : "—"],
    ["City",                user.city          || "—"],
    ["Cases Handled",       user.cases         ?? "—"],
    ["Rating",              user.rating        ? `${user.rating} / 5` : "—"],
  ];

  return (
    <div className="up-panel">
      <div className="up-panel-hdr">
        <span className="up-eyebrow">Lawyer Dashboard</span>
        <div className="up-panel-title">My Profile Overview</div>
        <div className="up-panel-sub">Your public lawyer profile as clients see it</div>
      </div>
      <div className="up-panel-body">

        <VerificationBadge status={user.lawyerStatus || "pending"} />

        {/* mini stat strip */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:28 }}>
          {[
            [user.cases ?? 0,     "Cases"],
            [user.rating ?? "—",  "Rating"],
            [user.reviews ?? 0,   "Reviews"],
          ].map(([v,l])=>(
            <div key={l} style={{ padding:"16px", borderRadius:10, background:"var(--surface2)", border:"1px solid var(--border)", textAlign:"center" }}>
              <div style={{ fontFamily:"'Playfair Display',serif", fontSize:28, color:"var(--gold-light)", lineHeight:1 }}>{v}</div>
              <div style={{ fontFamily:"'IBM Plex Sans',sans-serif", fontSize:10, color:"var(--text-2)", marginTop:5, letterSpacing:"0.4px" }}>{l}</div>
            </div>
          ))}
        </div>

        <Sep label="Profile Details"/>
        <div className="up-info-table">
          {rows.map(([k,v])=>(
            <div className="up-info-row" key={k}>
              <span className="up-info-key">{k}</span>
              <span className="up-info-val" style={k==="Verification Status"?{ color: v==="verified"?"var(--success)": v==="rejected"?"var(--danger)":"var(--gold)", fontWeight:500 }:{}}>{v}</span>
            </div>
          ))}
        </div>

        {user.bio && (
          <>
            <Sep label="Bio"/>
            <p style={{ fontFamily:"'IBM Plex Sans',sans-serif", fontSize:13, color:"var(--text-2)", lineHeight:1.75, margin:0 }}>{user.bio}</p>
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PANEL 2 — Professional Info (editable: area, exp, fee, bio, city, photo)
───────────────────────────────────────────────────────────────────────────── */
export function LawyerPanelProfile({ user, onSave, saving }) {
  const [f, setF] = useState({
    area:     user.area     || "",
    exp:      user.exp      || "",
    fee:      user.fee      || "",
    bio:      user.bio      || "",
    city:     user.city     || "",
    photo:    user.photo    || user.avatar || "",
    phone:    user.phone    || "",
    website:  user.website  || "",
  });
  const [errs, setErrs] = useState({});
  const set = k => v => setF(p => ({...p, [k]:v}));

  const validate = () => {
    const e = {};
    if (!f.area)           e.area = "Please select a practice area";
    if (!f.exp || isNaN(f.exp) || f.exp < 0) e.exp = "Enter valid years of experience";
    if (f.fee && isNaN(f.fee)) e.fee = "Enter a valid fee amount";
    setErrs(e);
    return !Object.keys(e).length;
  };

  const discard = () => setF({
    area:f.area, exp:user.exp||"", fee:user.fee||"",
    bio:user.bio||"", city:user.city||"", photo:user.photo||user.avatar||"",
    phone:user.phone||"", website:user.website||"",
  });

  return (
    <div className="up-panel">
      <div className="up-panel-hdr">
        <span className="up-eyebrow">Lawyer Profile</span>
        <div className="up-panel-title">Professional Information</div>
        <div className="up-panel-sub">This information appears on your public lawyer card</div>
      </div>
      <div className="up-panel-body">

        <Sep label="Practice & Experience"/>
        <div className="up-grid-2">
          {/* Practice area */}
          <div className="up-field">
            <label className="up-f-label">Practice Area *</label>
            <div className="up-f-wrap">
              <span className="up-f-icon"><I.Scale {...S}/></span>
              <select className={`up-select ${errs.area?"err":""}`} value={f.area} onChange={e=>set("area")(e.target.value)}>
                <option value="">— Select area —</option>
                {PRACTICE_AREAS.map(a=><option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            {errs.area && <span className="up-f-err">{errs.area}</span>}
          </div>

          {/* City */}
          <div className="up-field">
            <label className="up-f-label">City</label>
            <div className="up-f-wrap">
              <span className="up-f-icon"><I.Map {...S}/></span>
              <select className="up-select" value={f.city} onChange={e=>set("city")(e.target.value)}>
                <option value="">— Select city —</option>
                {CITIES.map(c=><option key={c} value={c.toLowerCase()}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="up-grid-2" style={{marginTop:16}}>
          <Field label="Years of Experience *" Icon={I.Clock} type="number"
            value={f.exp} onChange={set("exp")} placeholder="e.g. 5" error={errs.exp}/>
          <Field label="Consultation Fee (PKR)" Icon={I.Dollar} type="number"
            value={f.fee} onChange={set("fee")} placeholder="e.g. 5000" error={errs.fee}/>
        </div>

        <Sep label="Contact & Online Presence"/>
        <div className="up-grid-2">
          <Field label="Phone Number" Icon={I.Globe} value={f.phone} onChange={set("phone")} placeholder="+92 300 000 0000"/>
          <Field label="Website / LinkedIn" Icon={I.Globe} value={f.website} onChange={set("website")} placeholder="https://linkedin.com/in/…"/>
        </div>

        <Sep label="Profile Photo"/>
        <Field label="Photo URL" Icon={I.Globe} value={f.photo} onChange={set("photo")} placeholder="https://example.com/photo.jpg"/>
        {f.photo && (
          <div style={{ display:"flex", alignItems:"center", gap:14, marginTop:12, padding:"12px 14px", background:"var(--surface2)", border:"1px solid var(--border)", borderRadius:9 }}>
            <img src={f.photo} alt="preview" onError={e=>e.target.style.display="none"}
              style={{ width:52, height:52, borderRadius:"50%", objectFit:"cover", border:"2px solid rgba(201,168,76,0.3)", flexShrink:0 }}/>
            <div>
              <div style={{ fontFamily:"'IBM Plex Sans',sans-serif", fontSize:13, color:"var(--text)", fontWeight:500 }}>Photo preview</div>
              <div style={{ fontFamily:"'IBM Plex Sans',sans-serif", fontSize:11, color:"var(--text-2)" }}>This will appear on your public lawyer card</div>
            </div>
          </div>
        )}

        <Sep label="Bio"/>
        <div className="up-field">
          <label className="up-f-label">About You</label>
          <textarea className="up-textarea" value={f.bio}
            onChange={e=>set("bio")(e.target.value)}
            placeholder="Describe your expertise, notable cases, and approach…" rows={5}/>
          <div style={{ display:"flex", justifyContent:"flex-end", marginTop:4 }}>
            <span style={{ fontFamily:"'IBM Plex Sans',sans-serif", fontSize:10, color:"var(--text-3)" }}>{f.bio.length}/500 chars</span>
          </div>
        </div>
      </div>
      <div className="up-actions">
        <button className="up-btn up-btn-ghost" onClick={discard}>Discard</button>
        <button className="up-btn up-btn-primary" disabled={saving}
          onClick={()=>{ if(validate()) onSave({ area:f.area, exp:+f.exp, fee:+f.fee||0, bio:f.bio, city:f.city, photo:f.photo, phone:f.phone, website:f.website }); }}>
          {saving
            ? <><span className="up-spinner"/>Saving…</>
            : <><I.Check {...S}/>Save Professional Info</>}
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PANEL 3 — Availability (days, hours, consultation types)
───────────────────────────────────────────────────────────────────────────── */
const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const CONSULT_TYPES = [
  { key:"inPerson",   label:"In-Person",  sub:"Meet at your office or courthouse" },
  { key:"video",      label:"Video Call", sub:"Zoom, Google Meet, Teams"           },
  { key:"phone",      label:"Phone Call", sub:"Direct phone consultation"          },
  { key:"chat",       label:"Online Chat",sub:"Via the Lawyers Hub messaging system"},
];

export function LawyerPanelAvailability({ user, onSave, saving }) {
  const avail = user.availability || {};
  const [days,  setDays]  = useState(avail.days  || ["Monday","Tuesday","Wednesday","Thursday","Friday"]);
  const [start, setStart] = useState(avail.start || "09:00");
  const [end,   setEnd]   = useState(avail.end   || "17:00");
  const [types, setTypes] = useState(avail.types || { inPerson:true, video:true, phone:true, chat:false });
  const [note,  setNote]  = useState(avail.note  || "");

  const toggleDay  = d  => setDays(p => p.includes(d) ? p.filter(x=>x!==d) : [...p, d]);
  const toggleType = k  => setTypes(p => ({...p, [k]:!p[k]}));

  return (
    <div className="up-panel">
      <div className="up-panel-hdr">
        <span className="up-eyebrow">Availability</span>
        <div className="up-panel-title">Schedule & Consultation Types</div>
        <div className="up-panel-sub">Let clients know when and how they can reach you</div>
      </div>
      <div className="up-panel-body">

        <Sep label="Available Days"/>
        <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:8 }}>
          {DAYS.map(d=>{
            const on = days.includes(d);
            return (
              <button key={d} type="button" onClick={()=>toggleDay(d)}
                style={{ padding:"8px 16px", borderRadius:20, fontFamily:"'IBM Plex Sans',sans-serif", fontSize:12,
                  fontWeight:500, cursor:"pointer", transition:"all 0.2s",
                  background: on ? "var(--gold-dim)" : "var(--surface2)",
                  border: on ? "1px solid rgba(201,168,76,0.5)" : "1px solid var(--border)",
                  color: on ? "var(--gold-light)" : "var(--text-2)" }}>
                {d.slice(0,3)}
              </button>
            );
          })}
        </div>

        <Sep label="Working Hours"/>
        <div className="up-grid-2">
          <div className="up-field">
            <label className="up-f-label">From</label>
            <div className="up-f-wrap">
              <span className="up-f-icon"><I.Clock {...S}/></span>
              <input className="up-input" type="time" value={start} onChange={e=>setStart(e.target.value)}/>
            </div>
          </div>
          <div className="up-field">
            <label className="up-f-label">To</label>
            <div className="up-f-wrap">
              <span className="up-f-icon"><I.Clock {...S}/></span>
              <input className="up-input" type="time" value={end} onChange={e=>setEnd(e.target.value)}/>
            </div>
          </div>
        </div>

        <Sep label="Consultation Types"/>
        {CONSULT_TYPES.map(({key,label,sub})=>(
          <div className="up-toggle-row" key={key}>
            <div className="up-tgl-info">
              <div className="up-tgl-lbl">{label}</div>
              <div className="up-tgl-sub">{sub}</div>
            </div>
            <div className={`up-track ${types[key]?"on":""}`} onClick={()=>toggleType(key)}>
              <div className="up-thumb"/>
            </div>
          </div>
        ))}

        <Sep label="Availability Note"/>
        <div className="up-field">
          <label className="up-f-label">Note to Clients (optional)</label>
          <textarea className="up-textarea" value={note}
            onChange={e=>setNote(e.target.value)}
            placeholder="e.g. Currently accepting new cases. Response time: within 24 hours."
            rows={3}/>
        </div>

      </div>
      <div className="up-actions">
        <button className="up-btn up-btn-primary" disabled={saving}
          onClick={()=>onSave({ availability:{ days, start, end, types, note } })}>
          {saving
            ? <><span className="up-spinner"/>Saving…</>
            : <><I.Check {...S}/>Save Availability</>}
        </button>
      </div>
    </div>
  );
}