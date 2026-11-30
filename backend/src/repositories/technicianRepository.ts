import { ILike } from "typeorm";
import { AppDataSource } from "../data-source";
import { Technician } from "../entity/Technician";

export const technicianRepository = {
    countTechnicians: () =>
        AppDataSource.getRepository(Technician).count({ withDeleted: true }),

    createTechnician: (data: Partial<Technician>) =>
        AppDataSource.getRepository(Technician).save(data),

    findAllTechnicians: () =>
        AppDataSource.getRepository(Technician).find({
            order: { technicianId: "ASC" }
        }),

    findTechnicianById: (identifier: string) => {
        if (!identifier) return null;
        const key = identifier.trim();

        if (key.includes("@")) {
            return AppDataSource.getRepository(Technician).findOne({
                where: { email: ILike(key) },
                withDeleted: true
            });
        }
        const isCustomId = key.toUpperCase().startsWith("T-");
        return AppDataSource.getRepository(Technician).findOne({
            where: isCustomId ? { technicianId: key.toUpperCase() } : { id: key }
        });
    },
    findTechnicianByEmail: (email: string) =>
        AppDataSource.getRepository(Technician).findOne({
            where: { email: ILike(email.trim()) },
            withDeleted: true
        }),

    updateTechnician: (technician: Technician) =>
        AppDataSource.getRepository(Technician).save(technician),

    deleteTechnician: (id: string) =>
        AppDataSource.getRepository(Technician).softDelete(id)
};
