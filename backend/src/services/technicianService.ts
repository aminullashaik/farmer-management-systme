import { technicianRepository } from "../repositories/technicianRepository";
import { Technician } from "../entity/Technician";
import bcrypt from "bcryptjs";

export const technicianService = {

    // Create technician
    createTechnician: async (data: Partial<Technician>) => {
        if (data.email) {
            const existingTechnician = await technicianRepository.findTechnicianByEmail(data.email);
            if (existingTechnician) {
                throw new Error("Technician with this email already exists");
            }
        }
        if (!data.password) {
            throw new Error("Password is required");
        }

        if (!data.technicianId) {
            const count = await technicianRepository.countTechnicians();
            data.technicianId = `T-${String(count + 1).padStart(3, '0')}`;
        }

        data.password = await bcrypt.hash(data.password, 10);
        return await technicianRepository.createTechnician(data);
    },

    // Get all technicians
    getAllTechnicians: () => technicianRepository.findAllTechnicians(),

    // Get Technician by Id (UUID or T-001)
    getTechnicianById: async (id: string) => {
        const technician = await technicianRepository.findTechnicianById(id);
        if (!technician) {
            throw new Error("Technician not found");
        }
        return technician;
    },

    // Update Technician
    updateTechnician: async (id: string, data: Partial<Technician>) => {
        const technician = await technicianService.getTechnicianById(id);

        if (data.email && data.email !== technician.email) {
            const existingTechnician = await technicianRepository.findTechnicianByEmail(data.email);
            if (existingTechnician) {
                throw new Error("Technician with this email already exists");
            }
        }
        if (data.password) {
            data.password = await bcrypt.hash(data.password, 10);
        }

        Object.assign(technician, data);
        return await technicianRepository.updateTechnician(technician);
    },

    // Soft Delete Technician
    deleteTechnician: async (id: string) => {
        const technician = await technicianService.getTechnicianById(id);
        const result = await technicianRepository.deleteTechnician(technician.id);
        if (!result.affected) {
            throw new Error("Technician not found");
        }
        return result;
    }
};
