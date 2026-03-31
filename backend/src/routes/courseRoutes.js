import express from "express";
import courseController from "../controllers/courseController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Cả staff và lecture đều xem được danh sách môn học
router.get("/", courseController.getAllCourses);

// Chỉ Staff mới được thêm môn học
router.post("/", authorize("admin"), courseController.createCourse);
router.put("/:id", authorize("admin"), courseController.updateCourse);
router.delete("/:id", authorize("admin"), courseController.deleteCourse);

export default router;