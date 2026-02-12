import { Router } from "express";
import {
    getStudents,
    getStudent,
    createStudent,
    bulkCreateStudents,
    updateStudent,
    deleteStudent,
    getStudentsForPayments,
} from "../controllers/StudentController";
import { validate } from "../middleware/validateResource";
import { CreateStudentSchema, UpdateStudentSchema, BulkImportStudentsSchema } from "../schemas/studentSchemas";

const router = Router();

router.get("/students", getStudents);
router.get("/students/for-payments", getStudentsForPayments);
router.get("/students/:id", getStudent);
router.post("/students", validate(CreateStudentSchema), createStudent);
router.post("/students/bulk", validate(BulkImportStudentsSchema), bulkCreateStudents);
router.put("/students/:id", validate(UpdateStudentSchema), updateStudent);
router.delete("/students/:id", deleteStudent);

export default router;
