import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Check,
  ChevronDown,
  ChevronRight,
  BookMarked,
} from "lucide-react";
import { authFetch } from "../utils/api";
import "../styles/Syllabus.css";
import PageHeader from "../components/PageHeader";

const API_URL = `${import.meta.env.VITE_API_URL}/api/syllabus`;

const Syllabus = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newSubject, setNewSubject] = useState("");
  const [expanded, setExpanded] = useState({});
  const [expandedChapters, setExpandedChapters] = useState({});
  const [chapterInputs, setChapterInputs] = useState({});
  const [topicInputs, setTopicInputs] = useState({});

  const fetchSyllabus = async () => {
    try {
      const res = await authFetch(API_URL);
      const data = await res.json();
      setSubjects(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching syllabus:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSyllabus();
  }, []);

  const updateSubjectInState = (updated) => {
    setSubjects((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
  };

  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!newSubject.trim()) return;
    try {
      const res = await authFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: newSubject.trim() }),
      });
      const created = await res.json();
      if (res.ok) {
        setSubjects((prev) => [created, ...prev]);
        setExpanded((prev) => ({ ...prev, [created._id]: true }));
        setNewSubject("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSubject = async (id) => {
    await authFetch(`${API_URL}/${id}`, { method: "DELETE" });
    setSubjects((prev) => prev.filter((s) => s._id !== id));
  };

  const handleAddChapter = async (e, subjectId) => {
    e.preventDefault();
    const name = chapterInputs[subjectId]?.trim();
    if (!name) return;
    const res = await authFetch(`${API_URL}/${subjectId}/chapter`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const updated = await res.json();
    if (res.ok) {
      updateSubjectInState(updated);
      setChapterInputs((prev) => ({ ...prev, [subjectId]: "" }));

      // Naya added chapter automatically open kar dein
      const lastChapter = updated.chapters?.[updated.chapters.length - 1];
      if (lastChapter?._id) {
        setExpandedChapters((prev) => ({ ...prev, [lastChapter._id]: true }));
      }
    }
  };

  const handleDeleteChapter = async (subjectId, chapterId) => {
    const res = await authFetch(`${API_URL}/${subjectId}/chapter/${chapterId}`, {
      method: "DELETE",
    });
    const updated = await res.json();
    if (res.ok) updateSubjectInState(updated);
  };

  const handleAddTopic = async (e, subjectId, chapterId) => {
    e.preventDefault();
    const name = topicInputs[chapterId]?.trim();
    if (!name) return;
    const res = await authFetch(
      `${API_URL}/${subjectId}/chapter/${chapterId}/topic`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      }
    );
    const updated = await res.json();
    if (res.ok) {
      updateSubjectInState(updated);
      setTopicInputs((prev) => ({ ...prev, [chapterId]: "" }));
    }
  };

  const handleToggleTopic = async (subjectId, chapterId, topicId) => {
    const res = await authFetch(
      `${API_URL}/${subjectId}/chapter/${chapterId}/topic/${topicId}`,
      { method: "PATCH" }
    );
    const updated = await res.json();
    if (res.ok) updateSubjectInState(updated);
  };

  const handleDeleteTopic = async (subjectId, chapterId, topicId) => {
    const res = await authFetch(
      `${API_URL}/${subjectId}/chapter/${chapterId}/topic/${topicId}`,
      { method: "DELETE" }
    );
    const updated = await res.json();
    if (res.ok) updateSubjectInState(updated);
  };

  const getSubjectStats = (sub) => {
    let total = 0;
    let done = 0;
    (sub.chapters || []).forEach((ch) => {
      (ch.topics || []).forEach((t) => {
        total += 1;
        if (t.completed) done += 1;
      });
    });
    return { total, done, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  };

  return (
    <div className="syllabus-page">
      <div className="syllabus-header">
        <div>
          <h2>Syllabus Tracker</h2>
          <p>Track Subject &rarr; Chapter &rarr; Topic completion synced with MongoDB</p>
        </div>
      </div>

      <form className="syllabus-add-subject" onSubmit={handleAddSubject}>
        <input
          type="text"
          placeholder="Add new subject (e.g. Operating Systems, DBMS, TOC)..."
          value={newSubject}
          onChange={(e) => setNewSubject(e.target.value)}
          required
        />
        <button type="submit">
          <Plus size={18} /> Add Subject
        </button>
      </form>

      {loading ? (
        <p className="syllabus-empty">Loading syllabus...</p>
      ) : subjects.length === 0 ? (
        <p className="syllabus-empty">No subjects added yet. Start by adding a subject above!</p>
      ) : (
        <div className="syllabus-list">
          {subjects.map((sub) => {
            const isOpen = Boolean(expanded[sub._id]);
            const { total, done, pct } = getSubjectStats(sub);

            return (
              <div className="syllabus-subject-card" key={sub._id}>
                <div
                  className="syllabus-subject-header"
                  onClick={() =>
                    setExpanded((prev) => ({ ...prev, [sub._id]: !prev[sub._id] }))
                  }
                >
                  <div className="syllabus-subject-left">
                    {isOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                    <BookMarked size={18} className="subject-icon" />
                    <div>
                      <h3>{sub.subject}</h3>
                      <span>
                        {done}/{total} topics completed &middot; {pct}%
                      </span>
                    </div>
                  </div>

                  <div className="syllabus-subject-right">
                    <div className="syllabus-progress-bar">
                      <div style={{ width: `${pct}%` }} />
                    </div>
                    <button
                      type="button"
                      className="syllabus-icon-del"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteSubject(sub._id);
                      }}
                      title="Delete subject"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="syllabus-subject-body">
                    <form
                      className="syllabus-inline-form"
                      onSubmit={(e) => handleAddChapter(e, sub._id)}
                    >
                      <input
                        type="text"
                        placeholder="Add chapter (e.g. Unit 1: Process Management)..."
                        value={chapterInputs[sub._id] || ""}
                        onChange={(e) =>
                          setChapterInputs((prev) => ({
                            ...prev,
                            [sub._id]: e.target.value,
                          }))
                        }
                      />
                      <button type="submit">
                        <Plus size={15} /> Chapter
                      </button>
                    </form>

                    {(sub.chapters || []).length === 0 ? (
                      <p className="syllabus-muted">No chapters yet.</p>
                    ) : (
                      sub.chapters.map((ch) => {
                        const isChapterOpen = Boolean(expandedChapters[ch._id]);
                        const chapterTotal = (ch.topics || []).length;
                        const chapterDone = (ch.topics || []).filter((t) => t.completed).length;

                        return (
                          <div className="syllabus-chapter-box" key={ch._id}>
                            <div
                              className="syllabus-chapter-head"
                              onClick={() =>
                                setExpandedChapters((prev) => ({
                                  ...prev,
                                  [ch._id]: !prev[ch._id],
                                }))
                              }
                              style={{ cursor: "pointer", userSelect: "none" }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  minWidth: 0,
                                }}
                              >
                                {isChapterOpen ? (
                                  <ChevronDown size={16} />
                                ) : (
                                  <ChevronRight size={16} />
                                )}
                                <div style={{ minWidth: 0 }}>
                                  <h4 style={{ margin: 0 }}>{ch.name}</h4>
                                  <span style={{ fontSize: "12px", color: "#64748B" }}>
                                    {chapterDone}/{chapterTotal} topics
                                  </span>
                                </div>
                              </div>

                              <button
                                type="button"
                                className="syllabus-icon-del"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteChapter(sub._id, ch._id);
                                }}
                                title="Delete chapter"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>

                            {isChapterOpen && (
                              <>
                                <div className="syllabus-topics-list">
                                  {(ch.topics || []).map((t) => (
                                    <div
                                      key={t._id}
                                      className={`syllabus-topic-row ${t.completed ? "done" : ""}`}
                                    >
                                      <button
                                        type="button"
                                        className={`syllabus-check-btn ${t.completed ? "checked" : ""}`}
                                        onClick={() => handleToggleTopic(sub._id, ch._id, t._id)}
                                      >
                                        {t.completed && <Check size={13} />}
                                      </button>
                                      <span>{t.name}</span>
                                      <button
                                        type="button"
                                        className="syllabus-icon-del small"
                                        onClick={() => handleDeleteTopic(sub._id, ch._id, t._id)}
                                      >
                                        <Trash2 size={13} />
                                      </button>
                                    </div>
                                  ))}
                                </div>

                                <form
                                  className="syllabus-inline-form topic"
                                  onSubmit={(e) => handleAddTopic(e, sub._id, ch._id)}
                                >
                                  <input
                                    type="text"
                                    placeholder="Add topic name..."
                                    value={topicInputs[ch._id] || ""}
                                    onChange={(e) =>
                                      setTopicInputs((prev) => ({
                                        ...prev,
                                        [ch._id]: e.target.value,
                                      }))
                                    }
                                  />
                                  <button type="submit">
                                    <Plus size={14} /> Topic
                                  </button>
                                </form>
                              </>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Syllabus;