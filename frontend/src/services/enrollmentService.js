// src/services/enrollmentService.js
import api from "../api/api";

const enrollmentService = {
  getStudentsForGrading: async (classId, courseId, semester) => {
    const response = await api.get("/enrollments/grades", {
      params: { classId, courseId, semester },
    });
    return response.data.data.map((item) => ({
      enrollmentId: item._id,
      studentMongoId: item.student?._id,
      studentId: item.student?.studentId || "",
      name: item.student?.name || "",
      midtermScore: item.midtermScore ?? "",
      finalScore: item.finalScore ?? "",
      overallGrade: item.overallGrade ?? "",
    }));
  },

  updateGrade: async (enrollmentId, gradeData) => {
    const response = await api.put(`/enrollments/grades/${enrollmentId}`, gradeData);
    return response.data.data;
  },

  bulkRegister: async (data) => {
    const payload = {
      enrollments: data.studentMongoIds.map((studentId) => ({
        student: studentId,
        course: data.courseId,
        semester: data.semester,
      })),
    };
    const response = await api.post("/enrollments/bulk", payload);
    return response.data;
  },

  getByStudent: async (studentMongoId) => {
    const response = await api.get(`/enrollments/student/${studentMongoId}`);
    return response.data.data.map((item) => ({
      id: item.course?.courseId || "",
      name: item.course?.name || "",
      credits: item.course?.credits || "",
      midterm: item.midtermScore ?? "",
      final: item.finalScore ?? "",
      grade: item.overallGrade ?? "",
    }));
  },
};

export default enrollmentService;