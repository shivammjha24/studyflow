import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Notes from "./pages/Notes";
import Preparation from "./pages/Preparation";
import FocusRoom from "./pages/FocusRoom";
import StudyPlanner from "./pages/StudyPlanner";
import Settings from "./pages/Settings";
import Auth from "./pages/Auth";
import Syllabus from "./pages/Syllabus";

import "./App.css";

// Page ke hisaab se dynamic Header title/subtitle
const PAGE_META = {
  "/": {
    title: "Dashboard",
    subtitle: "Overview of your tasks, notes, and study progress",
  },
  "/planner": {
    title: "Study Planner",
    subtitle: "Schedule your daily and weekly study blocks",
  },
  "/tasks": {
    title: "Tasks",
    subtitle: "Manage your daily assignments and deadlines",
  },
  "/syllabus": {
    title: "Syllabus",
    subtitle: "Track subject, chapter, and topic completion",
  },
  "/preparation": {
    title: "Preparation",
    subtitle: "Track syllabus completion and upcoming exams",
  },
  "/focus": {
    title: "Focus Room",
    subtitle: "Stay distraction-free with Pomodoro sessions",
  },
  "/notes": {
    title: "Notes",
    subtitle: "Organize quick study notes and revision guides",
  },
  "/settings": {
    title: "Settings",
    subtitle: "Manage your profile, password, and preferences",
  },
};

function AppLayout({ user, setUser, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();

  // Route change hone par mobile sidebar auto-close ho jaye
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const currentMeta = PAGE_META[location.pathname] || PAGE_META["/"];

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={onLogout}
      />

      <main className="main-content">
        <Header
          title={currentMeta.title}
          subtitle={currentMeta.subtitle}
          user={user}
          onMenuClick={() => setSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <Routes>
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/planner" element={<StudyPlanner />} />
          <Route
            path="/tasks"
            element={<Tasks searchQuery={searchQuery} />}
          />
          <Route path="/syllabus" element={<Syllabus />} />
          <Route path="/preparation" element={<Preparation />} />
          <Route path="/focus" element={<FocusRoom />} />
          <Route
            path="/notes"
            element={<Notes searchQuery={searchQuery} />}
          />
          <Route
            path="/settings"
            element={
              <Settings
                user={user}
                setUser={setUser}
                onLogout={onLogout}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleAuthSuccess = (newToken, newUser) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/auth"
          element={
            token ? (
              <Navigate to="/" replace />
            ) : (
              <Auth onAuthSuccess={handleAuthSuccess} />
            )
          }
        />
        <Route
          path="/*"
          element={
            token ? (
              <AppLayout
                user={user}
                setUser={setUser}
                onLogout={handleLogout}
              />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;