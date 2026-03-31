import express from "express";
import enrollmentController from "../controllers/enrollmentController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// Chỉ Lecture mới được nhập điểm
router.get("/grades", authorize("lecture"), enrollmentController.getStudentsForGrading);
router.put("/grades/:enrollmentId", authorize("lecture"), enrollmentController.updateGrade);
router.post("/bulk", authorize("staff"), enrollmentController.bulkEnroll);
router.get("/student/:studentId", enrollmentController.getByStudent);

export default router;