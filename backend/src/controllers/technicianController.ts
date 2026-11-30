import { Request, Response } from "express";
import { technicianService } from "../services/technicianService";

// creating a new technician
export const createTechnician = async (req: Request, res: Response) => {
    try {
        const newTechnician = await technicianService.createTechnician(req.body);
        res.status(201).json({ message: "Technician created successfully", technician: newTechnician });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

// getting all technicians
export const getTechnicians = async (req: Request, res: Response) => {
    try {
        const technicians = await technicianService.getAllTechnicians();
        res.status(200).json(technicians);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// getting technician details by id
export const getTechnicianById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const technician = await technicianService.getTechnicianById(id);
        res.status(200).json(technician);
    } catch (error: any) {
        res.status(404).json({ message: error.message });
    }
};

// updating technician details
export const updateTechnician = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const technician = await technicianService.updateTechnician(id, req.body);
        res.status(200).json({ message: "Technician updated successfully", technician });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

// softdelete the technician
export const deleteTechnician = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        await technicianService.deleteTechnician(id);
        res.status(200).json({ message: "Technician safely deleted" });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
