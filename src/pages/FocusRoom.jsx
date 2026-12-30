import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Play, Pause, RotateCcw, CheckCircle2, Clock, Timer } from "lucide-react";
import "../styles/FocusRoom.css";
import { authFetch } from "../utils/api";
import PageHeader from "../components/PageHeader";

const API_URL = `${import.meta.env.VITE_API_URL}/api/focus`;

const FocusRoom = () => {
  const location = useLocation();
  const routineData = location.state || {};

  // Agar routine se aaya hai toh uska duration & topic/subject, warna default
  const initialMinutes = routineData.durationMinutes || 25;
  const initialSubject = routineData.topic
    ? `${routineData.subject}: ${routineData.topic}`
    : routineData.subject || "General Study";

  const [durationMinutes, setDurationMinutes] = useState(initialMinutes);
  const [secondsLeft, setSecondsLeft] = useState(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [subject, setSubject] = useState(initialSubject);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [savedMsg, setSavedMsg] = useState("");

  // 1. Today's focus minutes fetch karein
  useEffect(() => {
    const fetchFocusStats = async () => {
      try {
        const res = await authFetch(API_URL);
        const data = await res.json();
        setTodayMinutes(data.todayMinutes || 0);
      } catch (err) {
        console.error("Error fetching focus stats:", err);
      }
    };
    fetchFocusStats();
  }, []);

  // 2. Agar doosre routine slot se /focus par aaye toh state update karein
  useEffect(() => {
    if (routineData.durationMinutes || routineData.subject) {
      const mins = routineData.durationMinutes || 25;
      setIsRunning(false);
      setDurationMinutes(mins);
      setSecondsLeft(mins * 60);
      setSubject(
        routineData.topic
          ? `${routineData.subject}: ${routineData.topic}`
          : routineData.subject || "General Study"
      );
    }
  }, [routineData.durationMinutes, routineData.subject, routineData.topic]);

  // 3. Completed session MongoDB mein save karein
  const saveFocusSession = async (mins) => {
    try {
      const res = await authFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          durationMinutes: mins,
          subject: subject.trim() || "General Study",
        }),
      });
      if (res.ok) {
        setTodayMinutes((prev) => prev + mins);
        setSavedMsg(`+${mins} min saved to MongoDB!`);
        setTimeout(() => setSavedMsg(""), 3000);
      }
    } catch (err) {
      console.error("Error saving focus session:", err);
    }
  };

  // 4. Countdown timer logic
  useEffect(() => {
    if (!isRunning) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsRunning(false);
          saveFocusSession(durationMinutes);
          return durationMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, durationMinutes]);

  const handlePreset = (mins) => {
    setIsRunning(false);
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const formatTime = (totalSecs) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <div className="focus-page">
      <PageHeader
        icon={Timer}
        title="Focus Room"
        subtitle="Stay distraction-free with Pomodoro sessions synced to your Dashboard"
        theme="rose"
        action={
          <div className="focus-today-pill" style={{ margin: 0 }}>
            <Clock size={15} />
            <span>
              Today&apos;s Focus: <strong>{todayMinutes} min</strong>
            </span>
          </div>
        }
      />

      <div className="focus-card">
        {/* Presets */}
        <div className="focus-presets">
          {[15, 25, 45, 60].map((mins) => (
            <button
              key={mins}
              type="button"
              className={durationMinutes === mins ? "active" : ""}
              onClick={() => handlePreset(mins)}
            >
              {mins} min
            </button>
          ))}
        </div>

        {/* Subject Input */}
        <input
          type="text"
          className="focus-subject-input"
          placeholder="What are you studying? (e.g. DSA)"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />

        {/* Timer Display */}
        <div className="focus-timer">{formatTime(secondsLeft)}</div>

        {/* Controls */}
        <div className="focus-controls">
          <button
            type="button"
            className="focus-primary-btn"
            onClick={() => setIsRunning((prev) => !prev)}
          >
            {isRunning ? <Pause size={18} /> : <Play size={18} />}
            {isRunning ? "Pause" : "Start"}
          </button>

          <button
            type="button"
            className="focus-secondary-btn"
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(durationMinutes * 60);
            }}
          >
            <RotateCcw size={18} />
            Reset
          </button>

          <button
            type="button"
            className="focus-complete-btn"
            onClick={() => saveFocusSession(durationMinutes)}
          >
            <CheckCircle2 size={18} />
            Log {durationMinutes}m Now
          </button>
        </div>

        {savedMsg && <p className="focus-saved-msg">{savedMsg}</p>}
      </div>
    </div>
  );
};

export default FocusRoom;