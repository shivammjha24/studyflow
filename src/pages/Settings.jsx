import { useState } from "react";
import { User, Lock, LogOut, CheckCircle2 } from "lucide-react";
import "../styles/Settings.css";

const Settings = ({ user, onLogout }) => {
  // Profile state
  const [name, setName] = useState(user?.name || "Shivam");
  const [email, setEmail] = useState(user?.email || "student@studyflow.com");
  const [profileSaved, setProfileSaved] = useState(false);

  // Password state
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passMessage, setPassMessage] = useState("");

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setProfileSaved(true);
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
      <div className="settings-header">
        <h2>Settings</h2>
        <p>Manage your profile, account security, and preferences</p>
      </div>

      <div className="settings-grid">
        {/* Profile Card */}
        <section className="settings-card">
          <div className="settings-card-title">
            <User size={18} />
            <h3>Profile Information</h3>
          </div>

          <div className="avatar-row">
            <div className="settings-avatar">
              {name.trim() ? name.trim().charAt(0).toUpperCase() : "S"}
            </div>
            <div>
              <h4>{name || "Student"}</h4>
              <p>{email}</p>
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
    </div>
  );
};

export default Settings;