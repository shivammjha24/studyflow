import { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  FileText,
  BookOpen,
  Timer,
  Calendar,
  ListChecks,
  Settings,
  LogOut,
  GraduationCap,
  X,
} from "lucide-react";
import "../styles/Sidebar.css";

const AVATAR_KEY = "studyflow_profile_avatar_v1";

function Sidebar({ isOpen, onClose, user, onLogout }) {
  const navigate = useNavigate();

  const [avatarUrl, setAvatarUrl] = useState(
    () => user?.avatar || localStorage.getItem(AVATAR_KEY) || ""
  );

  // Settings se photo upload/remove hone par live sync
  useEffect(() => {
    const syncAvatar = () => {
      setAvatarUrl(localStorage.getItem(AVATAR_KEY) || user?.avatar || "");
    };
    window.addEventListener("studyflow-profile-updated", syncAvatar);
    return () => window.removeEventListener("studyflow-profile-updated", syncAvatar);
  }, [user]);

  const navItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/planner", label: "Study Planner", icon: Calendar },
    { path: "/tasks", label: "Tasks", icon: CheckSquare },
    { path: "/syllabus", label: "Syllabus", icon: ListChecks },
    { path: "/preparation", label: "Preparation", icon: BookOpen },
    { path: "/focus", label: "Focus Room", icon: Timer },
    { path: "/notes", label: "Notes", icon: FileText },
  ];

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    if (onClose) onClose();
    navigate("/auth");
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "S";

  return (
    <>
      {/* Mobile par background blur/dark overlay */}
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        {/* Top Row: Logo + Mobile Close Button */}
        <div className="sidebar-top-row">
          <div className="sidebar-logo">
            <GraduationCap size={28} />
            <h2>StudyFlow</h2>
          </div>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Mobile/Sidebar Profile Summary */}
        <div
          className="sidebar-profile-card"
          onClick={() => {
            navigate("/settings");
            if (onClose) onClose();
          }}
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user?.name || "Student"}
              className="sidebar-avatar"
              style={{ objectFit: "cover", border: "2px solid #C7D2FE" }}
            />
          ) : (
            <div className="sidebar-avatar">{initial}</div>
          )}

          <div className="sidebar-profile-info">
            <h4>{user?.name || "Student"}</h4>
            <p>{user?.email || "StudyFlow Member"}</p>
          </div>
        </div>

        {/* Navigation Links */}
        <p className="sidebar-label">MENU</p>
        <nav className="sidebar-menu">
          {navItems.map(({ path, label, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Section: Settings & Logout */}
        <div className="sidebar-bottom">
          <NavLink
            to="/settings"
            onClick={onClose}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Settings size={20} />
            <span>Settings</span>
          </NavLink>

          <button
            type="button"
            className="sidebar-link sidebar-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;