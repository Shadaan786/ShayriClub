import { useState, useRef, useEffect } from "react";

/* Icon shapes, keyed by menu label (lowercase) */
const ICONS = {
  profile: (
    <>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </>
  ),
  "saved kalams": <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
  "get support": (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </>
  ),
  feedback: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  "about us": (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </>
  ),
  "privacy policy": <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />,
  "log out": (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5M21 12H9" />
    </>
  ),
};
ICONS.logout = ICONS["log out"];

/* Which group a label belongs to. A divider is drawn between groups. */
const GROUPS = {
  profile: 1,
  "saved kalams": 1,
  settings: 1,
  "get support": 2,
  feedback: 2,
  "about us": 2,
  "privacy policy": 2,
  "log out": 3,
  logout: 3,
};

const keyOf = (item) => item.label.trim().toLowerCase();

export default function Dropdown({ title, items = [], userPic }) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Split items into groups, keeping their order inside each group
  const groups = [1, 2, 3]
    .map((n) => items.filter((item) => (item.group ?? GROUPS[keyOf(item)] ?? 1) === n))
    .filter((group) => group.length > 0);

  const renderItem = (item) => {
    const key = keyOf(item);
    const group = item.group ?? GROUPS[key] ?? 1;
    const isLogout = group === 3;

    const textClass = isLogout
      ? "text-[#14120B] hover:text-red-900 hover:bg-red-950/10"
      : group === 2
        ? "text-[#14120B]/85 hover:text-[#14120B] hover:bg-black/[0.07]"
        : "text-[#14120B] hover:bg-black/[0.07]";

    return (
      <button
        key={item.label}
        type="button"
        role="menuitem"
        onClick={() => {
          item.onClick?.();
          setOpen(false);
        }}
        className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] font-medium transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#14120B] ${textClass}`}
      >
        {item.image ? (
          <img
            src={item.image}
            alt=""
            className="h-5 w-5 flex-shrink-0 rounded-full object-cover"
          />
        ) : (
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={`flex-shrink-0 ${
              isLogout
                ? "text-[#14120B]/75 group-hover:text-red-900"
                : "text-[#14120B]/75 group-hover:text-[#14120B]"
            }`}
          >
            {ICONS[key]}
          </svg>
        )}
        <span>{item.label}</span>
      </button>
    );
  };

  return (
    <div
      ref={dropdownRef}
      className="relative inline-block font-['Plus_Jakarta_Sans',sans-serif] antialiased"
    >
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#C9AD48] bg-[#E6CA65] px-3 py-2 text-[13.5px] font-semibold text-[#14120B] shadow-md shadow-black/20"
      >
        {userPic && (
          <img src={userPic} alt="" className="h-6 w-6 rounded-full object-cover" />
        )}
        <span>{title}</span>
      </button>

      {/* Menu */}
      {open && (
        <div
          role="menu"
          aria-label="Profile menu"
          className="absolute right-0 z-50 mt-2 w-52 rounded-xl border border-[#C9AD48] bg-[#E6CA65] p-1.5 shadow-2xl shadow-black/40"
        >
          {groups.map((group, index) => (
            <div key={index}>
              {index > 0 && (
                <div className="my-1.5 border-t border-black/10" role="separator" />
              )}
              <div className="space-y-0.5">{group.map(renderItem)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}