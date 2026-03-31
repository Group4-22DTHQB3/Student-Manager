import { useEffect, useState } from "react";
import { C, S } from "../constants/styles";
import Btn from "../components/Btn";
import enrollmentService from "../services/enrollmentService";

export default function StudentDetailPage({ student, onBack }) {
  const [courses, setCourses] = useState([]);
  const calculateOverall = (midterm, final) => {
    const m = Number(midterm) || 0;
    const f = Number(final) || 0;

    // Tính điểm số (thang 10) với trọng số: Midterm 40% - Final 60%
    const totalScore = m * 0.4 + f * 0.6;

    // Chuyển sang điểm chữ (Letter Grade)
    if (totalScore >= 9.0) return "A+";
    if (totalScore >= 8.5) return "A";
    if (totalScore >= 8.0) return "B+";
    if (totalScore >= 7.0) return "B";
    if (totalScore >= 6.5) return "C+";
    if (totalScore >= 5.5) return "C";
    if (totalScore >= 5.0) return "D+";
    if (totalScore >= 4.0) return "D";
    
    return "F";   // Dưới 4.0 là rớt
  };

  useEffect(() => {
    enrollmentService
      .getByStudent(student._id)
      .then(setCourses)
      .catch(() => setCourses([]));
  }, [student._id]);

  return (
    <div>
      {/* Back button + title */}
      <div style={{ ...S.row(10), marginBottom: 20 }}>
        <Btn variant="outline" size="sm" onClick={onBack}>← Back</Btn>
        <h1 style={{ ...S.pageTitle, marginBottom: 0 }}>Student Detail View</h1>
      </div>

      {/* Profile card */}
      <div style={S.card}>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Student Profile</div>
        <div style={S.grid2}>
          <div style={{ fontSize: 14, marginBottom: 10 }}>
            <span style={{ color: C.textMuted }}>Student ID: </span>{student.id}
          </div>
          <div style={{ fontSize: 14, marginBottom: 10 }}>
            <span style={{ color: C.textMuted }}>Full Name: </span>{student.name}
          </div>
          <div style={{ fontSize: 14, marginBottom: 10 }}>
            <span style={{ color: C.textMuted }}>Date of Birth: </span>{student.dob}
          </div>
          <div style={{ fontSize: 14, marginBottom: 10 }}>
            <span style={{ color: C.textMuted }}>Gender: </span>{student.gender}
          </div>
          <div style={{ fontSize: 14, marginBottom: 10 }}>
            <span style={{ color: C.textMuted }}>Department: </span>{student.dept}
          </div>
          <div style={{ fontSize: 14, marginBottom: 10 }}>
            <span style={{ color: C.textMuted }}>Class: </span>{student.cls}
          </div>
          <div style={{ fontSize: 14 }}>
            <span style={{ color: C.textMuted }}>Email: </span>{student.email}
          </div>
        </div>
      </div>

      {/* Courses & Grades */}
      <h2 style={S.sectionTitle}>Courses and Grades</h2>
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden", marginBottom: 16 }}>
        <table style={S.table}>
          <thead>
            <tr>
              {["Course ID", "Course Name", "Credit Number", "Midterm Score", "Final Score", "Overall Grade"].map((h) => (
                <th key={h} style={S.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id}>
                <td style={S.td}>{c.id}</td>
                <td style={S.td}>{c.name}</td>
                <td style={S.td}>{c.credits}</td>
                <td style={S.td}>{c.midterm}</td>
                <td style={S.td}>{c.final}</td>
                <td style={S.td}>
                  <span style={{ fontWeight: 700, color: C.primary }}>{calculateOverall(c.midterm, c.final)}</span>
                </td>
              </tr>
            ))}
            {courses.length === 0 && (
              <tr>
                <td colSpan={6} style={{ ...S.td, textAlign: "center", color: C.textMuted }}>
                  No enrollments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* GPA box */}
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, padding: "14px 28px", textAlign: "center" }}>
          <div style={{ fontSize: 12, color: C.textMuted, marginBottom: 4 }}>Overall GPA</div>
          <div style={{ fontSize: 28, fontWeight: 700 }}>
            {courses.length ? (courses.reduce((acc, c) => acc + (Number(c.final) || 0), 0) / courses.length / 25).toFixed(1) : "0.0"}
          </div>
        </div>
      </div>
    </div>
  );
}
