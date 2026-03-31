import { S } from "../constants/styles";

export default function DashboardPage({ setPage, students, courses, depts, loading }) {
  return (
    <div>
      <h1 style={S.pageTitle}>Dashboard</h1>

      {/* Stat cards */}
      <div style={{ display: "flex", gap: 16, marginBottom: 28 }}>
        <div style={S.statCard}>
          <div style={S.statLabel}>Total Students</div>
          <div style={S.statValue}>{loading ? "..." : students.length}</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Total Courses</div>
          <div style={S.statValue}>{loading ? "..." : courses.length}</div>
        </div>
        <div style={S.statCard}>
          <div style={S.statLabel}>Active Departments</div>
          <div style={S.statValue}>{loading ? "..." : depts.length}</div>
        </div>
      </div>
    </div>
  );
}
