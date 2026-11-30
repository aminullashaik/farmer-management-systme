import axiosInstance from "../api/axiosInstance";
import type { Program, CreateProgramInput, EditProgramInput } from "../types/program";

const programService = {
    getAllPrograms: async (): Promise<Program[]> => {
        const response = await axiosInstance.get("/programs");
        return response.data;
    },

    getProgramById: async (id: string): Promise<Program> => {
        const response = await axiosInstance.get(`/programs/${id}`);
        return response.data;
    },

    createProgram: async (data: CreateProgramInput): Promise<{ message: string; program: Program }> => {
        const response = await axiosInstance.post("/programs", data);
        return response.data;
    },

    updateProgram: async (id: string, data: EditProgramInput): Promise<{ message: string; program: Program }> => {
        const response = await axiosInstance.put(`/programs/${id}`, data);
        return response.data;
    },

    deleteProgram: async (id: string): Promise<{ message: string }> => {
        const response = await axiosInstance.delete(`/programs/${id}`);
        return response.data;
    },
};

export default programService;