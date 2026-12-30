import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Clock,
  Bell,
  BellRing,
  CalendarDays,
  BookOpen,
  Pencil,
  Play,
  X,
  Check,
} from "lucide-react";
import { authFetch } from "../utils/api";
import PageHeader from "../components/PageHeader";
import "../styles/StudyPlanner.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api/routine`;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FULL_DAYS = {
  Mon: "Monday",
  Tue: "Tuesday",
  Wed: "Wednesday",
  Thu: "Thursday",
  Fri: "Friday",
  Sat: "Saturday",
  Sun: "Sunday",
};

const getTodayShort = () => {
  const jsDay = new Date().getDay();
  return jsDay === 0 ? "Sun" : DAYS[jsDay - 1];
};

const getTodayDateKey = () => new Date().toISOString().split("T")[0];

const formatTime12 = (time24) => {
  if (!time24) return "";
  const [hStr, mStr] = time24.split(":");
  let h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
};

const StudyPlanner = () => {
  const navigate = useNavigate();
  const todayShort = getTodayShort();
  const todayDateKey = getTodayDateKey();

  const [selectedDay, setSelectedDay] = useState(todayShort);
  const [slots, setSlots] = useState([]);
  const [completedIds, setCompletedIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:30");
  const [editingId, setEditingId] = useState(null);

  const [notifPerm, setNotifPerm] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );

  const fetchRoutine = async () => {
    try {
      const res = await authFetch(API_URL);
      const data = await res.json();
      if (res.ok && Array.isArray(data.slots)) {
        setSlots(data.slots);
        const doneMap = data.completedByDate || {};
        setCompletedIds(doneMap[todayDateKey] || []);
      }
    } catch (err) {
      console.error("Error fetching routine:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutine();
  }, []);

  const notifySync = () => {
    window.dispatchEvent(new Event("studyflow-routine-updated"));
  };

  const resetForm = () => {
    setSubject("");
    setTopic("");
    setStartTime("09:00");
    setEndTime("10:30");
    setEditingId(null);
  };

  const requestNotifPermission = async () => {
    if (typeof Notification === "undefined") {
      alert("Your browser does not support desktop notifications.");
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPerm(perm);
    if (perm === "granted") {
      new Notification("StudyFlow Reminders Enabled", {
        body: "You will be notified when it's time for your scheduled subjects!",
      });
    }
  };

  const handleSubmitSlot = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !startTime || !endTime) return;

    try {
      const url = editingId ? `${API_URL}/slot/${editingId}` : `${API_URL}/slot`;
      const method = editingId ? "PUT" : "POST";

      const res = await authFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day: selectedDay,
          subject: subject.trim(),
          topic: topic.trim(),
          startTime,
          endTime,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.slots)) {
        setSlots(data.slots);
        notifySync();
        resetForm();
      }
    } catch (err) {
      console.error("Error saving slot:", err);
    }
  };

  const handleToggleComplete = async (slotId) => {
    try {
      const res = await authFetch(`${API_URL}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dateKey: todayDateKey, slotId }),
      });
      const data = await res.json();
      if (res.ok) {
        const doneMap = data.completedByDate || {};
        setCompletedIds(doneMap[todayDateKey] || []);
        notifySync();
      }
    } catch (err) {
      console.error("Error toggling slot:", err);
    }
  };

  const handleEditClick = (slot) => {
    setEditingId(slot._id);
    setSubject(slot.subject);
    setTopic(slot.topic || "");
    setStartTime(slot.startTime);
    setEndTime(slot.endTime);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteSlot = async (slotId) => {
    try {
      const res = await authFetch(`${API_URL}/slot/${slotId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.slots)) {
        setSlots(data.slots);
        const doneMap = data.completedByDate || {};
        setCompletedIds(doneMap[todayDateKey] || []);
        if (editingId === slotId) resetForm();
        notifySync();
      }
    } catch (err) {
      console.error("Error deleting slot:", err);
    }
  };

  const getDurationMinutes = (start, end) => {
    if (!start || !end) return 25;
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    let diff = eh * 60 + em - (sh * 60 + sm);
    if (diff <= 0) diff += 24 * 60;
    return diff;
  };

  const handleStartFocus = (slot) => {
    const durationMinutes = getDurationMinutes(slot.startTime, slot.endTime);
    navigate("/focus", {
      state: {
        subject: slot.subject,
        topic: slot.topic || slot.subject,
        durationMinutes,
      },
    });
  };

  const daySlots = slots
    .filter((s) => s.day === selectedDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="planner-page">
      <PageHeader
        icon={CalendarDays}
        title="Weekly Study Routine"
        subtitle="Set your fixed Monday–Sunday timetable synced with MongoDB"
        theme="indigo"
        action={
          <button
            type="button"
            className={`notif-enable-btn ${notifPerm === "granted" ? "enabled" : ""}`}
            onClick={requestNotifPermission}
          >
            {notifPerm === "granted" ? <BellRing size={16} /> : <Bell size={16} />}
            {notifPerm === "granted" ? "Alerts Active" : "Enable Notifications"}
          </button>
        }
      />

      <div className="day-tabs">
        {DAYS.map((day) => {
          const count = slots.filter((s) => s.day === day).length;
          const isToday = day === todayShort;
          return (
            <button
              key={day}
              type="button"
              className={`day-tab-btn ${selectedDay === day ? "active" : ""} ${isToday ? "today" : ""}`}
              onClick={() => {
                setSelectedDay(day);
                resetForm();
              }}
            >
              <span>{day}</span>
              {isToday && <small className="today-dot">Today</small>}
              {count > 0 && <em className="slot-count-badge">{count}</em>}
            </button>
          );
        })}
      </div>

      <form className="planner-form" onSubmit={handleSubmitSlot}>
        <input
          type="text"
          placeholder="Subject (e.g. TOC)"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Focus / Activity (optional)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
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
        <div style={{ display: "flex", gap: "8px" }}>
          <button type="submit" className="add-session-btn">
            {editingId ? <Pencil size={16} /> : <Plus size={18} />}
            {editingId ? "Update" : `Add to ${selectedDay}`}
          </button>
          {editingId && (
            <button
              type="button"
              className="delete-session-btn"
              onClick={resetForm}
              title="Cancel Edit"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </form>

      <div className="day-schedule-header">
        <CalendarDays size={18} />
        <h3>
          {FULL_DAYS[selectedDay]}&apos;s Routine
          {selectedDay === todayShort && <span className="today-tag">Today</span>}
        </h3>
      </div>

      <div className="sessions-card">
        {loading ? (
          <p className="empty-sessions">Loading routine...</p>
        ) : daySlots.length === 0 ? (
          <p className="empty-sessions">
            No routine set for {FULL_DAYS[selectedDay]}. Add your first time slot above!
          </p>
        ) : (
          daySlots.map((slot) => {
            const isToday = selectedDay === todayShort;
            const isDone = isToday && completedIds.includes(slot._id);

            return (
              <div
                className={`session-row ${isDone ? "completed" : ""}`}
                key={slot._id}
              >
                <div className="session-main">
                  {isToday ? (
                    <button
                      type="button"
                      className={`routine-toggle-btn ${isDone ? "checked" : ""}`}
                      onClick={() => handleToggleComplete(slot._id)}
                      title={isDone ? "Mark incomplete" : "Mark completed"}
                    >
                      <Check size={18} />
                    </button>
                  ) : (
                    <div className="session-icon">
                      <BookOpen size={18} />
                    </div>
                  )}
                  <div>
                    <span className="session-subject">{slot.subject}</span>
                    <h4>{slot.topic || `Scheduled ${slot.subject} session`}</h4>
                  </div>
                </div>

                <div className="session-meta">
                  <span className="session-pill time-pill">
                    <Clock size={14} />
                    {formatTime12(slot.startTime)} – {formatTime12(slot.endTime)}
                  </span>
                  <button
                    type="button"
                    className="add-session-btn"
                    style={{ padding: "7px 12px", fontSize: "12px" }}
                    onClick={() => handleStartFocus(slot)}
                    title="Start Focus Room"
                  >
                    <Play size={14} />
                    Focus
                  </button>
                  <button
                    type="button"
                    className="delete-session-btn"
                    onClick={() => handleEditClick(slot)}
                    title="Edit Slot"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="delete-session-btn"
                    onClick={() => handleDeleteSlot(slot._id)}
                    title="Remove Slot"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default StudyPlanner;