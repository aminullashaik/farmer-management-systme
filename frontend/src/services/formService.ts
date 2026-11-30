import axiosInstance from "../api/axiosInstance";
import type { FormTemplate, SaveFormInput } from "../types/form";

const formService = {
    getFormByProgramId: async (programId: string): Promise<FormTemplate> => {
        const response = await axiosInstance.get(`/forms/${programId}`);
        return response.data;
    },

    saveForm: async (programId: string, data: SaveFormInput): Promise<{ message: string; form: FormTemplate }> => {
        const response = await axiosInstance.post(`/forms/${programId}`, data);
        return response.data;
    },

    deleteForm: async (programId: string): Promise<{ message: string }> => {
        const response = await axiosInstance.delete(`/forms/${programId}`);
        return response.data;
    }
};

export default formService;