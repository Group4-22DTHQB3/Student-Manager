import api from "../api/api";

const authService = {
  login: async (username, password) => {
    const response = await api.post("/users/login", { username, password });
    return response.data.data;
  },

  getCurrentUser: async () => {
    const response = await api.get("/users/me");
    return response.data.data;
  },
};

export default authService;