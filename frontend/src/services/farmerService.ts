import axiosInstance from "../api/axiosInstance";
import type { Farmer, CreateFarmerInput, EditFarmerInput } from "../types/farmer";

const farmerService = {
    getAllFarmers: async (all: boolean = false): Promise<Farmer[]> => {
        const response = await axiosInstance.get(all ? "/farmers?all=true" : "/farmers");
        return response.data;
    },

    getFarmerById: async (id: string): Promise<Farmer> => {
        const response = await axiosInstance.get(`/farmers/${id}`);
        return response.data;
    },

    getFarmerLookup: async (): Promise<Farmer[]> => {
        const response = await axiosInstance.get("/farmers/lookup");
        return response.data;
    },

    createFarmer: async (data: CreateFarmerInput): Promise<{ message: string; farmer: Farmer }> => {
        const response = await axiosInstance.post("/farmers", data);
        return response.data;
    },

    updateFarmer: async (id: string, data: EditFarmerInput): Promise<{ message: string; farmer: Farmer }> => {
        const response = await axiosInstance.put(`/farmers/${id}`, data);
        return response.data;
    },

    toggleStatus: async (id: string): Promise<{ message: string; farmer: Farmer }> => {
        const response = await axiosInstance.patch(`/farmers/${id}/toggle-status`);
        return response.data;
    },

    deleteFarmer: async (id: string): Promise<{ message: string }> => {
        const response = await axiosInstance.delete(`/farmers/${id}`);
        return response.data;
    },
};

export default farmerService;
