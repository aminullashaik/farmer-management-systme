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
exports.formRepository = void 0;
const data_source_1 = require("../data-source");
const FormTemplate_1 = require("../entity/FormTemplate");
const Question_1 = require("../entity/Question");
const QuestionOption_1 = require("../entity/QuestionOption");
exports.formRepository = {
    getFormByProgramId: (identifier) => {
        if (!identifier)
            return null;
        const key = identifier.trim();
        const isCoustomId = key.toUpperCase().startsWith("P-");
        return data_source_1.AppDataSource.getRepository(FormTemplate_1.FormTemplate).findOne({
            where: isCoustomId ?
                { program: { programId: key.toUpperCase() } } :
                { program: { id: key } },
            relations: ["questions", "questions.options",
                "questions.options.nextQuestion"],
            order: {
                questions: {
                    displayOrder: "ASC",
                    options: {
                        displayOrder: "ASC"
                    }
                }
            }
        });
    },
    saveFormTemplate: (template) => {
        return data_source_1.AppDataSource.getRepository(FormTemplate_1.FormTemplate).save(template);
    },
    saveQuestion: (question) => {
        return data_source_1.AppDataSource.getRepository(Question_1.Question).save(question);
    },
    saveOption: (Option) => {
        return data_source_1.AppDataSource.getRepository(QuestionOption_1.QuestionOption).save(Option);
    },
    // delete opt
    deleteOption: (id) => {
        return data_source_1.AppDataSource.getRepository(QuestionOption_1.QuestionOption).delete(id);
    },
    deleteQuestionByFormId: (FormTemplateId) => __awaiter(void 0, void 0, void 0, function* () {
        yield data_source_1.AppDataSource.getRepository(Question_1.Question).softDelete({ formTemplate: { id: FormTemplateId } });
    }),
    deleteFormTemplate: (id) => {
        return data_source_1.AppDataSource.getRepository(FormTemplate_1.FormTemplate).softDelete(id);
    },
    deleteQuestion: (id) => {
        return data_source_1.AppDataSource.getRepository(Question_1.Question).softDelete(id);
    }
};
