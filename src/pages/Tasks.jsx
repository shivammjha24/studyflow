import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Trash2,
  Calendar,
  CheckSquare
} from "lucide-react";
import "../styles/Tasks.css";
import { authFetch } from "../utils/api";
import PageHeader from "../components/PageHeader";

const API_URL = `${import.meta.env.VITE_API_URL}/api/tasks`;

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [filter, setFilter] = useState("all"); // all | pending | completed
  const [search, setSearch] = useState("");

  // 1. Page load hote hi MongoDB se logged-in user ke tasks laayein
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await authFetch(API_URL);
        const data = await res.json();
        setTasks(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching tasks:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // 2. Naya task MongoDB mein save karein (POST)
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const res = await authFetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          dueDate: dueDate || "No date",
          priority
        })
      });
      const savedTask = await res.json();

      if (!res.ok) {
        console.error("Failed to add task:", savedTask.error);
        alert(savedTask.error || "Task add nahi hua. Please try again.");
        return;
      }

      setTasks((prev) => [savedTask, ...prev]);
      setTitle("");
      setDueDate("");
      setPriority("Medium");
    } catch (err) {
      console.error("Error adding task:", err);
    }
  };

  // 3. Task complete / pending toggle (PUT)
  const toggleTask = async (task) => {
    try {
      const res = await authFetch(`${API_URL}/${task._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed })
      });
      const updatedTask = await res.json();

      if (!res.ok) return;

      setTasks((prev) =>
        prev.map((t) => (t._id === updatedTask._id ? updatedTask : t))
      );
    } catch (err) {
      console.error("Error updating task:", err);
    }
  };

  // 4. Task delete (DELETE)
  const deleteTask = async (id) => {
    try {
      const res = await authFetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) return;
      setTasks((prev) => prev.filter((task) => task._id !== id));
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  // Search + filter apply karein
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesFilter =
      filter === "all" ||
      (filter === "pending" && !task.completed) ||
      (filter === "completed" && task.completed);

    return matchesSearch && matchesFilter;
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.length - completedCount;

  return (
    <div className="tasks-page">
      {/* Header & Stats */}
      {/* Header & Stats */}
      <PageHeader
        icon={CheckSquare}
        title="My Tasks"
        subtitle="Organize your daily study goals and track progress"
        theme="indigo"
        action={
          <div className="tasks-stats">
            <span>Total: <strong>{tasks.length}</strong></span>
            <span>Pending: <strong>{pendingCount}</strong></span>
            <span>Done: <strong>{completedCount}</strong></span>
          </div>
        }
      />

      {/* Add Task Form */}
      <form className="add-task-form" onSubmit={handleAddTask}>
        <input
          type="text"
          placeholder="Add a new task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="Low">Low Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="High">High Priority</option>
        </select>
        <button type="submit" className="add-task-btn">
          <Plus size={18} />
          Add Task
        </button>
      </form>

      {/* Search & Filters */}
      <div className="tasks-controls">
        <div className="task-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-tabs">
          {["all", "pending", "completed"].map((tab) => (
            <button
              key={tab}
              type="button"
              className={`filter-btn ${filter === tab ? "active" : ""}`}
              onClick={() => setFilter(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks List */}
      <div className="tasks-list-card">
        {loading ? (
          <p className="empty-state">Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <p className="empty-state">No tasks found.</p>
        ) : (
          filteredTasks.map((task) => (
            <div className="task-row" key={task._id}>
              <button
                type="button"
                className="task-check-btn"
                onClick={() => toggleTask(task)}
              >
                {task.completed ? (
                  <CheckCircle2 size={20} className="task-icon-done" />
                ) : (
                  <Circle size={20} className="task-icon-pending" />
                )}
                <span className={task.completed ? "task-done-title" : ""}>
                  {task.title}
                </span>
              </button>

              <div className="task-meta">
                <span className={`priority-badge ${task.priority.toLowerCase()}`}>
                  {task.priority}
                </span>

                <span className="task-due">
                  <Calendar size={14} />
                  {task.dueDate}
                </span>

                <button
                  type="button"
                  className="delete-task-btn"
                  onClick={() => deleteTask(task._id)}
                  title="Delete task"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Tasks;