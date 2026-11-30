"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const formController_1 = require("../controllers/formController");
const authMiddleware_1 = require("../middleware/authMiddleware");
const router = express_1.default.Router();
router.post("/:programId", authMiddleware_1.authenticateToken, authMiddleware_1.requireRole, formController_1.saveForm);
router.get("/:programId", authMiddleware_1.authenticateToken, formController_1.getForm);
router.delete("/:programId", authMiddleware_1.authenticateToken, authMiddleware_1.requireRole, formController_1.deleteForm);
exports.default = router;
