import { Request, Response } from "express";
import { StudentService } from "../services/StudentService";

const studentService = new StudentService();

export const getStudents = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const search = req.query.search as string | undefined;
        const schoolId = req.query.schoolId as string | undefined;
        const result = await studentService.getAll(page, limit, search, schoolId);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: "Error fetching students", error });
    }
};

export const getStudent = async (req: Request, res: Response) => {
    try {
        const student = await studentService.getOne(req.params.id);
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.json(student);
    } catch (error) {
        res.status(500).json({ message: "Error fetching student", error });
    }
};

export const createStudent = async (req: Request, res: Response) => {
    try {
        const student = await studentService.create(req.body);
        res.status(201).json(student);
    } catch (error) {
        res.status(500).json({ message: "Error creating student", error });
    }
};

export const bulkCreateStudents = async (req: Request, res: Response) => {
    try {
        const students = await studentService.bulkCreate(req.body);
        res.status(201).json(students);
    } catch (error) {
        res.status(500).json({ message: "Error creating students", error });
    }
};

export const updateStudent = async (req: Request, res: Response) => {
    try {
        const student = await studentService.update(req.params.id, req.body);
        if (!student) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.json(student);
    } catch (error) {
        res.status(500).json({ message: "Error updating student", error });
    }
};

export const deleteStudent = async (req: Request, res: Response) => {
    try {
        const result = await studentService.delete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: "Student not found" });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: "Error deleting student", error });
    }
};

export const getStudentsForPayments = async (req: Request, res: Response) => {
    try {
        const schoolId = req.query.schoolId as string | undefined;
        const students = await studentService.getAllForPayments(schoolId);
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: "Error fetching students", error });
    }
};
