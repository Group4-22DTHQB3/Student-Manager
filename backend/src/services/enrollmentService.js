import Enrollment from "../models/Enrollment.js";

const enrollmentService = {
  // Lấy danh sách sinh viên theo lớp và môn để nhập điểm
  async getStudentsForGrade(classId, courseId, semester) {
    return await Enrollment.find({ course: courseId, semester })
      .populate("student", "studentId name")
      .sort({ "student.name": 1 });
  },

  async updateGrade(enrollmentId, gradeData) {
    return await Enrollment.findByIdAndUpdate(
      enrollmentId,
      gradeData,
      { new: true }
    );
  },

  // Bulk đăng ký môn (cho Course Registration)
  async bulkEnroll(enrollments) {
    return await Enrollment.insertMany(enrollments);
  },

  async getByStudent(studentId) {
    return await Enrollment.find({ student: studentId })
      .populate("course", "courseId name credits")
      .select("midtermScore finalScore overallGrade");
  },
};

export default enrollmentService;