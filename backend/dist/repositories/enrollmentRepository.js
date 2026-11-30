"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.enrollmentRepository = void 0;
const data_source_1 = require("../data-source");
const Enrollment_1 = require("../entity/Enrollment");
exports.enrollmentRepository = {
    countEnrollments: () => data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment).count({ withDeleted: true }),
    createEnrollment: (data) => data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment).save(data),
    findAllEnrollments: () => data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment).find({
        relations: ["farmer", "program", "technician", "responses"],
        order: { enrollmentId: "ASC" }
    }),
    findEnrollmentById: (identifier) => {
        if (!identifier)
            return null;
        const key = identifier.trim();
        const isCoustomId = key.toUpperCase().startsWith("E-");
        return data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment).findOne({
            where: isCoustomId ? { enrollmentId: key.toUpperCase() } : { id: key },
            relations: ["farmer", "program", "technician", "responses"]
        });
    },
    findEnrollmentsByTechnician: (technicianId) => {
        const isCoustomId = technicianId.startsWith("T-");
        return data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment).find({
            where: isCoustomId
                ? { technician: { technicianId: technicianId } }
                : { technician: { id: technicianId } },
            relations: ["farmer", "program", "technician", "responses"],
            order: { enrollmentId: "ASC" }
        });
    },
    findExistingEnrollment: (farmerIdOrUuid, programIdOrUuid) => {
        const isFarmerCustom = farmerIdOrUuid.toUpperCase().startsWith("F-");
        const isProgramCustom = programIdOrUuid.toUpperCase().startsWith("P-");
        return data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment).findOne({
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
    updateEnrollment: (id, status) => data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment).update(id, { status }),
    updateEnrollmentFarmer: (enrollmentIdOrUuid, farmer) => __awaiter(void 0, void 0, void 0, function* () {
        const repo = data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment);
        const key = enrollmentIdOrUuid.trim();
        const isCoustomId = key.toUpperCase().startsWith("E-");
        const enrollment = yield repo.findOne({
            where: isCoustomId ? { enrollmentId: key.toUpperCase() } :
                { id: key }
        });
        if (!enrollment)
            throw new Error("Enrollment not found");
        enrollment.farmer = farmer;
        return yield repo.save(enrollment);
    }),
    deleteEnrollment: (id) => data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment).softDelete(id)
};
