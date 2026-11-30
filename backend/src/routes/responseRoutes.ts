import { Router } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { getEnrollmentResponses, submitEnrollmentResponses, deleteEnrollmentResponse } from "../controllers/responseController";

const router = Router();

router.get("/:enrollmentId/responses", authenticateToken, getEnrollmentResponses);

router.post("/:enrollmentId/responses", authenticateToken, submitEnrollmentResponses);

router.delete("/:enrollmentId/responses/:questionId", authenticateToken, deleteEnrollmentResponse);

export default router;