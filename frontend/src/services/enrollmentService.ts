import axiosInstance from "../api/axiosInstance";
import type {
    Enrollment,
    CreateEnrollmentInput,
    EnrollmentStatus
} from "../types/enrollment";

const enrollmentService = {
    getAllEnrollments: async (): Promise<Enrollment[]> => {
        const response = await axiosInstance.get("/enrollments");
        return response.data;
    },

    getEnrollmentById: async (id: string): Promise<Enrollment> => {
        const response = await axiosInstance.get(`/enrollments/${id}`);
        return response.data;
    },

    createEnrollment: async (data: CreateEnrollmentInput): Promise<{ message: string; enrollment: Enrollment }> => {
        const response = await axiosInstance.post("/enrollments", data);
        return response.data;
    },

    updateEnrollmentStatus: async (id: string, status: EnrollmentStatus): Promise<{ message: string; enrollment: Enrollment }> => {
        const response = await axiosInstance.put(`/enrollments/${id}/status`, { status });
        return response.data;
    },

    updateEnrollmentFarmer: async (id: string, farmerId: string | null): Promise<{ message: string; enrollment: Enrollment }> => {
        const response = await axiosInstance.put(`/enrollments/${id}/farmer`, { farmerId });
        return response.data;
    },

    deleteEnrollment: async (id: string): Promise<{ message: string }> => {
        const response = await axiosInstance.delete(`/enrollments/${id}`);
        return response.data;
    },
};

export default enrollmentService;
