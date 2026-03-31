import studentService from "../services/studentService.js";

const studentController = {
  // Lấy tất cả sinh viên
  async getAllStudents(req, res) {
    try {
      const students = await studentService.getAllStudents();
      res.json({ success: true, data: students });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Lấy chi tiết 1 sinh viên
  async getStudentById(req, res) {
    try {
      const student = await studentService.getStudentById(req.params.id);
      if (!student) {
        return res.status(404).json({ success: false, message: "Không tìm thấy sinh viên" });
      }
      res.json({ success: true, data: student });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Thêm sinh viên mới
  async createStudent(req, res) {
    try {
      const student = await studentService.createStudent(req.body);
      res.status(201).json({ success: true, data: student });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Cập nhật sinh viên
  async updateStudent(req, res) {
    try {
      const student = await studentService.updateStudent(req.params.id, req.body);
      if (!student) {
        return res.status(404).json({ success: false, message: "Không tìm thấy sinh viên" });
      }
      res.json({ success: true, data: student });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  // Xóa sinh viên
  async deleteStudent(req, res) {
    try {
      const student = await studentService.deleteStudent(req.params.id);
      if (!student) {
        return res.status(404).json({ success: false, message: "Không tìm thấy sinh viên" });
      }
      res.json({ success: true, message: "Xóa sinh viên thành công" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

export default studentController;