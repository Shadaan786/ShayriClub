import React, { useEffect, useRef, useState } from "react";
import axiosInstance from "@/Apis/axiosInstance";
import { Field, Row, SectionHeader, SaveButton } from "./SettingsPrimitives";
import { colors } from "./theme";

export default function AccountSection() {
  const [user, setUser] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const fetchUserDetails = () => {
    axiosInstance
      .get("/api/userId", { withCredentials: true })
      .then((response) => {
        setUser(response.data);
      });
  };

  const handleProfilePicDeletion=()=>{
    axiosInstance.post('/api/deleteProflePic',{job: "delete my damn pic"},{withCredentials:true})
    .then((response)=>{
      
    }).catch((error)=>{
      console.error("Error while deleting profile pic", error);
    })
  }

  useEffect(() => {
    fetchUserDetails();
  }, []);

  const handleSaveAccount = () => {
    // No editable account fields yet (Full Name / Email are disabled) —
    // hook this up once those fields become editable.
  };

  // Open the native file picker
  const handleChangeAvatarClick = () => {
    fileInputRef.current?.click();
  };

  // Runs when a file is selected
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic validation
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setUploading(true);

    try {
      const formData = new FormData();
      // IMPORTANT: append text fields BEFORE the file so multer
      // can read req.body.fileType inside destination/filename callbacks
      formData.append("fileType", "profilePic");
      formData.append("profilePic", file); // field name multer expects

      await axiosInstance.post("/api/upload", formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Refresh user to show new profile picture
      fetchUserDetails();
    } catch (err) {
      console.error(err);
      setError("Failed to upload profile picture. Please try again.");
    } finally {
      setUploading(false);
      e.target.value = ""; // allow re-selecting the same file
    }
  };

  return (
    <div>
      <SectionHeader
        title="Account Settings"
        description="Manage your personal information and preferences."
      />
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
    </div>
  );
}