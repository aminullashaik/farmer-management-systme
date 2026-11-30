import express from "express";
import { saveForm, getForm, deleteForm } from "../controllers/formController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = express.Router();

router.post("/:programId", authenticateToken, requireRole, saveForm);

router.get("/:programId", authenticateToken, getForm);

router.delete("/:programId", authenticateToken, requireRole, deleteForm);

export default router;