import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = "super_secret_key_123";

// We extend the Request to include the user data
export interface AuthRequest extends Request {
    user?: any;
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.header("Authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Access Denied: No Token Provided" });
    }

    try {
        const verifiedUser = jwt.verify(token, JWT_SECRET);
        req.user = verifiedUser;
        next(); // This is the command that lets them through the door!
    } catch (error) {
        res.status(401).json({ message: "Access Denied: Invalid Token" });
    }
};

export const requireRole = (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Acecess Denide: Admin Only" });
    }
    next();
}