import courseService from "../services/courseService.js";

const courseController = {
  async getAllCourses(req, res) {
    try {
      const courses = await courseService.getAllCourses();
      res.json({ success: true, data: courses });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async createCourse(req, res) {
    try {
      const course = await courseService.createCourse(req.body);
      res.status(201).json({ success: true, data: course });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async updateCourse(req, res) {
    try {
      const course = await courseService.updateCourse(req.params.id, req.body);
      if (!course) {
        return res.status(404).json({ success: false, message: "Không tìm thấy môn học" });
      }
      res.json({ success: true, data: course });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async deleteCourse(req, res) {
    try {
      const course = await courseService.deleteCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ success: false, message: "Không tìm thấy môn học" });
      }
      res.json({ success: true, message: "Xóa môn học thành công" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default courseController;