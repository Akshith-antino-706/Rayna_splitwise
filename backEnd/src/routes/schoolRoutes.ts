import { Router } from "express";
import {
    getSchools,
    getSchool,
    createSchool,
    updateSchool,
    deleteSchool,
    getSchoolsSimple,
} from "../controllers/SchoolController";
import { validate } from "../middleware/validateResource";
import { CreateSchoolSchema, UpdateSchoolSchema } from "../schemas/schoolSchemas";

const router = Router();

router.get("/schools", getSchools);
router.get("/schools/simple", getSchoolsSimple);
router.get("/schools/:id", getSchool);
router.post("/schools", validate(CreateSchoolSchema), createSchool);
router.put("/schools/:id", validate(UpdateSchoolSchema), updateSchool);
router.delete("/schools/:id", deleteSchool);

export default router;
