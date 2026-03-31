import api from "../api/api";

const normalizeDate = (dateLike) => {
  if (!dateLike) return "";
  return new Date(dateLike).toISOString().split("T")[0];
};

const normalizeStudent = (item) => ({
  _id: item._id,
  id: item.studentId,
  name: item.name,
  dob: normalizeDate(item.dob),
  gender: item.gender,
  dept: item.department?.name || "",                    
  deptId: item.department?._id || item.department || "",
  cls: item.class?.name || "",                          
  classId: item.class?._id || item.class || "",
  email: item.email,
});

const studentService = {
  getAll: async () => {
    const response = await api.get("/students");
    return response.data.data.map(normalizeStudent);
  },

  getById: async (mongoId) => {
    const response = await api.get(`/students/${mongoId}`);
    return normalizeStudent(response.data.data);
  },

  create: async (studentData) => {
    const payload = {
      studentId: studentData.id,
      name: studentData.name,
      dob: studentData.dob,
      gender: studentData.gender,
      department: studentData.deptId,
      class: studentData.classId,
      email: studentData.email,
    };
    const response = await api.post("/students", payload);
    return normalizeStudent(response.data.data);
  },

  update: async (mongoId, studentData) => {
    const payload = {
      studentId: studentData.id,
      name: studentData.name,
      dob: studentData.dob,
      gender: studentData.gender,
      department: studentData.deptId,
      class: studentData.classId,
      email: studentData.email,
    };
    const response = await api.put(`/students/${mongoId}`, payload);
    return normalizeStudent(response.data.data);
  },

  delete: async (mongoId) => {
    const response = await api.delete(`/students/${mongoId}`);
    return response.data;
  },
};

export default studentService;