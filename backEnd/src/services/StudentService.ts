import { AppDataSource } from "../data-source";
import { Student } from "../entities/Student";

export class StudentService {
    private studentRepository = AppDataSource.getRepository(Student);

    async getAll(page = 1, limit = 10, search?: string, schoolId?: string) {
        const queryBuilder = this.studentRepository
            .createQueryBuilder("student")
            .leftJoinAndSelect("student.school", "school");

        if (search) {
            queryBuilder.andWhere(
                "(LOWER(student.name) LIKE LOWER(:search) OR LOWER(student.email) LIKE LOWER(:search))",
                { search: `%${search}%` }
            );
        }

        if (schoolId) {
            queryBuilder.andWhere("student.schoolId = :schoolId", { schoolId });
        }

        queryBuilder
            .orderBy("student.name", "ASC")
            .skip((page - 1) * limit)
            .take(limit);

        const [students, total] = await queryBuilder.getManyAndCount();

        return {
            data: students,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async getOne(id: string) {
        return this.studentRepository.findOne({
            where: { id },
            relations: ["school", "payments", "payments.trip"],
        });
    }

    async create(data: {
        name: string;
        email: string;
        schoolId: string;
    }) {
        const student = new Student();
        student.name = data.name;
        student.email = data.email;
        student.schoolId = data.schoolId;

        return this.studentRepository.save(student);
    }

    async bulkCreate(data: {
        schoolId: string;
        students: { name: string; email: string }[];
    }) {
        const students = data.students.map((s) => {
            const student = new Student();
            student.name = s.name;
            student.email = s.email;
            student.schoolId = data.schoolId;
            return student;
        });

        return this.studentRepository.save(students);
    }

    async update(id: string, data: Partial<{
        name: string;
        email: string;
        schoolId: string;
    }>) {
        const student = await this.studentRepository.findOne({ where: { id } });
        if (!student) return null;

        if (data.name) student.name = data.name;
        if (data.email) student.email = data.email;
        if (data.schoolId) student.schoolId = data.schoolId;

        return this.studentRepository.save(student);
    }

    async delete(id: string) {
        const student = await this.studentRepository.findOne({ where: { id } });
        if (!student) return null;

        await this.studentRepository.remove(student);
        return { success: true };
    }

    async getAllForPayments(schoolId?: string) {
        const where: any = {};
        if (schoolId) {
            where.schoolId = schoolId;
        }

        return this.studentRepository.find({
            where,
            relations: ["school"],
            order: { name: "ASC" },
        });
    }
}
