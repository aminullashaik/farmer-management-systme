import { Router } from "express";
import { loginUser, changePassword, getProfile } from "../controllers/authControllers";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

// Logging in
router.post("/login", loginUser);

// Get current logged-in profile
router.get("/me", authenticateToken, getProfile);

// Change Password
router.post("/change-password", authenticateToken, changePassword);

export default router;
