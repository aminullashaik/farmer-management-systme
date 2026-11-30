import { AuthRequest } from "../middleware/authMiddleware";
import { Request, Response } from "express";
import { farmerService } from "../services/farmerService";

// creating a new farmer
export const createFarmer = async (req: Request, res: Response) => {
    try {
        const newFarmer = await farmerService.createFarmer(req.body);
        res.status(201).json({ message: "Farmer created successfully", farmer: newFarmer });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

// getting all farmers
export const getFarmers = async (req: AuthRequest, res: Response) => {
    try {
        const user = req.user;
        const farmers = await farmerService.getAllFarmers(user);
        res.status(200).json(farmers);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// get active farmer 
export const getFarmerLookup = async (req: AuthRequest, res: Response) => {
    try {
        const farmers = await farmerService.getFarmerLookup();
        res.status(200).json(farmers);
    } catch (error: any) {
        res.status(500).json({ message: error.message });

    }
}
// getting farmer details by id
export const getFarmerById = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const user = req.user;
        const farmer = await farmerService.getFarmerById(id);
        if (user && user.role === "technician" && user.technicianId) {
            const myFarmers = await farmerService.getAllFarmers(user);
            const isMyFarmer = myFarmers.some((f: any) => f.farmerId === farmer.farmerId || f.id === farmer.id);
            if (!isMyFarmer) {
                return res.status(403).json({ message: "You cant view other tech-farmers" });
            }
        }
        res.status(200).json(farmer);
    } catch (error: any) {
        res.status(404).json({ message: error.message });
    }
};


// updating farmer details
export const updateFarmer = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        const farmer = await farmerService.updateFarmer(id, req.body);
        res.status(200).json({ message: "Farmer updated successfully", farmer });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

// softdelete the farmer
export const deleteFarmer = async (req: Request, res: Response) => {
    try {
        const id = req.params.id as string;
        await farmerService.deleteFarmer(id);
        res.status(200).json({ message: "Farmer safely deleted" });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
