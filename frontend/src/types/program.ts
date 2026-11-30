import type { FormTemplate } from "./form";

export interface Program {
    id: string;
    programId: string;
    programName: string;
    description: string;
    startDate: string;
    endDate: string;
    isActive: boolean;
    createdBy?: string;
    createdAt?: Date;
    updatedAt?: Date;
    formTemplate?: FormTemplate;
}

export interface CreateProgramInput {
    programName: string;
    description: string;
    startDate: string;
    endDate: string;
    createdBy?: string;
    isActive?: boolean;
}

export interface EditProgramInput {
    programName?: string;
    description?: string;
    startDate?: string;
    endDate?: string;
    createdBy?: string;
    isActive?: boolean;
}