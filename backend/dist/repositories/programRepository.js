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
exports.programRepository = void 0;
const data_source_1 = require("../data-source");
const FormTemplate_1 = require("../entity/FormTemplate");
const Program_1 = require("../entity/Program");
exports.programRepository = {
    countPrograms: () => data_source_1.AppDataSource.getRepository(Program_1.Program).count({ withDeleted: true }),
    // create
    createProgram: (data) => data_source_1.AppDataSource.getRepository(Program_1.Program).save(data),
    // find all
    findAllPrograms: () => __awaiter(void 0, void 0, void 0, function* () {
        const programs = yield data_source_1.AppDataSource.getRepository(Program_1.Program).find({
            order: { programId: "ASC" }
        });
        const forms = yield data_source_1.AppDataSource.getRepository(FormTemplate_1.FormTemplate).find({
            relations: ["questions", "program"]
        });
        return programs.map((prog) => {
            const matchedForm = forms.find((f) => { var _a, _b; return ((_a = f.program) === null || _a === void 0 ? void 0 : _a.programId) === prog.programId || ((_b = f.program) === null || _b === void 0 ? void 0 : _b.id) === prog.id; });
            return Object.assign(Object.assign({}, prog), { formTemplate: matchedForm });
        });
    }),
    findProgramById: (identifier) => {
        if (!identifier)
            return null;
        const key = identifier.trim();
        const isCustomId = key.toUpperCase().startsWith("P-");
        return data_source_1.AppDataSource.getRepository(Program_1.Program).findOne({
            where: isCustomId ? { programId: key.toUpperCase() } : { id: key }
        });
    },
    // find by name
    findProgramByName: (programName) => data_source_1.AppDataSource.getRepository(Program_1.Program).findOne({
        where: { programName },
        withDeleted: true
    }),
    // update
    updateProgram: (program) => data_source_1.AppDataSource.getRepository(Program_1.Program).save(program),
    // soft delete
    deleteProgram: (id) => data_source_1.AppDataSource.getRepository(Program_1.Program).softDelete(id)
};
