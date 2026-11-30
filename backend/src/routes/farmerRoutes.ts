import { Router } from "express";
import { createFarmer, getFarmers, getFarmerById, updateFarmer, deleteFarmer, getFarmerLookup } from "../controllers/farmerController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

// Create a new farmer
router.post("/", authenticateToken, requireRole, createFarmer);

// Get active farmers
router.get("/lookup", authenticateToken, getFarmerLookup);

// Get the list of all farmers
router.get("/", authenticateToken, getFarmers);

// Get farmer By Id
router.get("/:id", authenticateToken, getFarmerById);

// Update a specific farmer
router.put("/:id", authenticateToken, requireRole, updateFarmer);

// Soft Delete a specific farmer
router.delete("/:id", authenticateToken, requireRole, deleteFarmer);

export default router;

