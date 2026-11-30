import { Request, Response } from "express";
import { formService } from "../services/formService";
import { AuthRequest } from "../middleware/authMiddleware";

export const saveForm = async (req: AuthRequest, res: Response) => {
    try {
        const programId = req.params.programId as string;
        const payload = req.body;

        const form = await formService.saveForm(programId, payload);
        res.status(200).json({ message: "Form saved successfully", form });

    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};


export const getForm = async (req: Request, res: Response) => {
    try {
        const programId = req.params.programId as string;
        const form = await formService.getFormByProgramId(programId);
        res.status(200).json(form);
    } catch (error: any) {
        res.status(404).json({ message: error.message });
    }
};

export const deleteForm = async (req: AuthRequest, res: Response) => {
    try {
        const programId = req.params.programId as string;
        await formService.deleteFormTemplate(programId);
        res.status(200).json({ message: "Form template deleted successfully" });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
