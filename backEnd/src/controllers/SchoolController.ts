import { Request, Response } from "express";
import { SchoolService } from "../services/SchoolService";

const schoolService = new SchoolService();

export const getSchools = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const search = req.query.search as string | undefined;
        const result = await schoolService.getAll(page, limit, search);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: "Error fetching schools", error });
    }
};

export const getSchool = async (req: Request, res: Response) => {
    try {
        const school = await schoolService.getOne(req.params.id);
        if (!school) {
            return res.status(404).json({ message: "School not found" });
        }
        res.json(school);
    } catch (error) {
        res.status(500).json({ message: "Error fetching school", error });
    }
};

export const createSchool = async (req: Request, res: Response) => {
    try {
        const school = await schoolService.create(req.body);
        res.status(201).json(school);
    } catch (error) {
        res.status(500).json({ message: "Error creating school", error });
    }
};

export const updateSchool = async (req: Request, res: Response) => {
    try {
        const school = await schoolService.update(req.params.id, req.body);
        if (!school) {
            return res.status(404).json({ message: "School not found" });
        }
        res.json(school);
    } catch (error) {
        res.status(500).json({ message: "Error updating school", error });
    }
};

export const deleteSchool = async (req: Request, res: Response) => {
    try {
        const result = await schoolService.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: "School not found" });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: "Error deleting school", error });
    }
};

export const getSchoolsSimple = async (req: Request, res: Response) => {
    try {
        const schools = await schoolService.getAllSimple();
        res.json(schools);
    } catch (error) {
        res.status(500).json({ message: "Error fetching schools", error });
    }
};
