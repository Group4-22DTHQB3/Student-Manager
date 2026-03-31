export const hasRole = (user, allowedRoles) => {
  if (!user || !user.role) return false;
  return allowedRoles.includes(user.role);
};

// Quyền theo yêu cầu mới
export const canAccessUserManagement = (user) => hasRole(user, ["admin"]);
export const canManageCoreData = (user) => hasRole(user, ["admin"]);           // Department, Class, Course
export const canManageStudents = (user) => hasRole(user, ["admin", "staff"]);
export const canManageRegistration = (user) => hasRole(user, ["admin", "staff"]);
export const canInputGrades = (user) => hasRole(user, ["lecture"]);
export const canViewStudentDetail = (user) => hasRole(user, ["admin", "lecture"]);
export const canViewDashboard = (user) => !!user;