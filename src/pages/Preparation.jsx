import { useState, useEffect } from "react";
import {
  Plus,
  Trash2,
  Calendar,
  BookOpen,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  RotateCcw,
  FolderOpen,
  Target,
} from "lucide-react";
import "../styles/Preparation.css";
import { authFetch } from "../utils/api";
import PageHeader from "../components/PageHeader";

const API_URL = `${import.meta.env.VITE_API_URL}/api/subjects`;
const STRUCTURE_KEY = "studyflow_prep_structure_v3";
const REVISION_KEY = "studyflow_prep_revisions_v2";

const Preparation = () => {
  const [activeTab, setActiveTab] = useState("syllabus"); // "syllabus" | "revision"
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add Subject Form
  const [name, setName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [sectionCount, setSectionCount] = useState("");

  // Accordion expand state
  const [expandedSubjects, setExpandedSubjects] = useState({});
  const [expandedSections, setExpandedSections] = useState({});

  // 2-Level Nested Structure: { [subjectId]: [ { id, name, topics: [ { id, title, done } ] } ] }
  const [structureMap, setStructureMap] = useState(() => {
    try {
      const saved = localStorage.getItem(STRUCTURE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Revision List
  const [revisions, setRevisions] = useState(() => {
    try {
      const saved = localStorage.getItem(REVISION_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Inline inputs
  const [newSectionName, setNewSectionName] = useState({});
  const [newTopicName, setNewTopicName] = useState({});

  // Revision form
  const [revSubject, setRevSubject] = useState("");
  const [revTopic, setRevTopic] = useState("");

  const saveStructure = (updated) => {
    setStructureMap(updated);
    localStorage.setItem(STRUCTURE_KEY, JSON.stringify(updated));
  };

  const saveRevisions = (updated) => {
    setRevisions(updated);
    localStorage.setItem(REVISION_KEY, JSON.stringify(updated));
  };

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

  // Calculate total/done topics for a subject
  const getSubjectStats = (subjectId) => {
    const sections = structureMap[subjectId] || [];
    let total = 0;
    let done = 0;
    sections.forEach((sec) => {
      (sec.topics || []).forEach((t) => {
        total += 1;
        if (t.done) done += 1;
      });
    });
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    return { total, done, percent, sectionCount: sections.length };
  };

  // Sync subject progress to MongoDB
  const syncSubjectProgress = async (subjectId, updatedMap) => {
    const sections = updatedMap[subjectId] || [];
    let total = 0;
    let done = 0;
    sections.forEach((sec) => {
      (sec.topics || []).forEach((t) => {
        total += 1;
        if (t.done) done += 1;
      });
    });

    try {
      const res = await authFetch(`${API_URL}/${subjectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          totalTopics: Math.max(total, 1),
          completedTopics: done,
        }),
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

  // Add Subject
  const handleAddSubject = async (e) => {
    e.preventDefault();
    if (!name.trim() || !examDate) return;

    const secNum =
      Number(sectionCount) > 0 ? Math.min(Number(sectionCount), 20) : 0;

    try {
      const res = await authFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          examDate,
          totalTopics: 1,
          completedTopics: 0,
        }),
      });
      const savedSubject = await res.json();

      if (secNum > 0) {
        const initialSections = Array.from({ length: secNum }, (_, idx) => ({
          id: `${Date.now()}-s-${idx}`,
          name: `Module ${idx + 1}`,
          topics: [],
        }));
        const nextMap = { ...structureMap, [savedSubject._id]: initialSections };
        saveStructure(nextMap);
      }

      setSubjects((prev) =>
        [...prev, savedSubject].sort((a, b) =>
          (a.examDate || "").localeCompare(b.examDate || "")
        )
      );
      setName("");
      setExamDate("");
      setSectionCount("");
    } catch (err) {
      console.error("Error adding subject:", err);
    }
  };

  // Delete Subject
  const deleteSubject = async (id) => {
    try {
      await authFetch(`${API_URL}/${id}`, { method: "DELETE" });
      setSubjects((prev) => prev.filter((s) => s._id !== id));
      const nextMap = { ...structureMap };
      delete nextMap[id];
      saveStructure(nextMap);
    } catch (err) {
      console.error("Error deleting subject:", err);
    }
  };

  // --- CHAPTER / MODULE ACTIONS ---
  const handleAddSection = (subjectId) => {
    const title = (newSectionName[subjectId] || "").trim();
    if (!title) return;
    const current = structureMap[subjectId] || [];
    const nextMap = {
      ...structureMap,
      [subjectId]: [
        ...current,
        { id: Date.now().toString(), name: title, topics: [] },
      ],
    };
    saveStructure(nextMap);
    setNewSectionName((prev) => ({ ...prev, [subjectId]: "" }));
  };

  const handleDeleteSection = async (subjectId, sectionId) => {
    const current = structureMap[subjectId] || [];
    const nextMap = {
      ...structureMap,
      [subjectId]: current.filter((sec) => sec.id !== sectionId),
    };
    saveStructure(nextMap);
    await syncSubjectProgress(subjectId, nextMap);
  };

  // --- TOPIC ACTIONS ---
  const handleAddTopic = async (subjectId, sectionId) => {
    const key = `${subjectId}-${sectionId}`;
    const title = (newTopicName[key] || "").trim();
    if (!title) return;

    const current = structureMap[subjectId] || [];
    const nextMap = {
      ...structureMap,
      [subjectId]: current.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              topics: [
                ...(sec.topics || []),
                { id: Date.now().toString(), title, done: false },
              ],
            }
          : sec
      ),
    };
    saveStructure(nextMap);
    setNewTopicName((prev) => ({ ...prev, [key]: "" }));
    await syncSubjectProgress(subjectId, nextMap);
  };

  const handleToggleTopic = async (subjectId, sectionId, topicId) => {
    const current = structureMap[subjectId] || [];
    const nextMap = {
      ...structureMap,
      [subjectId]: current.map((sec) =>
        sec.id === sectionId
          ? {
              ...sec,
              topics: (sec.topics || []).map((t) =>
                t.id === topicId ? { ...t, done: !t.done } : t
              ),
            }
          : sec
      ),
    };
    saveStructure(nextMap);
    await syncSubjectProgress(subjectId, nextMap);
  };

  const handleDeleteTopic = async (subjectId, sectionId, topicId) => {
    const current = structureMap[subjectId] || [];
    const nextMap = {
      ...structureMap,
      [subjectId]: current.map((sec) =>
        sec.id === sectionId
          ? { ...sec, topics: (sec.topics || []).filter((t) => t.id !== topicId) }
          : sec
      ),
    };
    saveStructure(nextMap);
    await syncSubjectProgress(subjectId, nextMap);
  };

  // --- REVISION ACTIONS ---
  const handleAddRevision = (e) => {
    e.preventDefault();
    if (!revTopic.trim()) return;
    const item = {
      id: Date.now().toString(),
      subjectName: revSubject.trim() || "General",
      topicTitle: revTopic.trim(),
      done: false,
      count: 0,
    };
    saveRevisions([item, ...revisions]);
    setRevTopic("");
  };

  const toggleRevisionDone = (id) => {
    saveRevisions(
      revisions.map((r) => (r.id === id ? { ...r, done: !r.done } : r))
    );
  };

  const incrementRevisionCount = (id) => {
    saveRevisions(
      revisions.map((r) =>
        r.id === id ? { ...r, count: r.count + 1, done: true } : r
      )
    );
  };

  const deleteRevision = (id) => {
    saveRevisions(revisions.filter((r) => r.id !== id));
  };

  const revDoneCount = revisions.filter((r) => r.done).length;
  const revPercent =
    revisions.length === 0
      ? 0
      : Math.round((revDoneCount / revisions.length) * 100);

  return (
    <div className="preparation-page">
      {/* Header + Tabs */}
      <PageHeader
        icon={Target}
        title="Exam Preparation"
        subtitle="Tap any subject to expand modules/chapters & topics"
        theme="amber"
        action={
          <div className="prep-tabs">
            <button
              type="button"
              className={activeTab === "syllabus" ? "active" : ""}
              onClick={() => setActiveTab("syllabus")}
            >
              <BookOpen size={16} />
              Syllabus
            </button>
            <button
              type="button"
              className={activeTab === "revision" ? "active" : ""}
              onClick={() => setActiveTab("revision")}
            >
              <RotateCcw size={16} />
              Revision ({revDoneCount}/{revisions.length})
            </button>
          </div>
        }
      />

      {/* SYLLABUS TAB */}
      {activeTab === "syllabus" && (
        <>
          <form className="prep-form" onSubmit={handleAddSubject}>
            <input
              type="text"
              placeholder="Subject name (e.g. TOC)"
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
              max="20"
              placeholder="No. of Chapters / Modules"
              value={sectionCount}
              onChange={(e) => setSectionCount(e.target.value)}
            />
            <button type="submit" className="add-prep-btn">
              <Plus size={18} />
              Add Subject
            </button>
          </form>

          {loading ? (
            <p className="empty-prep">Loading subjects...</p>
          ) : subjects.length === 0 ? (
            <p className="empty-prep">
              No subjects added yet. Add your first subject!
            </p>
          ) : (
            <div className="prep-accordion-list">
              {subjects.map((subject) => {
                const stats = getSubjectStats(subject._id);
                const isOpen = !!expandedSubjects[subject._id];
                const sections = structureMap[subject._id] || [];

                return (
                  <article
                    className={`prep-accordion-card ${isOpen ? "open" : ""}`}
                    key={subject._id}
                  >
                    {/* CHUNKY, CLEAR COMPACT HEADER */}
                    <div
                      className="prep-compact-header"
                      onClick={() =>
                        setExpandedSubjects((prev) => ({
                          ...prev,
                          [subject._id]: !prev[subject._id],
                        }))
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setExpandedSubjects((prev) => ({
                            ...prev,
                            [subject._id]: !prev[subject._id],
                          }));
                        }
                      }}
                    >
                      <div className="compact-left">
                        <div className="compact-title-row">
                          <div className="compact-icon-badge">
                            <BookOpen size={20} />
                          </div>
                          <h3>{subject.name}</h3>
                        </div>
                        <span className="compact-date">
                          <Calendar size={14} /> Exam: {subject.examDate}
                          {stats.sectionCount > 0 &&
                            ` • ${stats.sectionCount} Chapters`}
                        </span>
                      </div>

                      <div className="compact-right">
                        <div className="compact-progress-box">
                          <strong>{stats.percent}%</strong>
                          <div className="mini-progress-bar">
                            <div
                              className="mini-progress-fill"
                              style={{ width: `${stats.percent}%` }}
                            />
                          </div>
                          <span className="compact-topic-count">
                            {stats.done}/{stats.total} topics
                          </span>
                        </div>

                        <button
                          type="button"
                          className="delete-prep-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSubject(subject._id);
                          }}
                          title="Delete Subject"
                        >
                          <Trash2 size={17} />
                        </button>

                        <span className="compact-chevron">
                          {isOpen ? (
                            <ChevronUp size={22} />
                          ) : (
                            <ChevronDown size={22} />
                          )}
                        </span>
                      </div>
                    </div>

                    {/* EXPANDED BODY: Chapter/Module -> Topics */}
                    {isOpen && (
                      <div className="prep-expanded-body">
                        {sections.map((sec) => {
                          const secOpen = expandedSections[sec.id] !== false;
                          const topKey = `${subject._id}-${sec.id}`;

                          return (
                            <div className="section-box" key={sec.id}>
                              <div
                                className="section-header"
                                onClick={() =>
                                  setExpandedSections((prev) => ({
                                    ...prev,
                                    [sec.id]: !secOpen,
                                  }))
                                }
                              >
                                <div className="section-title">
                                  <FolderOpen size={17} />
                                  <span>{sec.name}</span>
                                </div>
                                <div className="section-actions">
                                  <button
                                    type="button"
                                    className="tiny-del-btn"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteSection(subject._id, sec.id);
                                    }}
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                  {secOpen ? (
                                    <ChevronUp size={17} />
                                  ) : (
                                    <ChevronDown size={17} />
                                  )}
                                </div>
                              </div>

                              {secOpen && (
                                <div className="section-content">
                                  <div className="topic-checklist">
                                    {(sec.topics || []).map((topic) => (
                                      <div className="topic-item" key={topic.id}>
                                        <button
                                          type="button"
                                          className="topic-toggle-btn"
                                          onClick={() =>
                                            handleToggleTopic(
                                              subject._id,
                                              sec.id,
                                              topic.id
                                            )
                                          }
                                        >
                                          {topic.done ? (
                                            <CheckCircle2
                                              size={18}
                                              className="topic-check-done"
                                            />
                                          ) : (
                                            <Circle
                                              size={18}
                                              className="topic-check-pending"
                                            />
                                          )}
                                          <span
                                            className={
                                              topic.done ? "topic-done-text" : ""
                                            }
                                          >
                                            {topic.title}
                                          </span>
                                        </button>
                                        <button
                                          type="button"
                                          className="tiny-del-btn"
                                          onClick={() =>
                                            handleDeleteTopic(
                                              subject._id,
                                              sec.id,
                                              topic.id
                                            )
                                          }
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      </div>
                                    ))}
                                  </div>

                                  <div className="inline-add-row">
                                    <input
                                      type="text"
                                      placeholder="+ Add topic name..."
                                      value={newTopicName[topKey] || ""}
                                      onChange={(e) =>
                                        setNewTopicName((prev) => ({
                                          ...prev,
                                          [topKey]: e.target.value,
                                        }))
                                      }
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault();
                                          handleAddTopic(subject._id, sec.id);
                                        }
                                      }}
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleAddTopic(subject._id, sec.id)
                                      }
                                    >
                                      Add
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Add Chapter / Module */}
                        <div className="inline-add-row section-add">
                          <input
                            type="text"
                            placeholder="+ Add chapter or module (e.g. Module 1: Automata)"
                            value={newSectionName[subject._id] || ""}
                            onChange={(e) =>
                              setNewSectionName((prev) => ({
                                ...prev,
                                [subject._id]: e.target.value,
                              }))
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddSection(subject._id);
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleAddSection(subject._id)}
                          >
                            + Add
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* REVISION TAB */}
      {activeTab === "revision" && (
        <div className="revision-section">
          <div className="revision-stats-bar">
            <div>
              <strong>
                {revDoneCount} / {revisions.length} Revised
              </strong>
              <p>Track what to revise &amp; how many times you revised it</p>
            </div>
            <span className="rev-percent-pill">{revPercent}% Done</span>
          </div>

          <form className="prep-form rev-form" onSubmit={handleAddRevision}>
            <input
              type="text"
              placeholder="Subject (e.g. TOC)"
              value={revSubject}
              onChange={(e) => setRevSubject(e.target.value)}
            />
            <input
              type="text"
              placeholder="Topic to revise (e.g. Turing Machine)"
              value={revTopic}
              onChange={(e) => setRevTopic(e.target.value)}
              required
            />
            <button type="submit" className="add-prep-btn">
              <Plus size={18} />
              Add to Revision
            </button>
          </form>

          {revisions.length === 0 ? (
            <p className="empty-prep">
              No revision items yet. Add topics you want to revise!
            </p>
          ) : (
            <div className="revision-list">
              {revisions.map((item) => (
                <div className="revision-item" key={item.id}>
                  <button
                    type="button"
                    className="topic-toggle-btn"
                    onClick={() => toggleRevisionDone(item.id)}
                  >
                    {item.done ? (
                      <CheckCircle2 size={18} className="topic-check-done" />
                    ) : (
                      <Circle size={18} className="topic-check-pending" />
                    )}
                    <div>
                      <span className="rev-sub-tag">{item.subjectName}</span>
                      <p
                        className={
                          item.done ? "topic-done-text" : "rev-topic-text"
                        }
                      >
                        {item.topicTitle}
                      </p>
                    </div>
                  </button>

                  <div className="rev-actions">
                    <span className="rev-count-badge">{item.count}x</span>
                    <button
                      type="button"
                      className="rev-plus-btn"
                      onClick={() => incrementRevisionCount(item.id)}
                    >
                      +1 Revised
                    </button>
                    <button
                      type="button"
                      className="tiny-del-btn"
                      onClick={() => deleteRevision(item.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Preparation;