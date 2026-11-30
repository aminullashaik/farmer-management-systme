import { AuthRequest } from "../middleware/authMiddleware";
import { Request, Response } from "express";
import { enrollmentService } from "../services/enrollmentService";

// Create a new enrollment (Add Farmer to Program)
export const createEnrollment = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        if (user && user.role === "technician") {
            if (req.body.technicianId &&
                req.body.technicianId !== user.technicianId) {
                return res.status(403).json({ message: "You can't use another TechId" });
            }
            //It verify porper JWT user
            req.body.technicianId = user.technicianId;
        }
        const newEnrollment = await enrollmentService.createEnrollment(req.body);
        res.status(201).json({ message: "Farmer enrolled successfully", enrollment: newEnrollment });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

// Get all enrollments
export const getEnrollments = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        const enrollments = await enrollmentService.getAllEnrollments(user);
        res.status(200).json(enrollments);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Get enrollment by ID
export const getEnrollmentById = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const user = req.user;
        const enrollment = await enrollmentService.getEnrollmentById(id);
        if (user && user.role === "technician") {
            if (enrollment.technician?.technicianId !== user.technicianId) {
                return res.status(403).json({ message: " You cant view the other tech details" });
            }
        }
        res.status(200).json(enrollment);
    } catch (error: any) {
        res.status(404).json({ message: error.message });
    }
};

// Update status
export const updateEnrollmentStatus = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const { status } = req.body;
        const user = req.user;
        if (!status) {
            return res.status(400).json({ message: "status is required" });
        }
        const enrollment = await enrollmentService.getEnrollmentById(id);
        if (user && user.role === "technician") {
            if (enrollment.technician?.technicianId !== user.technicianId) {
                return res.status(403).json({ message: "you cant update other enrollments" });
            }
        }
        const updatedEnrollment = await enrollmentService.updateEnrollmentStatus(id, status);
        res.status(200).json({ message: "status is updated successully", enrollment: updatedEnrollment });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

// Update farmer
export const updateEnrollmentFarmer = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const { farmerId } = req.body;
        const user = req.user;
        const enrollment = await enrollmentService.getEnrollmentById(id);
        if (user && user.role === "technician") {
            if (enrollment.technician?.technicianId !== user.technicianId) {
                return res.status(403).json({ message: "You cant update other enrollments" });
            }
        }

        const updatedEnrollment = await enrollmentService.updateEnrollmentFarmer(id, farmerId);
        res.status(200).json({ message: "Farmer is updated successfully", enrollment: updatedEnrollment });

    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};


// Soft delete enrollment
export const deleteEnrollment = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const user = req.user;
        const enrollment = await enrollmentService.getEnrollmentById(id);
        if (user && user.role === "technician") {
            if (enrollment.technician?.technicianId !== user.technicianId) {
                return res.status(403).json({ message: "You can delete only your enrollments" });
            }
        }
        await enrollmentService.deleteEnrollment(id);
        res.status(200).json({ message: "Enrollment safely deleted" });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
