import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, ArrowRight } from "lucide-react";
import { authFetch } from "../utils/api";
import "../styles/TodayRoutineWidget.css";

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

const SUBJECT_COLORS = [
  "#4F46E5", // Indigo
  "#10B981", // Emerald
  "#F59E0B", // Amber
  "#0EA5E9", // Sky Blue
  "#8B5CF6", // Violet
  "#EC4899", // Pink
  "#14B8A6", // Teal
];
const PENDING_COLOR = "#EF4444"; // Red for remaining

const getTodayShort = () => {
  const jsDay = new Date().getDay();
  return jsDay === 0 ? "Sun" : DAYS[jsDay - 1];
};

const getTodayDateKey = () => new Date().toISOString().split("T")[0];

const TodayRoutineWidget = () => {
  const navigate = useNavigate();
  const todayShort = getTodayShort();
  const todayDateKey = getTodayDateKey();

  const [todaySlots, setTodaySlots] = useState([]);
  const [completedIds, setCompletedIds] = useState([]);

  const loadData = async () => {
    try {
      const res = await authFetch(API_URL);
      const data = await res.json();
      if (res.ok) {
        const filtered = (data.slots || [])
          .filter((s) => s.day === todayShort)
          .sort((a, b) => a.startTime.localeCompare(b.startTime));
        setTodaySlots(filtered);

        const doneMap = data.completedByDate || {};
        setCompletedIds(doneMap[todayDateKey] || []);
      }
    } catch (err) {
      console.error("Error loading today's routine:", err);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener("studyflow-routine-updated", loadData);
    return () => window.removeEventListener("studyflow-routine-updated", loadData);
  }, []);

  const totalSlots = todaySlots.length;
  const completedSlots = todaySlots.filter((s) => completedIds.includes(s._id));
  const pendingSlots = todaySlots.filter((s) => !completedIds.includes(s._id));
  const progress = totalSlots > 0 ? Math.round((completedSlots.length / totalSlots) * 100) : 0;

  const buildPieGradient = () => {
    if (totalSlots === 0) return "#E2E8F0";

    const slicePercent = 100 / totalSlots;
    let current = 0;
    const stops = [];

    completedSlots.forEach((_, idx) => {
      const color = SUBJECT_COLORS[idx % SUBJECT_COLORS.length];
      stops.push(`${color} ${current}% ${current + slicePercent}%`);
      current += slicePercent;
    });

    if (pendingSlots.length > 0) {
      stops.push(`${PENDING_COLOR} ${current}% 100%`);
    }

    return `conic-gradient(${stops.join(", ")})`;
  };

  return (
    <div className="today-routine-card">
      <div className="today-routine-header">
        <div className="today-routine-title">
          <div className="routine-icon-box">
            <CalendarDays size={18} />
          </div>
          <div>
            <h3>Today&apos;s Routine</h3>
            <p>
              {FULL_DAYS[todayShort]} &middot; {completedSlots.length}/{totalSlots} completed
            </p>
          </div>
        </div>

        <button
          type="button"
          className="today-routine-link"
          onClick={() => navigate("/planner")}
        >
          Manage <ArrowRight size={14} />
        </button>
      </div>

      {totalSlots === 0 ? (
        <div className="today-routine-empty">
          <p>No routine set for {FULL_DAYS[todayShort]}.</p>
          <button type="button" onClick={() => navigate("/planner")}>
            + Add Today&apos;s Slots
          </button>
        </div>
      ) : (
        <div className="routine-pie-only-layout">
          <div
            className="routine-pie-chart"
            style={{ background: buildPieGradient() }}
          >
            <div className="routine-pie-center">
              <strong>{progress}%</strong>
              <span>Done</span>
            </div>
          </div>

          <div className="routine-legend-grid">
            {completedSlots.map((slot, idx) => (
              <div className="legend-pill" key={slot._id}>
                <span
                  className="legend-dot"
                  style={{ background: SUBJECT_COLORS[idx % SUBJECT_COLORS.length] }}
                />
                <span>{slot.subject}</span>
              </div>
            ))}

            {pendingSlots.map((slot) => (
              <div className="legend-pill pending" key={slot._id}>
                <span className="legend-dot" style={{ background: PENDING_COLOR }} />
                <span>{slot.subject}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TodayRoutineWidget;