import {
  LayoutDashboard,
  CheckSquare,
  BookOpen,
  GraduationCap,
  CalendarDays,
  Timer,
  Settings,
  GraduationCap as Logo
} from "lucide-react";
import { NavLink } from "react-router-dom";
import "../styles/Sidebar.css";
const Sidebar = () => {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/" },
    { name: "My Tasks", icon: CheckSquare, path: "/tasks" },
    { name: "My Notes", icon: BookOpen, path: "/notes" },
    { name: "Preparation", icon: GraduationCap, path: "/preparation" },
    { name: "Study Planner", icon: CalendarDays, path: "/planner" },
    { name: "Focus Room", icon: Timer, path: "/focus" },
  ];

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <Logo size={28} />
        <h2>StudyFlow</h2>
      </div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              end={item.path === "/"}
              className="sidebar-link"
              key={item.name}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/settings" className="sidebar-link">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>
      </div>

    </aside>
  );
};

export default Sidebar;