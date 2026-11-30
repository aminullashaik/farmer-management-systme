"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRole = exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = "super_secret_key_123";
const authenticateToken = (req, res, next) => {
    const authHeader = req.header("Authorization");
    const token = authHeader === null || authHeader === void 0 ? void 0 : authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "Access Denied: No Token Provided" });
    }
    try {
        const verifiedUser = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        req.user = verifiedUser;
        next(); // This is the command that lets them through the door!
    }
    catch (error) {
        res.status(401).json({ message: "Access Denied: Invalid Token" });
    }
};
exports.authenticateToken = authenticateToken;
const requireRole = (req, res, next) => {
    var _a;
    if (((_a = req.user) === null || _a === void 0 ? void 0 : _a.role) !== "admin") {
        return res.status(403).json({ message: "Acecess Denide: Admin Only" });
    }
    next();
};
exports.requireRole = requireRole;
