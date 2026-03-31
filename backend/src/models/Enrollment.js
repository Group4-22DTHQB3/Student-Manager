import mongoose from "mongoose";

const enrollmentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },
  course: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true
  },
  semester: {
    type: String,
    required: true,
    trim: true
  },
  midtermScore: {
    type: Number,
    min: 0,
    max: 100
  },
  finalScore: {
    type: Number,
    min: 0,
    max: 100
  },
  overallGrade: {
    type: String,
    enum: ["A", "B+", "B", "C+", "C", "D+", "D", "F"]
  }
}, {
  timestamps: true
});

// Đảm bảo không đăng ký trùng (1 sinh viên - 1 môn - 1 kỳ)
enrollmentSchema.index({ student: 1, course: 1, semester: 1 }, { unique: true });

const Enrollment = mongoose.model("Enrollment", enrollmentSchema);
export default Enrollment;