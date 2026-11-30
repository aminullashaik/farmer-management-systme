import { AppDataSource } from "../data-source";
import { Enrollment } from "../entity/Enrollment";
import { formRepository } from "../repositories/formRepository";
import { programRepository } from "../repositories/programRepository";

export const formService = {
    // Get a form
    getFormByProgramId: async (programId: string) => {
        return await formRepository.getFormByProgramId(programId);
    },

    // Save or update a form
    saveForm: async (programId: string, payload: any) => {
        const program = await programRepository.findProgramById(programId);
        if (!program) {
            throw new Error("Program not found");
        }

        const existingForm = await formRepository.getFormByProgramId(program.programId);

        if (existingForm) {
            existingForm.title = payload.title;
            existingForm.description = payload.description;
            await formRepository.saveFormTemplate(existingForm);
        } else {
            await formRepository.saveFormTemplate({
                title: payload.title,
                description: payload.description,
                program: program
            });
        }

        const activeForm = await formRepository.getFormByProgramId(program.programId);
        const existingQuestions = activeForm?.questions || [];
        if (payload.questions && Array.isArray(payload.questions) && activeForm) {
            // find deleted question
            const payloadIds = payload.questions.map((q: any) => q.id).filter(Boolean);
            const removedQuestions = existingQuestions.filter(
                (eq) => !payloadIds.includes(eq.id)
            );
            // preserves resp 
            for (const removedQ of removedQuestions) {
                await formRepository.deleteQuestion(removedQ.id);
            }
            // save/update all ques
            const savedQuestionMap = new Map<string | number, any>();
            for (const [index, q] of payload.questions.entries()) {
                const existingQ = existingQuestions.find((eq) =>
                    q.id && eq.id === q.id);


                const savedQuestion = existingQ ? await formRepository.saveQuestion({
                    ...existingQ,
                    title: q.title,
                    type: q.type,
                    isRequired: q.isRequired ?? true,
                    displayOrder: index + 1,
                }) :
                    await formRepository.saveQuestion({
                        title: q.title,
                        type: q.type,
                        isRequired: q.isRequired ?? true,
                        displayOrder: index + 1,
                        formTemplate: activeForm
                    });
                if (q.id) savedQuestionMap.set(q.id, savedQuestion);
                savedQuestionMap.set(`idx_${index}`, savedQuestion);
            }

            // Option --> nextQues
            for (const [index, q] of payload.questions.entries()) {
                const savedQ = q.id ? savedQuestionMap.get(q.id) :
                    savedQuestionMap.get(`idx_${index}`);
                if (!savedQ) continue;

                const existingOpts = savedQ.options || [];
                if (q.options && Array.isArray(q.options)) {
                    const payloadOptIds: string[] = [];
                    for (const [optIndex, opt] of q.options.entries()) {

                        // Get opt text
                        const optText = typeof opt === "string" ? opt.trim() :
                            (opt.optionText || "").trim();
                        if (!optText) continue;
                        // nextedQues <--> Opt
                        const rawNextQId = typeof opt === "object" ? opt.nextQuestionId : null;
                        const resolvedNextQId = rawNextQId &&
                            savedQuestionMap.has(rawNextQId) ? savedQuestionMap.get(rawNextQId).id : rawNextQId;

                        //prevent self-reference
                        const finalNextQuestionId = (resolvedNextQId === savedQ.id) ? null : (resolvedNextQId || null);

                        // options exists or not
                        const optId = typeof opt === "object" ? opt.id : undefined;
                        const existingOpt = optId ? existingOpts.find((o: any) =>
                            o.id === optId) : existingOpts.find((o: any) =>
                                o.optionText === optText);
                        //updating - instering
                        if (existingOpt) {
                            existingOpt.optionText = optText;
                            existingOpt.nextQuestionId = finalNextQuestionId;
                            existingOpt.displayOrder = optIndex + 1;
                            existingOpt.nextQuestion = finalNextQuestionId ? ({ id: finalNextQuestionId } as any) : null;
                            const savedOpt = await formRepository.saveOption(existingOpt);
                            payloadOptIds.push(savedOpt.id);
                        } else {
                            const newOpt = await formRepository.saveOption({
                                optionText: optText,
                                nextQuestionId: finalNextQuestionId,
                                displayOrder: optIndex + 1,
                                nextQuestion: finalNextQuestionId ? ({ id: finalNextQuestionId } as any) : null,
                                question: savedQ,
                            });
                            payloadOptIds.push(newOpt.id);
                        }
                    }
                    // delete removed option
                    for (const existingOpt of existingOpts) {
                        if (!payloadOptIds.includes(existingOpt.id)) {
                            await formRepository.deleteOption(existingOpt.id);
                        }
                    }
                } else {
                    // if text/numb/date, remove all opts
                    for (const existingOpt of existingOpts) {
                        await formRepository.deleteOption(existingOpt.id);
                    }
                }
            }
        }

        return await formRepository.getFormByProgramId(program.programId);
    },

    deleteFormTemplate: async (programId: string) => {
        const program = await programRepository.findProgramById(programId);
        if (!program) {
            throw new Error("Program not found");
        }
        const form = await formRepository.getFormByProgramId(program.programId);
        if (!form) {
            throw new Error("Form template not found");
        }

        const enrollments = await AppDataSource.getRepository(Enrollment).find({
            where: { program: { programId: program.programId } }
        });
        if (enrollments.length > 0) {
            throw new Error("Due to enrollment existes we cant delete");
        }
        return await formRepository.deleteFormTemplate(form.id);
    }
};
