import { useState } from "react";

/* "12m ago", "4h ago", "1d ago", then a date after a week */
function timeAgo(value) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) return "Just now";

  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 10080) return `${Math.floor(minutes / 1440)}d ago`;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function NotificationPanel({
  notifications = [],
  onSelect,
  onMarkSeen,
  onClose,
  onViewAll,
}) {
  const [tab, setTab] = useState("all");
  // Lets the UI update at once, before the server data is refreshed
  const [seenIds, setSeenIds] = useState(() => new Set());

  const getId = (item) => item._id ?? item.id;
  const isUnread = (item) => !item.isSeen && !item.read && !seenIds.has(getId(item));

  const unread = notifications.filter(isUnread);
  const visible = tab === "unread" ? unread : notifications;

  const markSeen = (list) => {
    setSeenIds((prev) => new Set([...prev, ...list.map(getId)]));
    list.forEach((item) => onMarkSeen?.(getId(item)));
  };

  const handleSelect = (item) => {
    if (isUnread(item)) markSeen([item]);
    onSelect?.(item);
  };

  return (
    <div
      role="dialog"
      aria-label="Notifications"
      className="flex h-full w-full flex-col overflow-hidden rounded-none border border-zinc-800 bg-[#111113] font-['Plus_Jakarta_Sans',sans-serif] antialiased shadow-2xl shadow-black/60 sm:h-auto sm:max-h-[80vh] sm:max-w-md sm:rounded-xl"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {/* Header */}
      <div className="flex flex-shrink-0 items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-[14px] font-semibold tracking-tight text-zinc-100">
            Notifications
          </h2>
          <span className="text-[11px] font-medium tabular-nums text-zinc-400">
            {unread.length > 0 ? `${unread.length} unread` : "All read"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => markSeen(unread)}
            disabled={unread.length === 0}
            className="cursor-pointer text-[12px] font-medium text-zinc-400 transition-colors hover:text-zinc-100 disabled:cursor-default disabled:opacity-40"
          >
            Mark all as read
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-shrink-0 items-center gap-4 border-b border-zinc-800/80 px-4">
        {["all", "unread"].map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setTab(name)}
            aria-pressed={tab === name}
            className={`-mb-px cursor-pointer border-b-2 py-2 text-[12.5px] font-medium capitalize transition-colors ${
              tab === name
                ? "border-zinc-100 text-zinc-100"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="min-h-0 flex-1 divide-y divide-zinc-800/60 overflow-y-auto overscroll-contain">
        {visible.map((item, i) => {
          const fresh = isUnread(item);
          return (
            <button
              key={getId(item) ?? i}
              type="button"
              onClick={() => handleSelect(item)}
              className={`flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-800/50 ${
                fresh ? "bg-zinc-900/40" : ""
              }`}
            >
              <div className="min-w-0 flex-1">
                <p
                  className={`break-words text-[13px] leading-snug ${
                    fresh ? "font-semibold text-zinc-100" : "text-zinc-300"
                  }`}
                >
                  {item.notificationTitle}
                </p>
                {item.notificationBody && (
                  <p className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug text-zinc-400">
                    {item.notificationBody}
                  </p>
                )}
                <p className="mt-1 text-[11.5px] text-zinc-500">{timeAgo(item.createdAt)}</p>
              </div>
              {fresh && (
                <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}

        {visible.length === 0 && (
          <div className="px-4 py-8 text-center">
            <p className="text-[13px] font-medium text-zinc-300">
              {tab === "unread" ? "You're all caught up" : "No notifications yet"}
            </p>
            <p className="mt-1 text-[12px] text-zinc-500">
              {tab === "unread"
                ? "No unread notifications right now."
                : "Your notifications will appear here."}
            </p>
          </div>
        )}
      </div>

      {/* Footer */}
      {onViewAll && (
        <div className="flex-shrink-0 border-t border-zinc-800/80 px-4 py-2.5 text-center">
          <button
            type="button"
            onClick={onViewAll}
            className="cursor-pointer text-[12.5px] font-medium text-zinc-400 transition-colors hover:text-zinc-100"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
}