import classService from "../services/classService.js";

const classController = {
  async getAllClasses(req, res) {
    try {
      const classes = await classService.getAllClasses();
      res.json({ success: true, data: classes });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async createClass(req, res) {
    try {
      const classItem = await classService.createClass(req.body);
      res.status(201).json({ success: true, data: classItem });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async updateClass(req, res) {
    try {
      const classItem = await classService.updateClass(req.params.id, req.body);
      if (!classItem) {
        return res.status(404).json({ success: false, message: "Không tìm thấy lớp" });
      }
      res.json({ success: true, data: classItem });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async deleteClass(req, res) {
    try {
      const classItem = await classService.deleteClass(req.params.id);
      if (!classItem) {
        return res.status(404).json({ success: false, message: "Không tìm thấy lớp" });
      }
      res.json({ success: true, message: "Xóa lớp thành công" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default classController;
