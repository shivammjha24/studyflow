import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Star,
  Trash2,
  LayoutGrid,
  List,
  Tag
} from "lucide-react";
import "../styles/Notes.css";
import { authFetch } from "../utils/api";

const API_URL = `${import.meta.env.VITE_API_URL}/api/notes`;

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // grid | list
  const [showForm, setShowForm] = useState(false);

  // New note form state
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  // 1. Page load hote hi MongoDB se saare notes laayein
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await autoFetch(API_URL);
        const data = await res.json();
        setNotes(data);
      } catch (err) {
        console.error("Error fetching notes:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  // 2. Naya note MongoDB mein save karein (POST)
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);

    try {
      const res = await autoFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subject: subject.trim() || "General",
          content: content.trim(),
          tags
        })
      });
      const savedNote = await res.json();

      setNotes((prev) => [savedNote, ...prev]);
      setTitle("");
      setSubject("");
      setContent("");
      setTagsInput("");
      setShowForm(false);
    } catch (err) {
      console.error("Error adding note:", err);
    }
  };

  // 3. Favourite toggle (PUT)
  const toggleFavorite = async (note) => {
    try {
      const res = await autoFetch(`${API_URL}/${note._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorite: !note.favorite })
      });
      const updatedNote = await res.json();

      setNotes((prev) =>
        prev.map((n) => (n._id === updatedNote._id ? updatedNote : n))
      );
    } catch (err) {
      console.error("Error updating note:", err);
    }
  };

  // 4. Note delete (DELETE)
  const deleteNote = async (id) => {
    try {
      await autoFetch(`${API_URL}/${id}`, { method: "DELETE" });
      setNotes((prev) => prev.filter((note) => note._id !== id));
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  // Search filter
  const filteredNotes = notes.filter((note) => {
    const query = search.toLowerCase();
    return (
      note.title.toLowerCase().includes(query) ||
      note.subject.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query) ||
      (note.tags || []).some((t) => t.includes(query))
    );
  });

  // Helper: readable date format
  const formatDate = (dateStr) => {
    if (!dateStr) return "Today";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short"
    });
  };

  return (
    <div className="notes-page">
      {/* Header */}
      <div className="notes-header">
        <div>
          <h2>My Notes</h2>
          <p>Save definitions, formulas, code snippets, and quick revision points</p>
        </div>

        <button
          type="button"
          className="add-note-btn"
          onClick={() => setShowForm((prev) => !prev)}
        >
          <Plus size={18} />
          {showForm ? "Close" : "New Note"}
        </button>
      </div>

      {/* Add Note Form */}
      {showForm && (
        <form className="note-form" onSubmit={handleAddNote}>
          <div className="note-form-row">
            <input
              type="text"
              placeholder="Note title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Subject (e.g. DBMS)"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <textarea
            rows="4"
            placeholder="Write your note, formula, or code snippet here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <div className="note-form-row">
            <input
              type="text"
              placeholder="Tags (comma separated, e.g. java, exam)"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
            <button type="submit" className="add-note-btn">
              Save Note
            </button>
          </div>
        </form>
      )}

      {/* Search & View Switcher */}
      <div className="notes-controls">
        <div className="notes-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by title, subject, or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="view-toggle">
          <button
            type="button"
            className={viewMode === "grid" ? "active" : ""}
            onClick={() => setViewMode("grid")}
            title="Grid View"
          >
            <LayoutGrid size={17} />
          </button>
          <button
            type="button"
            className={viewMode === "list" ? "active" : ""}
            onClick={() => setViewMode("list")}
            title="List View"
          >
            <List size={17} />
          </button>
        </div>
      </div>

      {/* Notes Grid / List */}
      {loading ? (
        <p className="empty-notes">Loading notes...</p>
      ) : filteredNotes.length === 0 ? (
        <p className="empty-notes">No notes found. Add your first note!</p>
      ) : (
        <div className={`notes-container ${viewMode}`}>
          {filteredNotes.map((note) => (
            <article className="note-card" key={note._id}>
              <div className="note-card-top">
                <span className="note-subject">{note.subject}</span>

                <div className="note-actions">
                  <button
                    type="button"
                    className={`star-btn ${note.favorite ? "fav" : ""}`}
                    onClick={() => toggleFavorite(note)}
                    title="Favourite"
                  >
                    <Star size={16} fill={note.favorite ? "#FBBF24" : "none"} />
                  </button>
                  <button
                    type="button"
                    className="delete-note-btn"
                    onClick={() => deleteNote(note._id)}
                    title="Delete Note"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <h3>{note.title}</h3>
              <p className="note-body">{note.content}</p>

              <div className="note-card-footer">
                <div className="note-tags">
                  {(note.tags || []).map((tag) => (
                    <span className="tag-chip" key={tag}>
                      <Tag size={11} />
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="note-date-text">{formatDate(note.createdAt)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notes;