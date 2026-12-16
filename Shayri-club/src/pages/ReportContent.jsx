import React, { useEffect, useState } from "react";
import { UserCog, Bell, Lock, Shield, HelpCircle, Gavel, AlertTriangle, Menu, ImagePlus, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { tailwindConfig } from "./ReportProblem";
import axiosInstance from "@/Apis/axiosInstance";

const NAV = [
  ["account", "Account", UserCog],
  ["notifications", "Notifications", Bell],
  ["privacy", "Privacy", Lock],
  ["security", "Security", Shield],
  ["support", "Support & Feedback", HelpCircle],
  ["legal", "Legal", Gavel],
  ["danger", "Danger Zone", AlertTriangle],
];

const REASONS = [
  "Spam or misleading",
  "Harassment or bullying",
  "Hate speech",
  "Violence or dangerous content",
  "Nudity or sexual content",
  "Copyright violation",
  "Other",
];

const EMPTY = { contentType: "", contentReference: "", reportReason: "", reportDescription: "" };
const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_IMAGES = 5;
const field =
  "w-full bg-surface-low border border-border-strong px-sm py-2 text-body-md text-on-surface focus:ring-0 focus:border-on-surface";
const label = "flex flex-col gap-xs text-body-md font-semibold text-on-surface";

export default function ReportContent() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [images, setImages] = useState([]); // { file, url } - preview only, not sent
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://cdn.tailwindcss.com?plugins=forms";
    script.onload = () => {
      window.tailwind.config = tailwindConfig;
      requestAnimationFrame(() => setReady(true));
    };
    document.head.appendChild(script);
    document.documentElement.classList.add("dark");
    return () => script.remove();
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addImages = (list) => {
    const files = Array.from(list);
    const valid = files
      .filter((f) => ["image/png", "image/jpeg", "image/webp"].includes(f.type) && f.size <= MAX_SIZE)
      .slice(0, MAX_IMAGES - images.length);
    setImages([...images, ...valid.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    setError(valid.length < files.length ? "Some images were skipped. Add up to 5 PNG, JPG or WEBP files, 10MB each." : "");
  };

  const removeImage = (url) => {
    URL.revokeObjectURL(url);
    setImages(images.filter((i) => i.url !== url));
  };

  const reset = () => {
    images.forEach((i) => URL.revokeObjectURL(i.url));
    setImages([]);
    setForm(EMPTY);
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (Object.values(form).some((v) => !v.trim())) {
      setError("Please fill in all fields.");
      return;
    }
    setSending(true);
    setError("");
    try {
      const response = await axiosInstance.post("/api/reportcontent", {
        body: form, // images are not included
      },{withCredentials: true});
      const data = response.data;
      if (response.data?.success !== true) {
        throw new Error(data?.message || `Request failed with status ${response.status}`);
      }
      reset();
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError("Could not submit the report. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (!ready) {
    return <div style={{ minHeight: "100vh", background: "#141313", color: "#8e9192", padding: 24 }}>Loading...</div>;
  }

  return (
    <div className="h-screen flex bg-surface text-on-surface overflow-hidden">
      {navOpen && <div className="fixed inset-0 z-20 bg-black/60 md:hidden" onClick={() => setNavOpen(false)} />}
      <aside
        className={`${navOpen ? "flex" : "hidden"} md:flex fixed md:static inset-y-0 left-0 z-30 w-64 shrink-0 flex-col py-xl px-md bg-surface border-r border-border-subtle overflow-y-auto`}
      >
        <h1 className="text-2xl font-bold px-md">Settings</h1>
        <p className="text-xs text-on-surface-variant px-md mt-sm mb-xl">Technical Console v1.0</p>
        {NAV.map(([id, text, Icon]) => (
          <button
            key={id}
            onClick={() => navigate(`/settings/${id}`)}
            className={`flex items-center gap-md py-3 px-md text-xs font-semibold text-left border-l-2 ${
              id === "support" ? "border-primary bg-surface-container-high" : "border-transparent"
            } ${id === "danger" ? "text-danger-accent" : ""}`}
          >
            <Icon size={20} /> {text}
          </button>
        ))}
      </aside>

      <main className="flex-1 overflow-y-auto p-md md:p-gutter">
        <button className="md:hidden mb-md" aria-label="Open menu" onClick={() => setNavOpen(true)}>
          <Menu />
        </button>
        <div className="max-w-3xl mx-auto">
          <h2 className="text-headline-lg border-b border-border-subtle pb-md mb-lg">Report Content</h2>
          <form onSubmit={submit} noValidate className="flex flex-col gap-md bg-surface-mid border border-border-subtle p-lg">
            <div className="grid md:grid-cols-2 gap-md">
              <label className={label}>
                Content type
                <select name="contentType" value={form.contentType} onChange={change} className={field}>
                  <option value="" disabled>Select type...</option>
                  <option value="post">Post</option>
                  <option value="comment">Comment</option>
                  <option value="profile">User profile</option>
                  <option value="message">Message</option>
                </select>
              </label>
              <label className={label}>
                Reason
                <select name="reportReason" value={form.reportReason} onChange={change} className={field}>
                  <option value="" disabled>Select reason...</option>
                  {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </label>
            </div>
            <label className={label}>
              Content link or ID
              <input name="contentReference" value={form.contentReference} onChange={change} autoComplete="off" className={field} placeholder="Paste the link or ID" />
            </label>
            <label className={label}>
              Describe the issue
              <textarea name="reportDescription" value={form.reportDescription} onChange={change} rows="6" className={field} placeholder="What is wrong with this content?" />
            </label>

            <label
              className="flex flex-col items-center gap-sm border-2 border-dashed border-border-strong bg-surface-low p-lg cursor-pointer focus-within:border-on-surface"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                addImages(e.dataTransfer.files);
              }}
            >
              <ImagePlus />
              <span className="text-body-md">Drop images here or click to browse</span>
              <span className="text-body-sm text-on-surface-variant">Up to 5 images, 10MB each</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                className="sr-only"
                onChange={(e) => {
                  addImages(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
            {images.length > 0 && (
              <div className="flex flex-wrap gap-sm">
                {images.map(({ file, url }) => (
                  <div key={url} className="relative">
                    <img src={url} alt={file.name} className="w-20 h-20 object-cover border border-border-strong" />
                    <button type="button" aria-label={`Remove ${file.name}`} onClick={() => removeImage(url)} className="absolute top-0 right-0 bg-surface px-xs">✕</button>
                  </div>
                ))}
              </div>
            )}

            {error && <p role="alert" className="text-body-md text-error">{error}</p>}
            <div className="flex justify-end gap-md border-t border-border-subtle pt-md">
              <button type="button" onClick={reset} disabled={sending} className="px-md py-sm border border-border-strong">Cancel</button>
              <button type="submit" disabled={sending} className="px-md py-sm bg-on-surface text-surface-lowest font-semibold disabled:opacity-50">
                {sending ? "Submitting..." : "Submit report"}
              </button>
            </div>
          </form>
        </div>
      </main>

      {success && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-md">
          <div role="dialog" aria-modal="true" aria-label="Report submitted" className="w-full max-w-sm flex flex-col items-center gap-md bg-surface-mid border border-border-strong p-lg text-center">
            <CheckCircle size={40} />
            <p className="text-headline-sm">Report submitted</p>
            <button autoFocus onClick={() => setSuccess(false)} className="px-md py-sm bg-on-surface text-surface-lowest font-semibold">OK</button>
          </div>
        </div>
      )}
    </div>
  );
}