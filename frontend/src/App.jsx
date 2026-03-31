import { useEffect, useState } from "react";
import { useAuth } from "./context/AuthContext";
import UserManagementPage from "./pages/UserManagementPage";
import {
  canManageStudents,
  canManageRegistration,
  canManageCoreData,
  canInputGrades,
  canAccessUserManagement,
} from "./utils/permissions";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import StudentManagementPage from "./pages/StudentManagementPage";
import StudentDetailPage from "./pages/StudentDetailPage";
import ClassDeptPage from "./pages/ClassDeptPage";
import CourseManagementPage from "./pages/CourseManagementPage";
import CourseRegistrationPage from "./pages/CourseRegistrationPage";
import GradeManagementPage from "./pages/GradeManagementPage";
import authService from "./services/authService";
import studentService from "./services/studentService";
import departmentService from "./services/departmentService";
import classService from "./services/classService";
import courseService from "./services/courseService";

export default function App() {
  const { user, setSession } = useAuth();
  const [page, setPage] = useState("login");
  const [username, setUsername] = useState("");
  const [students, setStudents] = useState([]);
  const [depts, setDepts] = useState([]);
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [viewStudent, setViewStudent] = useState(null);
  const [loading, setLoading] = useState(false);

  const setPageWithUrl = (nextPage) => {
    setPage(nextPage);
    try {
      const nextPath = nextPage === "login" ? "/" : `/${nextPage}`;
      window.history.pushState({}, "", nextPath);
    } catch {
      // Nếu môi trường không hỗ trợ (SSR/khác) thì bỏ qua.
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [studentData, deptData, classData, courseData] = await Promise.all([
        studentService.getAll(),
        departmentService.getAll(),
        classService.getAll(),
        courseService.getAll(),
      ]);
      setStudents(studentData);
      setDepts(deptData);
      setClasses(classData);
      setCourses(courseData);
    } catch (error) {
      alert(error.response?.data?.message || "Không tải được dữ liệu từ backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const bootstrap = async () => {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const user = await authService.getCurrentUser();
        setUsername(user.fullName || user.username);
        setPageWithUrl("dashboard");
        await loadAllData();
      } catch {
        localStorage.removeItem("token");
      }
    };
    bootstrap();
  }, []);

  // ── Login ──────────────────────────────────────────────────────────────────
  if (page === "login") {
    return (
      <LoginPage
        onLogin={async (user, token) => {
          setSession(user, token);
          setUsername(user.fullName || user.username);
          setPageWithUrl("dashboard");
          await loadAllData();
        }}
      />
    );
  }

  // ── Student detail view (overrides page content inside layout) ─────────────
  if (viewStudent) {
    return (
      <Layout
        page="students"
        setPage={(p) => {
          setViewStudent(null);
          setPageWithUrl(p);
        }}
        username={username}
      >
        <StudentDetailPage
          student={viewStudent}
          onBack={() => setViewStudent(null)}
        />
      </Layout>
    );
  }

  // ── Page map ───────────────────────────────────────────────────────────────
  const renderPageContent = () => {
    if (page === "users" && !canAccessUserManagement(user)) {
      return <div style={{ padding: 40, textAlign: "center", color: "red" }}>
        Bạn không có quyền truy cập trang Quản lý người dùng.
      </div>;
    }

    if (page === "classDept" && !canManageCoreData(user)) {
      return <div style={{ padding: 40, textAlign: "center" }}>Bạn không có quyền truy cập.</div>;
    }

    if (page === "courses" && !canManageCoreData(user)) {
      return <div style={{ padding: 40, textAlign: "center" }}>Bạn không có quyền truy cập.</div>;
    }

    if (page === "students" && !canManageStudents(user)) {
      return <div style={{ padding: 40, textAlign: "center" }}>Bạn không có quyền truy cập.</div>;
    }

    if (page === "registration" && !canManageRegistration(user)) {
      return <div style={{ padding: 40, textAlign: "center" }}>Bạn không có quyền truy cập.</div>;
    }

    if (page === "grades" && !canInputGrades(user)) {
      return <div style={{ padding: 40, textAlign: "center" }}>Bạn không có quyền truy cập.</div>;
    }

    const pageContent = {
      dashboard: (
        <DashboardPage
          setPage={setPageWithUrl}
          students={students}
          courses={courses}
          depts={depts}
          loading={loading}
        />
      ),
      users: <UserManagementPage />,
      students: (
        <StudentManagementPage
          students={students}
          setStudents={setStudents}
          depts={depts}
          classes={classes}
          setViewStudent={setViewStudent}
        />
      ),
      classDept: (
        <ClassDeptPage
          depts={depts}
          setDepts={setDepts}
          classes={classes}
          setClasses={setClasses}
          loadAllData={loadAllData}
        />
      ),
      courses: (
        <CourseManagementPage
          courses={courses}
          setCourses={setCourses}
          depts={depts}
          loadAllData={loadAllData}
        />
      ),
      registration: (
        <CourseRegistrationPage
          students={students}
          depts={depts}
          classes={classes}
          courses={courses}
        />
      ),
      grades: (
        <GradeManagementPage
          students={students}
          classes={classes}
          courses={courses}
        />
      ),
    };

    return pageContent[page] ?? <div>Page not found</div>;
  };
  
  

  return (
    <Layout page={page} setPage={setPageWithUrl} username={username}>
      {renderPageContent()}
    </Layout>
  );
}
