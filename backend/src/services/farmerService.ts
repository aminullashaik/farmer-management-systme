import { farmerRepository } from "../repositories/farmerRepository";
import { Farmer } from "../entity/Farmer";

export const farmerService = {

    // Create farmer
    createFarmer: async (data: Partial<Farmer>) => {
        if (data.phoneNumber) {
            const existingFarmer = await farmerRepository.findFarmerByPhoneNumber(data.phoneNumber);
            if (existingFarmer) {
                throw new Error("Farmer with this phone number already exists");
            }
        }

        // Auto-generate farmerId (F-001, F-002...)
        if (!data.farmerId) {
            const count = await farmerRepository.countFarmers();
            data.farmerId = `F-${String(count + 1).padStart(3, '0')}`;
        }

        return await farmerRepository.createFarmer(data);
    },

    // Get all farmers
    getAllFarmers: async (user: any) => {
        if (user && user.role === "technician" && user.technicianId) {
            return await farmerRepository.findFarmerByTechnician(user.technicianId);
        }
        return await farmerRepository.findAllFarmers();
    },

    // Get Farmer by Id
    getFarmerById: async (id: string) => {
        const farmer = await farmerRepository.findFarmerById(id);
        if (!farmer) {
            throw new Error("Farmer not found");
        }
        return farmer;
    },

    // Get active farmers
    getFarmerLookup: async () => {
        return await farmerRepository.getFarmerLookup();
    },

    // Update Farmer
    updateFarmer: async (id: string, data: Partial<Farmer>) => {
        const farmer = await farmerRepository.findFarmerById(id);
        if (!farmer) {
            throw new Error("Farmer not found");
        }

        if (data.phoneNumber && data.phoneNumber !== farmer.phoneNumber) {
            const existingFarmer = await farmerRepository.findFarmerByPhoneNumber(data.phoneNumber);
            if (existingFarmer && existingFarmer.id !== farmer.id) {
                throw new Error("Farmer with this phone number already exists");
            }
        }

        Object.assign(farmer, data);
        return await farmerRepository.updateFarmer(farmer);
    },

    // Soft Delete
    deleteFarmer: async (id: string) => {
        const farmer = await farmerService.getFarmerById(id);
        const result = await farmerRepository.deleteFarmer(farmer.id);
        if (!result.affected) {
            throw new Error("Farmer not found");
        }
        return result;
    }
};
