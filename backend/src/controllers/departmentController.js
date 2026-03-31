import departmentService from "../services/departmentService.js";

const departmentController = {
  async getAllDepartments(req, res) {
    try {
      const departments = await departmentService.getAllDepartments();
      res.json({ success: true, data: departments });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  async createDepartment(req, res) {
    try {
      const department = await departmentService.createDepartment(req.body);
      res.status(201).json({ success: true, data: department });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async updateDepartment(req, res) {
    try {
      const department = await departmentService.updateDepartment(req.params.id, req.body);
      if (!department) {
        return res.status(404).json({ success: false, message: "Không tìm thấy khoa" });
      }
      res.json({ success: true, data: department });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  async deleteDepartment(req, res) {
    try {
      const department = await departmentService.deleteDepartment(req.params.id);
      if (!department) {
        return res.status(404).json({ success: false, message: "Không tìm thấy khoa" });
      }
      res.json({ success: true, message: "Xóa khoa thành công" });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default departmentController;
