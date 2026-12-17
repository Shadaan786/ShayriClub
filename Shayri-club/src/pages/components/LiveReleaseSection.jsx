import { useEffect, useRef, useState } from "react";
import avtar from '../../../public/avatar.png'

const COVER =
  "https://lh3.googleusercontent.com/aida/ALJJyrDU7y59Nv8x68usd-kzSd5d4_yajt4aCMIR5_8wTjRd1Qcp4TMvNn_euPKq4A2XLDwAZo8WaGq8YPP-Y7mnC4oymCuV753G4in4k6nGF3aAO5V-c1KYowKhL-cX8xE6QjaVx6F1BPdhGYL7Y9TM-cfRA73Caz2g8eF9mNybXar-ISCQmn0w-20xHRjDD1Vh9ddNmCF5rZoakDksiUrEtqh7C2U4AaYMel3gDBgAr8E1cCVh1TAYUYlUS-VmS8cH";

const FEATURES = [
  ["album", "One-click album & track embeds"],
  ["edit_note", "Instant timeline publishing"],
  ["favorite", "Built-in likes, comments & sharing"],
];

// Inline styles so Google's icon stylesheet can't override the size
const MSIcon = ({ name, size, fill = 0, className = "" }) => (
  <span
    aria-hidden="true"
    className={`material-symbols-outlined inline-block overflow-hidden whitespace-nowrap align-middle ${className}`}
    style={{ fontSize: size, width: "1em", height: "1em", lineHeight: 1, fontVariationSettings: `'FILL' ${fill}` }}
  >
    {name}
  </span>
);

// Point on a rounded rectangle (1200x700), with the inward normal
function pointOnPerimeter(u) {
  const W = 1200, H = 700, pad = 4, r = 140;
  const sw = W - 2 * pad - 2 * r;
  const sh = H - 2 * pad - 2 * r;
  const arc = (Math.PI * r) / 2;
  const x0 = pad + r, x1 = W - pad - r, y0 = pad + r, y1 = H - pad - r;
  const corner = (cx, cy, a) => ({
    x: cx + Math.cos(a) * r,
    y: cy + Math.sin(a) * r,
    nx: -Math.cos(a),
    ny: -Math.sin(a),
  });
  const q = Math.PI / 2;
  let s = (((u % 1) + 1) % 1) * (2 * sw + 2 * sh + 4 * arc);

  if (s < sw) return { x: x0 + s, y: pad, nx: 0, ny: 1 };
  s -= sw;
  if (s < arc) return corner(x1, y0, -q + (s / arc) * q);
  s -= arc;
  if (s < sh) return { x: W - pad, y: y0 + s, nx: -1, ny: 0 };
  s -= sh;
  if (s < arc) return corner(x1, y1, (s / arc) * q);
  s -= arc;
  if (s < sw) return { x: x1 - s, y: H - pad, nx: 0, ny: -1 };
  s -= sw;
  if (s < arc) return corner(x0, y1, q + (s / arc) * q);
  s -= arc;
  if (s < sh) return { x: pad, y: y1 - s, nx: 1, ny: 0 };
  s -= sh;
  return corner(x0, y0, Math.PI + (s / arc) * q);
}

export default function LiveReleaseSection() {
  const [draft, setDraft] = useState('Dropping "Raat" this Friday — recorded the final vocals late last night.');
  const [caption, setCaption] = useState('Just released the album "Safar", kindly take a look.');
  const [timestamp, setTimestamp] = useState("6 min ago");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(true);
  const [copied, setCopied] = useState(false);
  const pathRef = useRef(null);
  const gradRef = useRef(null);
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const boxRef = useRef(null);
  const contentRef = useRef(null);
  const leftRef = useRef(null);
  const rightRef = useRef(null);

  const publish = () => {
    if (!draft.trim()) return;
    setCaption(draft.trim());
    setTimestamp("Just now");
  };

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  // Scroll-linked slide in: left column from the left, post from the right
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = null;

    const update = () => {
      frame = null;
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return;

      const vh = stage.offsetHeight;
      const { top } = section.getBoundingClientRect();
      // Starts when the section is 35% from the top, finishes while it is pinned
      const raw = reduce.matches ? 1 : Math.min(1, Math.max(0, (vh * 0.35 - top) / vh));
      const p = 1 - Math.pow(1 - raw, 3); // ease out

      [[leftRef.current, -1], [rightRef.current, 1]].forEach(([el, dir]) => {
        if (!el) return;
        el.style.transform = `translate3d(${dir * (1 - p) * 60}vw, 0, 0)`;
        el.style.opacity = String(p);
      });
    };

    const onScroll = () => {
      if (frame === null) frame = requestAnimationFrame(update);
    };

    // Shrink the content if it is taller than the screen (mostly phones)
    const fit = () => {
      const box = boxRef.current;
      const content = contentRef.current;
      if (!box || !content) return;
      const scale = Math.min(1, box.clientHeight / content.offsetHeight);
      content.style.transform = `scale(${scale})`;
      onScroll();
    };

    const observer = new ResizeObserver(fit);
    observer.observe(boxRef.current);
    observer.observe(contentRef.current);
    // Capture phase also catches scrolling inside a container (body, #root, a wrapper)
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    reduce.addEventListener("change", onScroll);
    fit();
    update();

    return () => {
      observer.disconnect();
      document.removeEventListener("scroll", onScroll, { capture: true });
      reduce.removeEventListener("change", onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, []);

  // Moving aurora ribbon
  useEffect(() => {
    let head = 0.82, phase = 0, last = null, frame;
    const steps = 36, arcLen = 0.42;

    const tick = (now) => {
      if (last === null) last = now;
      const dt = Math.min(0.05, (now - last) * 0.001);
      last = now;
      head = (head + dt * 0.22) % 1;
      phase += dt * 2.9;

      const pts = Array.from({ length: steps + 1 }, (_, i) => {
        const f = i / steps;
        const p = pointOnPerimeter(head - f * arcLen);
        const wave = Math.sin(f * Math.PI * 3.5 - phase) * 32 * Math.sin(f * Math.PI);
        return { x: p.x + p.nx * wave, y: p.y + p.ny * wave };
      });

      const n = (v) => v.toFixed(1);
      let d = `M ${n(pts[0].x)} ${n(pts[0].y)}`;
      for (let j = 1; j < pts.length - 1; j++) {
        const mx = (pts[j].x + pts[j + 1].x) / 2;
        const my = (pts[j].y + pts[j + 1].y) / 2;
        d += ` Q ${n(pts[j].x)} ${n(pts[j].y)} ${n(mx)} ${n(my)}`;
      }
      const end = pts[pts.length - 1];
      d += ` L ${n(end.x)} ${n(end.y)}`;

      pathRef.current?.setAttribute("d", d);
      const g = gradRef.current;
      if (g) {
        g.setAttribute("x1", n(pts[0].x));
        g.setAttribute("y1", n(pts[0].y));
        g.setAttribute("x2", n(end.x));
        g.setAttribute("y2", n(end.y));
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  // Fades the glow out so the section has no hard top or bottom edge
  const fade = "linear-gradient(to bottom, transparent, black 18%, black 82%, transparent)";

  return (
    // The tall outer section gives the scroll distance; the inner stage stays pinned
    <section
      ref={sectionRef}
      className="relative w-full h-[220vh] motion-reduce:h-auto bg-[#09090b] text-[#fafafa] antialiased text-left"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap');
        @import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0&display=block');
      `}</style>

      <div
        ref={stageRef}
        className="sticky top-0 motion-reduce:relative flex flex-col h-screen overflow-hidden px-6 pt-20 sm:pt-24 pb-6"
        style={{ height: "100svh" }}
      >
        <div className="absolute inset-0 pointer-events-none z-0" aria-hidden="true" style={{ maskImage: fade, WebkitMaskImage: fade }}>
          <svg viewBox="0 0 1200 700" fill="none" overflow="visible" className="w-full h-full" preserveAspectRatio="none">
            <defs>
              <linearGradient ref={gradRef} id="auroraGrad" gradientUnits="userSpaceOnUse" x1="80" y1="640" x2="600" y2="660">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0" />
                <stop offset="20%" stopColor="#7c3aed" stopOpacity="0.58" />
                <stop offset="52%" stopColor="#4f46e5" stopOpacity="0.52" />
                <stop offset="82%" stopColor="#0891b2" stopOpacity="0.48" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
              <filter id="auroraBlur" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="68" />
              </filter>
            </defs>
            <path ref={pathRef} d="M 40 520 Q 120 650 320 660 T 680 650" stroke="url(#auroraGrad)" strokeWidth="210" strokeLinecap="round" filter="url(#auroraBlur)" />
          </svg>
        </div>

        <div ref={boxRef} className="relative z-10 flex-1 min-h-0 flex items-center justify-center">
          <div ref={contentRef} className="shrink-0 mx-auto w-full max-w-7xl flex flex-col lg:flex-row lg:justify-center items-center gap-6 lg:gap-16">
            {/* Left column */}
            <div ref={leftRef} className="w-full max-w-md will-change-transform">
              <div className="flex flex-col gap-4 lg:gap-6">
                <div className="flex flex-col gap-3">
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", textWrap: "balance" }}>
                    Share releases the moment they drop.
                  </h2>
                  <p className="text-base text-zinc-400 leading-relaxed max-w-md">
                    Attach tracks or albums, write a quick note, and publish straight to your feed.
                  </p>
                </div>
                <ul className="flex flex-col gap-3 pt-1">
                  {FEATURES.map(([icon, label]) => (
                    <li key={icon} className="flex items-center gap-3 text-sm text-zinc-300">
                      <MSIcon name={icon} size={18} className="text-zinc-400" />
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right column */}
            <div ref={rightRef} className="w-full max-w-2xl will-change-transform">
              <div className="flex flex-col gap-4">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/95 ring-1 ring-white/5 p-4 sm:p-5 flex flex-col gap-3.5 shadow-xl shadow-black/60">
                  <div className="flex items-start gap-3">
                    <img src={avtar} alt="Arif" className="h-9 w-9 rounded-full object-cover shrink-0 border border-zinc-800" />
                    <textarea
                      rows={2}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      aria-label="Release update"
                      placeholder="Write a release update..."
                      className="flex-1 min-w-0 resize-none rounded-md bg-transparent px-1 py-0.5 text-sm text-zinc-100 placeholder-zinc-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500 leading-relaxed"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-zinc-800/80">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-300">
                        <MSIcon name="music_note" size={15} className="text-zinc-400" />
                        Raat · Single
                      </span>
                      <span className="text-xs text-zinc-400 hidden sm:inline">Attached</span>
                    </div>
                    <button type="button" onClick={publish} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 cursor-pointer">
                      <MSIcon name="send" size={15} />
                      Publish Post
                    </button>
                  </div>
                </div>

                <article className="rounded-2xl border border-zinc-700/80 bg-zinc-900 ring-1 ring-white/10 p-5 sm:p-6 flex flex-col gap-4 shadow-2xl shadow-black/80">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src={avtar} alt="Arif" className="h-10 w-10 rounded-full object-cover border border-zinc-700" />
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-white leading-tight">Arif</span>
                        <span className="text-xs text-zinc-400 tabular-nums mt-0.5">{timestamp}</span>
                      </div>
                    </div>
                    <button type="button" aria-label="Post options" className="text-zinc-400 hover:text-zinc-200 transition-colors p-1 rounded-md cursor-pointer">
                      <MSIcon name="more_horiz" size={20} />
                    </button>
                  </div>

                  <div className="border-l-2 border-zinc-700 pl-3.5 py-0.5">
                    <p className="text-[15px] text-zinc-100 leading-relaxed">“{caption}”</p>
                  </div>

                  <div className="rounded-xl border border-zinc-700/70 bg-zinc-800/60 p-3.5 flex items-center justify-between gap-4 shadow-md shadow-black/40">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img src={COVER} alt="Safar album cover" className="h-16 w-16 rounded-lg object-cover shrink-0 border border-zinc-800/80" />
                      <div className="flex flex-col min-w-0">
                        <span className="text-base font-semibold text-white truncate">Safar</span>
                        <span className="text-sm text-zinc-400 truncate">By Arif Karimi</span>
                      </div>
                    </div>
                    <button type="button" onClick={() => setIsPlaying((v) => !v)} className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 shrink-0 transition-colors hover:bg-zinc-200 cursor-pointer">
                      <MSIcon name={isPlaying ? "pause" : "play_arrow"} size={18} fill={1} />
                      <span>{isPlaying ? "Playing" : "Listen Now"}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-zinc-800/80">
                    <div className="flex items-center gap-4">
                      <button type="button" onClick={() => setIsLiked((v) => !v)} aria-label="Like post" aria-pressed={isLiked} className={`inline-flex items-center transition-transform active:scale-95 cursor-pointer ${isLiked ? "text-rose-500" : "text-zinc-400 hover:text-zinc-200"}`}>
                        <MSIcon name="favorite" size={20} fill={isLiked ? 1 : 0} />
                      </button>
                      <button type="button" aria-label="Comment on post" className="inline-flex items-center text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer">
                        <MSIcon name="chat_bubble" size={20} />
                      </button>
                    </div>
                    <button type="button" onClick={() => setCopied(true)} aria-label="Share post" className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 transition-colors text-xs cursor-pointer">
                      {copied && <span className="text-zinc-300 font-medium">Copied</span>}
                      <MSIcon name="ios_share" size={20} />
                    </button>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}