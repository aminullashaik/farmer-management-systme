import { Response, Request } from "express";
import { programService } from "../services/programService";

export const createProgram = async (req: Request, res: Response) => {
    try {
        const newProgram = await programService.createProgram(req.body);
        res.status(201).json({ message: " Program Created Successfully", program: newProgram });


    } catch (error: any) {
        res.status(400).json({ message: error.message });

    }
};

export const getPrograms = async (req: Request, res: Response) => {
    try {
        const programs = await programService.getAllPrograms();

        res.status(200).json(programs);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getProgramById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const program = await programService.getProgramById(id);

        res.status(200).json(program);

    } catch (error: any) {
        res.status(404).json({ message: error.message });

    }
};

export const updateProgram = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const program = await programService.updateProgram(id, req.body);

        res.status(200).json({ message: "Program updated Successfully", program });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteProgram = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        await programService.deleteProgram(id);

        res.status(200).json({ message: "Program safely deleted" });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};