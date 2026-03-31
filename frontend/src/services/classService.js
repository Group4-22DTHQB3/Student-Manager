import api from "../api/api";

const normalizeClass = (item) => ({
  _id: item._id,
  id: item.classId,
  name: item.name,
  dept: item.department?.name || item.department?.deptId || "",
  departmentId: item.department?._id || item.department || "",
});

const classService = {
  getAll: async () => {
    const response = await api.get("/classes");
    return (response.data.data || response.data).map(normalizeClass);
  },

  create: async (classData) => {
    const payload = {
      classId: classData.id,
      name: classData.name,
      department: classData.departmentId,
    };
    const response = await api.post("/classes", payload);
    return normalizeClass(response.data.data || response.data);
  },

  update: async (mongoId, classData) => {
    const payload = {
      classId: classData.id,
      name: classData.name,
      department: classData.departmentId,
    };
    const response = await api.put(`/classes/${mongoId}`, payload);
    return normalizeClass(response.data.data || response.data);
  },

  delete: async (mongoId) => {
    const response = await api.delete(`/classes/${mongoId}`);
    return response.data;
  },
};

export default classService;