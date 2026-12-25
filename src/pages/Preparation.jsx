import { useState, useEffect } from "react";
import { Plus, Trash2, Calendar, BookOpen, Minus } from "lucide-react";
import "../styles/Preparation.css";
import { authFetch } from "../utils/api";

const API_URL = `${import.meta.env.VITE_API_URL}/api/subjects`;

const Preparation = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add subject form states
  const [name, setName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [totalTopics, setTotalTopics] = useState(10);

  // 1. Page load hote hi MongoDB se saare subjects laayein
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await autoFetch(API_URL);
        const data = await res.json();
        setSubjects(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching subjects:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, []);

  // 2. Naya subject MongoDB mein save karein (POST)
  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!name.trim() || !examDate) return;

    try {
      const res = await autoFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          examDate,
          totalTopics: Number(totalTopics) || 10,
          completedTopics: 0
        })
      });
      const savedSubject = await res.json();

      setSubjects((prev) =>
        [...prev, savedSubject].sort((a, b) =>
          a.examDate.localeCompare(b.examDate)
        )
      );
      setName("");
      setExamDate("");
      setTotalTopics(10);
    } catch (err) {
      console.error("Error adding subject:", err);
    }
  };

  // 3. Completed topics +1 / -1 update karein (PUT)
  const updateCompletedTopics = async (subject, delta) => {
    const newCount = Math.max(
      0,
      Math.min(subject.totalTopics, subject.completedTopics + delta)
    );
    if (newCount === subject.completedTopics) return;

    try {
      const res = await autoFetch(`${API_URL}/${subject._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completedTopics: newCount })
      });
      const updated = await res.json();

      setSubjects((prev) =>
        prev.map((s) => (s._id === updated._id ? updated : s))
      );
    } catch (err) {
      console.error("Error updating progress:", err);
    }
  };

  // 4. Subject delete karein (DELETE)
  const deleteSubject = async (id) => {
    try {
      await autoFetch(`${API_URL}/${id}`, { method: "DELETE" });
      setSubjects((prev) => prev.filter((s) => s._id !== id));
    } catch (err) {
      console.error("Error deleting subject:", err);
    }
  };

  return (
    <div className="preparation-page">
      <div className="prep-header">
        <h2>Exam Preparation</h2>
        <p>Track your syllabus progress and upcoming exam dates</p>
      </div>

      {/* Add Subject Form */}
      <form className="prep-form" onSubmit={handleAddSubject}>
        <input
          type="text"
          placeholder="Subject name (e.g. DBMS)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="date"
          value={examDate}
          onChange={(e) => setExamDate(e.target.value)}
          required
        />
        <input
          type="number"
          min="1"
          placeholder="Total Topics"
          value={totalTopics}
          onChange={(e) => setTotalTopics(e.target.value)}
          required
        />
        <button type="submit" className="add-prep-btn">
          <Plus size={18} />
          Add Subject
        </button>
      </form>

      {/* Subjects List */}
      {loading ? (
        <p className="empty-prep">Loading subjects...</p>
      ) : subjects.length === 0 ? (
        <p className="empty-prep">No subjects added yet. Add your first subject!</p>
      ) : (
        <div className="prep-grid">
          {subjects.map((subject) => {
            const percent = Math.round(
              (subject.completedTopics / Math.max(subject.totalTopics, 1)) * 100
            );

            return (
              <article className="prep-card" key={subject._id}>
                <div className="prep-card-top">
                  <div className="prep-title">
                    <BookOpen size={18} />
                    <h3>{subject.name}</h3>
                  </div>
                  <button
                    type="button"
                    className="delete-prep-btn"
                    onClick={() => deleteSubject(subject._id)}
                    title="Delete Subject"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <p className="prep-date">
                  <Calendar size={14} />
                  Exam: {subject.examDate}
                </p>

                <div className="prep-progress-bar">
                  <div
                    className="prep-progress-fill"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="prep-footer">
                  <span>
                    {subject.completedTopics} / {subject.totalTopics} topics ({percent}%)
                  </span>
                  <div className="prep-counters">
                    <button
                      type="button"
                      onClick={() => updateCompletedTopics(subject, -1)}
                      disabled={subject.completedTopics <= 0}
                    >
                      <Minus size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => updateCompletedTopics(subject, 1)}
                      disabled={subject.completedTopics >= subject.totalTopics}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Preparation;