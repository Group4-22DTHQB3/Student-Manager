import api from "../api/api";

const normalizeCourse = (item) => ({
  _id: item._id,
  id: item.courseId,
  name: item.name,
  credits: item.credits,
  dept: item.department?.name || "",
  departmentId: item.department?._id || item.department || "",
});

const courseService = {
  getAll: async () => {
    const response = await api.get("/courses");
    return response.data.data.map(normalizeCourse);
  },

  create: async (courseData) => {
    const payload = {
      courseId: courseData.id,
      name: courseData.name,
      credits: Number(courseData.credits),
      department: courseData.departmentId,
    };
    const response = await api.post("/courses", payload);
    return normalizeCourse(response.data.data);
  },

  update: async (mongoId, courseData) => {
    const payload = {
      courseId: courseData.id,
      name: courseData.name,
      credits: Number(courseData.credits),
      department: courseData.departmentId,
    };
    const response = await api.put(`/courses/${mongoId}`, payload);
    return normalizeCourse(response.data.data);
  },

  delete: async (mongoId) => {
    const response = await api.delete(`/courses/${mongoId}`);
    return response.data;
  },
};

export default courseService;