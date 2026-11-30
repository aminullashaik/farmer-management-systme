import { AppDataSource } from "../data-source";
import { Enrollment } from "../entity/Enrollment";
import { Program } from "../entity/Program";
import { programRepository } from "../repositories/programRepository";

export const programService = {
    createProgram: async (data: Partial<Program>) => {
        if (data.programName) {
            const existingProgram = await programRepository.findProgramByName(data.programName);

            if (existingProgram) {
                throw new Error("Program already exists");
            }
        }
        if (!data.programId) {
            const count = await programRepository.countPrograms();
            data.programId = `P-${String(count + 1).padStart(3, '0')}`;
        }
        if (!data.createdBy) {
            data.createdBy = "Superadmin";
        }
        return await programRepository.createProgram(data);
    },

    getAllPrograms: () =>
        programRepository.findAllPrograms(),

    getProgramById: async (id: string) => {
        const program = await programRepository.findProgramById(id);
        if (!program) {
            throw new Error("Program not found");
        }
        return program;
    },

    updateProgram: async (id: string, data: Partial<Program>) => {
        const program = await programService.getProgramById(id);

        if (data.programName && data.programName !== program.programName) {
            const existingProgram = await programRepository.findProgramByName(data.programName);
            if (existingProgram) {
                throw new Error("Program already exists");
            }
        }

        Object.assign(program, data);

        return await programRepository.updateProgram(program);
    },

    deleteProgram: async (id: string) => {
        const program = await programService.getProgramById(id);
        const enrollment = await AppDataSource.getRepository(Enrollment).find({
            where: { program: { programId: program.programId } }
        });
        if (enrollment.length > 0) {
            throw new Error("Program has enrollments, cant delete it");
        }
        const result = await programRepository.deleteProgram(program.id);
        if (!result.affected) {
            throw new Error("Program not found");
        }
        return result;
    }
};
