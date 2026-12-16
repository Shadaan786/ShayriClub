import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import NewKalam2 from "./NewKalam2";
import { KalamComment } from "../KalamComment";
import { ModalContext } from "../Contexts/ModalContext";

/**
 * PostCard — self-contained (plain CSS in a <style> block, inline SVG icons).
 *
 * Layouts:
 *  - Desktop (default): max-width 640px.
 *  - Mobile (<=480px): max-width 375px, tighter spacing and smaller type.
 * Comments expand inline, attached below the card, on both layouts.
 */

const styles = `
.pc-wrapper {
  width: 100%;
  max-width: 640px;
  font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  -webkit-font-smoothing: antialiased;
}
.pc-wrapper *, .pc-wrapper *::before, .pc-wrapper *::after {
  box-sizing: border-box;
}

.pc-card {
  width: 100%;
  border-radius: 14px;
  padding: 20px 22px;
  position: relative;
  overflow: hidden;
  background: #141518;
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.28);
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.pc-card:hover {
  border-color: rgba(255, 255, 255, 0.34);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.36);
}
.pc-wrapper.is-comments-open .pc-card {
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  border-bottom-color: rgba(255, 255, 255, 0.14);
  box-shadow: none;
}

/* Header */
.pc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.pc-header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.pc-avatar {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: 9999px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
  background: #1f2026;
  display: flex;
  align-items: center;
  justify-content: center;
}
.pc-avatar img, .pc-avatar svg {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.pc-name-row {
  display: flex;
  align-items: center;
  gap: 5px;
}
.pc-name {
  font-size: 14px;
  line-height: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: #f4f4f5;
  margin: 0;
}
.pc-verified {
  color: #38bdf8;
  flex-shrink: 0;
}
.pc-timestamp {
  font-size: 12px;
  line-height: 16px;
  color: #71717a;
  margin: 1px 0 0 0;
}
.pc-icon-btn {
  color: #71717a;
  background: transparent;
  border: none;
  padding: 6px;
  border-radius: 8px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.15s ease, background-color 0.15s ease;
}
.pc-icon-btn:hover {
  color: #f4f4f5;
  background: rgba(255, 255, 255, 0.06);
}

/* Text */
.pc-text {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 15.5px;
  line-height: 25px;
  text-align: left;
  color: #e4e4e7;
  margin: 0;
  padding-left: 14px;
  border-left: 2px solid rgba(255, 255, 255, 0.12);
}
.pc-text.pc-text-with-embed {
  margin-bottom: 16px;
}
.pc-text p {
  margin: 0 0 4px 0;
}
.pc-text p:last-child {
  margin-bottom: 0;
}

/* Album embed */
.pc-embed {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  text-align: left;
  gap: 18px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 12px;
  overflow: hidden;
  background: #1a1b20;
  cursor: pointer;
  padding: 14px 16px;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}
.pc-embed:hover {
  border-color: rgba(255, 255, 255, 0.28);
  background: #1e2026;
}
.pc-embed:hover .pc-embed-img {
  transform: scale(1.04);
}
.pc-embed-media {
  position: relative;
  width: 100px;
  height: 100px;
  flex-shrink: 0;
  border-radius: 10px;
  overflow: hidden;
  background: #27272a;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
}
.pc-embed-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.5s ease;
}
.pc-embed-body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  text-align: left;
  flex: 1;
}
.pc-embed-title {
  font-size: 17px;
  line-height: 23px;
  letter-spacing: -0.01em;
  color: #f4f4f5;
  margin: 0 0 4px 0;
  font-weight: 600;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pc-embed-desc {
  font-size: 13.5px;
  line-height: 19px;
  color: #8e929b;
  margin: 0;
  width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.pc-cta {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  background: #f4f4f5;
  color: #111215;
  border: none;
  padding: 10px 18px;
  border-radius: 10px;
  font-size: 13px;
  line-height: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
  cursor: pointer;
  transition: background-color 0.15s ease, transform 0.15s ease;
}
.pc-cta:hover { background: #ffffff; }
.pc-cta:active { transform: scale(0.98); }

/* Footer */
.pc-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
  margin-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
}
.pc-footer-left {
  display: flex;
  align-items: center;
  gap: 16px;
}
.pc-metric-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  color: #8e929b;
  cursor: pointer;
  padding: 5px 8px;
  margin-left: -8px;
  border-radius: 7px;
  font-size: 12.5px;
  line-height: 16px;
  font-weight: 500;
  transition: color 0.15s ease, background-color 0.15s ease;
}
.pc-metric-btn:hover {
  color: #f4f4f5;
  background: rgba(255, 255, 255, 0.05);
}
.pc-metric-btn.pc-like-active { color: #f43f5e; }
.pc-metric-btn.pc-comment-active {
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.08);
}

/* Comments: connected inline panel below the card */
.pc-comments-panel {
  width: 100%;
  background: #111215;
  border: 1.5px solid rgba(255, 255, 255, 0.22);
  border-top: none;
  border-radius: 0 0 14px 14px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
  overflow: hidden;
  animation: pc-inline-expand 0.18s ease-out;
}
@keyframes pc-inline-expand {
  from { opacity: 0; transform: translateY(-4px); }
  to { opacity: 1; transform: translateY(0); }
}
.pc-comments-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}
.pc-comments-title {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #a1a1aa;
  margin: 0;
}
.pc-comments-body {
  max-height: 480px;
  overflow-y: auto;
  min-height: 0;
}

/* ---------------- Mobile layout ---------------- */
@media (max-width: 480px) {
  .pc-wrapper { max-width: 375px; }

  .pc-card { padding: 16px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.28); }

  .pc-header { margin-bottom: 12px; }
  .pc-header-left { gap: 10px; }
  .pc-avatar { width: 36px; height: 36px; }
  .pc-name-row { gap: 4px; }
  .pc-name { font-size: 13.5px; }
  .pc-timestamp { font-size: 11.5px; line-height: 15px; }

  .pc-text {
    font-size: 14.5px;
    line-height: 23px;
    padding-left: 12px;
  }
  .pc-text.pc-text-with-embed { margin-bottom: 14px; }

  .pc-embed { gap: 12px; padding: 12px; }
  .pc-embed-media { width: 72px; height: 72px; border-radius: 8px; }
  .pc-embed-title { font-size: 15px; line-height: 20px; }
  .pc-embed-desc { font-size: 12.5px; line-height: 17px; }
  .pc-cta {
    gap: 5px;
    padding: 8px 13px;
    border-radius: 8px;
    font-size: 12px;
    line-height: 16px;
  }

  .pc-footer { padding-top: 10px; margin-top: 14px; }
  .pc-footer-left { gap: 12px; }
  .pc-metric-btn { gap: 5px; padding: 6px 8px; font-size: 12px; }

  .pc-comments-header { padding: 9px 14px; }
  .pc-comments-title { font-size: 11.5px; }
}
`;

/* ---------- Inline icons ---------- */

const VerifiedIcon = (props) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-label="Verified" {...props}>
    <path d="M12 2l2.4 2.1 3.1-.5.9 3 2.8 1.4-.8 3.1 1.7 2.6-2.4 2 .3 3.2-3.2.2-1.5 2.8L12 20.6l-3.3 1.1-1.5-2.8-3.2-.2.3-3.2-2.4-2 1.7-2.6-.8-3.1L5.6 6.6l.9-3 3.1.5L12 2z" />
    <path d="M9.5 12.4l1.7 1.7 3.5-3.8" fill="none" stroke="#141518" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MoreIcon = (props) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <circle cx="5" cy="12" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="19" cy="12" r="1.8" />
  </svg>
);

const PlayIcon = (props) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M8 5v14l11-7z" />
  </svg>
);

const HeartIcon = ({ filled, ...props }) => (
  <svg
    width="17"
    height="17"
    viewBox="0 0 24 24"
    fill={filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

const CommentIcon = (props) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const ShareIcon = (props) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
    <polyline points="16 6 12 2 8 6" />
    <line x1="12" y1="2" x2="12" y2="15" />
  </svg>
);

const CloseIcon = (props) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const DefaultAvatar = () => (
  <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="40" height="40" fill="#23252C" />
    <circle cx="20" cy="15.5" r="6" fill="#71717A" />
    <path d="M8.5 34C9.5 27.5 14 24 20 24C26 24 30.5 27.5 31.5 34" fill="#71717A" />
  </svg>
);

const DefaultAlbumCover = () => (
  <svg className="pc-embed-img" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="64" height="64" fill="#181A20" />
    <circle cx="32" cy="32" r="20" stroke="#3F3F46" strokeWidth="1.5" />
    <circle cx="32" cy="32" r="11" stroke="#52525B" strokeWidth="1" />
    <circle cx="32" cy="32" r="3.5" fill="#A1A1AA" />
  </svg>
);

/* Splits post text into sentence lines and wraps the block in curly quotes. */
const QuotedText = ({ text }) => {
  const sentences = (text || "")
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length === 0) return null;

  return (
    <>
      {sentences.map((sentence, i) => (
        <p key={i}>
          {i === 0 && "\u201C"}
          {sentence}
          {i === sentences.length - 1 && "\u201D"}
        </p>
      ))}
    </>
  );
};

/* ---------------------------------------------------------------------------- */

export default function PostCard({
  authorName,
  authorAvatarUrl,
  timestamp,
  verified,
  postText,
  embed,
  likeCount,
  commentCount,
  onLikeClick,
  onCommentClick,
  onShareClick,
  isAlbumAvailable,
  isKalamAvailable,
  customStyles,
  title,
  content,
  muid,
  kalId,
  isLiked2,
  isSaved,
  albumId,
  kalamId,
  postId,
  isPostLiked = false,
}) {
  const showAlbum = isAlbumAvailable && !!embed;
  const showKalam = !isAlbumAvailable && isKalamAvailable;
  const Navigate = useNavigate();

  const [commentsOpen, setCommentsOpen] = useState(false);
  const { setPostMenuPosition, setMenuPostId, setIsPostMenuOpen } = useContext(ModalContext);
  const [isPostLiked2, setIsPostLiked2] = useState(isPostLiked);

  const toggleComments = () => {
    setCommentsOpen((open) => !open);
    onCommentClick?.();
  };

  return (
    <div className={`pc-wrapper${commentsOpen ? " is-comments-open" : ""}`}>
      <style>{styles}</style>

      <article className="pc-card">
        {/* Header */}
        <header className="pc-header">
          <div className="pc-header-left">
            <div className="pc-avatar">
              {authorAvatarUrl ? (
                <img alt={`${authorName} profile`} src={authorAvatarUrl} />
              ) : (
                <DefaultAvatar />
              )}
            </div>
            <div>
              <div className="pc-name-row">
                <h3 className="pc-name">{authorName}</h3>
                {verified && <VerifiedIcon className="pc-verified" />}
              </div>
              <p className="pc-timestamp">{timestamp}</p>
            </div>
          </div>
          <button
            aria-label="More options"
            className="pc-icon-btn"
            type="button"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setPostMenuPosition({
                top: rect.bottom + 6,
                right: window.innerWidth - rect.right,
              });
              setIsPostMenuOpen(true);
              setMenuPostId(postId);
            }}
          >
            <MoreIcon />
          </button>
        </header>

        {/* Main content */}
        <div className={`pc-text${showAlbum || showKalam ? " pc-text-with-embed" : ""}`}>
          <QuotedText text={postText} />
        </div>

        {/* Album embed */}
        {showAlbum && (
          <div
            className="pc-embed"
            onClick={embed?.onCtaClick || (() => Navigate(`/album?albumId=${albumId}`))}
          >
            <div className="pc-embed-media">
              {embed.imageUrl ? (
                <img className="pc-embed-img" alt={`${embed.title} cover`} src={embed.imageUrl} />
              ) : (
                <DefaultAlbumCover />
              )}
            </div>
            <div className="pc-embed-body">
              <h4 className="pc-embed-title">{embed.title}</h4>
              <p className="pc-embed-desc">{embed.description}</p>
            </div>
            <button
              className="pc-cta"
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                Navigate(`/album?albumId=${albumId}`);
              }}
            >
              <PlayIcon />
              {embed.ctaLabel || "Listen"}
            </button>
          </div>
        )}

        {/* Kalam */}
        {showKalam && (
          <NewKalam2
            title={title}
            content={content}
            mUid={muid}
            kalId={kalId}
            isLiked2={isLiked2}
            isSaved={isSaved}
            customStyles={customStyles}
          />
        )}

        {/* Footer */}
        <footer className="pc-footer">
          <div className="pc-footer-left">
            <button
              type="button"
              className={`pc-metric-btn${isPostLiked2 ? " pc-like-active" : ""}`}
              onClick={() => {
                onLikeClick?.(postId);
                setIsPostLiked2((prev) => !prev);
              }}
            >
              <HeartIcon filled={isPostLiked2} />
              <span>{likeCount}</span>
            </button>
            <button
              type="button"
              className={`pc-metric-btn${commentsOpen ? " pc-comment-active" : ""}`}
              aria-expanded={commentsOpen}
              onClick={toggleComments}
            >
              <CommentIcon />
              <span>{commentCount}</span>
            </button>
          </div>
          <button
            aria-label="Share"
            className="pc-icon-btn"
            type="button"
            onClick={() => onShareClick?.(postId)}
          >
            <ShareIcon />
          </button>
        </footer>
      </article>

      {/* Comments — attached below the card on both desktop and mobile */}
      {commentsOpen && (
        <div className="pc-comments-panel">
          <div className="pc-comments-header">
            <h4 className="pc-comments-title">Comments ({commentCount})</h4>
            <button
              aria-label="Close comments"
              className="pc-icon-btn"
              type="button"
              onClick={() => setCommentsOpen(false)}
            >
              <CloseIcon />
            </button>
          </div>
          <div className="pc-comments-body">
            <KalamComment
              postId={postId}
              commentType="postComment"
              kalamId={kalamId ?? null}
            />
          </div>
        </div>
      )}
    </div>
  );
}