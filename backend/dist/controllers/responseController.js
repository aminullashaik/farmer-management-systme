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
exports.deleteEnrollmentResponse = exports.submitEnrollmentResponses = exports.getEnrollmentResponses = void 0;
const responseService_1 = require("../services/responseService");
const getEnrollmentResponses = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const enrollmentId = req.params.enrollmentId;
        const result = yield responseService_1.responseService.getResponses(enrollmentId, req.user);
        res.status(200).json(result);
    }
    catch (error) {
        const statusCode = error.message.toLowerCase().includes("cant") ||
            error.message.toLowerCase().includes("access denied") ? 403 : 400;
        res.status(statusCode).json({ message: error.message });
    }
});
exports.getEnrollmentResponses = getEnrollmentResponses;
const submitEnrollmentResponses = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const enrollmentId = req.params.enrollmentId;
        const { responses } = req.body;
        if (!responses || !Array.isArray(responses)) {
            return res.status(400).json({
                message: "Response array is required"
            });
        }
        const savedResponses = yield responseService_1.responseService.submitResponses(enrollmentId, responses, req.user);
        res.status(200).json({ message: "Responses saved successfully", responses: savedResponses });
    }
    catch (error) {
        console.log("error", error);
        const statusCode = error.message.toLowerCase().includes("cant") ||
            error.message.toLowerCase().includes("access denied") ? 403 : 404;
        res.status(statusCode).json({ message: error.message });
    }
});
exports.submitEnrollmentResponses = submitEnrollmentResponses;
const deleteEnrollmentResponse = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const enrollmentId = req.params.enrollmentId;
        const questionId = req.params.questionId;
        yield responseService_1.responseService.deleteResponse(enrollmentId, questionId, req.user);
        res.status(200).json({ message: "Response deleted successfully" });
    }
    catch (error) {
        const statusCode = error.message.toLowerCase().includes("cant") ||
            error.message.toLowerCase().includes("access denied") ? 403 : 400;
        res.status(statusCode).json({ message: error.message });
    }
});
exports.deleteEnrollmentResponse = deleteEnrollmentResponse;
