import { Request, Response } from "express";
import { authService } from "../services/authServices";
import { AuthRequest } from "../middleware/authMiddleware";


// Login request
export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email or Password are required" });
        }
        // Service Function
        const result = await authService.login(email, password);

        // Response after successful login
        res.status(200).json({ message: "User Logged in Successfully", ...result });
    } catch (error: any) {
        res.status(401).json({ message: error.message });
    }
};

// Change Password Request
export const changePassword = async (req: Request, res: Response) => {
    try {
        const { email, oldPassword, newPassword } = req.body;
        await
            authService.changePassword(email, oldPassword, newPassword);
        res.status(200).json({ message: "Password Changed successfully" });
    }
    catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

// Get current profile
export const getProfile = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        if (!user) return res.status(401).json({ message: "Unauthorized" });

        if (user.role === "technician") {
            // Dynamic import
            const { technicianRepository } = await import("../repositories/technicianRepository");
            const tech = await technicianRepository.findTechnicianByEmail(user.email);
            return res.status(200).json({
                email: user.email,
                role: "technician",
                technicianId: tech?.technicianId || "T-N/A",
                name: tech?.name
            });
        }

        return res.status(200).json({
            email: user.email,
            role: "admin"
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};