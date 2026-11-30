import { enrollmentRepository } from "../repositories/enrollmentRepository";
import { farmerRepository } from "../repositories/farmerRepository";
import { technicianRepository } from "../repositories/technicianRepository";
import { programRepository } from "../repositories/programRepository";

export const enrollmentService = {

    createEnrollment: async (data: { farmerId: string; technicianId: string; programId: string; status?: string }) => {

        const farmer = await farmerRepository.findFarmerById(data.farmerId);
        if (!farmer) {
            throw new Error("Farmer not found");
        }
        if (!farmer.isActive) {
            throw new Error("Farmer is not active");
        }

        const technician =
            (await technicianRepository.findTechnicianById(data.technicianId)) ||
            (await technicianRepository.findTechnicianByEmail(data.technicianId));

        if (!technician) {
            throw new Error("Technician not found");
        }
        if (!technician.isActive) {
            throw new Error("Technician is not active");
        }

        const program = await programRepository.findProgramById(data.programId);
        if (!program) {
            throw new Error("Program not found");
        }
        if (!program.isActive) {
            throw new Error("Program is not active");
        }

        const existingEnrollment = await enrollmentRepository.findExistingEnrollment(farmer.farmerId, program.programId);
        if (existingEnrollment) {
            throw new Error("Farmer already enrolled in this program");
        }

        const count = await enrollmentRepository.countEnrollments();
        const enrollmentId = `E-${String(count + 1).padStart(3, '0')}`;

        return await enrollmentRepository.createEnrollment({ enrollmentId, farmer, program, technician, status: data.status || "Active" });
    },

    getAllEnrollments: async (user: any) => {
        if (user && user.role === "technician" && user.technicianId) {
            return await enrollmentRepository.findEnrollmentsByTechnician(user.technicianId);
        }
        return await enrollmentRepository.findAllEnrollments();
    },

    getEnrollmentById: async (id: string) => {
        const enrollment = await enrollmentRepository.findEnrollmentById(id);
        if (!enrollment) {
            throw new Error("Enrollment not found");
        }
        return enrollment;
    },

    updateEnrollmentStatus: async (id: string, status: string) => {
        const enrollment = await enrollmentService.getEnrollmentById(id);
        const allowedStatus = ["Pending", "Active", "Inactive", "Completed", "Overdue"];
        if (!allowedStatus.includes(status)) {
            throw new Error(`Invalid status. Allowed statuses are: ${allowedStatus.join(", ")}`);
        }
        await enrollmentRepository.updateEnrollment(enrollment.id, status);
        return await enrollmentService.getEnrollmentById(id);
    },

    updateEnrollmentFarmer: async (id: string, farmerId: string | null) => {
        if (!farmerId) {
            await enrollmentRepository.updateEnrollmentFarmer(id, null);
            return await enrollmentService.getEnrollmentById(id);
        }
        const farmer = await farmerRepository.findFarmerById(farmerId);
        if (!farmer) {
            throw new Error("Farmer not found");
        }
        if (!farmer.isActive) {
            throw new Error("Farmer is not active");
        }
        await enrollmentRepository.updateEnrollmentFarmer(id, farmer);
        return await enrollmentService.getEnrollmentById(id);
    },

    deleteEnrollment: async (id: string) => {
        const enrollment = await enrollmentService.getEnrollmentById(id);
        const result = await enrollmentRepository.deleteEnrollment(enrollment.id);
        if (!result.affected) {
            throw new Error("Enrollment not found");
        }
        return result;
    }
};