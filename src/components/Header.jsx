import { useNavigate } from "react-router-dom";
import { Menu, Search, Bell } from "lucide-react";
import "../styles/Header.css";

function Header({
  title = "Welcome back!",
  subtitle = "Stay organized and keep your study streak going.",
  user,
  onMenuClick,
  searchQuery,
  onSearchChange,
}) {
  const navigate = useNavigate();
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "S";

  return (
    <header className="header">
      {/* Left: Hamburger Button (Mobile) + Title */}
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <div className="header-title">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>

      {/* Right: Search + Notification + Profile */}
      <div className="header-actions">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search tasks, notes..."
            value={searchQuery || ""}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="notification-btn"
          aria-label="Notifications"
          onClick={() => navigate("/tasks")}
        >
          <Bell size={18} />
          <span className="notification-dot" />
        </button>

        <div
          className="profile"
          onClick={() => navigate("/settings")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter") navigate("/settings");
          }}
        >
          <div className="profile-avatar">{initial}</div>
          <div className="profile-info">
            <h4>{user?.name || "Student"}</h4>
            <p>{user?.email || "StudyFlow Member"}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;