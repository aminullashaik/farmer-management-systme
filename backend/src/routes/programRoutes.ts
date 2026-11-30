import { Router } from "express";
import {
    createProgram,
    getPrograms,
    getProgramById,
    updateProgram,
    deleteProgram
} from "../controllers/programController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.post("/", authenticateToken, requireRole, createProgram);

router.get("/", authenticateToken, getPrograms);

router.get("/:id", authenticateToken, getProgramById);

router.put("/:id", authenticateToken, requireRole, updateProgram);

router.delete("/:id", authenticateToken, requireRole, deleteProgram);

export default router;


