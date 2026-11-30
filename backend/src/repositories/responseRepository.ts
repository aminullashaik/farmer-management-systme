import { AppDataSource } from "../data-source";
import { EnrollmentResponse } from "../entity/EnrollmentResponse";

export const responseRepository = {
    findResponsesByEnrollmentId: (enrollmentUuid: string) => {
        return AppDataSource.getRepository(EnrollmentResponse).find({
            where: { enrollment: { id: enrollmentUuid } },
            relations: ["question", "question.options", "selectedOption"],
            withDeleted: true,
            order: {
                question: {
                    displayOrder: "ASC",
                },
            },
        });
    },

    findResponseByQuestionAndEnrollment: (questionIdOrUuid: string, enrollmentUuid: string) => {
        return AppDataSource.getRepository(EnrollmentResponse).findOne({
            where: {
                question: { id: questionIdOrUuid },
                enrollment: { id: enrollmentUuid }
            },
            relations: ["selectedOption"]
        });
    },

    saveResponse: (response: Partial<EnrollmentResponse>) => {
        return AppDataSource.getRepository(EnrollmentResponse).save(response);
    },

    deleteResponseByQuestion: async (enrollmentId: string, questionId: string) => {
        const repo = AppDataSource.getRepository(EnrollmentResponse);
        return repo.createQueryBuilder().delete()
            .where("enrollmentId = :enrollmentId", { enrollmentId })
            .andWhere("questionId = :questionId", { questionId }).execute();
    },


};