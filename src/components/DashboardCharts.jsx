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

const DashboardCharts = () => {
  // Demo data: Weekly study hours
  const weeklyData = [
    { day: "Mon", hours: 3.5 },
    { day: "Tue", hours: 4.2 },
    { day: "Wed", hours: 2.8 },
    { day: "Thu", hours: 5.0 },
    { day: "Fri", hours: 3.9 },
    { day: "Sat", hours: 6.1 },
    { day: "Sun", hours: 4.5 }
  ];

  // Demo data: Subject-wise study distribution
  const subjectData = [
    { name: "Advanced Java", value: 35, color: "#34D399" },
    { name: "DSA", value: 25, color: "#A78BFA" },
    { name: "DBMS", value: 20, color: "#FBBF24" },
    { name: "React", value: 12, color: "#38BDF8" },
    { name: "Others", value: 8, color: "#FB7185" }
  ];

  return (
    <div className="dashboard-charts">
      {/* Weekly Study Hours Chart */}
      <section className="chart-card">
        <div className="chart-heading">
          <h3>Weekly Study Hours</h3>
          <p>Your daily focus time this week</p>
        </div>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={weeklyData}>
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#647B75", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#647B75", fontSize: 12 }}
                unit="h"
              />
              <Tooltip
                cursor={{ fill: "#EFF7F3" }}
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #DCE8E3",
                  fontSize: "12px"
                }}
              />
              <Bar
                dataKey="hours"
                fill="#34D399"
                radius={[8, 8, 0, 0]}
                barSize={32}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Subject-wise Study Distribution Chart */}
      <section className="chart-card">
        <div className="chart-heading">
          <h3>Subject Distribution</h3>
          <p>Time spent across subjects (%)</p>
        </div>

        <div className="chart-container">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={subjectData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={82}
                paddingAngle={4}
              >
                {subjectData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #DCE8E3",
                  fontSize: "12px"
                }}
              />
              <Legend
                iconType="circle"
                wrapperStyle={{ fontSize: "12px", color: "#647B75" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};

export default DashboardCharts;