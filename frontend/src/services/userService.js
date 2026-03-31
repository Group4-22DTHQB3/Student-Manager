import api from "../api/api";

const normalizeUser = (item) => ({
  _id: item._id,
  username: item.username,
  fullName: item.fullName,
  email: item.email,
  role: item.role,
  // Không trả password về frontend
});

const userService = {
  // GET /api/users - Admin only
  getAll: async () => {
    const response = await api.get("/users");
    return (response.data.data || response.data).map(normalizeUser);
  },

  // POST /api/users - Admin only
  create: async (userData) => {
    const payload = {
      username: userData.username,
      fullName: userData.fullName,
      email: userData.email,
      password: userData.password,
      role: userData.role,
    };
    const response = await api.post("/users", payload);
    return normalizeUser(response.data.data);
  },

  // PUT /api/users/:id - Admin only
  update: async (mongoId, userData) => {
    const payload = {
      fullName: userData.fullName,
      email: userData.email,
      role: userData.role,
    };

    // Chỉ gửi password nếu người dùng nhập mới
    if (userData.password && userData.password.trim() !== "") {
      payload.password = userData.password;
    }

    const response = await api.put(`/users/${mongoId}`, payload);
    return normalizeUser(response.data.data);
  },

  // DELETE /api/users/:id - Admin only
  delete: async (mongoId) => {
    const response = await api.delete(`/users/${mongoId}`);
    return response.data;
  },
};

export default userService;