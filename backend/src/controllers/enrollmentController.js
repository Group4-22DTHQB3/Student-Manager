import enrollmentService from "../services/enrollmentService.js";

const enrollmentController = {
  // Dùng cho Grade Management - Lấy sinh viên để nhập điểm
  async getStudentsForGrading(req, res) {
    try {
      const { classId, courseId, semester } = req.query;
      const enrollments = await enrollmentService.getStudentsForGrade(classId, courseId, semester);
      
      res.json({ success: true, data: enrollments });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Cập nhật điểm cho một sinh viên
  async updateGrade(req, res) {
    try {
      const { enrollmentId } = req.params;
      const { midtermScore, finalScore, overallGrade } = req.body;

      const updatedEnrollment = await enrollmentService.updateGrade(enrollmentId, {
        midtermScore,
        finalScore,
        overallGrade
      });

      res.json({ success: true, data: updatedEnrollment });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async bulkEnroll(req, res) {
    try {
      const enrollments = req.body?.enrollments || [];
      if (!Array.isArray(enrollments) || enrollments.length === 0) {
        return res.status(400).json({ success: false, message: "Danh sách đăng ký không hợp lệ" });
      }
      const result = await enrollmentService.bulkEnroll(enrollments);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async getByStudent(req, res) {
    try {
      const result = await enrollmentService.getByStudent(req.params.studentId);
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default enrollmentController;