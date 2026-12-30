import { useState, useEffect, useRef } from "react";
import {
  Plus,
  Search,
  Star,
  Trash2,
  LayoutGrid,
  List,
  Tag,
  Paperclip,
  FileText,
  Image as ImageIcon,
  Eye,
  Download,
  X,
} from "lucide-react";
import "../styles/Notes.css";
import PageHeader from "../components/PageHeader";
import { authFetch } from "../utils/api";

const API_URL = `${import.meta.env.VITE_API_URL}/api/notes`;

const formatFileSize = (bytes) => {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getNoteFiles = (note) => {
  if (Array.isArray(note.attachments) && note.attachments.length > 0) {
    return note.attachments;
  }
  if (note.attachment?.data) {
    return [note.attachment];
  }
  return [];
};

const Notes = () => {
  const fileInputRef = useRef(null);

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
  const [attachments, setAttachments] = useState([]);
  const [saving, setSaving] = useState(false);

  // Preview modal state
  const [previewFile, setPreviewFile] = useState(null);

  // 1. Page load hote hi MongoDB se saare notes laayein
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await authFetch(API_URL);
        const data = await res.json();
        setNotes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching notes:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  // Multiple files select & Base64 convert (max 5 MB each)
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      const isValid =
        file.type === "application/pdf" || file.type.startsWith("image/");
      if (!isValid) {
        alert(`${file.name}: Only PDF and Image files are allowed.`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(`${file.name}: File size must be under 5 MB.`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachments((prev) => [
          ...prev,
          {
            name: file.name,
            type: file.type,
            data: reader.result,
            size: file.size,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const clearAttachments = () => {
    setAttachments([]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // 2. Naya note MongoDB mein save karein (POST)
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (!content.trim() && attachments.length === 0) {
      alert("Please write a note or attach at least one PDF / Image.");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean);

    setSaving(true);
    try {
      const res = await authFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subject: subject.trim() || "General",
          content: content.trim(),
          tags,
          attachments,
          attachment: attachments[0] || undefined,
        }),
      });
      const savedNote = await res.json();

      if (res.ok) {
        setNotes((prev) => [savedNote, ...prev]);
        setTitle("");
        setSubject("");
        setContent("");
        setTagsInput("");
        clearAttachments();
        setShowForm(false);
      } else {
        alert(savedNote.error || "Could not save note.");
      }
    } catch (err) {
      console.error("Error adding note:", err);
      alert("Error saving note. Check if backend limit is 15mb.");
    } finally {
      setSaving(false);
    }
  };

  // 3. Favourite toggle (PUT)
  const toggleFavorite = async (note) => {
    try {
      const res = await authFetch(`${API_URL}/${note._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorite: !note.favorite }),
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
      await authFetch(`${API_URL}/${id}`, { method: "DELETE" });
      setNotes((prev) => prev.filter((note) => note._id !== id));
    } catch (err) {
      console.error("Error deleting note:", err);
    }
  };

  // Search filter
  const filteredNotes = notes.filter((note) => {
    const query = search.toLowerCase();
    const files = getNoteFiles(note);
    return (
      (note.title || "").toLowerCase().includes(query) ||
      (note.subject || "").toLowerCase().includes(query) ||
      (note.content || "").toLowerCase().includes(query) ||
      files.some((f) => (f.name || "").toLowerCase().includes(query)) ||
      (note.tags || []).some((t) => t.includes(query))
    );
  });

  // Helper: readable date format
  const formatDate = (dateStr) => {
    if (!dateStr) return "Today";
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div className="notes-page">
      {/* Header */}
      <PageHeader
        icon={FileText}
        title="My Notes"
        subtitle="Save PDFs, handwritten images, formulas, and quick revision points"
        theme="amber"
        action={
          <button
            type="button"
            className="add-note-btn"
            onClick={() => setShowForm((prev) => !prev)}
          >
            <Plus size={18} />
            {showForm ? "Close" : "New Note"}
          </button>
        }
      />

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
            rows="3"
            placeholder="Write your note (optional if attaching PDF/Images)..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          {/* Multiple PDF / Image Attachment Row */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,image/*"
                multiple
                style={{ display: "none" }}
                onChange={handleFileChange}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "8px 14px",
                  borderRadius: "10px",
                  border: "1px dashed #6366F1",
                  background: "#EEF2FF",
                  color: "#4F46E5",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <Paperclip size={15} />
                {attachments.length > 0
                  ? `Add More Files (${attachments.length} selected)`
                  : "Attach PDF / Images (max 5 MB each)"}
              </button>

              {attachments.length > 1 && (
                <button
                  type="button"
                  onClick={clearAttachments}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "#DC2626",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Clear All
                </button>
              )}
            </div>

            {attachments.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {attachments.map((file, idx) => (
                  <div
                    key={`${file.name}-${idx}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "6px 12px",
                      borderRadius: "10px",
                      background: "#F8FAFC",
                      border: "1px solid #CBD5E1",
                      fontSize: "12.5px",
                      color: "#0F172A",
                    }}
                  >
                    {file.type === "application/pdf" ? (
                      <FileText size={15} color="#DC2626" />
                    ) : (
                      <ImageIcon size={15} color="#4F46E5" />
                    )}
                    <span>
                      {file.name}{" "}
                      <small style={{ color: "#64748B" }}>
                        ({formatFileSize(file.size)})
                      </small>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeAttachment(idx)}
                      style={{
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: "#64748B",
                        display: "flex",
                      }}
                      title="Remove attachment"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="note-form-row">
            <input
              type="text"
              placeholder="Tags (comma separated, e.g. java, exam)"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
            <button type="submit" className="add-note-btn" disabled={saving}>
              {saving ? "Saving..." : "Save Note"}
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
            placeholder="Search by title, subject, file name, or tag..."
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
          {filteredNotes.map((note) => {
            const files = getNoteFiles(note);

            return (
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
                {note.content && <p className="note-body">{note.content}</p>}

                {/* Attached PDF / Image Cards */}
                {files.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "10px",
                      marginBottom: "10px",
                    }}
                  >
                    {files.map((file, idx) => {
                      const isPdf = file.type === "application/pdf";
                      return (
                        <div
                          key={`${file.name}-${idx}`}
                          style={{
                            padding: "10px 12px",
                            borderRadius: "10px",
                            background: isPdf ? "#FEF2F2" : "#EEF2FF",
                            border: `1px solid ${isPdf ? "#FECACA" : "#C7D2FE"}`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "10px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              minWidth: 0,
                            }}
                          >
                            {isPdf ? (
                              <FileText size={18} color="#DC2626" style={{ flexShrink: 0 }} />
                            ) : (
                              <ImageIcon size={18} color="#4F46E5" style={{ flexShrink: 0 }} />
                            )}
                            <div style={{ minWidth: 0 }}>
                              <strong
                                style={{
                                  display: "block",
                                  fontSize: "12.5px",
                                  color: "#0F172A",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                }}
                              >
                                {file.name}
                              </strong>
                              <span style={{ fontSize: "11px", color: "#64748B" }}>
                                {isPdf ? "PDF Document" : "Image"} &middot;{" "}
                                {formatFileSize(file.size)}
                              </span>
                            </div>
                          </div>

                          <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
                            <button
                              type="button"
                              onClick={() => setPreviewFile(file)}
                              title="Preview"
                              style={{
                                padding: "6px 8px",
                                borderRadius: "8px",
                                border: "1px solid #CBD5E1",
                                background: "#FFFFFF",
                                color: "#0F172A",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                fontSize: "12px",
                                fontWeight: 600,
                              }}
                            >
                              <Eye size={14} /> View
                            </button>
                            <a
                              href={file.data}
                              download={file.name}
                              title="Download"
                              style={{
                                padding: "6px 8px",
                                borderRadius: "8px",
                                border: "1px solid #CBD5E1",
                                background: "#FFFFFF",
                                color: "#0F172A",
                                display: "flex",
                                alignItems: "center",
                                textDecoration: "none",
                              }}
                            >
                              <Download size={14} />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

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
            );
          })}
        </div>
      )}

      {/* Full-Screen PDF / Image Preview Modal */}
      {previewFile && (
        <div
          className="sf-avatar-lightbox"
          onClick={() => setPreviewFile(null)}
        >
          <div
            style={{
              width: "92vw",
              maxWidth: "950px",
              height: "88vh",
              background: "#FFFFFF",
              borderRadius: "14px",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                padding: "12px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid #E2E8F0",
                gap: "12px",
              }}
            >
              <strong
                style={{
                  fontSize: "14px",
                  color: "#0F172A",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {previewFile.name}
              </strong>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <a
                  href={previewFile.data}
                  download={previewFile.name}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "6px 12px",
                    borderRadius: "8px",
                    background: "#EEF2FF",
                    color: "#4F46E5",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                >
                  <Download size={14} /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewFile(null)}
                  style={{
                    padding: "6px",
                    borderRadius: "8px",
                    border: "1px solid #CBD5E1",
                    background: "#FFFFFF",
                    cursor: "pointer",
                    display: "flex",
                  }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {previewFile.type === "application/pdf" ? (
              <iframe
                src={previewFile.data}
                title={previewFile.name}
                style={{ width: "100%", height: "100%", border: "none" }}
              />
            ) : (
              <div
                style={{
                  flex: 1,
                  background: "#0F172A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "auto",
                  padding: "16px",
                }}
              >
                <img
                  src={previewFile.data}
                  alt={previewFile.name}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                    borderRadius: "8px",
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;