import { AppDataSource } from "../data-source";
import { School } from "../entities/School";

export class SchoolService {
    private schoolRepository = AppDataSource.getRepository(School);

    async getAll(page = 1, limit = 10, search?: string) {
        const queryBuilder = this.schoolRepository
            .createQueryBuilder("school")
            .leftJoinAndSelect("school.students", "students");

        if (search) {
            queryBuilder.andWhere(
                "(LOWER(school.name) LIKE LOWER(:search) OR LOWER(school.address) LIKE LOWER(:search) OR LOWER(school.contactEmail) LIKE LOWER(:search))",
                { search: `%${search}%` }
            );
        }

        queryBuilder
            .orderBy("school.createdAt", "DESC")
            .skip((page - 1) * limit)
            .take(limit);

        const [schools, total] = await queryBuilder.getManyAndCount();

        return {
            data: schools.map((school) => ({
                ...school,
                studentsCount: school.students?.length || 0,
                students: undefined,
            })),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async getOne(id: string) {
        return this.schoolRepository.findOne({
            where: { id },
            relations: ["students"],
        });
    }

    async create(data: {
        name: string;
        address: string;
        contactEmail: string;
        contactPhone: string;
    }) {
        const school = new School();
        school.name = data.name;
        school.address = data.address;
        school.contactEmail = data.contactEmail;
        school.contactPhone = data.contactPhone;

        return this.schoolRepository.save(school);
    }

    async update(id: string, data: Partial<{
        name: string;
        address: string;
        contactEmail: string;
        contactPhone: string;
    }>) {
        const school = await this.getOne(id);
        if (!school) return null;

        if (data.name) school.name = data.name;
        if (data.address) school.address = data.address;
        if (data.contactEmail) school.contactEmail = data.contactEmail;
        if (data.contactPhone) school.contactPhone = data.contactPhone;

        return this.schoolRepository.save(school);
    }

    async delete(id: string) {
        const school = await this.getOne(id);
        if (!school) return null;

        await this.schoolRepository.remove(school);
        return { success: true };
    }

    async getAllSimple() {
        return this.schoolRepository.find({
            order: { name: "ASC" },
            select: ["id", "name"],
        });
    }
}
