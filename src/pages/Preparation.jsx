import { useState, useEffect } from "react";
import { Plus, Trash2, Calendar, BookOpen, Minus, CheckCircle2, Circle } from "lucide-react";
import "../styles/Preparation.css";
import { authFetch } from "../utils/api";

const API_URL = `${import.meta.env.VITE_API_URL}/api/subjects`;
const TOPICS_STORAGE_KEY = "studyflow_subject_topics_v1";

const Preparation = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add subject form states (empty totalTopics by default, no hardcoded 10)
  const [name, setName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [totalTopics, setTotalTopics] = useState("");

  // Per-subject checklist state stored in localStorage (keyed by subject _id)
  const [topicsMap, setTopicsMap] = useState(() => {
    try {
      const saved = localStorage.getItem(TOPICS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [newTopicText, setNewTopicText] = useState({});

  const saveTopicsMap = (updated) => {
    setTopicsMap(updated);
    localStorage.setItem(TOPICS_STORAGE_KEY, JSON.stringify(updated));
  };

  // 1. Load subjects from MongoDB
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await authFetch(API_URL);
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

  // 2. Add Subject to MongoDB
  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!name.trim() || !examDate) return;

    const count = Number(totalTopics) > 0 ? Number(totalTopics) : 1;

    try {
      const res = await authFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          examDate,
          totalTopics: count,
          completedTopics: 0
        })
      });
      const savedSubject = await res.json();

      setSubjects((prev) =>
        [...prev, savedSubject].sort((a, b) =>
          (a.examDate || "").localeCompare(b.examDate || "")
        )
      );
      setName("");
      setExamDate("");
      setTotalTopics("");
    } catch (err) {
      console.error("Error adding subject:", err);
    }
  };

  // Sync completed count to MongoDB
  const syncCompletedCount = async (subjectId, completedCount, totalCount) => {
    try {
      const payload = { completedTopics: completedCount };
      if (totalCount !== undefined) payload.totalTopics = totalCount;

      const res = await authFetch(`${API_URL}/${subjectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const updated = await res.json();
      if (res.ok) {
        setSubjects((prev) =>
          prev.map((s) => (s._id === updated._id ? updated : s))
        );
      }
    } catch (err) {
      console.error("Error syncing progress:", err);
    }
  };

  // Add a named topic inside a subject
  const handleAddTopic = async (subject) => {
    const text = (newTopicText[subject._id] || "").trim();
    if (!text) return;

    const currentList = topicsMap[subject._id] || [];
    const nextList = [
      ...currentList,
      { id: Date.now().toString(), title: text, done: false }
    ];
    const updatedMap = { ...topicsMap, [subject._id]: nextList };
    saveTopicsMap(updatedMap);
    setNewTopicText((prev) => ({ ...prev, [subject._id]: "" }));

    const doneCount = nextList.filter((t) => t.done).length;
    await syncCompletedCount(subject._id, doneCount, Math.max(subject.totalTopics, nextList.length));
  };

  // Tick / Untick a topic
  const handleToggleTopic = async (subject, topicId) => {
    const currentList = topicsMap[subject._id] || [];
    const nextList = currentList.map((t) =>
      t.id === topicId ? { ...t, done: !t.done } : t
    );
    const updatedMap = { ...topicsMap, [subject._id]: nextList };
    saveTopicsMap(updatedMap);

    const doneCount = nextList.filter((t) => t.done).length;
    await syncCompletedCount(subject._id, doneCount, Math.max(subject.totalTopics, nextList.length));
  };

  // Delete a named topic
  const handleDeleteTopic = async (subject, topicId) => {
    const currentList = topicsMap[subject._id] || [];
    const nextList = currentList.filter((t) => t.id !== topicId);
    const updatedMap = { ...topicsMap, [subject._id]: nextList };
    saveTopicsMap(updatedMap);

    const doneCount = nextList.filter((t) => t.done).length;
    await syncCompletedCount(subject._id, doneCount);
  };

  // Manual +/- fallback (if user hasn't added named topics)
  const updateCompletedTopics = async (subject, delta) => {
    const newCount = Math.max(
      0,
      Math.min(subject.totalTopics, subject.completedTopics + delta)
    );
    if (newCount === subject.completedTopics) return;
    await syncCompletedCount(subject._id, newCount);
  };

  // Delete subject
  const deleteSubject = async (id) => {
    try {
      await authFetch(`${API_URL}/${id}`, { method: "DELETE" });
      setSubjects((prev) => prev.filter((s) => s._id !== id));
      const updatedMap = { ...topicsMap };
      delete updatedMap[id];
      saveTopicsMap(updatedMap);
    } catch (err) {
      console.error("Error deleting subject:", err);
    }
  };

  return (
    <div className="preparation-page">
      <div className="prep-header">
        <h2>Exam Preparation</h2>
        <p>Add subjects, create topic checklists, and tick them off as you study</p>
      </div>

      {/* Add Subject Form */}
      <form className="prep-form" onSubmit={handleAddSubject}>
        <input
          type="text"
          placeholder="Subject name (e.g. Compiler Design)"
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
          placeholder="Total topics (optional)"
          value={totalTopics}
          onChange={(e) => setTotalTopics(e.target.value)}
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
            const topicList = topicsMap[subject._id] || [];
            const hasNamedTopics = topicList.length > 0;
            const totalCount = hasNamedTopics ? topicList.length : Math.max(subject.totalTopics || 1, 1);
            const doneCount = hasNamedTopics
              ? topicList.filter((t) => t.done).length
              : subject.completedTopics || 0;
            const percent = Math.round((doneCount / Math.max(totalCount, 1)) * 100);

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
                    {doneCount} / {totalCount} topics ({percent}%)
                  </span>
                  {!hasNamedTopics && (
                    <div className="prep-counters">
                      <button
                        type="button"
                        onClick={() => updateCompletedTopics(subject, -1)}
                        disabled={doneCount <= 0}
                      >
                        <Minus size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCompletedTopics(subject, 1)}
                        disabled={doneCount >= totalCount}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {/* Named Topic Checklist */}
                <div className="topic-checklist">
                  {topicList.map((topic) => (
                    <div className="topic-item" key={topic.id}>
                      <button
                        type="button"
                        className="topic-toggle-btn"
                        onClick={() => handleToggleTopic(subject, topic.id)}
                      >
                        {topic.done ? (
                          <CheckCircle2 size={17} className="topic-check-done" />
                        ) : (
                          <Circle size={17} className="topic-check-pending" />
                        )}
                        <span className={topic.done ? "topic-done-text" : ""}>
                          {topic.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="topic-delete-btn"
                        onClick={() => handleDeleteTopic(subject, topic.id)}
                        title="Remove topic"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}

                  <div className="add-topic-row">
                    <input
                      type="text"
                      placeholder="+ Add topic name..."
                      value={newTopicText[subject._id] || ""}
                      onChange={(e) =>
                        setNewTopicText((prev) => ({
                          ...prev,
                          [subject._id]: e.target.value
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddTopic(subject);
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="add-topic-btn"
                      onClick={() => handleAddTopic(subject)}
                    >
                      Add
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
