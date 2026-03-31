import express from "express";
import classController from "../controllers/classController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", classController.getAllClasses);
router.post("/", authorize("admin"), classController.createClass);
router.put("/:id", authorize("admin"), classController.updateClass);
router.delete("/:id", authorize("admin"), classController.deleteClass);

export default router;
