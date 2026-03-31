import { createContext, useState, useEffect, useContext } from 'react';
import authService from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  // Dùng khi login từ nơi khác (ví dụ App truyền lại user/token)
  const setSession = (userData, newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setUser(userData);
  };

  // Load user khi có token (chạy khi app khởi động)
  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const user = await authService.getCurrentUser();
        setUser(user);
      } catch (error) {
        console.error("Failed to load user:", error);
        // Nếu token không hợp lệ → xóa token
        localStorage.removeItem('token');
        setToken(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  // Hàm đăng nhập
  const login = async (username, password) => {
    try {
      const { token: newToken, user: userData } = await authService.login(username, password);

      // Lưu token vào localStorage
      localStorage.setItem('token', newToken);
      
      setToken(newToken);
      setUser(userData);

      return userData;
    } catch (error) {
      const message = error.response?.data?.message || "Đăng nhập thất bại";
      throw new Error(message);
    }
  };

  // Hàm đăng xuất
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  // Các giá trị tiện ích
  const value = {
    user,
    token,
    loading,
    login,
    setSession,
    logout,
    isAuthenticated: !!token && !!user,
    isAdmin: user?.role === 'admin',
    isStaff: user?.role === 'staff',
    isLecture: user?.role === 'lecture',

    hasPermission: (permissionFn) => permissionFn(user),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};