import { AppDataSource } from "../data-source";
import { FormTemplate } from "../entity/FormTemplate";
import { Program } from "../entity/Program";

export const programRepository = {

    countPrograms: () =>
        AppDataSource.getRepository(Program).count({ withDeleted: true }),

    // create
    createProgram: (data: Partial<Program>) =>
        AppDataSource.getRepository(Program).save(data),

    // find all
    findAllPrograms: async () => {
        const programs = await AppDataSource.getRepository(Program).find({
            order: { programId: "ASC" }
        });
        const forms = await AppDataSource.getRepository(FormTemplate).find({
            relations: ["questions", "program"]
        });
        return programs.map((prog) => {
            const matchedForm = forms.find(
                (f) => f.program?.programId === prog.programId || f.program?.id === prog.id
            );
            return {
                ...prog,
                formTemplate: matchedForm
            };
        });
    },

    findProgramById: (identifier: string) => {
        if (!identifier) return null;
        const key = identifier.trim();
        const isCustomId = key.toUpperCase().startsWith("P-");
        return AppDataSource.getRepository(Program).findOne({
            where: isCustomId ? { programId: key.toUpperCase() } : { id: key }
        });
    },

    // find by name
    findProgramByName: (programName: string) =>
        AppDataSource.getRepository(Program).findOne({
            where: { programName },
            withDeleted: true
        }),

    // update
    updateProgram: (program: Program) =>
        AppDataSource.getRepository(Program).save(program),

    // soft delete
    deleteProgram: (id: string) =>
        AppDataSource.getRepository(Program).softDelete(id)
};