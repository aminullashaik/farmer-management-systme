import axiosInstance from "../api/axiosInstance";
import type { Technician, CreateTechnicianInput, EditTechnicianInput } from "../types/technician";

const technicianService = {
    getAllTechnicians: async (): Promise<Technician[]> => {
        const response = await axiosInstance.get("/technicians");
        return response.data;
    },

    getTechnicianById: async (id: string): Promise<Technician> => {
        const response = await axiosInstance.get(`/technicians/${id}`);
        return response.data;
    },

    createTechnician: async (data: CreateTechnicianInput): Promise<{ message: string; technician: Technician }> => {
        const response = await axiosInstance.post("/technicians", data);
        return response.data;
    },

    updateTechnician: async (id: string, data: EditTechnicianInput): Promise<{ message: string; technician: Technician }> => {
        const response = await axiosInstance.put(`/technicians/${id}`, data);
        return response.data;
    },

    toggleStatus: async (id: string): Promise<{ message: string; technician: Technician }> => {
        const response = await axiosInstance.patch(`/technicians/${id}/toggle-status`);
        return response.data;
    },

    deleteTechnician: async (id: string): Promise<{ message: string }> => {
        const response = await axiosInstance.delete(`/technicians/${id}`);
        return response.data;
    },
};

export default technicianService;