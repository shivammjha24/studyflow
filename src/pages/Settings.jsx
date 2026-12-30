import { useState, useRef } from "react";
import {
  User,
  Lock,
  LogOut,
  CheckCircle2,
  Camera,
  Trash2,
  X,
  Settings as SettingsIcon,
} from "lucide-react";
import "../styles/Settings.css";
import PageHeader from "../components/PageHeader";

const AVATAR_KEY = "studyflow_profile_avatar_v1";
const API_URL = `${import.meta.env.VITE_API_URL}/api/auth`;

const Settings = ({ user, setUser, onLogout }) => {
  const fileInputRef = useRef(null);

  // Profile state
  const [name, setName] = useState(user?.name || "Shivam");
  const [email, setEmail] = useState(user?.email || "student@studyflow.com");
  const [avatarUrl, setAvatarUrl] = useState(
    () => user?.avatar || localStorage.getItem(AVATAR_KEY) || ""
  );
  const [avatarSaving, setAvatarSaving] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [showFullAvatar, setShowFullAvatar] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  // Password state
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passMessage, setPassMessage] = useState("");

  // Helper: Avatar ko MongoDB Atlas mein save/remove karein
  const saveAvatarToDB = async (newAvatar) => {
    setAvatarSaving(true);
    setAvatarError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/avatar`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ avatar: newAvatar }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAvatarError(data.error || "Failed to save avatar.");
        return;
      }

      const updatedUser = data.user || { ...user, avatar: newAvatar };
      setAvatarUrl(updatedUser.avatar || "");
      localStorage.setItem("user", JSON.stringify(updatedUser));

      if (updatedUser.avatar) {
        localStorage.setItem(AVATAR_KEY, updatedUser.avatar);
      } else {
        localStorage.removeItem(AVATAR_KEY);
      }

      if (typeof setUser === "function") {
        setUser(updatedUser);
      }

      window.dispatchEvent(new Event("studyflow-profile-updated"));
    } catch (err) {
      console.error("Avatar sync error:", err);
      setAvatarError("Server error while saving photo.");
    } finally {
      setAvatarSaving(false);
    }
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Please select an image smaller than 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setAvatarUrl(base64);
      saveAvatarToDB(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setShowFullAvatar(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    saveAvatarToDB("");
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileSaved(true);
    window.dispatchEvent(new Event("studyflow-profile-updated"));
    setTimeout(() => setProfileSaved(false), 2500);
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    if (newPass.length < 6) {
      setPassMessage("Password must be at least 6 characters.");
      return;
    }
    if (newPass !== confirmPass) {
      setPassMessage("Passwords do not match.");
      return;
    }
    setPassMessage("Password updated (demo mode).");
    setCurrentPass("");
    setNewPass("");
    setConfirmPass("");
    setTimeout(() => setPassMessage(""), 3000);
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <div className="settings-page">
      <PageHeader
        icon={SettingsIcon}
        title="Settings"
        subtitle="Manage your profile, account security, and preferences"
        theme="indigo"
      />

      <div className="settings-grid">
        {/* Profile Card */}
        <section className="settings-card">
          <div className="settings-card-title">
            <User size={18} />
            <h3>Profile Information</h3>
          </div>

          <div className="avatar-row" style={{ alignItems: "center", gap: "14px" }}>
            <div
              onClick={() =>
                avatarUrl ? setShowFullAvatar(true) : fileInputRef.current?.click()
              }
              style={{
                position: "relative",
                cursor: avatarUrl ? "zoom-in" : "pointer",
                flexShrink: 0,
              }}
              title={
                avatarUrl
                  ? "Click to view full photo"
                  : "Click to upload profile photo"
              }
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name || "Student"}
                  className="settings-avatar"
                  style={{ objectFit: "cover", border: "2px solid #C7D2FE" }}
                />
              ) : (
                <div className="settings-avatar">
                  {name.trim() ? name.trim().charAt(0).toUpperCase() : "S"}
                </div>
              )}

              <span
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                title="Change photo"
                style={{
                  position: "absolute",
                  bottom: "-2px",
                  right: "-2px",
                  width: "22px",
                  height: "22px",
                  borderRadius: "50%",
                  background: "#4F46E5",
                  color: "#FFFFFF",
                  border: "2px solid #FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <Camera size={12} />
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleAvatarUpload}
              />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <h4>{name || "Student"}</h4>
              <p>{email}</p>
              <div style={{ display: "flex", gap: "8px", marginTop: "8px", flexWrap: "wrap", alignItems: "center" }}>
                <button
                  type="button"
                  disabled={avatarSaving}
                  onClick={() => fileInputRef.current?.click()}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "5px 10px",
                    borderRadius: "8px",
                    border: "1px solid #C7D2FE",
                    background: "#EEF2FF",
                    color: "#4F46E5",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: avatarSaving ? "not-allowed" : "pointer",
                    opacity: avatarSaving ? 0.7 : 1,
                  }}
                >
                  <Camera size={13} />
                  {avatarSaving
                    ? "Saving..."
                    : avatarUrl
                    ? "Change Photo"
                    : "Upload Photo"}
                </button>

                {avatarUrl && (
                  <button
                    type="button"
                    disabled={avatarSaving}
                    onClick={handleRemoveAvatar}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      padding: "5px 10px",
                      borderRadius: "8px",
                      border: "1px solid #FECACA",
                      background: "#FEF2F2",
                      color: "#DC2626",
                      fontSize: "12px",
                      fontWeight: 600,
                      cursor: avatarSaving ? "not-allowed" : "pointer",
                      opacity: avatarSaving ? 0.7 : 1,
                    }}
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>
                )}
              </div>
              {avatarError && (
                <p style={{ color: "#DC2626", fontSize: "12px", marginTop: "6px" }}>
                  {avatarError}
                </p>
              )}
            </div>
          </div>

          <form className="settings-form" onSubmit={handleSaveProfile}>
            <label>
              Full Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </label>

            <label>
              Email Address
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <div className="settings-actions">
              <button type="submit" className="save-settings-btn">
                Save Profile
              </button>
              {profileSaved && (
                <span className="saved-msg">
                  <CheckCircle2 size={15} /> Saved!
                </span>
              )}
            </div>
          </form>
        </section>

        {/* Password & Security Card */}
        <section className="settings-card">
          <div className="settings-card-title">
            <Lock size={18} />
            <h3>Password Management</h3>
          </div>

          <form className="settings-form" onSubmit={handleUpdatePassword}>
            <label>
              Current Password
              <input
                type="password"
                placeholder="Enter current password"
                value={currentPass}
                onChange={(e) => setCurrentPass(e.target.value)}
                required
              />
            </label>

            <label>
              New Password
              <input
                type="password"
                placeholder="Minimum 6 characters"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                required
              />
            </label>

            <label>
              Confirm New Password
              <input
                type="password"
                placeholder="Re-enter new password"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                required
              />
            </label>

            <div className="settings-actions">
              <button type="submit" className="save-settings-btn">
                Update Password
              </button>
              {passMessage && <span className="pass-msg">{passMessage}</span>}
            </div>
          </form>
        </section>
      </div>

      {/* Logout Section */}
      <section className="settings-card logout-card">
        <div>
          <h3>Session</h3>
          <p>Sign out of your StudyFlow account on this device.</p>
        </div>
        <button type="button" className="logout-btn" onClick={handleLogout}>
          <LogOut size={16} />
          Logout
        </button>
      </section>

      {/* Full-size Profile Photo Lightbox */}
      {showFullAvatar && avatarUrl && (
        <div
          className="sf-avatar-lightbox"
          onClick={() => setShowFullAvatar(false)}
        >
          <button
            type="button"
            className="sf-lightbox-close"
            onClick={() => setShowFullAvatar(false)}
            aria-label="Close full photo"
          >
            <X size={22} />
          </button>
          <img
            src={avatarUrl}
            alt={name || "Profile"}
            className="sf-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default Settings;