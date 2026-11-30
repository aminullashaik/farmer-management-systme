import { enrollmentRepository } from "../repositories/enrollmentRepository"
import { formRepository } from "../repositories/formRepository";
import { responseRepository } from "../repositories/responseRepository";

export const responseService = {
    getResponses: async (enrollmentId: string, user: any) => {
        const enrollment = await enrollmentRepository.findEnrollmentById(enrollmentId);
        if (!enrollment) {
            throw new Error("Enrollment not found");
        }
        if (user && user.role === "technician" && enrollment.technician?.technicianId !== user.technicianId) {
            throw new Error("You cant view other tech enrollments");
        }
        const form = await formRepository.getFormByProgramId(enrollment.program.programId);
        const responses = await responseRepository.findResponsesByEnrollmentId(enrollment.id);
        return {
            enrollment, form, responses
        };
    },

    submitResponses: async (enrollmentId: string, responsePayload: Array<{
        questionId: string; answerText: string; selectedOptionId?: string;
    }>, user: any) => {
        const enrollment = await enrollmentRepository.findEnrollmentById(enrollmentId);
        if (!enrollment) {
            throw new Error("Enrollment not found");
        }
        if (user && user.role === "technician" && enrollment.technician?.technicianId !== user.technicianId) {
            throw new Error("You cant submit others Responses");
        }
        const form = await formRepository.getFormByProgramId(enrollment.program.programId);
        if (!form) {
            throw new Error("Form not found");
        }
        // active ques
        for (const item of responsePayload) {
            const matchedQuestion = form.questions.find(q => q.id === item.questionId);

            if (!matchedQuestion) {
                continue;
            }
            // check the ans numb or text
            const clearAnswer = item.answerText ? item.answerText.trim() : "";
            if (matchedQuestion.isRequired && clearAnswer === "") {
                throw new Error(`Question "${matchedQuestion.title}" is required`);
            }
            if (matchedQuestion.type.toLowerCase() === "number" && clearAnswer !== "") {
                const numericVal = Number(clearAnswer);
                if (isNaN(numericVal)) {
                    throw new Error(`Question "${matchedQuestion.title}" required a vaild number`);
                }
            }
        }
        // for each resp
        for (const item of responsePayload) {
            const matchedQuestion = form.questions.find((q) => q.id === item.questionId);
            if (!matchedQuestion) continue;
            const existing = await responseRepository.findResponseByQuestionAndEnrollment(matchedQuestion.id, enrollment.id);
            if (existing) {
                // modifies existing record
                existing.answerText = item.answerText;
                existing.selectedOptionId = item.selectedOptionId || null;
                await responseRepository.saveResponse(existing);
            } else {
                // creates new record
                await responseRepository.saveResponse({
                    enrollment,
                    question: matchedQuestion,
                    answerText: item.answerText,
                    selectedOptionId: item.selectedOptionId || null,
                });
            }
        }

        return responseRepository.findResponsesByEnrollmentId(enrollment.id);
    },

    deleteResponse: async (enrollmentId: string, questionId: string, user: any) => {
        const enrollment = await enrollmentRepository.findEnrollmentById(enrollmentId);
        if (!enrollment) {
            throw new Error("Enrollment not found");
        }
        if (user && user.role === "technician" && enrollment.technician?.technicianId !== user.technicianId) {
            throw new Error("You cant delete response of other tech");
        }
        return responseRepository.deleteResponseByQuestion(enrollmentId, questionId);
    }
};
