import { useState } from "react";
import { C, S } from "../constants/styles";
import Btn from "../components/Btn";
import Input from "../components/Input";
import Select from "../components/Select";
import enrollmentService from "../services/enrollmentService";

export default function GradeManagementPage({ classes, courses }) {
  const [cls, setCls] = useState("");
  const [course, setCourse] = useState("");
  const [semester, setSemester] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [toast, setToast] = useState("");

  // Find the selected class object to get its departmentId
  const selectedClassObj = classes.find((c) => c.name === cls);

  // Filter courses to only those sharing the same department as the selected class
  const filteredCourseOptions = cls && selectedClassObj
    ? courses.filter((c) => c.departmentId === selectedClassObj.departmentId)
    : courses;

  // When class changes, reset course if it no longer belongs to the new dept
  const handleClassChange = (val) => {
    setCls(val);
    const newClassObj = classes.find((c) => c.name === val);
    if (newClassObj && course) {
      const currentCourseObj = courses.find((c) => c.name === course);
      if (currentCourseObj?.departmentId !== newClassObj.departmentId) {
        setCourse("");
      }
    }
    if (!val) setCourse("");
    setLoaded(false);
    setRows([]);
  };

  const filtered = rows.filter(
    (s) =>
      !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      String(s.studentId || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleLoad = async () => {
    if (!cls || !course || !semester) return;
    try {
      const selectedCourse = courses.find((c) => c.name === course);
      const selectedClass = classes.find((c) => c.name === cls);
      const data = await enrollmentService.getStudentsForGrading(
        selectedClass?._id,
        selectedCourse?._id,
        semester
      );
      setRows(data);
      setLoaded(true);
    } catch (error) {
      showToast(error.response?.data?.message || "Không tải được danh sách nhập điểm.");
    }
  };

  const setGrade = (enrollmentId, field, val) =>
    setRows((prev) =>
      prev.map((row) => (row.enrollmentId === enrollmentId ? { ...row, [field]: val } : row))
    );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  return (
    <div>
      <h1 style={S.pageTitle}>Grade Management</h1>

      {/* Select Class & Course */}
      <div style={S.card}>
        <div style={S.sectionTitle}>Select Class and Course</div>
        <div style={S.grid2}>
          {/* Class */}
          <div>
            <label style={S.label}>Class</label>
            <Select value={cls} onChange={handleClassChange} options={classes.map((c) => c.name)} />
          </div>

          {/* Course — filtered by the department of the selected class */}
          <div>
            <label style={S.label}>
              Course
              {cls && (
                <span style={{ fontWeight: 400, color: C.textMuted, marginLeft: 6 }}>
                  ({filteredCourseOptions.length} available)
                </span>
              )}
            </label>
            <Select
              value={course}
              onChange={setCourse}
              options={filteredCourseOptions.map((c) => c.name)}
            />
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <label style={S.label}>Semester</label>
          <Select value={semester} onChange={setSemester} options={["Semester 1", "Semester 2", "Summer"]} />
        </div>

        {/* Hint */}
        {cls && selectedClassObj && (
          <div style={{ marginTop: 10, fontSize: 12, color: C.textMuted }}>
            Showing courses from the same department as <strong>{cls}</strong>.
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
          <Btn onClick={handleLoad} disabled={!cls || !course || !semester}>
            Load Grades
          </Btn>
        </div>
      </div>

      {/* Grade input table */}
      {loaded && (
        <div style={S.card}>
          <div style={S.sectionTitle}>Input Grades</div>
          <div style={{ marginBottom: 12 }}>
            <Input value={search} onChange={setSearch} placeholder="Search..." style={{ width: 220 }} />
          </div>
          <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden", marginBottom: 16 }}>
            <table style={S.table}>
              <thead>
                <tr>
                  {["Student ID", "Student Name", "Midterm Score", "Final Score"].map((h) => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.enrollmentId}>
                    <td style={S.td}>{s.studentId}</td>
                    <td style={S.td}>{s.name}</td>
                    <td style={S.td}>
                      <Input
                        value={s.midtermScore}
                        onChange={(v) => setGrade(s.enrollmentId, "midtermScore", v)}
                        type="number"
                        style={{ width: 120 }}
                      />
                    </td>
                    <td style={S.td}>
                      <Input
                        value={s.finalScore}
                        onChange={(v) => setGrade(s.enrollmentId, "finalScore", v)}
                        type="number"
                        style={{ width: 120 }}
                      />
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ ...S.td, textAlign: "center", color: C.textMuted }}>
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div style={{ ...S.row(10), justifyContent: "flex-end" }}>
            <Btn
              onClick={async () => {
                try {
                  await Promise.all(
                    rows.map((row) =>
                      enrollmentService.updateGrade(row.enrollmentId, {
                        midtermScore: row.midtermScore === "" ? null : Number(row.midtermScore),
                        finalScore: row.finalScore === "" ? null : Number(row.finalScore),
                      })
                    )
                  );
                  showToast("✅ Grades saved successfully!");
                } catch (error) {
                  showToast(error.response?.data?.message || "❌ Failed to save grades.");
                }
              }}
            >
              Save Grades
            </Btn>
            <Btn variant="secondary" onClick={() => setLoaded(false)}>Cancel</Btn>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 24, right: 24, background: C.dark, color: "#fff", padding: "12px 20px", borderRadius: 8, fontSize: 14, zIndex: 9999 }}>
          {toast}
        </div>
      )}
    </div>
  );
}