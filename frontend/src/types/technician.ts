export interface Technician {
    id: string;
    technicianId: string;
    name: string;
    email: string;
    phoneNumber: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateTechnicianInput {
    name: string;
    phoneNumber: string;
    email: string;
    password: string;
    isActive?: boolean;
}

export interface EditTechnicianInput {
    name?: string;
    phoneNumber?: string;
    email?: string;
    password?: string;
    isActive?: boolean;
}