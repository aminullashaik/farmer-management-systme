import type { Farmer } from "./farmer";
import type { Program } from "./program";
import type { Technician } from "./technician";

export type EnrollmentStatus = "Pending" | "Active" | "Inactive" | "Completed";

export interface Enrollment {
    id: string;
    enrollmentId: string;
    farmer: Farmer;
    program: Program;
    technician: Technician;
    status: EnrollmentStatus;
    responses?: Array<{ id: string; answerText: string }>;
    enrollmentDate?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface CreateEnrollmentInput {
    farmerId: string;
    programId: string;
    technicianId: string;
    status?: EnrollmentStatus;
}

export interface UpdateEnrollmentInput {
    status: EnrollmentStatus;
}