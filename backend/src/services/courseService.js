import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

const courseService = {
  async getAllCourses() {
    return await Course.find().populate("department", "deptId name");
  },

  async createCourse(courseData) {
    const course = new Course(courseData);
    const saved = await course.save();
    return await Course.findById(saved._id).populate("department", "deptId name");
  },

  async updateCourse(id, courseData) {
    return await Course.findByIdAndUpdate(id, courseData, { new: true }).populate(
      "department",
      "deptId name"
    );
  },

  async deleteCourse(id) {
    const enrollmentCount = await Enrollment.countDocuments({ course: id });
    if (enrollmentCount > 0) {
      throw new Error(`Không thể xóa môn học này vì còn ${enrollmentCount} sinh viên đã đăng ký.`);
    }

    return await Course.findByIdAndDelete(id);
  },
};

export default courseService;