import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  FileText,
  ArrowRight
} from "lucide-react";

import "../styles/DashboardSections.css";

const DashboardSections = ({ tasks = [], notes = [] }) => {
  // Helper: MongoDB date ko readable format mein dikhane ke liye
  const formatDate = (dateStr) => {
    if (!dateStr) return "Today";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short"
    });
  };

  // Notes ke liye alternating colors & icons
  const noteStyles = [
    { icon: BookOpen, color: "mint" },
    { icon: FileText, color: "lavender" },
    { icon: BookOpen, color: "amber" }
  ];

  return (
    <div className="dashboard-sections">

      {/* Today's Tasks */}
      <section className="overview-card">
        <div className="section-heading">
          <div>
            <h3>Today's Tasks</h3>
            <p>Keep your daily goals on track</p>
          </div>

          <Link to="/tasks" className="view-all-btn">
            View All <ArrowRight size={15} />
          </Link>
        </div>

        <div className="task-list">
          {tasks.length === 0 ? (
            <p style={{ fontSize: "13px", color: "var(--color-text-secondary)", padding: "12px 0" }}>
              No tasks yet. Add one from My Tasks!
            </p>
          ) : (
            tasks.slice(0, 4).map((task) => (
              <div className="task-item" key={task._id}>
                <div className="task-details">
                  {task.completed ? (
                    <CheckCircle2 className="task-done" size={20} />
                  ) : (
                    <Circle className="task-pending" size={20} />
                  )}

                  <span className={task.completed ? "completed" : ""}>
                    {task.title}
                  </span>
                </div>

                <div className="task-time">
                  <Clock size={14} />
                  {task.dueDate || "No date"}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Recent Notes */}
      <section className="overview-card">
        <div className="section-heading">
          <div>
            <h3>Recent Notes</h3>
            <p>Your recently updated study notes</p>
          </div>

          <Link to="/notes" className="view-all-btn">
            View All <ArrowRight size={15} />
          </Link>
        </div>

        <div className="recent-notes-list">
          {notes.length === 0 ? (
            <p style={{ fontSize: "13px", color: "var(--color-text-secondary)", padding: "12px 0" }}>
              No notes yet. Add one from My Notes!
            </p>
          ) : (
            notes.slice(0, 3).map((note, index) => {
              const style = noteStyles[index % noteStyles.length];
              const Icon = style.icon;

              return (
                <div className="recent-note" key={note._id}>
                  <div className={`note-icon ${style.color}`}>
                    <Icon size={20} />
                  </div>

                  <div className="note-details">
                    <h4>{note.title}</h4>
                    <p>{note.subject}</p>
                  </div>

                  <span className="note-date">
                    {formatDate(note.createdAt)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>

    </div>
  );
};

export default DashboardSections;