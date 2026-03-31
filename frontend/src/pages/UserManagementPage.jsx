import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { C, S } from "../constants/styles";
import Btn from "../components/Btn";
import Input from "../components/Input";
import Select from "../components/Select";
import Modal from "../components/Modal";
import ConfirmModal from "../components/ConfirmModal";
import userService from "../services/userService";

const EMPTY_FORM = {
  username: "",
  fullName: "",
  email: "",
  password: "",
  role: "staff",
};

export default function UserManagementPage() {
  const { isAdmin, logout } = useAuth();
  
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [modal, setModal] = useState(null); // { mode: "add" | "edit", user: null }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      !search ||
      u.username?.toLowerCase().includes(search.toLowerCase()) ||
      u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());

    const matchRole = !filterRole || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const loadUsers = async () => {
    if (!isAdmin) {
      alert("Bạn không có quyền truy cập trang này!");
      return;
    }

    setLoading(true);
    try {
      const data = await userService.getAll();
      setUsers(data);
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
      } else {
        alert(error.response?.data?.message || "Không thể tải danh sách người dùng.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [isAdmin]);

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setModal({ mode: "add" });
  };

  const openEdit = (user) => {
    setForm({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      password: "", // Không hiển thị password cũ
      role: user.role,
    });
    setModal({ mode: "edit", user });
  };

  const handleSave = async () => {
    if (!form.username || !form.fullName || !form.email) {
      alert("Vui lòng điền đầy đủ Username, Full Name và Email.");
      return;
    }
    if (modal.mode === "add" && !form.password) {
      alert("Vui lòng nhập Password khi tạo tài khoản mới.");
      return;
    }

    try {
      if (modal.mode === "add") {
        const created = await userService.create(form);
        setUsers((prev) => [...prev, created]);
      } else {
        const updated = await userService.update(modal.user._id, form);
        setUsers((prev) =>
          prev.map((u) => (u._id === updated._id ? updated : u)),
        );
      }
      setModal(null);
    } catch (error) {
      alert(
        error.response?.data?.message || "Không thể lưu thông tin người dùng.",
      );
    }
  };

  const handleDelete = async () => {
    try {
      await userService.delete(deleteTarget._id);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (error) {
      alert(error.response?.data?.message || "Không thể xóa người dùng.");
    }
  };

  const setField = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  return (
    <div>
      <h1 style={S.pageTitle}>User Management</h1>

      {/* Toolbar */}
      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 16,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <Input
          value={search}
          onChange={setSearch}
          placeholder="Search username, name, email..."
          style={{ width: 280 }}
        />
        <Select
          value={filterRole}
          onChange={setFilterRole}
          options={["staff", "lecture", "admin"]}
          style={{ width: 160 }}
        />
        <Btn onClick={openAdd} style={{ marginLeft: "auto" }}>
          Add New User
        </Btn>
      </div>

      {/* Table */}
      <div
        style={{
          background: C.white,
          border: `1px solid ${C.border}`,
          borderRadius: 8,
          overflow: "hidden",
        }}
      >
        <table style={S.table}>
          <thead>
            <tr>
              {["Username", "Full Name", "Email", "Role", "Actions"].map(
                (h) => (
                  <th key={h} style={S.th}>
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u._id}>
                <td style={S.td}>{u.username}</td>
                <td style={S.td}>{u.fullName}</td>
                <td style={S.td}>{u.email}</td>
                <td style={S.td}>
                  <span
                    style={{
                      padding: "4px 12px",
                      borderRadius: 20,
                      fontSize: 13,
                      fontWeight: 600,
                      background:
                        u.role === "admin"
                          ? "#fef3c7"
                          : u.role === "staff"
                            ? "#dbeafe"
                            : "#d1fae5",
                      color:
                        u.role === "admin"
                          ? "#92400e"
                          : u.role === "staff"
                            ? "#1e40af"
                            : "#166534",
                    }}
                  >
                    {u.role.toUpperCase()}
                  </span>
                </td>
                <td style={S.td}>
                  <div style={S.row(6)}>
                    <Btn
                      size="sm"
                      variant="secondary"
                      onClick={() => openEdit(u)}
                    >
                      Edit
                    </Btn>
                    <Btn
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteTarget(u)}
                      disabled={u.role === "admin"} // Không cho xóa Admin (an toàn)
                    >
                      Delete
                    </Btn>
                  </div>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  style={{ ...S.td, textAlign: "center", color: C.textMuted }}
                >
                  {loading ? "Loading..." : "No users found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {modal && (
        <Modal
          title={modal.mode === "add" ? "Add New User" : "Edit User"}
          onClose={() => setModal(null)}
        >
          <div style={S.grid2}>
            <div>
              <label style={S.label}>Username *</label>
              <Input
                value={form.username}
                onChange={setField("username")}
                disabled={modal.mode === "edit"}
              />
            </div>
            <div>
              <label style={S.label}>Full Name *</label>
              <Input value={form.fullName} onChange={setField("fullName")} />
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <label style={S.label}>Email *</label>
            <Input
              value={form.email}
              onChange={setField("email")}
              type="email"
            />
          </div>

          <div style={{ marginTop: 14 }}>
            <label style={S.label}>
              {modal.mode === "add"
                ? "Password *"
                : "New Password (leave blank if not change)"}
            </label>
            <Input
              value={form.password}
              onChange={setField("password")}
              type="password"
            />
          </div>

          <div style={{ marginTop: 14 }}>
            <label style={S.label}>Role *</label>
            <Select
              value={form.role}
              onChange={setField("role")}
              options={["staff", "lecture", "admin"]}
            />
          </div>

          <div
            style={{ ...S.row(10), justifyContent: "flex-end", marginTop: 24 }}
          >
            <Btn onClick={handleSave}>Save</Btn>
            <Btn variant="secondary" onClick={() => setModal(null)}>
              Cancel
            </Btn>
          </div>
        </Modal>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <ConfirmModal
          message={`Delete user "${deleteTarget.fullName}" (${deleteTarget.username})? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
