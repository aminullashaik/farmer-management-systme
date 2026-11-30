"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.responseRepository = void 0;
const data_source_1 = require("../data-source");
const EnrollmentResponse_1 = require("../entity/EnrollmentResponse");
exports.responseRepository = {
    findResponsesByEnrollmentId: (enrollmentUuid) => {
        return data_source_1.AppDataSource.getRepository(EnrollmentResponse_1.EnrollmentResponse).find({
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
    findResponseByQuestionAndEnrollment: (questionIdOrUuid, enrollmentUuid) => {
        return data_source_1.AppDataSource.getRepository(EnrollmentResponse_1.EnrollmentResponse).findOne({
            where: {
                question: { id: questionIdOrUuid },
                enrollment: { id: enrollmentUuid }
            },
            relations: ["selectedOption"]
        });
    },
    saveResponse: (response) => {
        return data_source_1.AppDataSource.getRepository(EnrollmentResponse_1.EnrollmentResponse).save(response);
    },
    deleteResponseByQuestion: (enrollmentId, questionId) => __awaiter(void 0, void 0, void 0, function* () {
        const repo = data_source_1.AppDataSource.getRepository(EnrollmentResponse_1.EnrollmentResponse);
        return repo.createQueryBuilder().delete()
            .where("enrollmentId = :enrollmentId", { enrollmentId })
            .andWhere("questionId = :questionId", { questionId }).execute();
    }),
};
