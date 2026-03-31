import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Department from "../models/Department.js";
import Class from "../models/Class.js";
import Course from "../models/Course.js";
import Student from "../models/Student.js";
import Enrollment from "../models/Enrollment.js";

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Xóa dữ liệu cũ
    await User.deleteMany();
    await Department.deleteMany();
    await Class.deleteMany();
    await Course.deleteMany();
    await Student.deleteMany();
    await Enrollment.deleteMany();

    // ==================== 1. Tạo Users ====================
    const users = await User.create([
      {
        username: "admin",
        password: "123456",
        fullName: "Admin System",
        email: "admin@university.edu.vn",
        role: "admin",
        phone: "0999999999",
      },
      {
        username: "staff",
        password: "123456",
        fullName: "Nguyễn Văn Staff",
        email: "staff@university.edu.vn",
        role: "staff",
        phone: "0987654321",
      },
      {
        username: "lecture",
        password: "123456",
        fullName: "Trần Thị Lecture",
        email: "lecture@university.edu.vn",
        role: "lecture",
        phone: "0912345678",
      },
    ]);

    // ==================== 2. Tạo Departments ====================
    const departments = await Department.create([
      { deptId: "D001", name: "Computer Science" },
      { deptId: "D002", name: "Electrical Engineering" },
      { deptId: "D003", name: "Mathematics" },
    ]);

    // ==================== 3. Tạo Classes ====================
    const classes = await Class.create([
      {
        classId: "C101",
        name: "23DTHQA5",
        department: departments[0]._id,
      },
      {
        classId: "C102",
        name: "24DTHQB3",
        department: departments[1]._id,
      },
      {
        classId: "C103",
        name: "25DTHQB1",
        department: departments[2]._id,
      },
    ]);

    console.log("📚 Created classes");

    // ==================== 4. Tạo Courses ====================
    const courses = await Course.create([
      {
        courseId: "CS101",
        name: "Introduction to Programming",
        credits: 3,
        department: departments[0]._id,
      },
      {
        courseId: "MA201",
        name: "Calculus I",
        credits: 4,
        department: departments[2]._id,
      },
      {
        courseId: "PH101",
        name: "General Physics",
        credits: 3,
        department: departments[1]._id,
      },
    ]);

    // ==================== 5. Tạo Students ====================
    const students = await Student.create([
      {
        studentId: "S001",
        name: "John Doe",
        email: "john.doe@example.com",
        dob: "2002-05-12",
        gender: "Male",
        department: departments[0]._id,
        class: classes[0]._id,
      },
      {
        studentId: "S002",
        name: "Jane Smith",
        email: "jane.smith@example.com",
        dob: "2003-01-20",
        gender: "Female",
        department: departments[1]._id,
        class: classes[1]._id,
      },
      {
        studentId: "S003",
        name: "Peter Jones",
        email: "peter.jones@example.com",
        dob: "2001-09-07",
        gender: "Male",
        department: departments[0]._id,
        class: classes[0]._id,
      },
    ]);

    console.log("🎓 Created students");

    // ==================== 6. Tạo Enrollments (Đăng ký môn) ====================
    await Enrollment.create([
      {
        student: students[0]._id,
        course: courses[0]._id,
        semester: "Semester 1",
        midtermScore: 85,
        finalScore: 90,
        overallGrade: "A",
      },
      {
        student: students[1]._id,
        course: courses[1]._id,
        semester: "Semester 1",
        midtermScore: 78,
        finalScore: 82,
        overallGrade: "B",
      },
    ]);

    process.exit(0);
  } catch (error) {
    console.error("Seed data failed:", error.message);
    process.exit(1);
  }
};

seedData();