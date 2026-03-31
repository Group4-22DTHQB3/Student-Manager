import Student from "../models/Student.js";
import Enrollment from "../models/Enrollment.js";

const studentService = {
  async getAllStudents() {
    return await Student.find()
      .populate("department", "deptId name")
      .populate("class", "classId name");
  },

  async getStudentById(id) {
    return await Student.findById(id)
      .populate("department", "deptId name")
      .populate("class", "classId name");
  },

  async createStudent(studentData) {
    const student = new Student(studentData);
    const saved = await student.save();
    return await Student.findById(saved._id)
      .populate("department", "deptId name")
      .populate("class", "classId name");
  },

  async updateStudent(id, studentData) {
    return await Student.findByIdAndUpdate(id, studentData, { new: true })
      .populate("department", "deptId name")
      .populate("class", "classId name");
  },

  async deleteStudent(id) {
    await Enrollment.deleteMany({ student: id });
    return await Student.findByIdAndDelete(id);
  }
};

export default studentService;