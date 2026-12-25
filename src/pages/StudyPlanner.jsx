import { useState, useEffect } from "react";
import { Plus, CalendarDays, Clock, Trash2, BookOpen } from "lucide-react";
import "../styles/StudyPlanner.css";
import { authFetch } from "../utils/api";

const API_URL = `${import.meta.env.VITE_API_URL}/api/sessions`;

const StudyPlanner = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("all"); // all | today

  // Form states
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("10:00");
  const [endTime, setEndTime] = useState("11:30");

  const todayStr = new Date().toISOString().split("T")[0];

  // 1. Page load hote hi MongoDB se saare sessions laayein
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await autoFetch(API_URL);
        const data = await res.json();
        setSessions(data);
      } catch (err) {
        console.error("Error fetching sessions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  // 2. Naya study session MongoDB mein save karein (POST)
  const handleAddSession = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !topic.trim() || !date) return;

    try {
      const res = await autoFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject.trim(),
          topic: topic.trim(),
          date,
          startTime,
          endTime
        })
      });
      const savedSession = await res.json();

      setSessions((prev) =>
        [...prev, savedSession].sort((a, b) =>
          `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`)
        )
      );

      setSubject("");
      setTopic("");
      setDate("");
    } catch (err) {
      console.error("Error adding session:", err);
    }
  };

  // 3. Session delete (DELETE)
  const deleteSession = async (id) => {
    try {
      await autoFetch(`${API_URL}/${id}`, { method: "DELETE" });
      setSessions((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      console.error("Error deleting session:", err);
    }
  };

  const displayedSessions =
    view === "today"
      ? sessions.filter((s) => s.date === todayStr)
      : sessions;

  return (
    <div className="planner-page">
      {/* Header */}
      <div className="planner-header">
        <div>
          <h2>Study Planner</h2>
          <p>Schedule your daily and weekly study sessions</p>
        </div>

        <div className="planner-tabs">
          <button
            type="button"
            className={view === "all" ? "active" : ""}
            onClick={() => setView("all")}
          >
            All Upcoming
          </button>
          <button
            type="button"
            className={view === "today" ? "active" : ""}
            onClick={() => setView("today")}
          >
            Today
          </button>
        </div>
      </div>

      {/* Add Session Form */}
      <form className="planner-form" onSubmit={handleAddSession}>
        <input
          type="text"
          placeholder="Subject (e.g. DBMS)"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Topic to study..."
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          required
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />
        <div className="time-inputs">
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
          <span>to</span>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="add-session-btn">
          <Plus size={18} />
          Add Session
        </button>
      </form>

      {/* Sessions List */}
      <div className="sessions-card">
        {loading ? (
          <p className="empty-sessions">Loading study sessions...</p>
        ) : displayedSessions.length === 0 ? (
          <p className="empty-sessions">
            {view === "today"
              ? "No study sessions scheduled for today."
              : "No upcoming study sessions yet."}
          </p>
        ) : (
          displayedSessions.map((session) => (
            <div className="session-row" key={session._id}>
              <div className="session-main">
                <div className="session-icon">
                  <BookOpen size={18} />
                </div>
                <div>
                  <span className="session-subject">{session.subject}</span>
                  <h4>{session.topic}</h4>
                </div>
              </div>

              <div className="session-meta">
                <span className="session-pill">
                  <CalendarDays size={14} />
                  {session.date}
                </span>
                <span className="session-pill">
                  <Clock size={14} />
                  {session.startTime} - {session.endTime}
                </span>
                <button
                  type="button"
                  className="delete-session-btn"
                  onClick={() => deleteSession(session._id)}
                  title="Delete Session"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StudyPlanner;