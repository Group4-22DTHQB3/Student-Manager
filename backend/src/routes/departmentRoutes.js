import express from "express";
import departmentController from "../controllers/departmentController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", departmentController.getAllDepartments);
router.post("/", authorize("admin"), departmentController.createDepartment);
router.put("/:id", authorize("admin"), departmentController.updateDepartment);
router.delete("/:id", authorize("admin"), departmentController.deleteDepartment);

export default router;
