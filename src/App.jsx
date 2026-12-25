import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Notes from "./pages/Notes";
import Preparation from "./pages/Preparation";
import StudyPlanner from "./pages/StudyPlanner";
import FocusRoom from "./pages/FocusRoom";
import Settings from "./pages/Settings";
import Auth from "./pages/Auth";

import "./App.css";

function App() {
  const [user, setUser] = useState(null);

  // Page refresh hone par check karein ki user pehle se login hai ya nahi
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Real Logout function
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Agar user login nahi hai, toh sirf Auth (Login / Sign Up) page dikhao
  if (!user) {
    return <Auth onLoginSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <Router>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Header />
          <div className="page-container">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/preparation" element={<Preparation />} />
              <Route path="/planner" element={<StudyPlanner />} />
              <Route path="/focus" element={<FocusRoom />} />
              <Route
                path="/settings"
                element={<Settings user={user} onLogout={handleLogout} />}
              />
            </Routes>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;