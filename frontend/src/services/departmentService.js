// src/services/departmentService.js
import api from "../api/api";

const normalizeDepartment = (item) => ({
  _id: item._id,
  id: item.deptId,
  name: item.name,
});

const departmentService = {
  getAll: async () => {
    const response = await api.get("/departments");
    return (response.data.data || response.data).map(normalizeDepartment);
  },

  create: async (departmentData) => {
    const payload = {
      deptId: departmentData.id,
      name: departmentData.name,
    };
    const response = await api.post("/departments", payload);
    return normalizeDepartment(response.data.data || response.data);
  },

  update: async (mongoId, departmentData) => {
    const payload = {
      deptId: departmentData.id,
      name: departmentData.name,
    };
    const response = await api.put(`/departments/${mongoId}`, payload);
    return normalizeDepartment(response.data.data || response.data);
  },

  delete: async (mongoId) => {
    const response = await api.delete(`/departments/${mongoId}`);
    return response.data;
  },
};

export default departmentService;