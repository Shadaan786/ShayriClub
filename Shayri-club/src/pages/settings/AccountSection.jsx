import React, { useEffect, useRef, useState } from "react";
import axiosInstance from "@/Apis/axiosInstance";
import { Field, Row, SectionHeader, SaveButton } from "./SettingsPrimitives";
import { colors } from "./theme";

export default function AccountSection() {
  const [user, setUser] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const fetchUserDetails = async () => {
    const response = await axiosInstance.get("/api/userId", { withCredentials: true });
    setUser(response.data);
  };

  const loadAccount = async () => {
    setLoading(true);
    setError("");
    try {
      await fetchUserDetails();
    } catch (err) {
      console.error(err);
      setError("Couldn't load your account details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccount();
  }, []);

  const handleProfilePicDeletion = () => {
    axiosInstance
      .post("/api/deleteProflePic", { job: "delete my damn pic" }, { withCredentials: true })
      .then((response) => {})
      .catch((error) => {
        console.error("Error while deleting profile pic", error);
      });
  };

  const handleSaveAccount = () => {
    // No editable account fields yet (Full Name / Email are disabled) —
    // hook this up once those fields become editable.
  };

  // Open the native file picker
  const handleChangeAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      input.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      input.value = "";
      return;
    }

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      // Append text fields BEFORE the file so multer can read
      // req.body.fileType inside destination/filename callbacks
      formData.append("fileType", "profilePic");
      formData.append("profilePic", file);

      await axiosInstance.post("/api/upload", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });
      await fetchUserDetails();
    } catch (err) {
      console.error(err);
      setError("Failed to upload profile picture. Please try again.");
    } finally {
      setUploading(false);
      input.value = ""; // allow re-selecting the same file
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div
          role="status"
          className="flex flex-col items-center justify-center gap-3 py-16"
          style={{ color: colors.onSurface }}
        >
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full border-2 border-current border-t-transparent animate-spin"
          />
          <p className="text-xs font-semibold tracking-wide">Loading your account...</p>
        </div>
      );
    }

    if (!user) {
      return (
        <div role="alert" className="mb-6 text-sm" style={{ color: colors.onSurface }}>
          <p className="mb-2">{error}</p>
          <button type="button" onClick={loadAccount} className="text-xs font-semibold underline">
            Try again
          </button>
        </div>
      );
    }

    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Field label="Full Name" defaultValue={user.name} />
          <Field label="Email Address" type="email" defaultValue={user.email} />
        </div>
        <div className="mb-6">
          <label
            className="block text-xs font-semibold tracking-wider mb-2"
            style={{ color: colors.onSurface }}
          >
            Profile Picture
          </label>
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 flex items-center justify-center overflow-hidden shrink-0">
              <img className="h-full w-full rounded-full object-cover" src={user.profilePic} alt="" />
            </div>

            {/* Hidden file input */}
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={handleChangeAvatarClick}
              disabled={uploading}
              className="px-4 py-2 text-xs font-semibold tracking-wide transition-colors disabled:opacity-60"
              style={{ backgroundColor: colors.surfaceMid, border: `1px solid ${colors.onSurface}`, color: colors.onSurface }}
            >
              {uploading ? "Uploading..." : "Change Avatar"}
            </button>
            <button onClick={handleProfilePicDeletion} className="text-xs font-semibold underline" style={{ color: colors.onSurfaceVariant }}>
              Remove
            </button>
          </div>
          {error && (
            <p className="text-xs mt-2" style={{ color: "red" }}>
              {error}
            </p>
          )}
        </div>
        <div className="space-y-1 mt-6"></div>
        <SaveButton onClick={handleSaveAccount} />
      </>
    );
  };

  return (
    <div>
      <SectionHeader
        title="Account Settings"
        description="Manage your personal information and preferences."
      />
      {renderContent()}
    </div>
  );
}