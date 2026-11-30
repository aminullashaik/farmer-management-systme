import { AppDataSource } from "../data-source";
import { Enrollment } from "../entity/Enrollment";
import { Farmer } from "../entity/Farmer";

export const enrollmentRepository = {
    countEnrollments: () =>
        AppDataSource.getRepository(Enrollment).count({ withDeleted: true }),


    createEnrollment: (data: Partial<Enrollment>) =>
        AppDataSource.getRepository(Enrollment).save(data),

    findAllEnrollments: () =>
        AppDataSource.getRepository(Enrollment).find({
            relations: ["farmer", "program", "technician", "responses"],
            order: { enrollmentId: "ASC" }
        }),

    findEnrollmentById: (identifier: string) => {
        if (!identifier) return null;
        const key = identifier.trim();
        const isCoustomId = key.toUpperCase().startsWith("E-");
        return AppDataSource.getRepository(Enrollment).findOne({
            where: isCoustomId ? { enrollmentId: key.toUpperCase() } : { id: key },
            relations: ["farmer", "program", "technician", "responses"]
        });
    },
    findEnrollmentsByTechnician: (technicianId: string) => {
        const isCoustomId = technicianId.startsWith("T-");
        return AppDataSource.getRepository(Enrollment).find({
            where: isCoustomId
                ? { technician: { technicianId: technicianId } }
                : { technician: { id: technicianId } },
            relations: ["farmer", "program", "technician", "responses"],
            order: { enrollmentId: "ASC" }
        });
    },
    findExistingEnrollment: (farmerIdOrUuid: string, programIdOrUuid: string) => {
        const isFarmerCustom = farmerIdOrUuid.toUpperCase().startsWith("F-");
        const isProgramCustom = programIdOrUuid.toUpperCase().startsWith("P-");
        return AppDataSource.getRepository(Enrollment).findOne({
            where: {
                farmer: isFarmerCustom ? {
                    farmerId: farmerIdOrUuid.toUpperCase()
                } :
                    { id: farmerIdOrUuid },
                program: isProgramCustom ? {
                    programId: programIdOrUuid.toUpperCase()
                } :
                    { id: programIdOrUuid }
            }
        });
    },


    updateEnrollment: (id: string, status: string) =>
        AppDataSource.getRepository(Enrollment).update(id, { status }),

    updateEnrollmentFarmer: async (enrollmentIdOrUuid: string, farmer: Farmer | null) => {
        const repo = AppDataSource.getRepository(Enrollment);
        const key = enrollmentIdOrUuid.trim();
        const isCoustomId = key.toUpperCase().startsWith("E-");
        const enrollment = await repo.findOne({
            where:
                isCoustomId ? { enrollmentId: key.toUpperCase() } :
                    { id: key }
        });
        if (!enrollment) throw new Error("Enrollment not found");
        enrollment.farmer = farmer as any;
        return await repo.save(enrollment);
    },

    deleteEnrollment: (id: string) =>
        AppDataSource.getRepository(Enrollment).softDelete(id)




};