import { C, S } from "../constants/styles";
import Btn from "./Btn";
import { useAuth } from "../context/AuthContext";   // ← Thêm dòng này
import { 
  canAccessUserManagement,
  canManageCoreData,
  canManageStudents,
  canManageRegistration,
  canInputGrades 
} from "../utils/permissions";

const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "users", label: "User Management", permission: canAccessUserManagement },
  { key: "classDept", label: "Class & Department", permission: canManageCoreData },
  { key: "courses", label: "Course Management", permission: canManageCoreData },
  { key: "students", label: "Student Management", permission: canManageStudents },
  { key: "registration", label: "Course Registration", permission: canManageRegistration },
  { key: "grades", label: "Grade Management", permission: canInputGrades },
];

export default function Layout({ page, setPage, children }) {
  const { user, logout } = useAuth();

  // Lọc menu theo quyền của user hiện tại
  const visibleNavItems = NAV_ITEMS.filter(item => {
    if (!item.permission) return true;           // Dashboard luôn hiển thị
    return item.permission(user);
  });

  const handleLogout = () => {
    logout();
    setPage("login");
  };

  return (
    <div style={S.page}>
      {/* Header */}
      <header style={S.header}>
        <span style={S.headerTitle}>Student Management System</span>
        <span style={S.headerUser}>
          Logged in as:{" "}
          <span style={{ fontWeight: 500, color: C.primary }}>
            {user?.fullName || user?.username} 
            <span style={{ fontSize: 12, marginLeft: 6, color: C.textMuted }}>
              ({user?.role?.toUpperCase()})
            </span>
          </span>
        </span>
      </header>

      {/* Body */}
      <div style={S.body}>
        {/* Sidebar */}
        <nav style={S.sidebar}>
          {visibleNavItems.map((n) => (
            <div
              key={n.key}
              style={S.navItem(page === n.key)}
              onClick={() => setPage(n.key)}
            >
              {n.label}
            </div>
          ))}

          <div style={{ padding: "16px 20px 0", marginTop: "auto" }}>
            <Btn
              variant="outline"
              size="sm"
              onClick={handleLogout}
              style={{ width: "100%" }}
            >
              Logout
            </Btn>
          </div>
        </nav>

        {/* Main content */}
        <main style={S.main}>{children}</main>
      </div>
    </div>
  );
}