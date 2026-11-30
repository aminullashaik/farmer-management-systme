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
exports.formService = void 0;
const data_source_1 = require("../data-source");
const Enrollment_1 = require("../entity/Enrollment");
const formRepository_1 = require("../repositories/formRepository");
const programRepository_1 = require("../repositories/programRepository");
exports.formService = {
    // Get a form
    getFormByProgramId: (programId) => __awaiter(void 0, void 0, void 0, function* () {
        return yield formRepository_1.formRepository.getFormByProgramId(programId);
    }),
    // Save or update a form
    saveForm: (programId, payload) => __awaiter(void 0, void 0, void 0, function* () {
        var _a, _b;
        const program = yield programRepository_1.programRepository.findProgramById(programId);
        if (!program) {
            throw new Error("Program not found");
        }
        const existingForm = yield formRepository_1.formRepository.getFormByProgramId(program.programId);
        if (existingForm) {
            existingForm.title = payload.title;
            existingForm.description = payload.description;
            yield formRepository_1.formRepository.saveFormTemplate(existingForm);
        }
        else {
            yield formRepository_1.formRepository.saveFormTemplate({
                title: payload.title,
                description: payload.description,
                program: program
            });
        }
        const activeForm = yield formRepository_1.formRepository.getFormByProgramId(program.programId);
        const existingQuestions = (activeForm === null || activeForm === void 0 ? void 0 : activeForm.questions) || [];
        if (payload.questions && Array.isArray(payload.questions) && activeForm) {
            // find deleted question
            const payloadIds = payload.questions.map((q) => q.id).filter(Boolean);
            const removedQuestions = existingQuestions.filter((eq) => !payloadIds.includes(eq.id));
            // preserves resp 
            for (const removedQ of removedQuestions) {
                yield formRepository_1.formRepository.deleteQuestion(removedQ.id);
            }
            // save/update all ques
            const savedQuestionMap = new Map();
            for (const [index, q] of payload.questions.entries()) {
                const existingQ = existingQuestions.find((eq) => q.id && eq.id === q.id);
                const savedQuestion = existingQ ? yield formRepository_1.formRepository.saveQuestion(Object.assign(Object.assign({}, existingQ), { title: q.title, type: q.type, isRequired: (_a = q.isRequired) !== null && _a !== void 0 ? _a : true, displayOrder: index + 1 })) :
                    yield formRepository_1.formRepository.saveQuestion({
                        title: q.title,
                        type: q.type,
                        isRequired: (_b = q.isRequired) !== null && _b !== void 0 ? _b : true,
                        displayOrder: index + 1,
                        formTemplate: activeForm
                    });
                if (q.id)
                    savedQuestionMap.set(q.id, savedQuestion);
                savedQuestionMap.set(`idx_${index}`, savedQuestion);
            }
            // Option --> nextQues
            for (const [index, q] of payload.questions.entries()) {
                const savedQ = q.id ? savedQuestionMap.get(q.id) :
                    savedQuestionMap.get(`idx_${index}`);
                if (!savedQ)
                    continue;
                const existingOpts = savedQ.options || [];
                if (q.options && Array.isArray(q.options)) {
                    const payloadOptIds = [];
                    for (const [optIndex, opt] of q.options.entries()) {
                        // Get opt text
                        const optText = typeof opt === "string" ? opt.trim() :
                            (opt.optionText || "").trim();
                        if (!optText)
                            continue;
                        // nextedQues <--> Opt
                        const rawNextQId = typeof opt === "object" ? opt.nextQuestionId : null;
                        const resolvedNextQId = rawNextQId &&
                            savedQuestionMap.has(rawNextQId) ? savedQuestionMap.get(rawNextQId).id : rawNextQId;
                        //prevent self-reference
                        const finalNextQuestionId = (resolvedNextQId === savedQ.id) ? null : (resolvedNextQId || null);
                        // options exists or not
                        const optId = typeof opt === "object" ? opt.id : undefined;
                        const existingOpt = optId ? existingOpts.find((o) => o.id === optId) : existingOpts.find((o) => o.optionText === optText);
                        //updating - instering
                        if (existingOpt) {
                            existingOpt.optionText = optText;
                            existingOpt.nextQuestionId = finalNextQuestionId;
                            existingOpt.displayOrder = optIndex + 1;
                            existingOpt.nextQuestion = finalNextQuestionId ? { id: finalNextQuestionId } : null;
                            const savedOpt = yield formRepository_1.formRepository.saveOption(existingOpt);
                            payloadOptIds.push(savedOpt.id);
                        }
                        else {
                            const newOpt = yield formRepository_1.formRepository.saveOption({
                                optionText: optText,
                                nextQuestionId: finalNextQuestionId,
                                displayOrder: optIndex + 1,
                                nextQuestion: finalNextQuestionId ? { id: finalNextQuestionId } : null,
                                question: savedQ,
                            });
                            payloadOptIds.push(newOpt.id);
                        }
                    }
                    // delete removed option
                    for (const existingOpt of existingOpts) {
                        if (!payloadOptIds.includes(existingOpt.id)) {
                            yield formRepository_1.formRepository.deleteOption(existingOpt.id);
                        }
                    }
                }
                else {
                    // if text/numb/date, remove all opts
                    for (const existingOpt of existingOpts) {
                        yield formRepository_1.formRepository.deleteOption(existingOpt.id);
                    }
                }
            }
        }
        return yield formRepository_1.formRepository.getFormByProgramId(program.programId);
    }),
    deleteFormTemplate: (programId) => __awaiter(void 0, void 0, void 0, function* () {
        const program = yield programRepository_1.programRepository.findProgramById(programId);
        if (!program) {
            throw new Error("Program not found");
        }
        const form = yield formRepository_1.formRepository.getFormByProgramId(program.programId);
        if (!form) {
            throw new Error("Form template not found");
        }
        const enrollments = yield data_source_1.AppDataSource.getRepository(Enrollment_1.Enrollment).find({
            where: { program: { programId: program.programId } }
        });
        if (enrollments.length > 0) {
            throw new Error("Due to enrollment existes we cant delete");
        }
        return yield formRepository_1.formRepository.deleteFormTemplate(form.id);
    })
};
