import { AppDataSource } from "../data-source";
import { FormTemplate } from "../entity/FormTemplate";
import { Question } from "../entity/Question";
import { QuestionOption } from "../entity/QuestionOption";

export const formRepository = {
    getFormByProgramId: (identifier: string) => {

        if (!identifier) return null;
        const key = identifier.trim();
        const isCoustomId = key.toUpperCase().startsWith("P-");
        return AppDataSource.getRepository(FormTemplate).findOne({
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
    saveFormTemplate: (template: Partial<FormTemplate>) => {
        return AppDataSource.getRepository(FormTemplate).save(template);
    },
    saveQuestion: (question: Partial<Question>) => {
        return AppDataSource.getRepository(Question).save(question);
    },
    saveOption: (Option: Partial<QuestionOption>) => {
        return AppDataSource.getRepository(QuestionOption).save(Option);
    },

    // delete opt
    deleteOption: (id: string) => {
        return AppDataSource.getRepository(QuestionOption).delete(id);
    },

    deleteQuestionByFormId: async (FormTemplateId: string) => {
        await AppDataSource.getRepository(Question).softDelete({ formTemplate: { id: FormTemplateId } });
    },
    deleteFormTemplate: (id: string) => {
        return AppDataSource.getRepository(FormTemplate).softDelete(id);
    },
    deleteQuestion: (id: string) => {
        return AppDataSource.getRepository(Question).softDelete(id);
    }
};