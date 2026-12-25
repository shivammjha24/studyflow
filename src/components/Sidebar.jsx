import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CheckSquare,
  FileText,
  BookOpen,
  Timer,
  Calendar,
  Settings,
  LogOut,
  GraduationCap,
  X,
} from "lucide-react";
import "../styles/Sidebar.css";

function Sidebar({ isOpen, onClose, user, onLogout }) {
  const navigate = useNavigate();

  const navItems = [
    { path: "/", label: "Dashboard", icon: LayoutDashboard },
    { path: "/tasks", label: "Tasks", icon: CheckSquare },
    { path: "/notes", label: "Notes", icon: FileText },
    { path: "/preparation", label: "Preparation", icon: BookOpen },
    { path: "/focus", label: "Focus Room", icon: Timer },
    { path: "/planner", label: "Study Planner", icon: Calendar },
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
          <div className="sidebar-avatar">{initial}</div>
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