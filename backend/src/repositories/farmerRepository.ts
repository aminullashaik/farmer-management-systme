import { AppDataSource } from "../data-source";
import { Farmer } from "../entity/Farmer";

export const farmerRepository = {
    // Count total farmers
    countFarmers: () =>
        AppDataSource.getRepository(Farmer).count({ withDeleted: true }),

    // Create Farmer
    createFarmer: (data: Partial<Farmer>) =>
        AppDataSource.getRepository(Farmer).save(data),

    // Find Farmers
    findAllFarmers: () =>
        AppDataSource.getRepository(Farmer).find({
            order: { farmerId: "ASC" }
        }),

    findFarmerById: (identifier: string) => {
        if (!identifier) return null;
        const key = identifier.trim();
        const isCustomId = key.toUpperCase().startsWith("F-");

        return AppDataSource.getRepository(Farmer).findOne({
            where: isCustomId ? { farmerId: key.toUpperCase() } : { id: key }
        });
    },

    // Farmer-Tech
    findFarmerByTechnician: (technicianId: string) => {
        return AppDataSource.getRepository(Farmer).createQueryBuilder("farmer")
            .innerJoin("enrollments", "enrollment", "enrollment.farmerId=farmer.farmerId")
            .where("enrollment.technicianId=:technicianId", { technicianId })
            .getMany();
    },

    // find farmer for dropdown
    getFarmerLookup: () =>
        AppDataSource.getRepository(Farmer).find({
            where: { isActive: true },
            order: { farmerId: "ASC" }
        }),


    // Find Farmer By Phone Number
    findFarmerByPhoneNumber: (phoneNumber: string) =>
        AppDataSource.getRepository(Farmer).findOne({
            where: { phoneNumber },
            withDeleted: true
        }),

    // Update Farmer
    updateFarmer: (farmer: Farmer) =>
        AppDataSource.getRepository(Farmer).save(farmer),

    // Soft Delete
    deleteFarmer: (id: string) =>
        AppDataSource.getRepository(Farmer).softDelete(id)
};
