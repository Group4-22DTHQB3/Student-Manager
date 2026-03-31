import Department from "../models/Department.js";
import Student from "../models/Student.js";
import Class from "../models/Class.js";
import Course from "../models/Course.js";

const departmentService = {
  async getAllDepartments() {
    return await Department.find().sort({ name: 1 });
  },

  async createDepartment(data) {
    const department = new Department(data);
    return await department.save();
  },

  async updateDepartment(id, data) {
    return await Department.findByIdAndUpdate(id, data, { new: true });
  },

  async deleteDepartment(id) {
    // Kiểm tra có Student nào thuộc khoa không
    const studentCount = await Student.countDocuments({ department: id });
    if (studentCount > 0) {
      throw new Error(`Không thể xóa khoa này vì còn ${studentCount} sinh viên thuộc khoa.`);
    }

    // Kiểm tra có Class nào thuộc khoa không
    const classCount = await Class.countDocuments({ department: id });
    if (classCount > 0) {
      throw new Error(`Không thể xóa khoa này vì còn ${classCount} lớp học thuộc khoa.`);
    }

    // Kiểm tra có Course nào thuộc khoa không
    const courseCount = await Course.countDocuments({ department: id });
    if (courseCount > 0) {
      throw new Error(`Không thể xóa khoa này vì còn ${courseCount} môn học thuộc khoa.`);
    }

    return await Department.findByIdAndDelete(id);
  },
};

export default departmentService;
