export interface Farmer {
    id: string;
    farmerId: string;
    name: string;
    phoneNumber: string;
    address?: string;
    village: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateFarmerInput {
    name: string;
    phoneNumber: string;
    address?: string;
    village: string;
    isActive?: boolean;
}

export interface EditFarmerInput {
    name?: string;
    phoneNumber?: string;
    address?: string;
    village?: string;
    isActive?: boolean;
}
