import { useState } from "react";
import { C, S } from "../constants/styles";
import Btn from "../components/Btn";
import Select from "../components/Select";
import enrollmentService from "../services/enrollmentService";

export default function CourseRegistrationPage({ students, depts, classes, courses }) {
  const [filters, setFilters] = useState({ dept: "", cls: "", semester: "", course: "" });
  const [selected, setSelected] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [toast, setToast] = useState("");

  // ── Derived filter options based on selections ─────────────────────────────

  // Classes filtered by selected department
  const filteredClassOptions = filters.dept
    ? classes.filter((c) => {
        const classDept = depts.find((d) => d._id === c.departmentId);
        return classDept?.name === filters.dept;
      })
    : classes;

  // Courses filtered by selected department
  const filteredCourseOptions = filters.dept
    ? courses.filter((c) => {
        const courseDept = depts.find((d) => d._id === c.departmentId);
        return courseDept?.name === filters.dept;
      })
    : courses;

  // ── Visible students based on dept + class filters ─────────────────────────
  const visibleStudents = students.filter(
    (s) =>
      (!filters.dept || s.dept === filters.dept) &&
      (!filters.cls || s.cls === filters.cls)
  );

  // ── Filter change handler — reset dependent filters on dept change ─────────
  const setFilter = (key) => (val) => {
    setFilters((f) => {
      const updated = { ...f, [key]: val };
      if (key === "dept") {
        updated.cls = "";
        updated.course = "";
      }
      return updated;
    });
    // Reset student selection when filters change
    setSelected([]);
    setSelectAll(false);
  };

  const toggleAll = (checked) => {
    setSelectAll(checked);
    setSelected(checked ? visibleStudents.map((s) => s.id) : []);
  };

  const toggleOne = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  return (
    <div>
      <h1 style={S.pageTitle}>Bulk Course Registration</h1>

      {/* Filters */}
      <div style={S.card}>
        <div style={S.sectionTitle}>Filters</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 16 }}>

          {/* Department */}
          <div>
            <label style={S.label}>Department</label>
            <Select
              value={filters.dept}
              onChange={setFilter("dept")}
              options={depts.map((d) => d.name)}
            />
          </div>

          {/* Class — filtered by department */}
          <div>
            <label style={S.label}>
              Class
              {filters.dept && (
                <span style={{ fontWeight: 400, color: C.textMuted, marginLeft: 6 }}>
                  ({filteredClassOptions.length})
                </span>
              )}
            </label>
            <Select
              value={filters.cls}
              onChange={setFilter("cls")}
              options={filteredClassOptions.map((c) => c.name)}
            />
          </div>

          {/* Semester */}
          <div>
            <label style={S.label}>Semester</label>
            <Select
              value={filters.semester}
              onChange={setFilter("semester")}
              options={["Semester 1", "Semester 2", "Summer"]}
            />
          </div>

          {/* Course — filtered by department */}
          <div>
            <label style={S.label}>
              Course
              {filters.dept && (
                <span style={{ fontWeight: 400, color: C.textMuted, marginLeft: 6 }}>
                  ({filteredCourseOptions.length})
                </span>
              )}
            </label>
            <Select
              value={filters.course}
              onChange={setFilter("course")}
              options={filteredCourseOptions.map((c) => c.name)}
            />
          </div>

        </div>

        {/* Hint when dept is selected */}
        {filters.dept && (
          <div style={{ marginTop: 10, fontSize: 12, color: C.textMuted }}>
            Showing classes and courses belonging to <strong>{filters.dept}</strong>.
            <span
              style={{ marginLeft: 8, color: C.primary, cursor: "pointer", textDecoration: "underline" }}
              onClick={() => setFilter("dept")("")}
            >
              Clear department filter
            </span>
          </div>
        )}
      </div>

      {/* Student Selection */}
      <div style={S.card}>
        <div style={S.sectionTitle}>Student Selection</div>
        <label style={{ ...S.row(8), fontSize: 14, cursor: "pointer", marginBottom: 12 }}>
          <input type="checkbox" checked={selectAll} onChange={(e) => toggleAll(e.target.checked)} />
          Select All ({visibleStudents.length} students)
        </label>
        <div style={{ border: `1px solid ${C.border}`, borderRadius: 6, padding: 12, minHeight: 120, background: C.white }}>
          {visibleStudents.map((s) => (
            <label key={s.id} style={{ ...S.row(8), fontSize: 14, cursor: "pointer", padding: "3px 0" }}>
              <input
                type="checkbox"
                checked={selected.includes(s.id)}
                onChange={() => toggleOne(s.id)}
              />
              {s.id} - {s.name}
            </label>
          ))}
          {visibleStudents.length === 0 && (
            <div style={{ color: C.textMuted, fontSize: 13 }}>No students match the selected filters.</div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={S.card}>
        <div style={S.sectionTitle}>Actions</div>
        <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
          <Btn
            style={{ padding: "10px 28px" }}
            onClick={async () => {
              if (!selected.length || !filters.course || !filters.semester) {
                showToast("Vui lòng chọn đủ Course và Semester");
                return;
              }

              try {
                const selectedCourse = courses.find((c) => c.name === filters.course);
                const selectedStudents = students
                  .filter((s) => selected.includes(s.id))
                  .map((s) => s._id);

                if (!selectedCourse) {
                  showToast("Không tìm thấy môn học");
                  return;
                }

                await enrollmentService.bulkRegister({
                  studentMongoIds: selectedStudents,
                  courseId: selectedCourse._id,
                  semester: filters.semester,
                });

                showToast(`✅ Đã đăng ký ${selected.length} sinh viên vào môn ${filters.course}`);
                setSelected([]);
                setSelectAll(false);
              } catch (error) {
                showToast(error.response?.data?.message || "❌ Đăng ký thất bại.");
              }
            }}
          >
            Register Selected Students to Course
          </Btn>
          <Btn
            variant="danger"
            style={{ padding: "10px 28px" }}
            onClick={() => { if (selected.length) showToast("Unregister API chưa được triển khai."); }}
          >
            Unregister Selected Students from Course
          </Btn>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 24, right: 24, background: C.dark, color: "#fff", padding: "12px 20px", borderRadius: 8, fontSize: 14, zIndex: 9999 }}>
          {toast}
        </div>
      )}
    </div>
  );
}