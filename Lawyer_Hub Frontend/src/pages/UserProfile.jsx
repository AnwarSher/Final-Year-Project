/* eslint-disable no-unused-vars */
// src/pages/UserProfile.jsx
// Route: <Route path="/profile" element={<UserProfile />} />

import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";

/* ═══════════════════════════════════════════════════════════════════════
   DESIGN SYSTEM
   ─ Playfair Display (authoritative serif) + IBM Plex Sans (technical)
   ─ Deep charcoal base, slate panels, antique-gold accents
   ─ Premium legal / financial SaaS aesthetic
════════════════════════════════════════════════════════════════════════ */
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

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .up-root {
    min-height: 100vh;
    background: var(--bg);
    font-family: 'IBM Plex Sans', sans-serif;
    color: var(--text);
    display: flex;
    flex-direction: column;
    position: relative;
  }

  /* Subtle grain */
  .up-root::before {
    content: '';
    position: fixed; inset: 0; pointer-events: none; z-index: 0;
    background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.03'/%3E%3C/svg%3E");
    opacity: 0.5;
  }

  /* ── HEADER ──────────────────────────────────────────────────────── */
  .up-header {
    position: relative; z-index: 10;
    height: 64px;
    background: rgba(14,16,20,0.95);
    border-bottom: 1px solid var(--border);
    backdrop-filter: blur(20px);
    display: flex; align-items: center;
    padding: 0 40px; gap: 16px; flex-shrink: 0;
  }
  .up-header-logo {
    display: flex; align-items: center; gap: 10px;
    font-family: 'Playfair Display', serif;
    font-size: 17px; color: var(--text);
    text-decoration: none; letter-spacing: 0.3px;
  }
  .up-header-logo-mark {
    width: 32px; height: 32px; border-radius: 8px;
    background: linear-gradient(135deg, var(--gold), var(--gold-light));
    display: flex; align-items: center; justify-content: center;
    color: #0e1014; font-size: 15px;
  }
  .up-header-sep { width: 1px; height: 22px; background: var(--border); margin: 0 4px; }
  .up-header-crumb {
    font-size: 13px; color: var(--text-2);
    display: flex; align-items: center; gap: 6px;
  }
  .up-header-crumb b { color: var(--text); font-weight: 500; }
  .up-header-back {
    margin-left: auto;
    display: flex; align-items: center; gap: 7px;
    padding: 7px 16px; border-radius: var(--radius-sm);
    background: transparent; border: 1px solid var(--border);
    color: var(--text-2); font-family: 'IBM Plex Sans', sans-serif;
    font-size: 13px; cursor: pointer; transition: all var(--transition);
  }
  .up-header-back:hover {
    border-color: rgba(201,168,76,0.5); color: var(--gold-light);
    background: var(--gold-glow);
  }

  /* ── HERO ────────────────────────────────────────────────────────── */
  .up-hero {
    position: relative; z-index: 1; flex-shrink: 0;
    background: linear-gradient(180deg, #12151c 0%, var(--bg) 100%);
    border-bottom: 1px solid var(--border);
    padding: 40px 40px 0; overflow: hidden;
  }
  .up-hero::after {
    content: '';
    position: absolute; bottom: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, transparent 5%, var(--gold) 40%, transparent 95%);
    opacity: 0.25;
  }
  .up-hero-glow {
    position: absolute; top: -80px; right: -80px;
    width: 380px; height: 380px; border-radius: 50%;
    background: radial-gradient(circle, rgba(201,168,76,0.07) 0%, transparent 65%);
    pointer-events: none;
  }
  .up-hero-inner {
    max-width: 1200px; margin: 0 auto;
    display: flex; align-items: flex-end; gap: 28px;
    padding-bottom: 28px;
  }

  /* Avatar */
  .up-avatar-wrap { position: relative; flex-shrink: 0; }
  .up-avatar {
    width: 96px; height: 96px; border-radius: 50%;
    background: linear-gradient(135deg, #2a2340, #1a2a3a);
    border: 3px solid rgba(201,168,76,0.3);
    overflow: hidden; position: relative; cursor: pointer;
    box-shadow: 0 0 0 5px rgba(201,168,76,0.05), 0 12px 40px rgba(0,0,0,0.5);
    transition: border-color var(--transition), box-shadow var(--transition);
  }
  .up-avatar:hover {
    border-color: var(--gold);
    box-shadow: 0 0 0 5px rgba(201,168,76,0.1), 0 12px 40px rgba(0,0,0,0.5);
  }
  .up-avatar img { width: 100%; height: 100%; object-fit: cover; }
  .up-avatar-initials {
    position: absolute; inset: 0;
    display: flex; align-items: center; justify-content: center;
    font-family: 'Playfair Display', serif;
    font-size: 34px; font-weight: 500; color: var(--gold-light);
  }
  .up-avatar-overlay {
    position: absolute; inset: 0; border-radius: 50%;
    background: rgba(0,0,0,0.6);
    display: flex; align-items: center; justify-content: center;
    flex-direction: column; gap: 3px;
    opacity: 0; transition: opacity var(--transition);
    font-size: 11px; color: #fff; font-weight: 500;
  }
  .up-avatar:hover .up-avatar-overlay { opacity: 1; }
  .up-status-dot {
    position: absolute; bottom: 4px; right: 4px;
    width: 14px; height: 14px; border-radius: 50%;
    background: var(--success); border: 2px solid var(--bg);
    box-shadow: 0 0 8px rgba(76,175,130,0.5);
  }

  /* Hero text */
  .up-hero-info { flex: 1; padding-bottom: 6px; }
  .up-hero-badge {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px 12px; border-radius: 20px;
    background: var(--gold-dim); border: 1px solid rgba(201,168,76,0.2);
    font-size: 10px; font-weight: 600; letter-spacing: 1.2px;
    text-transform: uppercase; color: var(--gold); margin-bottom: 10px;
  }
  .up-hero-name {
    font-family: 'Playfair Display', serif;
    font-size: 32px; font-weight: 500; color: var(--text);
    line-height: 1.15; margin-bottom: 8px; letter-spacing: -0.3px;
  }
  .up-hero-meta {
    display: flex; align-items: center; gap: 14px; flex-wrap: wrap;
    font-size: 13px; color: var(--text-2);
  }
  .up-hero-meta-item { display: flex; align-items: center; gap: 5px; }
  .up-hero-meta-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--text-3); }

  /* Mini stats in hero */
  .up-hero-stats {
    display: flex; gap: 1px;
    background: var(--border); border-radius: var(--radius-sm); overflow: hidden;
    align-self: flex-end;
  }
  .up-hero-stat {
    padding: 14px 24px; text-align: center; background: var(--surface); min-width: 88px;
    transition: background var(--transition);
  }
  .up-hero-stat:hover { background: var(--surface2); }
  .up-hero-stat-val {
    font-family: 'Playfair Display', serif;
    font-size: 26px; font-weight: 400; color: var(--gold-light); line-height: 1; margin-bottom: 4px;
  }
  .up-hero-stat-lbl { font-size: 10px; color: var(--text-2); letter-spacing: 0.4px; }

  /* ── LAYOUT ──────────────────────────────────────────────────────── */
  .up-layout {
    flex: 1; position: relative; z-index: 1;
    max-width: 1200px; width: 100%;
    margin: 0 auto; padding: 32px 40px 60px;
    display: grid; grid-template-columns: 220px 1fr;
    gap: 24px; align-items: start;
  }

  /* ── SIDEBAR ─────────────────────────────────────────────────────── */
  .up-sidebar {
    position: sticky; top: 24px;
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); overflow: hidden;
  }
  .up-sb-section { padding: 8px; }
  .up-sb-label {
    font-size: 9px; font-weight: 700; letter-spacing: 1.8px;
    text-transform: uppercase; color: var(--text-3); padding: 10px 12px 6px;
  }
  .up-sb-btn {
    width: 100%; display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; border-radius: var(--radius-sm);
    border: none; background: transparent;
    color: var(--text-2); font-family: 'IBM Plex Sans', sans-serif;
    font-size: 13px; cursor: pointer; transition: all var(--transition);
    text-align: left; position: relative;
  }
  .up-sb-btn:hover { background: rgba(255,255,255,0.04); color: var(--text); }
  .up-sb-btn.on {
    background: var(--gold-dim); color: var(--gold-light);
  }
  .up-sb-btn.on::before {
    content: '';
    position: absolute; left: 0; top: 22%; bottom: 22%;
    width: 2px; border-radius: 0 2px 2px 0;
    background: var(--gold);
  }
  .up-sb-ico { width: 16px; flex-shrink: 0; }
  .up-sb-divider { height: 1px; background: var(--border); margin: 4px 12px; }
  .up-sb-btn.danger { color: rgba(224,85,85,0.5); }
  .up-sb-btn.danger:hover { background: rgba(224,85,85,0.07); color: var(--danger); }

  /* ── PANEL ───────────────────────────────────────────────────────── */
  .up-panel {
    background: var(--surface); border: 1px solid var(--border);
    border-radius: var(--radius); overflow: hidden;
    animation: slideIn 0.28s cubic-bezier(0.4,0,0.2,1) both;
  }
  @keyframes slideIn {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  .up-panel-hdr {
    padding: 28px 32px 22px;
    border-bottom: 1px solid var(--border2);
    position: relative;
  }
  .up-panel-hdr::before {
    content: '';
    position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, var(--gold) 0%, rgba(201,168,76,0.15) 50%, transparent 100%);
  }
  .up-eyebrow {
    font-size: 9px; font-weight: 700; letter-spacing: 1.8px;
    text-transform: uppercase; color: var(--gold);
    display: block; margin-bottom: 6px;
  }
  .up-panel-title {
    font-family: 'Playfair Display', serif;
    font-size: 22px; font-weight: 400; color: var(--text);
    margin-bottom: 4px; letter-spacing: -0.2px;
  }
  .up-panel-sub { font-size: 13px; color: var(--text-2); line-height: 1.6; }
  .up-panel-body { padding: 28px 32px; }

  /* ── SECTION DIVIDER ─────────────────────────────────────────────── */
  .up-sep {
    display: flex; align-items: center; gap: 12px; margin: 28px 0 20px;
  }
  .up-sep:first-child { margin-top: 0; }
  .up-sep-lbl {
    font-size: 9px; font-weight: 700; letter-spacing: 1.8px;
    text-transform: uppercase; color: var(--text-3); white-space: nowrap;
  }
  .up-sep-line { flex: 1; height: 1px; background: var(--border); }

  /* ── FORM ELEMENTS ───────────────────────────────────────────────── */
  .up-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .up-field  { display: flex; flex-direction: column; gap: 6px; }
  .up-f-label {
    font-size: 11px; font-weight: 500; letter-spacing: 0.6px;
    text-transform: uppercase; color: var(--text-2);
  }
  .up-f-wrap { position: relative; }
  .up-f-icon {
    position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
    color: var(--text-3); pointer-events: none; display: flex; align-items: center;
  }
  .up-input {
    width: 100%; height: 44px; padding: 0 14px 0 42px;
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: var(--radius-sm); color: var(--text);
    font-family: 'IBM Plex Sans', sans-serif; font-size: 14px; font-weight: 300;
    outline: none; transition: all var(--transition);
  }
  .up-input-plain { padding-left: 14px; }
  .up-input::placeholder { color: var(--text-3); }
  .up-input:focus {
    border-color: rgba(201,168,76,0.5);
    background: rgba(201,168,76,0.04);
    box-shadow: 0 0 0 3px rgba(201,168,76,0.08);
  }
  .up-input.err { border-color: rgba(224,85,85,0.5); }
  .up-input:disabled { opacity: 0.35; cursor: not-allowed; }
  .up-textarea {
    width: 100%; padding: 12px 14px;
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: var(--radius-sm); color: var(--text);
    font-family: 'IBM Plex Sans', sans-serif; font-size: 14px; font-weight: 300;
    outline: none; resize: vertical; min-height: 110px; line-height: 1.65;
    transition: all var(--transition);
  }
  .up-textarea:focus {
    border-color: rgba(201,168,76,0.5);
    background: rgba(201,168,76,0.04);
    box-shadow: 0 0 0 3px rgba(201,168,76,0.08);
  }
  .up-select {
    width: 100%; height: 44px; padding: 0 14px 0 42px;
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: var(--radius-sm); color: var(--text);
    font-family: 'IBM Plex Sans', sans-serif; font-size: 14px; font-weight: 300;
    outline: none; appearance: none; cursor: pointer;
    transition: all var(--transition);
  }
  .up-select:focus { border-color: rgba(201,168,76,0.5); box-shadow: 0 0 0 3px rgba(201,168,76,0.08); }
  .up-select option { background: #1c2028; }
  .up-f-err { font-size: 11px; color: var(--danger); margin-top: 2px; }
  .up-eye {
    position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
    background: none; border: none; cursor: pointer;
    color: var(--text-3); padding: 4px;
    display: flex; align-items: center; transition: color var(--transition);
  }
  .up-eye:hover { color: var(--gold); }

  /* ── BUTTONS ─────────────────────────────────────────────────────── */
  .up-actions {
    display: flex; gap: 10px; justify-content: flex-end;
    padding: 18px 32px 24px; border-top: 1px solid var(--border2);
  }
  .up-btn {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 10px 22px; border-radius: var(--radius-sm);
    font-family: 'IBM Plex Sans', sans-serif; font-size: 13px; font-weight: 500;
    cursor: pointer; transition: all var(--transition); letter-spacing: 0.1px;
  }
  .up-btn-primary {
    background: linear-gradient(135deg, var(--gold) 0%, var(--gold-light) 100%);
    border: none; color: #0e1014;
    box-shadow: 0 4px 16px rgba(201,168,76,0.22);
  }
  .up-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(201,168,76,0.35); }
  .up-btn-ghost {
    background: transparent; border: 1px solid var(--border); color: var(--text-2);
  }
  .up-btn-ghost:hover { border-color: rgba(255,255,255,0.15); color: var(--text); background: rgba(255,255,255,0.04); }
  .up-btn-danger {
    background: rgba(224,85,85,0.1); border: 1px solid rgba(224,85,85,0.25); color: var(--danger);
  }
  .up-btn-danger:hover { background: rgba(224,85,85,0.18); }
  .up-btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none !important; box-shadow: none !important; }
  .up-spinner {
    width: 12px; height: 12px; border-radius: 50%;
    border: 2px solid rgba(14,16,20,0.3); border-top-color: #0e1014;
    animation: spin 0.65s linear infinite; display: inline-block;
  }
  @keyframes spin { to { transform: rotate(360deg); } }

  /* ── OVERVIEW TABLE ──────────────────────────────────────────────── */
  .up-info-table { display: flex; flex-direction: column; gap: 2px; }
  .up-info-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 11px 16px; border-radius: 8px; transition: background var(--transition);
  }
  .up-info-row:hover { background: rgba(255,255,255,0.025); }
  .up-info-key { font-size: 12px; color: var(--text-2); }
  .up-info-val { font-size: 13px; color: var(--text); }

  /* ── STATS ───────────────────────────────────────────────────────── */
  .up-stats { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; }
  .up-stat {
    padding: 20px; border-radius: var(--radius-sm);
    background: var(--surface2); border: 1px solid var(--border);
    text-align: center; position: relative; overflow: hidden;
  }
  .up-stat::before {
    content: ''; position: absolute; top: 0; left: 20%; right: 20%; height: 1px;
    background: linear-gradient(90deg, transparent, var(--gold), transparent); opacity: 0.3;
  }
  .up-stat-val {
    font-family: 'Playfair Display', serif;
    font-size: 36px; font-weight: 400; color: var(--gold-light); line-height: 1;
  }
  .up-stat-lbl { font-size: 10px; color: var(--text-2); margin-top: 6px; letter-spacing: 0.5px; }

  /* ── PASSWORD STRENGTH ───────────────────────────────────────────── */
  .up-pw-bars { display: flex; gap: 4px; margin-top: 8px; }
  .up-pw-bar { flex: 1; height: 2px; border-radius: 1px; background: var(--border); transition: background 0.3s; }
  .up-pw-bar.s1 { background: #e05555; }
  .up-pw-bar.s2 { background: #e08a30; }
  .up-pw-bar.s3 { background: var(--gold); }
  .up-pw-bar.s4 { background: #4caf82; }
  .up-pw-lbl { font-size: 10px; text-align: right; color: var(--text-2); margin-top: 4px; }

  /* ── TOGGLE ──────────────────────────────────────────────────────── */
  .up-toggle-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 16px; border-radius: var(--radius-sm);
    transition: background var(--transition);
  }
  .up-toggle-row:hover { background: rgba(255,255,255,0.02); }
  .up-tgl-info { flex: 1; padding-right: 24px; }
  .up-tgl-lbl  { font-size: 13px; color: var(--text); margin-bottom: 2px; }
  .up-tgl-sub  { font-size: 11px; color: var(--text-2); }
  .up-track {
    width: 40px; height: 22px; border-radius: 11px; flex-shrink: 0; cursor: pointer;
    background: rgba(255,255,255,0.08); border: 1px solid var(--border);
    position: relative; transition: all var(--transition);
  }
  .up-track.on {
    background: linear-gradient(135deg, #9a7a30, var(--gold));
    border-color: transparent; box-shadow: 0 0 12px rgba(201,168,76,0.22);
  }
  .up-thumb {
    position: absolute; width: 16px; height: 16px; border-radius: 50%;
    background: #fff; top: 2px; left: 2px;
    transition: transform var(--transition); box-shadow: 0 1px 4px rgba(0,0,0,0.4);
    pointer-events: none;
  }
  .up-track.on .up-thumb { transform: translateX(18px); }

  /* ── SESSIONS ────────────────────────────────────────────────────── */
  .up-session {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 16px; border-radius: var(--radius-sm);
    background: var(--surface2); border: 1px solid var(--border); margin-bottom: 8px;
  }
  .up-session-dev { font-size: 13px; color: var(--text); margin-bottom: 3px; }
  .up-session-sub { font-size: 11px; color: var(--text-2); }
  .up-badge-ok {
    font-size: 10px; font-weight: 600; letter-spacing: 0.5px;
    color: var(--success); background: rgba(76,175,130,0.1);
    border: 1px solid rgba(76,175,130,0.2); padding: 4px 12px; border-radius: 20px;
  }

  /* ── PHOTO DROP ──────────────────────────────────────────────────── */
  .up-drop {
    border: 1px dashed rgba(201,168,76,0.22);
    border-radius: var(--radius); padding: 36px 24px; text-align: center;
    cursor: pointer; transition: all var(--transition);
  }
  .up-drop:hover, .up-drop.over { border-color: var(--gold); background: var(--gold-glow); }
  .up-drop-ico  { font-size: 30px; margin-bottom: 12px; }
  .up-drop-text { font-size: 13px; color: var(--text-2); line-height: 1.7; }
  .up-drop-text b { color: var(--gold); font-weight: 500; }

  .up-av-prev {
    display: flex; align-items: center; gap: 18px; padding: 18px;
    border-radius: var(--radius-sm); background: var(--surface2); border: 1px solid var(--border);
  }
  .up-av-prev-img {
    width: 72px; height: 72px; border-radius: 50%;
    background: linear-gradient(135deg, #2a2340, #1a2a3a);
    border: 2px solid rgba(201,168,76,0.3); overflow: hidden; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-family: 'Playfair Display', serif; font-size: 24px; color: var(--gold-light);
  }
  .up-av-prev-img img { width: 100%; height: 100%; object-fit: cover; }
  .up-av-prev-name { font-size: 15px; color: var(--text); font-weight: 500; margin-bottom: 3px; }
  .up-av-prev-sub  { font-size: 12px; color: var(--text-2); }

  /* ── DANGER ZONE ─────────────────────────────────────────────────── */
  .up-danger {
    border: 1px solid rgba(224,85,85,0.2); border-radius: var(--radius);
    padding: 24px; background: rgba(224,85,85,0.03); position: relative; overflow: hidden;
  }
  .up-danger::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, var(--danger), transparent); opacity: 0.35;
  }
  .up-danger-title { font-size: 14px; font-weight: 500; color: var(--danger); margin-bottom: 8px; }
  .up-danger-desc  { font-size: 13px; color: var(--text-2); margin-bottom: 18px; line-height: 1.7; }

  /* ── TOAST ───────────────────────────────────────────────────────── */
  .up-toast {
    position: fixed; bottom: 32px; right: 32px; z-index: 9999;
    padding: 13px 20px; border-radius: var(--radius-sm);
    display: flex; align-items: center; gap: 10px;
    font-size: 13px; backdrop-filter: blur(20px);
    animation: toastUp 0.28s cubic-bezier(0.4,0,0.2,1);
    box-shadow: 0 12px 40px rgba(0,0,0,0.5);
  }
  .up-toast.ok  { background: rgba(76,175,130,0.14); border: 1px solid rgba(76,175,130,0.28); color: #6ed4a4; }
  .up-toast.err { background: rgba(224,85,85,0.14);  border: 1px solid rgba(224,85,85,0.28);  color: #f08080; }
  @keyframes toastUp {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ── RESPONSIVE ──────────────────────────────────────────────────── */
  @media (max-width: 860px) {
    .up-layout { grid-template-columns: 1fr; padding: 20px 20px 48px; }
    .up-sidebar { position: static; display: flex; flex-direction: row; flex-wrap: wrap; padding: 10px; }
    .up-sb-section { display: contents; }
    .up-sb-label { display: none; }
    .up-sb-btn { flex: none; padding: 8px 14px; font-size: 12px; }
    .up-sb-btn.on::before { display: none; }
    .up-sb-divider { display: none; }
    .up-hero { padding: 28px 20px 0; }
    .up-hero-inner { flex-direction: column; align-items: flex-start; gap: 20px; }
    .up-hero-stats { align-self: stretch; }
    .up-grid-2 { grid-template-columns: 1fr; }
    .up-stats  { grid-template-columns: 1fr 1fr; }
    .up-header { padding: 0 20px; }
    .up-panel-hdr, .up-panel-body, .up-actions { padding-left: 20px; padding-right: 20px; }
  }
  @media (max-width: 480px) {
    .up-stats { grid-template-columns: 1fr; }
    .up-hero-name { font-size: 24px; }
    .up-hero-stats { display: none; }
    .up-header-crumb { display: none; }
  }
`;

/* ═══════════════════════════════════════════════════════════════════════
   SVG ICONS (inline, no external dependency)
════════════════════════════════════════════════════════════════════════ */
const I = {
  Scale:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M3 9l4-4 5 3 5-3 4 4M3 15l4 4 5-3 5 3 4-4"/></svg>,
  User:     p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>,
  Mail:     p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>,
  Phone:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12 19.79 19.79 0 0 1 1.08 3.39 2 2 0 0 1 3.05 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21 16z"/></svg>,
  Lock:     p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  Map:      p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z"/><circle cx="12" cy="9" r="2.5"/></svg>,
  Globe:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
  Camera:   p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  Eye:      p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>,
  EyeOff:   p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-10-7-10-7a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>,
  Bell:     p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  Shield:   p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  Cog:      p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  Trash:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
  Check:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Chev:     p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>,
  Upload:   p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/></svg>,
  Brief:    p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  Logout:   p=><svg {...p} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
};

const S = { width:15, height:15 };

/* helpers */
const ini  = n => n.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();
function str(p){ let s=0; if(p.length>=6)s++; if(p.length>=10)s++; if(/[A-Z]/.test(p)&&/[0-9]/.test(p))s++; if(/[^A-Za-z0-9]/.test(p))s++; return s; }
const PW = ['','Weak','Fair','Good','Strong'];

const CITIES = ["Islamabad","Karachi","Lahore","Peshawar","Quetta","Multan","Faisalabad","Rawalpindi","Gujranwala"];

/* ── Shared Field component ── */
function Field({ label, Icon, type="text", value, onChange, placeholder, disabled, error, suffix, plain }) {
  return (
    <div className="up-field">
      {label && <label className="up-f-label">{label}</label>}
      <div className="up-f-wrap">
        {Icon && !plain && <span className="up-f-icon"><Icon {...S}/></span>}
        <input
          className={`up-input ${plain?"up-input-plain":""} ${error?"err":""}`}
          type={type} value={value} placeholder={placeholder} disabled={disabled}
          onChange={e=>onChange(e.target.value)}
        />
        {suffix}
      </div>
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

function Toggle({ on, onChange }) {
  return (
    <div className={`up-track ${on?"on":""}`} onClick={()=>onChange(!on)}>
      <div className="up-thumb"/>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   PANELS
════════════════════════════════════════════════════════════════════════ */
function PanelOverview({ user }) {
  return (
    <div className="up-panel">
      <div className="up-panel-hdr">
        <span className="up-eyebrow">Dashboard</span>
        <div className="up-panel-title">Account Overview</div>
        <div className="up-panel-sub">A summary of your activity on Lawyers Hub</div>
      </div>
      <div className="up-panel-body">
        <div className="up-stats">
          {[[user.cases,"Active Cases"],[user.consultations,"Consultations"],[user.saved,"Saved Lawyers"]].map(([v,l])=>(
            <div className="up-stat" key={l}>
              <div className="up-stat-val">{v}</div>
              <div className="up-stat-lbl">{l}</div>
            </div>
          ))}
        </div>
        <Sep label="Account Details"/>
        <div className="up-info-table">
          {[
            ["Full Name",    `${user.firstName} ${user.lastName}`],
            ["Email Address", user.email],
            ["Phone",         user.phone||"—"],
            ["City",          user.city||"—"],
            ["Country",       user.country],
            ["Member Since",  user.joined],
            ["Account Type",  user.role.charAt(0).toUpperCase()+user.role.slice(1)],
          ].map(([k,v])=>(
            <div className="up-info-row" key={k}>
              <span className="up-info-key">{k}</span>
              <span className="up-info-val">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PanelPersonal({ user, onSave, saving }) {
  const [f,setF] = useState({ firstName:user.firstName, lastName:user.lastName, email:user.email, phone:user.phone, city:user.city, country:user.country, bio:user.bio, website:user.website });
  const [errs,setErrs] = useState({});
  const set = k=>v=>setF(p=>({...p,[k]:v}));
  const validate=()=>{ const e={}; if(!f.firstName.trim())e.firstName="Required"; if(!f.lastName.trim())e.lastName="Required"; if(!f.email||!/\S+@\S+\.\S+/.test(f.email))e.email="Valid email required"; setErrs(e); return !Object.keys(e).length; };

  return (
    <div className="up-panel">
      <div className="up-panel-hdr">
        <span className="up-eyebrow">Profile</span>
        <div className="up-panel-title">Personal Information</div>
        <div className="up-panel-sub">Manage your name, contact details, and public bio</div>
      </div>
      <div className="up-panel-body">
        <Sep label="Identity"/>
        <div className="up-grid-2">
          <Field label="First Name" Icon={I.User} value={f.firstName} onChange={set("firstName")} placeholder="Ali"  error={errs.firstName}/>
          <Field label="Last Name"  Icon={I.User} value={f.lastName}  onChange={set("lastName")}  placeholder="Khan" error={errs.lastName}/>
        </div>
        <div style={{marginTop:16}}><Field label="Email Address" Icon={I.Mail}  type="email" value={f.email} onChange={set("email")} placeholder="you@example.com" error={errs.email}/></div>
        <div style={{marginTop:16}}><Field label="Phone Number"  Icon={I.Phone} type="tel"   value={f.phone} onChange={set("phone")} placeholder="+92 300 000 0000"/></div>

        <Sep label="Location"/>
        <div className="up-grid-2">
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
          <Field label="Country" Icon={I.Globe} value={f.country} onChange={set("country")} placeholder="Pakistan"/>
        </div>

        <Sep label="Bio & Online Presence"/>
        <div className="up-field">
          <label className="up-f-label">Short Bio</label>
          <textarea className="up-textarea" value={f.bio} onChange={e=>set("bio")(e.target.value)} placeholder="Describe your legal needs or background…" rows={4}/>
        </div>
        <div style={{marginTop:16}}><Field label="Website / LinkedIn" Icon={I.Globe} value={f.website} onChange={set("website")} placeholder="https://linkedin.com/in/yourname"/></div>
      </div>
      <div className="up-actions">
        <button className="up-btn up-btn-ghost" onClick={()=>setF({firstName:user.firstName,lastName:user.lastName,email:user.email,phone:user.phone,city:user.city,country:user.country,bio:user.bio,website:user.website})}>Discard</button>
        <button className="up-btn up-btn-primary" disabled={saving} onClick={()=>{if(validate())onSave(f);}}>
          {saving?<><span className="up-spinner"/>Saving…</>:<><I.Check {...S}/>Save Changes</>}
        </button>
      </div>
    </div>
  );
}

function PanelPhoto({ user, onSave }) {
  const [prev,setPrev]=useState(user.avatar);
  const [drag,setDrag]=useState(false);
  const ref=useRef();
  const load=file=>{ if(!file||!file.type.startsWith("image/"))return; const r=new FileReader(); r.onload=e=>setPrev(e.target.result); r.readAsDataURL(file); };

  return (
    <div className="up-panel">
      <div className="up-panel-hdr">
        <span className="up-eyebrow">Profile</span>
        <div className="up-panel-title">Profile Photo</div>
        <div className="up-panel-sub">Upload a professional headshot — JPG, PNG or WebP, max 5 MB</div>
      </div>
      <div className="up-panel-body">
        <div className="up-av-prev" style={{marginBottom:20}}>
          <div className="up-av-prev-img">{prev?<img src={prev} alt="preview"/>:ini(`${user.firstName} ${user.lastName}`)}</div>
          <div style={{flex:1}}>
            <div className="up-av-prev-name">{user.firstName} {user.lastName}</div>
            <div className="up-av-prev-sub">{prev?"Custom photo active":"Displaying initials avatar"}</div>
          </div>
          {prev&&<button className="up-btn up-btn-danger" style={{padding:"8px 14px",fontSize:12}} onClick={()=>setPrev(null)}>Remove</button>}
        </div>
        <div className={`up-drop ${drag?"over":""}`} onClick={()=>ref.current.click()} onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);load(e.dataTransfer.files[0]);}}>
          <div className="up-drop-ico">📸</div>
          <div className="up-drop-text">Drag & drop your photo here, or <b>click to browse</b></div>
        </div>
        <input ref={ref} type="file" accept="image/*" style={{display:"none"}} onChange={e=>load(e.target.files[0])}/>
      </div>
      <div className="up-actions">
        <button className="up-btn up-btn-primary" onClick={()=>onSave({avatar:prev})}>
          <I.Check {...S}/> Save Photo
        </button>
      </div>
    </div>
  );
}

function PanelSecurity({ onSave, saving }) {
  const [cur,setCur]=useState(""); const [pw,setPw]=useState(""); const [cf,setCf]=useState("");
  const [sc,setSc]=useState(false); const [sp,setSp]=useState(false); const [sC,setSC]=useState(false);
  const [errs,setErrs]=useState({});
  const s=pw?str(pw):0;
  const validate=()=>{ const e={}; if(!cur)e.cur="Current password required"; if(!pw||pw.length<6)e.pw="Minimum 6 characters"; if(pw!==cf)e.cf="Passwords do not match"; setErrs(e); return !Object.keys(e).length; };
  const eye=(sh,setSh)=><button type="button" className="up-eye" onClick={()=>setSh(x=>!x)}>{sh?<I.EyeOff {...S}/>:<I.Eye {...S}/>}</button>;

  return (
    <div className="up-panel">
      <div className="up-panel-hdr">
        <span className="up-eyebrow">Security</span>
        <div className="up-panel-title">Password & Sessions</div>
        <div className="up-panel-sub">Maintain a strong password and monitor your active sessions</div>
      </div>
      <div className="up-panel-body">
        <Sep label="Change Password"/>
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <Field label="Current Password" Icon={I.Lock} type={sc?"text":"password"} value={cur} onChange={setCur} placeholder="Enter current password" error={errs.cur} suffix={eye(sc,setSc)}/>
          <div className="up-field">
            <label className="up-f-label">New Password</label>
            <div className="up-f-wrap">
              <span className="up-f-icon"><I.Lock {...S}/></span>
              <input className={`up-input ${errs.pw?"err":""}`} type={sp?"text":"password"} value={pw} onChange={e=>setPw(e.target.value)} placeholder="Create a strong password"/>
              {eye(sp,setSp)}
            </div>
            {errs.pw&&<span className="up-f-err">{errs.pw}</span>}
            {pw&&<><div className="up-pw-bars">{[1,2,3,4].map(i=><div key={i} className={`up-pw-bar ${i<=s?`s${s}`:""}`}/>)}</div><div className="up-pw-lbl">{PW[s]}</div></>}
          </div>
          <Field label="Confirm Password" Icon={I.Lock} type={sC?"text":"password"} value={cf} onChange={setCf} placeholder="Re-enter new password" error={errs.cf} suffix={eye(sC,setSC)}/>
        </div>
        <Sep label="Active Sessions"/>
        {[{device:"Chrome · Windows 11",loc:"Lahore, PK",active:true},{device:"Safari · iPhone 15",loc:"Lahore, PK",active:false}].map(({device,loc,active})=>(
          <div className="up-session" key={device}>
            <div><div className="up-session-dev">{device}</div><div className="up-session-sub">{loc} · {active?"Current session":"2 days ago"}</div></div>
            {active?<span className="up-badge-ok">Active</span>:<button className="up-btn up-btn-danger" style={{padding:"6px 14px",fontSize:11}}>Revoke</button>}
          </div>
        ))}
      </div>
      <div className="up-actions">
        <button className="up-btn up-btn-primary" disabled={saving} onClick={()=>{if(validate())onSave({passwordChanged:true});}}>
          {saving?<><span className="up-spinner"/>Updating…</>:<><I.Shield {...S}/>Update Password</>}
        </button>
      </div>
    </div>
  );
}

function PanelNotifications({ onSave }) {
  const [p,setP]=useState({emailMsg:true,emailAppt:true,emailCase:true,emailNews:false,push:true,sms:false});
  const tog=k=>setP(x=>({...x,[k]:!x[k]}));
  const rows=[["emailMsg","New Messages","Email when a lawyer contacts you"],["emailAppt","Appointment Reminders","24 hours before each consultation"],["emailCase","Case Status Updates","When your case status changes"],["emailNews","News & Promotions","Platform updates and legal tips"],["push","Browser Push","Real-time notifications in browser"],["sms","SMS Reminders","Text message 1 hour before appointments"]];
  return (
    <div className="up-panel">
      <div className="up-panel-hdr">
        <span className="up-eyebrow">Preferences</span>
        <div className="up-panel-title">Notification Settings</div>
        <div className="up-panel-sub">Control how and when Lawyers Hub contacts you</div>
      </div>
      <div className="up-panel-body">
        <Sep label="Channels"/>
        {rows.map(([k,l,s])=>(
          <div className="up-toggle-row" key={k}>
            <div className="up-tgl-info"><div className="up-tgl-lbl">{l}</div><div className="up-tgl-sub">{s}</div></div>
            <Toggle on={p[k]} onChange={()=>tog(k)}/>
          </div>
        ))}
      </div>
      <div className="up-actions">
        <button className="up-btn up-btn-primary" onClick={()=>onSave(p)}><I.Check {...S}/> Save Preferences</button>
      </div>
    </div>
  );
}

function PanelAccount({ onLogout }) {
  const [confirm,setConfirm]=useState("");
  return (
    <div className="up-panel">
      <div className="up-panel-hdr">
        <span className="up-eyebrow">Account</span>
        <div className="up-panel-title">Account Management</div>
        <div className="up-panel-sub">Export your data or permanently close your account</div>
      </div>
      <div className="up-panel-body">
        <Sep label="Data Export"/>
        <p style={{fontSize:13,color:"var(--text-2)",marginBottom:16,lineHeight:1.7}}>Request a complete export of your profile, case history, messages, and appointments. You will receive a download link within 24 hours.</p>
        <button className="up-btn up-btn-ghost"><I.Upload {...S}/> Request Data Export</button>
        <Sep label="Sign Out"/>
        <p style={{fontSize:13,color:"var(--text-2)",marginBottom:16}}>End your current session and sign out from all devices.</p>
        <button className="up-btn up-btn-ghost" onClick={onLogout}><I.Logout {...S}/> Sign Out</button>
        <div style={{height:32}}/>
        <div className="up-danger">
          <div className="up-danger-title">⚠ Permanently Delete Account</div>
          <div className="up-danger-desc">
            This action cannot be undone. All data — cases, messages, appointments, and documents — will be permanently and irreversibly deleted.<br/><br/>
            Type <strong style={{color:"var(--danger)",letterSpacing:"1px"}}>DELETE</strong> to confirm.
          </div>
          <Field value={confirm} onChange={setConfirm} placeholder="Type DELETE to confirm" plain/>
          <div style={{marginTop:14}}>
            <button className="up-btn up-btn-danger" disabled={confirm!=="DELETE"} onClick={()=>alert("Account deletion requested.")}>
              <I.Trash {...S}/> Delete My Account Permanently
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════
   ROOT
════════════════════════════════════════════════════════════════════════ */
export default function UserProfile() {
  const navigate = useNavigate();
  // ── Pull user from shared context so Navbar stays in sync ──────────────
  const { user, updateUser, logout: contextLogout } = useAuth();
  const [tab,setTab]   = useState("overview");
  const [saving,setSaving] = useState(false);
  const [toast,setToast]   = useState(null);

  const flash = useCallback((msg,type="ok")=>{ setToast({msg,type}); setTimeout(()=>setToast(null),3000); },[]);

  // save() writes to context → Navbar avatar updates instantly
  const save  = useCallback(async patch=>{
    setSaving(true);
    try {
      let apiData = { ...patch };
      if (patch.firstName !== undefined || patch.lastName !== undefined) {
        const first = patch.firstName !== undefined ? patch.firstName : (user.firstName || "");
        const last = patch.lastName !== undefined ? patch.lastName : (user.lastName || "");
        apiData.name = `${first.trim()} ${last.trim()}`.trim();
        delete apiData.firstName;
        delete apiData.lastName;
      }
      
      const res = await authAPI.updateProfile(apiData);
      updateUser({ ...res.data, ...patch });
      flash("Changes saved successfully");
    } catch (err) {
      flash(err.message || "Failed to save changes", "err");
    } finally {
      setSaving(false);
    }
  },[flash, updateUser, user.firstName, user.lastName]);

  const TABS=[
    {id:"overview",      Icon:I.User,   label:"Overview"},
    {id:"personal",      Icon:I.Brief,  label:"Personal Info"},
    {id:"photo",         Icon:I.Camera, label:"Profile Photo"},
    {id:"security",      Icon:I.Shield, label:"Security"},
    {id:"notifications", Icon:I.Bell,   label:"Notifications"},
    {id:"account",       Icon:I.Cog,    label:"Account"},
  ];

  const full=`${user.firstName} ${user.lastName}`;

  return (
    <>
      <style>{CSS}</style>
      <div className="up-root">

        {/* Header */}
        <header className="up-header">
          <a className="up-header-logo" href="/">
            <div className="up-header-logo-mark"><I.Scale width={15} height={15}/></div>
            Lawyers Hub
          </a>
          <div className="up-header-sep"/>
          <div className="up-header-crumb">My Account / <b>Profile</b></div>
          <button className="up-header-back" onClick={()=>navigate(-1)}>
            <I.Chev width={13} height={13}/> Back
          </button>
        </header>

        {/* Hero */}
        <div className="up-hero">
          <div className="up-hero-glow"/>
          <div className="up-hero-inner">
            <div className="up-avatar-wrap">
              <div className="up-avatar" onClick={()=>setTab("photo")} title="Change profile photo">
                {user.avatar?<img src={user.avatar} alt={full}/>:<div className="up-avatar-initials">{ini(full)}</div>}
                <div className="up-avatar-overlay"><I.Camera width={18} height={18}/><span style={{fontSize:10,marginTop:2}}>Change</span></div>
              </div>
              <div className="up-status-dot"/>
            </div>

            <div className="up-hero-info">
              <div className="up-hero-badge"><I.Shield width={9} height={9}/> Verified Client</div>
              <div className="up-hero-name">{full}</div>
              <div className="up-hero-meta">
                <div className="up-hero-meta-item"><I.Mail width={11} height={11}/>{user.email}</div>
                <div className="up-hero-meta-dot"/>
                <div className="up-hero-meta-item"><I.Map width={11} height={11}/>{user.city||"—"}, {user.country}</div>
                <div className="up-hero-meta-dot"/>
                <div className="up-hero-meta-item">Since {user.joined}</div>
              </div>
            </div>

            <div className="up-hero-stats">
              {[[user.cases,"Cases"],[user.consultations,"Consults"],[user.saved,"Saved"]].map(([v,l])=>(
                <div className="up-hero-stat" key={l}>
                  <div className="up-hero-stat-val">{v}</div>
                  <div className="up-hero-stat-lbl">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Layout */}
        <div className="up-layout">
          <aside className="up-sidebar">
            <div className="up-sb-section">
              <div className="up-sb-label">Navigation</div>
              {TABS.map(({id,Icon,label})=>(
                <button key={id} className={`up-sb-btn ${tab===id?"on":""}`} onClick={()=>setTab(id)}>
                  <span className="up-sb-ico"><Icon {...S}/></span>{label}
                </button>
              ))}
            </div>
            <div className="up-sb-divider"/>
            <div className="up-sb-section">
              <button className="up-sb-btn danger" onClick={()=>{ contextLogout(); navigate("/"); }}>
                <span className="up-sb-ico"><I.Logout {...S}/></span>Sign Out
              </button>
            </div>
          </aside>

          <div key={tab}>
            {tab==="overview"      && <PanelOverview     user={user}/>}
            {tab==="personal"      && <PanelPersonal     user={user} onSave={save} saving={saving}/>}
            {tab==="photo"         && <PanelPhoto        user={user} onSave={save}/>}
            {tab==="security"      && <PanelSecurity     onSave={save} saving={saving}/>}
            {tab==="notifications" && <PanelNotifications onSave={save}/>}
            {tab==="account"       && <PanelAccount      onLogout={()=>{ contextLogout(); navigate("/"); }}/>}
          </div>
        </div>

        {toast&&<div className={`up-toast ${toast.type}`}>{toast.type==="ok"?"✓":"✕"} {toast.msg}</div>}
      </div>
    </>
  );
}