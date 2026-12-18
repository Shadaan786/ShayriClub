import { useEffect, useState } from "react";
import axiosInstance from "../Apis/axiosInstance"; // <-- adjust path if needed
import logo from "../../public/logo2.svg";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- Small inline icons (no icon font needed) ---------- */
const IconBase = ({ children, className = "w-4 h-4" }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const CalendarIcon = (p) => (
  <IconBase {...p}>
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </IconBase>
);
const BookIcon = (p) => (
  <IconBase {...p}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z" />
    <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
  </IconBase>
);
const MailIcon = (p) => (
  <IconBase {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </IconBase>
);
const BellIcon = (p) => (
  <IconBase {...p}>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </IconBase>
);
const CheckCircleIcon = (p) => (
  <IconBase {...p}>
    <circle cx="12" cy="12" r="10" />
    <path d="m9 12 2 2 4-4" />
  </IconBase>
);
const CloseIcon = (p) => (
  <IconBase {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </IconBase>
);

/* ---------- Mobile detection (matches Tailwind's `lg` breakpoint: 1024px) ---------- */
const MOBILE_QUERY = "(max-width: 1023px)";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(MOBILE_QUERY).matches
      : false
  );

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const onChange = (e) => setIsMobile(e.matches);
    setIsMobile(mql.matches);

    if (mql.addEventListener) {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    // Safari < 14 fallback
    mql.addListener(onChange);
    return () => mql.removeListener(onChange);
  }, []);

  return isMobile;
}

export default function LaunchRegistration() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [confirmedName, setConfirmedName] = useState("");
  const [confirmedEmail, setConfirmedEmail] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const isMobile = useIsMobile();

  // Modal only exists on mobile: close it if the viewport grows to desktop
  useEffect(() => {
    if (!isMobile && modalOpen) setModalOpen(false);
  }, [isMobile, modalOpen]);

  // Lock body scroll + close on Escape while modal is open
  useEffect(() => {
    if (!modalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKeyDown);

    // Focus the first field when the modal opens
    const t = setTimeout(() => {
      document.getElementById("registrant-name")?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen]);

  const resetForm = () => {
    setName("");
    setEmail("");
    setEmailError(false);
    setServerError("");
    setSubmitted(false);
    setConfirmedName("");
    setConfirmedEmail("");
  };

  const openModal = () => setModalOpen(true);

  const closeModal = () => {
    setModalOpen(false);
    // If registration finished, give a fresh form next time
    if (submitted) resetForm();
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (emailError) setEmailError(false);
    if (serverError) setServerError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const emailVal = email.trim();
    const nameVal = name.trim();

    if (!EMAIL_REGEX.test(emailVal)) {
      setEmailError(true);
      document.getElementById("registrant-email")?.focus();
      return;
    }

    setLoading(true);
    setServerError("");

    try {
      await axiosInstance.post("/api/registration", {
        name: nameVal,
        email: emailVal,
      });

      setConfirmedName(nameVal);
      setConfirmedEmail(emailVal);
      setSubmitted(true);
    } catch (err) {
      setServerError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Something went wrong. Please try again in a moment."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    resetForm();
    setTimeout(() => document.getElementById("registrant-name")?.focus(), 0);
  };

  const greeting = confirmedName ? `${confirmedName}, we` : "We";

  /* ---------- Form / success body (shared by desktop card and mobile modal) ---------- */
  const formBody = !submitted ? (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-lr-gutter-lg"
    >
      {/* Name */}
      <label className="flex flex-col gap-lr-gutter-sm w-full">
        <span className="font-lr-label text-lr-label-lg text-lr-on-surface">
          Your name
        </span>
        <input
          id="registrant-name"
          name="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          placeholder="e.g. Mir Taqi or Maya Lin"
          aria-describedby="registrant-name-hint"
          className="w-full rounded-lr border border-lr-outline-variant bg-lr-surface-container-lowest px-lr-gutter-md py-lr-gutter-md font-lr-body text-lr-body-md text-lr-on-surface placeholder:text-lr-on-surface-variant focus:border-lr-primary focus:ring-1 focus:ring-lr-primary focus:outline-none transition-colors duration-lr-state-change ease-lr-state-change"
        />
        <span
          id="registrant-name-hint"
          className="font-lr-label text-lr-label-sm text-lr-on-surface-variant"
        >
          Optional — how we'll address your launch note
        </span>
      </label>

      {/* Email */}
      <label className="flex flex-col gap-lr-gutter-sm w-full">
        <span className="font-lr-label text-lr-label-lg text-lr-on-surface">
          Email address
        </span>
        <div className="relative flex items-center">
          <MailIcon className="w-5 h-5 absolute left-lr-gutter-md text-lr-on-surface-variant pointer-events-none" />
          <input
            id="registrant-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={handleEmailChange}
            autoComplete="email"
            inputMode="email"
            placeholder="you@domain.com"
            aria-invalid={emailError ? "true" : undefined}
            aria-describedby={
              emailError ? "registrant-email-error" : "registrant-email-hint"
            }
            className={`w-full rounded-lr border bg-lr-surface-container-lowest pl-lr-section pr-lr-gutter-md py-lr-gutter-md font-lr-body text-lr-body-md text-lr-on-surface placeholder:text-lr-on-surface-variant focus:ring-1 focus:outline-none transition-colors duration-lr-state-change ease-lr-state-change ${
              emailError
                ? "border-lr-error focus:border-lr-error focus:ring-lr-error"
                : "border-lr-outline-variant focus:border-lr-primary focus:ring-lr-primary"
            }`}
          />
        </div>

        {emailError ? (
          <span
            id="registrant-email-error"
            role="alert"
            className="font-lr-label text-lr-label-sm text-lr-error"
          >
            Please enter a valid email address to receive your launch notice.
          </span>
        ) : (
          <span
            id="registrant-email-hint"
            className="font-lr-label text-lr-label-sm text-lr-on-surface-variant"
          >
            We'll send one note when Alfaz opens on 1 January 2027
          </span>
        )}
      </label>

      {serverError && (
        <div
          role="alert"
          className="rounded-lr border border-lr-error bg-lr-error-container px-lr-gutter-md py-lr-gutter-sm font-lr-body text-lr-body-md text-lr-on-error-container"
        >
          {serverError}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-lr-gutter-sm rounded-lr px-lr-gutter-lg py-lr-gutter-md bg-lr-primary text-lr-on-primary font-lr-label text-lr-label-lg hover:bg-lr-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lr-primary transition-colors duration-lr-state-change ease-lr-state-change cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
      >
        <BellIcon className="w-5 h-5" />
        <span>{loading ? "Registering…" : "Notify me at launch"}</span>
      </button>

      <p className="font-lr-label text-lr-label-sm text-lr-on-surface-variant text-center">
        No newsletters or spam — just a single invitation on launch day.
      </p>
    </form>
  ) : (
    <div className="flex flex-col gap-lr-gutter-lg">
      <article className="rounded-lr bg-lr-surface-container-low border border-lr-outline-variant p-lr-gutter-lg flex flex-col gap-lr-gutter-sm">
        <header className="flex items-center gap-lr-gutter-sm">
          <CheckCircleIcon className="w-6 h-6 text-lr-primary" />
          <h3 className="font-lr-title text-lr-title-md text-lr-on-surface">
            You're on the launch list
          </h3>
        </header>
        <p className="font-lr-body text-lr-body-md text-lr-on-surface-variant">
          {`${greeting}'ll send your launch notification to ${confirmedEmail} on 1 January 2027.`}
        </p>
      </article>

      <button
        type="button"
        onClick={handleReset}
        className="w-full inline-flex items-center justify-center gap-lr-gutter-sm rounded-lr px-lr-gutter-lg py-lr-gutter-md bg-lr-surface-container-lowest text-lr-on-surface border border-lr-outline-variant font-lr-label text-lr-label-lg hover:bg-lr-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lr-primary transition-colors duration-lr-state-change ease-lr-state-change cursor-pointer"
      >
        Register another address
      </button>

      {isMobile && (
        <button
          type="button"
          onClick={closeModal}
          className="w-full inline-flex items-center justify-center rounded-lr px-lr-gutter-lg py-lr-gutter-md bg-lr-primary text-lr-on-primary font-lr-label text-lr-label-lg hover:bg-lr-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lr-primary transition-colors duration-lr-state-change ease-lr-state-change cursor-pointer"
        >
          Close
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col justify-between bg-lr-surface text-lr-on-surface antialiased relative overflow-hidden">
      {/* Decorative watermark */}
      <img
        src={logo}
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -left-10 lg:left-[6%] top-1/2 -translate-y-1/2 w-[24rem] h-[30rem] lg:w-[28rem] lg:h-[34rem] object-contain opacity-[0.09]"
      />

      {/* Masthead */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-lr-page-margin pt-lr-gutter-xl pb-lr-gutter-md flex items-center justify-between border-b border-lr-outline-variant">
        <div className="flex items-center gap-lr-gutter-md">
          <img
            src={logo}
            alt="Alfaz logo"
            className="w-10 h-12 object-contain shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-lr-headline text-lr-headline-sm text-lr-on-surface leading-none">
              Alfaz
            </span>
            <span className="font-lr-label text-lr-label-sm text-lr-on-surface-variant">
              Poetry Platform
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end text-right">
          <span className="font-lr-label text-lr-label-sm text-lr-on-surface-variant">
            Launching
          </span>
          <time
            dateTime="2027-01-01"
            className="font-lr-title text-lr-title-md text-lr-on-surface tabular-nums"
          >
            1 January 2027
          </time>
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-lr-page-margin py-lr-gutter-lg lg:py-lr-section flex-1 flex items-start lg:items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-lr-gutter-lg lg:gap-lr-section items-center">
          {/* Left column */}
          <section className="lg:col-span-6 flex flex-col gap-lr-gutter-xl items-start">
            <img
              src={logo}
              alt="Alfaz emblem"
              className="hidden lg:block w-24 h-28 object-contain"
            />

            <div className="flex flex-col gap-lr-gutter-lg">
              <h1 className="font-lr-display text-lr-display-lg-mobile md:text-lr-display-lg text-lr-on-surface text-balance">
                A quiet home for words that stay.
              </h1>

              <div className="w-12 h-0.5 bg-lr-saffron" aria-hidden="true" />

              <p className="hidden lg:block font-lr-body text-lr-body-lg text-lr-on-surface-variant text-pretty max-w-prose">
                <span className="font-semibold text-lr-on-surface">Alfaz</span>{" "}
                is a poetry platform where you can explore{" "}
                <span className="italic font-medium text-lr-on-surface">
                  shayari
                </span>{" "}
                and{" "}
                <span className="italic font-medium text-lr-on-surface">
                  nazms
                </span>{" "}
                by fellow writers—and publish your own verses when we open on{" "}
                <span className="font-semibold text-lr-primary tabular-nums">
                  1 January 2027
                </span>
                .{" "}
                <span className="font-medium text-lr-on-surface">
                  Register so you get notified when it launches.
                </span>
              </p>
            </div>

            <div className="w-full pt-lr-gutter-lg border-t border-lr-outline-variant grid grid-cols-1 sm:grid-cols-2 gap-lr-gutter-lg">
              <div className="flex flex-col gap-lr-gutter-xs">
                <span className="inline-flex items-center gap-lr-gutter-xs font-lr-label text-lr-label-sm text-lr-on-surface-variant">
                  <CalendarIcon className="w-4 h-4 text-lr-primary" />
                  <span>Opening day</span>
                </span>
                <span className="font-lr-title text-lr-title-md text-lr-on-surface tabular-nums">
                  1 January 2027
                </span>
              </div>
              <div className="flex flex-col gap-lr-gutter-xs">
                <span className="inline-flex items-center gap-lr-gutter-xs font-lr-label text-lr-label-sm text-lr-on-surface-variant">
                  <BookIcon className="w-4 h-4 text-lr-primary" />
                  <span>What to expect</span>
                </span>
                <span className="font-lr-body text-lr-body-md text-lr-on-surface">
                  Discover community shayari and nazms, also publish your own
                  
                </span>
              </div>
            </div>
          </section>

          {/* Right column */}
          <section className="lg:col-span-6 w-full max-w-lg lg:ml-auto">
            {isMobile ? (
              /* ---------- MOBILE: call-to-action only ---------- */
              <article className="rounded-lr bg-lr-surface-container-lowest border border-lr-outline-variant p-lr-gutter-lg flex flex-col gap-lr-gutter-md">
                <div className="flex flex-col gap-lr-gutter-xs">
                  <h2 className="font-lr-headline text-lr-headline-lg-mobile text-lr-on-surface">
                    Be the first to know
                  </h2>
                  <p className="font-lr-body text-lr-body-md text-lr-on-surface-variant">
                    Register now and get notified when Alfaz launches on 1
                    January 2027.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openModal}
                  aria-haspopup="dialog"
                  className="w-full inline-flex items-center justify-center gap-lr-gutter-sm rounded-lr px-lr-gutter-lg py-lr-gutter-md bg-lr-primary text-lr-on-primary font-lr-label text-lr-label-lg hover:bg-lr-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lr-primary transition-colors duration-lr-state-change ease-lr-state-change cursor-pointer"
                >
                  <BellIcon className="w-5 h-5" />
                  <span>Register now</span>
                </button>
              </article>
            ) : (
              /* ---------- DESKTOP: full registration card ---------- */
              <article className="rounded-lr bg-lr-surface-container-lowest border border-lr-outline-variant p-lr-gutter-xl flex flex-col gap-lr-gutter-lg">
                <header className="flex flex-col gap-lr-gutter-xs pb-lr-gutter-md border-b border-lr-outline-variant">
                  <h2 className="font-lr-headline text-lr-headline-lg-mobile md:text-lr-headline-lg text-lr-on-surface">
                    Join the launch list
                  </h2>
                  <p className="font-lr-body text-lr-body-md text-lr-on-surface-variant">
                    Register so you get notified when it launches on 1 January
                    2027.
                  </p>
                </header>

                {formBody}
              </article>
            )}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto px-lr-page-margin py-lr-gutter-lg border-t border-lr-outline-variant flex flex-col sm:flex-row items-center justify-between gap-lr-gutter-sm">
        <p className="font-lr-label text-lr-label-sm text-lr-on-surface-variant">
          Alfaz — A home for poetry &amp; verse
        </p>
        <p className="font-lr-label text-lr-label-sm text-lr-on-surface-variant">
          Questions?{" "}
          <a
            href="mailto:alfaz.platform@gmail.com"
            className="text-lr-primary underline underline-offset-2 hover:text-lr-primary-container transition-colors duration-lr-state-change ease-lr-state-change"
          >
            alfaz.platform@gmail.com
          </a>
        </p>
        <p className="font-lr-label text-lr-label-sm text-lr-on-surface-variant tabular-nums">
          Launching 1 January 2027
        </p>
      </footer>

      {/* ---------- MOBILE MODAL ---------- */}
      {isMobile && modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="registration-modal-title"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={closeModal}
            aria-hidden="true"
          />

          {/* Sheet */}
          <div className="relative w-full max-h-[92vh] overflow-y-auto rounded-t-2xl bg-lr-surface-container-lowest border-t border-x border-lr-outline-variant p-lr-gutter-lg flex flex-col gap-lr-gutter-lg shadow-xl">
            <header className="flex items-start justify-between gap-lr-gutter-md pb-lr-gutter-md border-b border-lr-outline-variant">
              <div className="flex flex-col gap-lr-gutter-xs">
                <h2
                  id="registration-modal-title"
                  className="font-lr-headline text-lr-headline-lg-mobile text-lr-on-surface"
                >
                  Join the launch list
                </h2>
                <p className="font-lr-body text-lr-body-md text-lr-on-surface-variant">
                  Register so you get notified when it launches on 1 January
                  2027.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close registration form"
                className="shrink-0 rounded-lr p-lr-gutter-xs text-lr-on-surface-variant hover:bg-lr-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lr-primary cursor-pointer"
              >
                <CloseIcon className="w-6 h-6" />
              </button>
            </header>

            {formBody}
          </div>
        </div>
      )}
    </div>
  );
}