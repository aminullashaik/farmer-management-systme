import axiosInstance from "../api/axiosInstance";
import type { EnrollmentResponseData, SubmitResponsesInput } from "../types/form";

const responseService = {
    getResponsesByEnrollmentId: async (enrollmentId: string): Promise<EnrollmentResponseData> => {
        const response = await axiosInstance.get(`/enrollments/${enrollmentId}/responses`);
        return response.data;
    },

    submitResponses: async (enrollmentId: string, data: SubmitResponsesInput): Promise<{ message: string; responses: EnrollmentResponseData["responses"] }> => {
        const response = await axiosInstance.post(`/enrollments/${enrollmentId}/responses`, data);
        return response.data;
    },

    deleteResponse: async (enrollmentId: string, questionId: string): Promise<{ message: string }> => {
        const response = await axiosInstance.delete(`/enrollments/${enrollmentId}/responses/${questionId}`);
        return response.data;
    }
};

export default responseService;
