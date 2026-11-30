import { Router } from "express";
import { createTechnician, getTechnicians, getTechnicianById, updateTechnician, deleteTechnician } from "../controllers/technicianController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

// Create a new technician
router.post("/", authenticateToken, requireRole, createTechnician);

// Get the list of all technicians
router.get("/", authenticateToken, requireRole, getTechnicians);

// Get specific technician by ID
router.get("/:id", authenticateToken, requireRole, getTechnicianById);

// Update a specific technician
router.put("/:id", authenticateToken, requireRole, updateTechnician);

// Soft Delete a specific technician
router.delete("/:id", authenticateToken, requireRole, deleteTechnician);

export default router;
