import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Bell, Clock, X, Flame, Pencil, Mail } from "lucide-react";
import { authFetch } from "../utils/api";
import "../styles/Header.css";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const AVATAR_KEY = "studyflow_profile_avatar_v1";

const getTodayShort = () => {
  const jsDay = new Date().getDay();
  return jsDay === 0 ? "Sun" : DAYS[jsDay - 1];
};

const formatTime12 = (time24) => {
  if (!time24) return "";
  const [hStr, mStr] = time24.split(":");
  let h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
};

// MongoDB completedByDate se daily streak calculate karega
const calculateStreak = (completedByDate = {}) => {
  let streak = 0;
  const cursor = new Date();

  while (true) {
    const key = cursor.toISOString().split("T")[0];
    const done = completedByDate[key];
    if (Array.isArray(done) && done.length > 0) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (streak === 0) {
      // agar aaj ka abhi complete nahi hua toh kal se check karein
      cursor.setDate(cursor.getDate() - 1);
      const yKey = cursor.toISOString().split("T")[0];
      if (!Array.isArray(completedByDate[yKey]) || completedByDate[yKey].length === 0) {
        break;
      }
    } else {
      break;
    }
  }
  return streak;
};

function Header({
  subtitle = "Stay organized and keep your study streak going.",
  user,
  onMenuClick,
}) {
  const navigate = useNavigate();
  const profileRef = useRef(null);
  const [showFullAvatar, setShowFullAvatar] = useState(false);

  const fullName = user?.name || "Student";
  const firstName = fullName.trim().split(" ")[0];
  const initial = firstName.charAt(0).toUpperCase();

  const [avatarUrl, setAvatarUrl] = useState(
    () => user?.avatar || localStorage.getItem(AVATAR_KEY) || ""
  );
  const [streak, setStreak] = useState(0);
  const [showProfileCard, setShowProfileCard] = useState(false);

  const [todayRoutine, setTodayRoutine] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [activeToast, setActiveToast] = useState(null);
  const notifiedRef = useRef(new Set());

  // Settings se photo update hone par live sync
  useEffect(() => {
    const syncAvatar = () => {
      setAvatarUrl(localStorage.getItem(AVATAR_KEY) || user?.avatar || "");
    };
    window.addEventListener("studyflow-profile-updated", syncAvatar);
    return () => window.removeEventListener("studyflow-profile-updated", syncAvatar);
  }, [user]);

  // Outside click par profile card band karein
  useEffect(() => {
    const handleOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileCard(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const loadTodayRoutine = async () => {
    try {
      const res = await authFetch(`${import.meta.env.VITE_API_URL}/api/routine`);
      const data = await res.json();
      if (res.ok) {
        const filtered = (data.slots || [])
          .filter((s) => s.day === getTodayShort())
          .sort((a, b) => a.startTime.localeCompare(b.startTime));
        setTodayRoutine(filtered);
        setStreak(calculateStreak(data.completedByDate || {}));
      }
    } catch {
      setTodayRoutine([]);
    }
  };

  useEffect(() => {
    loadTodayRoutine();
    window.addEventListener("studyflow-routine-updated", loadTodayRoutine);
    return () => window.removeEventListener("studyflow-routine-updated", loadTodayRoutine);
  }, []);

  // Check every 30 seconds if any routine slot starts right now
  useEffect(() => {
    const checkSchedule = () => {
      const now = new Date();
      const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;
      const todayKey = now.toISOString().split("T")[0];

      todayRoutine.forEach((slot) => {
        const uniqueKey = `${todayKey}-${slot._id}-${slot.startTime}`;
        if (slot.startTime === currentHHMM && !notifiedRef.current.has(uniqueKey)) {
          notifiedRef.current.add(uniqueKey);

          const msg = `It's time for ${slot.subject} (${formatTime12(slot.startTime)} – ${formatTime12(slot.endTime)})`;
          setActiveToast({ subject: slot.subject, message: msg });

          if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            new Notification("StudyFlow Reminder", { body: msg });
          }

          setTimeout(() => setActiveToast(null), 10000);
        }
      });
    };

    const interval = setInterval(checkSchedule, 30000);
    return () => clearInterval(interval);
  }, [todayRoutine]);

  return (
    <>
      <header className="header">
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
            <h2>Welcome, {firstName}</h2>
            <p>{subtitle}</p>
          </div>
        </div>

        <div className="header-actions">
          {/* Notification Bell */}
          <div className="notif-wrapper">
            <button
              type="button"
              className="notification-btn"
              aria-label="Notifications"
              onClick={() => {
                setShowNotifs((prev) => !prev);
                setShowProfileCard(false);
              }}
            >
              <Bell size={18} />
              {todayRoutine.length > 0 && <span className="notification-dot" />}
            </button>

            {showNotifs && (
              <div className="notif-dropdown">
                <div className="notif-dropdown-header">
                  <strong>Today&apos;s Routine ({getTodayShort()})</strong>
                  <button type="button" onClick={() => setShowNotifs(false)}>
                    <X size={15} />
                  </button>
                </div>

                {todayRoutine.length === 0 ? (
                  <p className="notif-empty">
                    No routine set for today. Add slots in Study Planner!
                  </p>
                ) : (
                  <div className="notif-list">
                    {todayRoutine.map((slot) => (
                      <div className="notif-item" key={slot._id}>
                        <strong>It&apos;s time for {slot.subject}</strong>
                        <span>
                          <Clock size={12} /> {formatTime12(slot.startTime)} –{" "}
                          {formatTime12(slot.endTime)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  className="notif-open-planner"
                  onClick={() => {
                    setShowNotifs(false);
                    navigate("/planner");
                  }}
                >
                  Open Study Planner
                </button>
              </div>
            )}
          </div>

          {/* Profile Icon -> Beautiful Profile Card */}
          <div className="profile-wrapper" ref={profileRef}>
            <button
              type="button"
              className="profile-icon-btn"
              onClick={() => {
                setShowProfileCard((prev) => !prev);
                setShowNotifs(false);
              }}
              aria-label="Open profile card"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={firstName} className="profile-avatar-img" />
              ) : (
                <div className="profile-avatar">{initial}</div>
              )}
            </button>

            {showProfileCard && (
              <div className="sf-profile-card">
                <div className="sf-profile-cover" />

                <div className="sf-profile-body">
                  <div
                    className="sf-profile-pic-wrap"
                    onClick={() => avatarUrl && setShowFullAvatar(true)}
                    style={{ cursor: avatarUrl ? "zoom-in" : "default" }}
                    title={avatarUrl ? "Click to view full photo" : ""}
                  >
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={fullName} className="sf-profile-pic" />
                    ) : (
                      <div className="sf-profile-pic sf-profile-pic-fallback">{initial}</div>
                    )}
                  </div>

                  <h3 className="sf-profile-name">{fullName}</h3>
                  <p className="sf-profile-email">
                    <Mail size={12} />
                    {user?.email || "StudyFlow Member"}
                  </p>

                  <div className="sf-streak-badge">
                    <Flame size={16} />
                    <div>
                      <strong>{streak} Day{streak === 1 ? "" : "s"} Streak</strong>
                      <span>Keep your daily study going!</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="sf-edit-profile-btn"
                    onClick={() => {
                      setShowProfileCard(false);
                      navigate("/settings");
                    }}
                  >
                    <Pencil size={14} />
                    Edit Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {activeToast && (
        <div className="routine-toast">
          <Bell size={18} />
          <div>
            <strong>StudyFlow Reminder</strong>
            <p>{activeToast.message}</p>
          </div>
          <button type="button" onClick={() => setActiveToast(null)}>
            <X size={16} />
          </button>
        </div>
      )}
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
            alt={fullName}
            className="sf-lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}

export default Header;