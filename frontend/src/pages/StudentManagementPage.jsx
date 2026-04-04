import { useState } from "react";
import { C, S } from "../constants/styles";
import Btn from "../components/Btn";
import Input from "../components/Input";
import Select from "../components/Select";
import Modal from "../components/Modal";
import ConfirmModal from "../components/ConfirmModal";
import studentService from "../services/studentService";

const EMPTY_FORM = { id: "", name: "", dob: "", gender: "", dept: "", cls: "", email: "" };

export default function StudentManagementPage({
  students,
  setStudents,
  depts,
  classes,
  setViewStudent,
}) {
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [modal, setModal] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const deptOptions = depts.map((d) => d.name);

  // Classes filtered by selected department filter
  const filteredClassOptions = filterDept
    ? classes.filter((c) => {
        const classDept = depts.find((d) => d._id === c.departmentId);
        return classDept?.name === filterDept;
      })
    : classes;

  // Classes filtered by selected department in the form (Add/Edit modal)
  const formClassOptions = form.dept
    ? classes.filter((c) => {
        const classDept = depts.find((d) => d._id === c.departmentId);
        return classDept?.name === form.dept;
      })
    : classes;

  // When dept filter changes, reset class filter
  const handleDeptFilterChange = (val) => {
    setFilterDept(val);
    setFilterClass("");
  };

  const filtered = students.filter(
    (s) =>
      (!search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase())) &&
      (!filterDept || s.dept === filterDept) &&
      (!filterClass || s.cls === filterClass)
  );

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setModal({ mode: "add" });
  };

  const openEdit = (s) => {
    setForm({
      id: s.id,
      name: s.name,
      dob: s.dob,
      gender: s.gender,
      dept: s.dept,
      cls: s.cls,
      email: s.email,
    });
    setModal({ mode: "edit", student: s });
  };

  const toPayload = (formData) => {
    const dept = depts.find((d) => d.name === formData.dept);
    const cls = classes.find((c) => c.name === formData.cls);
    return {
      ...formData,
      deptId: dept?._id || "",
      classId: cls?._id || "",
    };
  };

  const handleSave = async () => {
    try {
      const payload = toPayload(form);
      if (modal.mode === "add") {
        const created = await studentService.create(payload);
        setStudents((prev) => [...prev, created]);
      } else {
        const updated = await studentService.update(modal.student._id, payload);
        setStudents((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
      }
      setModal(null);
    } catch (error) {
      alert(error.response?.data?.message || "Không thể lưu sinh viên.");
    }
  };

  const handleDelete = async () => {
    try {
      await studentService.delete(deleteTarget._id);
      setStudents((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (error) {
      alert(error.response?.data?.message || "Không thể xóa sinh viên.");
    }
  };

  const setField = (key) => (val) => {
    setForm((f) => {
      const updated = { ...f, [key]: val };
      // When department changes in form, reset class selection
      if (key === "dept") updated.cls = "";
      return updated;
    });
  };

  return (
    <div>
      <h1 style={S.pageTitle}>Student Management</h1>

      {/* Toolbar */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <Input value={search} onChange={setSearch} placeholder="Search..." style={{ width: 220 }} />

        {/* Department filter */}
        <Select
          value={filterDept}
          onChange={handleDeptFilterChange}
          options={deptOptions}
          style={{ width: 180 }}
        />

        {/* Class filter — scoped to selected department */}
        <Select
          value={filterClass}
          onChange={setFilterClass}
          options={filteredClassOptions.map((c) => c.name)}
          style={{ width: 150 }}
        />

        <Btn onClick={openAdd} style={{ marginLeft: "auto" }}>
          Add New Student
        </Btn>
      </div>

      {/* Hint */}
      {filterDept && (
        <div style={{ marginBottom: 10, fontSize: 12, color: C.textMuted }}>
          Filtering by department: <strong>{filterDept}</strong> — showing {filteredClassOptions.length} class(es).
          <span
            style={{ marginLeft: 8, color: C.primary, cursor: "pointer", textDecoration: "underline" }}
            onClick={() => { setFilterDept(""); setFilterClass(""); }}
          >
            Clear
          </span>
        </div>
      )}

      {/* Table */}
      <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 8, overflow: "hidden" }}>
        <table style={S.table}>
          <thead>
            <tr>
              {["Student ID", "Full Name", "Department", "Class", "Email", "Actions"].map((h) => (
                <th key={h} style={S.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id}>
                <td style={S.td}>{s.id}</td>
                <td style={S.td}>{s.name}</td>
                <td style={S.td}>{s.dept}</td>
                <td style={S.td}>{s.cls}</td>
                <td style={S.td}>{s.email}</td>
                <td style={S.td}>
                  <div style={S.row(6)}>
                    <Btn size="sm" onClick={() => setViewStudent(s)}>View</Btn>
                    <Btn size="sm" variant="secondary" onClick={() => openEdit(s)}>Edit</Btn>
                    <Btn size="sm" variant="danger" onClick={() => setDeleteTarget(s)}>Delete</Btn>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} style={{ ...S.td, textAlign: "center", color: C.textMuted }}>
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <Modal title="Add / Edit Student Form" onClose={() => setModal(null)}>
          <div style={S.grid2}>
            <div><label style={S.label}>Student ID</label><Input value={form.id} onChange={setField("id")} /></div>
            <div><label style={S.label}>Full name</label><Input value={form.name} onChange={setField("name")} /></div>
            <div><label style={S.label}>Date of birth</label><Input value={form.dob} onChange={setField("dob")} type="date" /></div>
            <div><label style={S.label}>Gender</label><Select value={form.gender} onChange={setField("gender")} options={["Male", "Female", "Other"]} /></div>

            {/* Department — selecting this resets Class */}
            <div>
              <label style={S.label}>Department</label>
              <Select value={form.dept} onChange={setField("dept")} options={deptOptions} />
            </div>

            {/* Class — filtered by selected department in form */}
            <div>
              <label style={S.label}>
                Class
                {form.dept && (
                  <span style={{ fontWeight: 400, color: C.textMuted, marginLeft: 6 }}>
                    ({formClassOptions.length})
                  </span>
                )}
              </label>
              <Select
                value={form.cls}
                onChange={setField("cls")}
                options={formClassOptions.map((c) => c.name)}
              />
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <label style={S.label}>Email</label>
            <Input value={form.email} onChange={setField("email")} />
          </div>
          <div style={{ ...S.row(10), justifyContent: "flex-end", marginTop: 20 }}>
            <Btn onClick={handleSave}>Save</Btn>
            <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
          </div>
        </Modal>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmModal
          message={`Delete student "${deleteTarget.name}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}