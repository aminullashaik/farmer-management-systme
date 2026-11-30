import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { authRepository } from "../repositories/authRepository";
import { technicianRepository } from "../repositories/technicianRepository";

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_key_123";
const createToken = (payload: object) =>
    jwt.sign(payload, JWT_SECRET, { expiresIn: "24h" });

export const authService = {
    // Login
    login: async (email: string, pass: string) => {
        const cleanEmail = email.toLowerCase().trim();
        // Check Admin
        const admin = await authRepository.findUserByEmail(cleanEmail);
        if (admin && await bcrypt.compare(pass, admin.passwordHash)) {
            return {
                token: createToken({ email: admin.email, role: "admin" }),
                role: "admin"
            };
        }

        // Check Technician
        const tech = await technicianRepository.findTechnicianByEmail(cleanEmail);
        if (tech) {
            if (!tech.isActive)
                throw new Error("Technician account is deactivated");
            if (tech.password && await bcrypt.compare(pass, tech.password)) {
                return {
                    token: createToken({ email: tech.email, role: "technician", technicianId: tech.technicianId }),
                    role: "technician",
                    technicianId: tech.technicianId
                };
            }
        }



        throw new Error("Invalid email or password");
    },

    // Change Password
    changePassword: async (email: string, oldPass: string, newPass: string) => {
        const cleanEmail = email.toLowerCase().trim();
        const admin = await authRepository.findUserByEmail(cleanEmail);
        if (admin) {
            if (!await bcrypt.compare(oldPass, admin.passwordHash))
                throw new Error("Incorrect current password");
            admin.passwordHash = await bcrypt.hash(newPass, 10);
            return await authRepository.saveUser(admin);
        }

        const tech = await technicianRepository.findTechnicianByEmail(cleanEmail);
        if (tech) {
            if (!await bcrypt.compare(oldPass, tech.password || ""))
                throw new Error("Incorrect current password");
            tech.password = await bcrypt.hash(newPass, 10);
            return await technicianRepository.updateTechnician(tech);
        }

        throw new Error("User not found");
    }
};
