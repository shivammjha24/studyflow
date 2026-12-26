import { useState, useEffect } from "react";
import {
  Clock,
  CheckCircle,
  ListTodo,
  TrendingUp
} from "lucide-react";

import "../styles/Dashboard.css";
import UpcomingExam from "../components/UpcomingExam";
import DashboardSections from "../components/DashboardSections";
import DashboardCharts from "../components/DashboardCharts";
import { authFetch } from "../utils/api";
import TodayRoutineWidget from "../components/TodayRoutineWidget";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [todayMinutes, setTodayMinutes] = useState(0);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [tasksRes, notesRes, focusRes] = await Promise.all([
          authFetch(`${import.meta.env.VITE_API_URL}/api/tasks`),
          authFetch(`${import.meta.env.VITE_API_URL}/api/notes`),
          authFetch(`${import.meta.env.VITE_API_URL}/api/focus`)
        ]);

        const tasksData = await tasksRes.json();
        const notesData = await notesRes.json();
        const focusData = await focusRes.json();

        setTasks(Array.isArray(tasksData) ? tasksData : []);
        setNotes(Array.isArray(notesData) ? notesData : []);
        setTodayMinutes(focusData?.todayMinutes || 0);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      }
    };

    fetchDashboardData();
  }, []);

  // Live calculations from MongoDB data
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = tasks.filter((t) => !t.completed).length;
  const productivity =
    tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  // Format study time (e.g. 25m or 1h 15m)
  const hours = Math.floor(todayMinutes / 60);
  const mins = todayMinutes % 60;
  const formattedStudyTime = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  const stats = [
    {
      title: "Study Time",
      value: formattedStudyTime,
      subtitle: "Today's study time",
      icon: Clock,
      color: "mint"
    },
    {
      title: "Completed Tasks",
      value: String(completedCount),
      subtitle: "Tasks completed",
      icon: CheckCircle,
      color: "lavender"
    },
    {
      title: "Pending Tasks",
      value: String(pendingCount),
      subtitle: "Tasks remaining",
      icon: ListTodo,
      color: "amber"
    },
    {
      title: "Productivity",
      value: `${productivity}%`,
      subtitle: tasks.length === 0 ? "Add tasks to track" : "Based on task completion",
      icon: TrendingUp,
      color: "rose"
    }
  ];

  return (
    <div className="dashboard">
      <div className="stats-grid">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div className="stat-card" key={item.title}>
              <div className={`stat-icon ${item.color}`}>
                <Icon size={22} />
              </div>

              <p className="stat-title">{item.title}</p>
              <h2>{item.value}</h2>
              <p className="stat-subtitle">{item.subtitle}</p>
            </div>
          );
        })}
      </div>

      <UpcomingExam />
      <TodayRoutineWidget />
      <DashboardSections tasks={tasks} notes={notes} />
      <DashboardCharts />
    </div>
  );
};

export default Dashboard;