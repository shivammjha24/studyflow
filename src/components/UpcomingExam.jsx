import { CalendarDays, ArrowRight, BookOpen } from "lucide-react";
import "../styles/UpcomingExam.css";

const UpcomingExam = () => {

  // Demo exam data
  const examDate = new Date("2027-01-15");
  const today = new Date();

  // Remove time to calculate accurate days
  today.setHours(0, 0, 0, 0);
  examDate.setHours(0, 0, 0, 0);

  const daysLeft = Math.ceil(
    (examDate - today) / (1000 * 60 * 60 * 24)
  );

  const progress = 65;

  return (
    <div className="upcoming-exam">

      <div className="exam-header">
        <div>
          <span className="exam-label">UPCOMING EXAM</span>
          <h2>Advanced Java Programming</h2>
          <p>Semester Examination</p>
        </div>

        <div className="exam-icon">
          <CalendarDays size={24} />
        </div>
      </div>

      <div className="exam-countdown">

        <div>
          <h1>{daysLeft >= 0 ? daysLeft : 0}</h1>
          <p>Days Remaining</p>
        </div>

        <div className="exam-date">
          <CalendarDays size={17} />
          <span>15 January 2027</span>
        </div>

      </div>

      <div className="exam-progress">

        <div className="progress-heading">
          <span><BookOpen size={16} /> Syllabus Progress</span>
          <strong>{progress}%</strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

      </div>

      <button className="exam-button">
        View Preparation
        <ArrowRight size={17} />
      </button>

    </div>
  );
};

export default UpcomingExam;