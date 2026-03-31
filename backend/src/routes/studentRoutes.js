import express from "express";
import studentController from "../controllers/studentController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";

const router = express.Router();

// Tất cả routes đều cần đăng nhập
router.use(authMiddleware);

// Staff mới được quản lý sinh viên (CRUD)
router.get("/", authorize("admin", "staff"), studentController.getAllStudents);
router.get("/:id", authorize("admin", "staff"), studentController.getStudentById);
router.post("/", authorize("admin", "staff"), studentController.createStudent);
router.put("/:id", authorize("admin", "staff"), studentController.updateStudent);
router.delete("/:id", authorize("admin", "staff"), studentController.deleteStudent);

export default router;