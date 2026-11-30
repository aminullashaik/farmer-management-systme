import { Response } from "express";
import { responseService } from "../services/responseService";
import { AuthRequest } from "../middleware/authMiddleware";

export const getEnrollmentResponses = async (req: AuthRequest, res: Response) => {
    try {
        const enrollmentId = req.params.enrollmentId as string;
        const result = await responseService.getResponses(enrollmentId, req.user);
        res.status(200).json(result);
    } catch (error: any) {
        const statusCode = error.message.toLowerCase().includes("cant") ||
            error.message.toLowerCase().includes("access denied") ? 403 : 400;
        res.status(statusCode).json({ message: error.message });
    }
};

export const submitEnrollmentResponses = async (req: AuthRequest, res: Response) => {
    try {
        const enrollmentId = req.params.enrollmentId as string;
        const { responses } = req.body;

        if (!responses || !Array.isArray(responses)) {
            return res.status(400).json({
                message: "Response array is required"
            });
        }
        const savedResponses = await responseService.submitResponses(enrollmentId, responses, req.user);
        res.status(200).json({ message: "Responses saved successfully", responses: savedResponses });
    } catch (error: any) {
                console.log("error", error);

        const statusCode = error.message.toLowerCase().includes("cant") ||
            error.message.toLowerCase().includes("access denied") ? 403 : 404;
        res.status(statusCode).json({ message: error.message });

    }
};

export const deleteEnrollmentResponse = async (req: AuthRequest, res: Response) => {
    try {
        const enrollmentId = req.params.enrollmentId as string;
        const questionId = req.params.questionId as string;
        await responseService.deleteResponse(enrollmentId, questionId, req.user);
        res.status(200).json({ message: "Response deleted successfully" });
    } catch (error: any) {
        const statusCode = error.message.toLowerCase().includes("cant") ||
            error.message.toLowerCase().includes("access denied") ? 403 : 400;
        res.status(statusCode).json({ message: error.message });
    }
};