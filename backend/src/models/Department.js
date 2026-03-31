import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema({
  deptId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  }
}, {
  timestamps: true
});

const Department = mongoose.model("Department", departmentSchema);
export default Department;