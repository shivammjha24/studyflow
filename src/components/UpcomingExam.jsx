import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, ArrowRight, BookOpen } from "lucide-react";
import "../styles/UpcomingExam.css";
import { authFetch } from "../utils/api";

const UpcomingExam = () => {
  const [nextExam, setNextExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNextExam = async () => {
      try {
        const res = await authFetch(`${import.meta.env.VITE_API_URL}/api/subjects`);
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          const sorted = [...data].sort((a, b) =>
            (a.examDate || "").localeCompare(b.examDate || "")
          );
          const upcoming = sorted.find((s) => new Date(s.examDate) >= today) || sorted[0];
          setNextExam(upcoming);
        }
      } catch (err) {
        console.error("Error fetching upcoming exam:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNextExam();
  }, []);

  if (loading) {
    return (
      <div className="upcoming-exam">
        <p style={{ color: "#E0E7FF" }}>Loading upcoming exam...</p>
      </div>
    );
  }

  if (!nextExam) {
    return (
      <div className="upcoming-exam">
        <div className="exam-header">
          <div>
            <span className="exam-label">UPCOMING EXAM</span>
            <h2>No Exams Added Yet</h2>
            <p>Add your subjects & exam dates in Preparation</p>
          </div>
          <div className="exam-icon">
            <CalendarDays size={24} />
          </div>
        </div>
        <button
          type="button"
          className="exam-button"
          style={{ marginTop: "20px" }}
          onClick={() => navigate("/preparation")}
        >
          Add Exam in Preparation
          <ArrowRight size={17} />
        </button>
      </div>
    );
  }

  const examDate = new Date(nextExam.examDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  examDate.setHours(0, 0, 0, 0);

  const daysLeft = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
  const formattedDate = examDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const progress = Math.round(
    ((nextExam.completedTopics || 0) / Math.max(nextExam.totalTopics || 1, 1)) * 100
  );

  return (
    <div className="upcoming-exam">
      <div className="exam-header">
        <div>
          <span className="exam-label">UPCOMING EXAM</span>
          <h2>{nextExam.name}</h2>
          <p>Semester Examination</p>
        </div>
        <div className="exam-icon">
          <CalendarDays size={24} />
        </div>
      </div>

      <div className="exam-countdown">
        <div>
          <h1>{daysLeft >= 0 ? daysLeft : 0}</h1>
          <p>{daysLeft >= 0 ? "Days Remaining" : "Exam Passed"}</p>
        </div>

        <div className="exam-date">
          <CalendarDays size={17} />
          <span>{formattedDate}</span>
        </div>
      </div>

      <div className="exam-progress">
        <div className="progress-heading">
          <span><BookOpen size={16} /> Syllabus Progress</span>
          <strong>{progress}%</strong>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      <button
        type="button"
        className="exam-button"
        onClick={() => navigate("/preparation")}
      >
        View Preparation
        <ArrowRight size={17} />
      </button>
    </div>
  );
};

export default UpcomingExam;
