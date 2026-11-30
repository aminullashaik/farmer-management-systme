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
exports.deleteForm = exports.getForm = exports.saveForm = void 0;
const formService_1 = require("../services/formService");
const saveForm = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const programId = req.params.programId;
        const payload = req.body;
        const form = yield formService_1.formService.saveForm(programId, payload);
        res.status(200).json({ message: "Form saved successfully", form });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.saveForm = saveForm;
const getForm = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const programId = req.params.programId;
        const form = yield formService_1.formService.getFormByProgramId(programId);
        res.status(200).json(form);
    }
    catch (error) {
        res.status(404).json({ message: error.message });
    }
});
exports.getForm = getForm;
const deleteForm = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const programId = req.params.programId;
        yield formService_1.formService.deleteFormTemplate(programId);
        res.status(200).json({ message: "Form template deleted successfully" });
    }
    catch (error) {
        res.status(400).json({ message: error.message });
    }
});
exports.deleteForm = deleteForm;
