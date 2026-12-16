import React, { useState, useEffect, useCallback } from "react";
import { Row, SectionHeader, SaveButton } from "./SettingsPrimitives";
import axiosInstance from "@/Apis/axiosInstance";
import { useNavigate } from "react-router-dom";

/* ================================================================
   Hardcoded inline SVG icons (no external image requests needed)
   ================================================================ */

/* ---------- Browsers ---------- */

const ChromeIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <clipPath id="chromeClip"><circle cx="12" cy="12" r="11.5" /></clipPath>
    </defs>
    <g clipPath="url(#chromeClip)">
      <polygon points="12,12 -14,-3 12,-18 38,-3" fill="#EA4335" />
      <polygon points="12,12 38,-3 38,42 12,42" fill="#FBBC05" />
      <polygon points="12,12 12,42 -14,42 -14,-3" fill="#34A853" />
    </g>
    <circle cx="12" cy="12" r="6" fill="#fff" />
    <circle cx="12" cy="12" r="4.6" fill="#4285F4" />
  </svg>
);

const FirefoxIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="ffGrad" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#FF3647" />
        <stop offset="0.5" stopColor="#FF7139" />
        <stop offset="1" stopColor="#FFC83D" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="11.5" fill="url(#ffGrad)" />
    <circle cx="12.5" cy="13" r="6.5" fill="#7542E5" />
    <path d="M12.5 6.5a6.5 6.5 0 1 0 6.3 8.2A8.5 8.5 0 0 1 12.5 6.5z" fill="#9059FF" />
    <path d="M3.5 9.5c1-3.3 4-5.5 7.5-5.5-2 1.3-2.8 3-2.6 5-1.6-.3-3.4-.2-4.9.5z" fill="#FFC83D" />
  </svg>
);

const EdgeIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="edgeGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#0C59A4" />
        <stop offset="0.55" stopColor="#1B9DE2" />
        <stop offset="1" stopColor="#3DD68C" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="11.5" fill="url(#edgeGrad)" />
    <path
      d="M5.5 13.2C5.5 9.4 8.4 6.5 12.2 6.5c3.3 0 5.9 2.3 5.9 5.4 0 1.8-1.3 3-3.1 3H9.6c.4 1.7 2 2.7 4 2.7 1.3 0 2.5-.4 3.5-1.1-1 2-3.2 3.3-5.7 3.3-3.4 0-5.9-2.5-5.9-5.6z"
      fill="#fff"
      opacity="0.92"
    />
    <path d="M9.6 12.1h5.7c-.2-1.6-1.4-2.7-2.9-2.7-1.4 0-2.5.9-2.8 2.7z" fill="#0C59A4" />
  </svg>
);

const SafariIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id="safGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#19D7FF" />
        <stop offset="1" stopColor="#1E64F0" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="11.5" fill="url(#safGrad)" />
    <circle cx="12" cy="12" r="9.5" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.8" />
    <g transform="rotate(45 12 12)">
      <polygon points="12,5 14,12 12,12" fill="#FF3B30" />
      <polygon points="12,5 10,12 12,12" fill="#FF6B5E" />
      <polygon points="12,19 14,12 12,12" fill="#E5E5EA" />
      <polygon points="12,19 10,12 12,12" fill="#fff" />
    </g>
  </svg>
);

const OperaIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11.5" fill="#FF1B2D" />
    <ellipse cx="12" cy="12" rx="4" ry="7" fill="none" stroke="#fff" strokeWidth="2.2" />
  </svg>
);

const SamsungIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11.5" fill="#7B2FF7" />
    <circle cx="12" cy="12" r="6.5" fill="none" stroke="#fff" strokeWidth="2" />
    <ellipse cx="12" cy="12" rx="2.6" ry="6.5" fill="none" stroke="#fff" strokeWidth="1.2" />
  </svg>
);

const GenericBrowserIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11.5" fill="#475569" />
    <g fill="none" stroke="#E2E8F0" strokeWidth="1.2">
      <circle cx="12" cy="12" r="7.5" />
      <ellipse cx="12" cy="12" rx="3.2" ry="7.5" />
      <path d="M4.5 12h15" />
    </g>
  </svg>
);

/* ---------- Operating systems ---------- */

const WindowsIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#00A4EF" d="M2 4.5l9-1.3v8.3H2zM12.2 3l9.8-1.4v9.9h-9.8zM2 12.5h9v8.3l-9-1.3zM12.2 12.5H22v9.9L12.2 21z" />
  </svg>
);

const AndroidIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#3DDC84" d="M5 10a7 7 0 0 1 14 0v1H5z" />
    <rect x="5" y="12" width="14" height="8" rx="1.5" fill="#3DDC84" />
    <rect x="2" y="12" width="2.2" height="6" rx="1.1" fill="#3DDC84" />
    <rect x="19.8" y="12" width="2.2" height="6" rx="1.1" fill="#3DDC84" />
    <path d="M8 4.5L6.8 2.6M16 4.5l1.2-1.9" stroke="#3DDC84" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="9.2" cy="8" r="0.9" fill="#0f172a" />
    <circle cx="14.8" cy="8" r="0.9" fill="#0f172a" />
  </svg>
);

const AppleIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#E5E7EB"
      d="M16.4 12.7c0-2.2 1.8-3.2 1.9-3.3-1-1.5-2.6-1.7-3.2-1.7-1.4-.1-2.6.8-3.3.8s-1.7-.8-2.8-.8c-1.4 0-2.8.9-3.5 2.1-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.6 2.2 2.7 2.1 1.1 0 1.5-.7 2.8-.7s1.7.7 2.8.7c1.2 0 1.9-1 2.6-2 .8-1.2 1.2-2.3 1.2-2.4 0 0-2.3-.9-2.3-3.3z"
    />
    <path fill="#E5E7EB" d="M14.3 6c.6-.7 1-1.7.9-2.7-.9 0-1.9.6-2.5 1.3-.6.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z" />
  </svg>
);

const LinuxIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <ellipse cx="12" cy="14" rx="6" ry="8" fill="#1F2937" stroke="#9CA3AF" strokeWidth="0.8" />
    <ellipse cx="12" cy="15.5" rx="3.5" ry="5.5" fill="#F3F4F6" />
    <circle cx="10" cy="8" r="1" fill="#fff" />
    <circle cx="14" cy="8" r="1" fill="#fff" />
    <path d="M10.5 10l1.5 1.2 1.5-1.2z" fill="#FBBF24" />
    <ellipse cx="8.5" cy="21.5" rx="2.5" ry="1.2" fill="#FBBF24" />
    <ellipse cx="15.5" cy="21.5" rx="2.5" ry="1.2" fill="#FBBF24" />
  </svg>
);

const GenericOsIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <rect x="3" y="4" width="18" height="12" rx="2" fill="none" stroke="#94A3B8" strokeWidth="1.8" />
    <path d="M8 20h8M12 16v4" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/* ---------- Device types ---------- */

const DesktopIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="4" width="20" height="13" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </svg>
);

const MobileIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="6" y="2" width="12" height="20" rx="3" />
    <path d="M11 18h2" />
  </svg>
);

const TabletIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <path d="M11 18h2" />
  </svg>
);

/* ================================================================
   Helpers: map the strings stored in DB to icons + colors
   ================================================================ */

const lower = (v) => (typeof v === "string" ? v.toLowerCase() : "");

function getBrowserMeta(browser) {
  const b = lower(browser);
  if (b.includes("edge")) return { Icon: EdgeIcon, label: "Edge", color: "#35C1F1" };
  if (b.includes("opera")) return { Icon: OperaIcon, label: "Opera", color: "#FF1B2D" };
  if (b.includes("samsung")) return { Icon: SamsungIcon, label: "Samsung Internet", color: "#9B6BFF" };
  if (b.includes("firefox")) return { Icon: FirefoxIcon, label: "Firefox", color: "#FF7139" };
  if (b.includes("safari") && !b.includes("chrome")) return { Icon: SafariIcon, label: "Safari", color: "#1E90FF" };
  if (b.includes("chrome") || b.includes("chromium")) return { Icon: ChromeIcon, label: "Chrome", color: "#FBBC05" };
  return { Icon: GenericBrowserIcon, label: browser || "Unknown browser", color: "#94A3B8" };
}

function getOsMeta(os) {
  const o = lower(os);
  if (o.includes("windows")) return { Icon: WindowsIcon, label: "Windows", color: "#00A4EF" };
  if (o.includes("android")) return { Icon: AndroidIcon, label: "Android", color: "#3DDC84" };
  if (o.includes("ios") || o.includes("iphone") || o.includes("ipad") || o.includes("mac"))
    return { Icon: AppleIcon, label: os || "Apple", color: "#E5E7EB" };
  if (o.includes("linux") || o.includes("ubuntu") || o.includes("fedora"))
    return { Icon: LinuxIcon, label: os || "Linux", color: "#FBBF24" };
  return { Icon: GenericOsIcon, label: os || "Unknown OS", color: "#94A3B8" };
}

function getDeviceMeta(deviceType) {
  const d = lower(deviceType);
  // No deviceType stored -> don't guess
  if (!d) return null;
  if (d.includes("tablet")) return { Icon: TabletIcon, label: "Tablet", color: "#F472B6" };
  if (d.includes("mobile") || d.includes("phone") || d.includes("smartphone"))
    return { Icon: MobileIcon, label: "Mobile", color: "#34D399" };
  if (d.includes("desktop") || d.includes("laptop"))
    return { Icon: DesktopIcon, label: "Desktop", color: "#60A5FA" };
  // Unrecognised value: show exactly what the API sent
  return { Icon: DesktopIcon, label: deviceType, color: "#60A5FA" };
}

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/* ================================================================
   One session row
   ================================================================ */

function SessionRow({ session }) {
  const browser = getBrowserMeta(session.browser);
  const os = getOsMeta(session.os);
  const device = getDeviceMeta(session.deviceType);

  const title = `${browser.label} on ${os.label}`;
  const details = [session.deviceBrand, device && capitalize(device.label)]
    .filter(Boolean)
    .join(", ");

  return (
    <li className="flex items-center gap-4 py-4 text-left">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center">
        <browser.Icon size={32} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-neutral-100">{title}</p>
        <p className="truncate text-sm text-neutral-500">
          {details || "Device details unavailable"}
        </p>
      </div>
    </li>
  );
}

/* ================================================================
   Active sessions modal
   ================================================================ */

function ActiveSessionsModal({ onClose }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSessions = useCallback(() => {
    setLoading(true);
    setError("");
    axiosInstance
      .get("/api/activesessions", { withCredentials: true })
      .then((response) => {
        // The API returns the sessions array inside response.data.content
        const content = response.data?.content;
        setSessions(Array.isArray(content) ? content : []);
      })
      .catch((err) => {
        console.error("Error while fetching active sessions", err);
        setError("Could not load your sessions. Please try again.");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Close on Escape + lock background scroll while open
  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.65)" }}
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="active-sessions-title"
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl text-left"
        style={{
          backgroundColor: "#0F0F0F",
          border: "1px solid #2A2A2A",
          boxShadow: "0 25px 60px rgba(0,0,0,0.6)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-4 px-6 py-5"
          style={{ borderBottom: "1px solid #262626" }}
        >
          <div>
            <h2 id="active-sessions-title" className="text-lg font-semibold text-neutral-50">
              Active sessions
            </h2>
            <p className="mt-0.5 text-sm text-neutral-400">
              {loading
                ? "Loading devices..."
                : `${sessions.length} device${sessions.length === 1 ? "" : "s"} signed in to your account.`}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 rounded-md px-2 py-1 text-xl leading-none text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-2">
          {loading && (
            <div className="flex flex-col items-center gap-3 py-10 text-neutral-400">
              <div
                className="h-8 w-8 animate-spin rounded-full"
                style={{ border: "3px solid #333", borderTopColor: "#60A5FA" }}
              />
              <p className="text-sm">Loading sessions...</p>
            </div>
          )}

          {!loading && error && (
            <div className="py-10 text-center">
              <p className="mb-3 text-sm text-red-400">{error}</p>
              <button
                onClick={fetchSessions}
                className="rounded-md px-3 py-1.5 text-sm text-neutral-100 hover:bg-neutral-800"
                style={{ border: "1px solid #404040" }}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && sessions.length === 0 && (
            <p className="py-10 text-center text-sm text-neutral-400">
              No active sessions found.
            </p>
          )}

          {!loading && !error && sessions.length > 0 && (
            <ul className="divide-y" style={{ borderColor: "#262626" }}>
              {sessions.map((session, index) => (
                <SessionRow key={session._id || index} session={session} />
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div
          className="flex justify-end px-6 py-4"
          style={{ borderTop: "1px solid #262626" }}
        >
          <button
            onClick={onClose}
            className="rounded-md px-4 py-2 text-sm font-medium text-neutral-900 hover:opacity-90"
            style={{ backgroundColor: "#F5F5F5" }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================================================================
   Security section
   ================================================================ */

export default function SecuritySection() {
  const Navigate = useNavigate();
  const [showSessions, setShowSessions] = useState(false);

  const handleSaveSecurity = () => {
    // TODO: persist security setting changes
  };

  const logoutUser = () => {
    axiosInstance
      .get("/api/logout", {
        withCredentials: true,
      })
      .then(() => {
        console.log("User logged out successfully!");
      })
      .catch((error) => {
        console.error("Error while signing out user", error);
      });
  };

  return (
    <div>
      <SectionHeader
        title="Security"
        description="Protect your account and manage active sessions."
      />
      <div className="space-y-1">
        <Row
          onAction={() => logoutUser()}
          title="Global Sign Out"
          description="Log out of all active sessions across all devices."
          actionLabel="Log out"
        />
        <Row
          title="Authentication"
          description="Log into another account to manage security."
          actionLabel="Log into another account"
        />
        <Row
          onAction={() => Navigate("/forgot_password")}
          title="Password"
          description="Update your current password."
          actionLabel="Change"
        />
        <Row
          onAction={() => setShowSessions(true)}
          title="Active Session"
          description="Log out of this device."
          actionLabel="View all sessions"
        />
        <Row
          title="Account Switching"
          description="Log into another account."
          actionLabel="Switch Account"
        />
      </div>
      <SaveButton onClick={handleSaveSecurity} />

      {showSessions && (
        <ActiveSessionsModal onClose={() => setShowSessions(false)} />
      )}
    </div>
  );
}