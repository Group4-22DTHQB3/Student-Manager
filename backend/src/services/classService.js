import Class from "../models/Class.js";
import Student from "../models/Student.js";

const classService = {
  async getAllClasses() {
    return await Class.find().populate("department", "deptId name").sort({ name: 1 });
  },

  async createClass(data) {
    const classItem = new Class(data);
    const saved = await classItem.save();
    return await Class.findById(saved._id).populate("department", "deptId name");
  },

  async updateClass(id, data) {
    return await Class.findByIdAndUpdate(id, data, { new: true }).populate(
      "department",
      "deptId name"
    );
  },

  async deleteClass(id) {
    const studentCount = await Student.countDocuments({ class: id });
    if (studentCount > 0) {
      throw new Error(`Không thể xóa lớp này vì còn ${studentCount} sinh viên đang học.`);
    }

    return await Class.findByIdAndDelete(id);
  },
};

export default classService;
