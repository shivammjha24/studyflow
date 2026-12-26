import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import "../styles/DashboardCharts.css";
import { authFetch } from "../utils/api";

const COLORS = ["#10B981", "#8B5CF6", "#F59E0B", "#0EA5E9", "#F43F5E", "#14B8A6"];

const DashboardCharts = () => {
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const [subRes, sesRes] = await Promise.all([
          authFetch(`${import.meta.env.VITE_API_URL}/api/subjects`),
          authFetch(`${import.meta.env.VITE_API_URL}/api/sessions`)
        ]);
        const subData = await subRes.json();
        const sesData = await sesRes.json();
        setSubjects(Array.isArray(subData) ? subData : []);
        setSessions(Array.isArray(sesData) ? sesData : []);
      } catch (err) {
        console.error("Error loading chart data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchChartData();
  }, []);

  // Live Subject Distribution from MongoDB subjects (by total/completed topics)
  const subjectData = subjects
    .map((s, idx) => ({
      name: s.name,
      value: Math.max(s.completedTopics || 0, s.totalTopics || 1),
      completed: s.completedTopics || 0,
      total: s.totalTopics || 1,
      color: COLORS[idx % COLORS.length]
    }))
    .slice(0, 6);

  // Live Weekly Sessions count/hours (last 7 days Mon-Sun)
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayCounts = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };

  sessions.forEach((ses) => {
    if (!ses.date) return;
    const d = new Date(ses.date);
    if (isNaN(d)) return;
    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
    if (dayCounts[dayName] !== undefined) {
      dayCounts[dayName] += 1;
    }
  });

  const weeklyData = days.map((day) => ({
    day,
    sessions: dayCounts[day]
  }));

  const hasSessions = sessions.length > 0;
  const hasSubjects = subjectData.length > 0;

  return (
    <div className="dashboard-charts">
      {/* Weekly Study Sessions Bar Chart */}
      <section className="chart-card">
        <div className="chart-heading">
          <h3>Weekly Study Activity</h3>
          <p>Sessions scheduled this week (from Study Planner)</p>
        </div>

        <div className="chart-container">
          {loading ? (
            <p className="chart-empty">Loading chart...</p>
          ) : !hasSessions ? (
            <p className="chart-empty">
              No study sessions yet. Add sessions in Study Planner to see your weekly graph!
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={weeklyData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#475569", fontSize: 12, fontWeight: 600 }}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(16, 185, 129, 0.08)" }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 6px 16px rgba(15, 23, 42, 0.08)",
                    fontSize: "12px"
                  }}
                />
                <Bar
                  dataKey="sessions"
                  name="Sessions"
                  fill="#10B981"
                  radius={[8, 8, 4, 4]}
                  barSize={26}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      {/* Subject Distribution Donut Chart */}
      <section className="chart-card">
        <div className="chart-heading">
          <h3>Subject Distribution</h3>
          <p>Topics breakdown from Exam Preparation</p>
        </div>

        <div className="chart-container">
          {loading ? (
            <p className="chart-empty">Loading chart...</p>
          ) : !hasSubjects ? (
            <p className="chart-empty">
              No subjects added yet. Add subjects in Preparation to see distribution!
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={subjectData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {subjectData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name, props) => [
                    `${props.payload.completed} / ${props.payload.total} topics`,
                    name
                  ]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 6px 16px rgba(15, 23, 42, 0.08)",
                    fontSize: "12px"
                  }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: "12px", color: "#475569", paddingTop: "8px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>
    </div>
  );
};

export default DashboardCharts;
