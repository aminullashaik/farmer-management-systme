import { Router } from "express";
import {
    createEnrollment,
    getEnrollments,
    getEnrollmentById,
    updateEnrollmentStatus,
    deleteEnrollment,
    updateEnrollmentFarmer
} from "../controllers/enrollmentController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

// Create a new enrollment
router.post("/", authenticateToken, createEnrollment);

// Get all enrollments
router.get("/", authenticateToken, getEnrollments);

// Get enrollment by ID
router.get("/:id", authenticateToken, getEnrollmentById);

// Update enrollment 
router.put("/:id/status", authenticateToken, updateEnrollmentStatus);

// Update farmer in enrollment
router.put("/:id/farmer", authenticateToken, updateEnrollmentFarmer);

// Soft Delete enrollment
router.delete("/:id", authenticateToken, deleteEnrollment);

export default router;
