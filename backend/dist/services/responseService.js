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
exports.responseService = void 0;
const enrollmentRepository_1 = require("../repositories/enrollmentRepository");
const formRepository_1 = require("../repositories/formRepository");
const responseRepository_1 = require("../repositories/responseRepository");
exports.responseService = {
    getResponses: (enrollmentId, user) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        const enrollment = yield enrollmentRepository_1.enrollmentRepository.findEnrollmentById(enrollmentId);
        if (!enrollment) {
            throw new Error("Enrollment not found");
        }
        if (user && user.role === "technician" && ((_a = enrollment.technician) === null || _a === void 0 ? void 0 : _a.technicianId) !== user.technicianId) {
            throw new Error("You cant view other tech enrollments");
        }
        const form = yield formRepository_1.formRepository.getFormByProgramId(enrollment.program.programId);
        const responses = yield responseRepository_1.responseRepository.findResponsesByEnrollmentId(enrollment.id);
        return {
            enrollment, form, responses
        };
    }),
    submitResponses: (enrollmentId, responsePayload, user) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        const enrollment = yield enrollmentRepository_1.enrollmentRepository.findEnrollmentById(enrollmentId);
        if (!enrollment) {
            throw new Error("Enrollment not found");
        }
        if (user && user.role === "technician" && ((_a = enrollment.technician) === null || _a === void 0 ? void 0 : _a.technicianId) !== user.technicianId) {
            throw new Error("You cant submit others Responses");
        }
        const form = yield formRepository_1.formRepository.getFormByProgramId(enrollment.program.programId);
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
            if (!matchedQuestion)
                continue;
            const existing = yield responseRepository_1.responseRepository.findResponseByQuestionAndEnrollment(matchedQuestion.id, enrollment.id);
            if (existing) {
                // modifies existing record
                existing.answerText = item.answerText;
                existing.selectedOptionId = item.selectedOptionId || null;
                yield responseRepository_1.responseRepository.saveResponse(existing);
            }
            else {
                // creates new record
                yield responseRepository_1.responseRepository.saveResponse({
                    enrollment,
                    question: matchedQuestion,
                    answerText: item.answerText,
                    selectedOptionId: item.selectedOptionId || null,
                });
            }
        }
        return responseRepository_1.responseRepository.findResponsesByEnrollmentId(enrollment.id);
    }),
    deleteResponse: (enrollmentId, questionId, user) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        const enrollment = yield enrollmentRepository_1.enrollmentRepository.findEnrollmentById(enrollmentId);
        if (!enrollment) {
            throw new Error("Enrollment not found");
        }
        if (user && user.role === "technician" && ((_a = enrollment.technician) === null || _a === void 0 ? void 0 : _a.technicianId) !== user.technicianId) {
            throw new Error("You cant delete response of other tech");
        }
        return responseRepository_1.responseRepository.deleteResponseByQuestion(enrollmentId, questionId);
    })
};
