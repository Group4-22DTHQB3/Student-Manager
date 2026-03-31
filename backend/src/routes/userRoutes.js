import express from "express";
import userController from "../controllers/userController.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import authorize from "../middlewares/roleMiddleware.js";

const router = express.Router();

// Public routes
router.post("/login", userController.login);

// Protected routes
router.use(authMiddleware);
router.get("/me", userController.getCurrentUser);

// Chỉ Admin mới được quản lý tài khoản người dùng
router.get("/", authorize("admin"), userController.getAllUsers);
router.post("/", authorize("admin"), userController.createUser);
router.put("/:id", authorize("admin"), userController.updateUser);
router.delete("/:id", authorize("admin"), userController.deleteUser);

export default router;