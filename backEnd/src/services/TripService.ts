import { AppDataSource } from "../data-source";
import { Trip, TripStatus, EmiScheduleItem } from "../entities/Trip";
import { PaymentStatus } from "../entities/Payment";
import { In, MoreThanOrEqual } from "typeorm";

export class TripService {
    private tripRepository = AppDataSource.getRepository(Trip);

    async getAll(page = 1, limit = 10, search?: string, status?: TripStatus) {
        const queryBuilder = this.tripRepository
            .createQueryBuilder("trip")
            .leftJoinAndSelect("trip.payments", "payments");

        if (search) {
            queryBuilder.andWhere(
                "(LOWER(trip.name) LIKE LOWER(:search) OR LOWER(trip.destination) LIKE LOWER(:search))",
                { search: `%${search}%` }
            );
        }

        if (status) {
            queryBuilder.andWhere("trip.status = :status", { status });
        }

        queryBuilder
            .orderBy("trip.departureDate", "ASC")
            .skip((page - 1) * limit)
            .take(limit);

        const [trips, total] = await queryBuilder.getManyAndCount();

        return {
            data: trips.map((trip) => {
                const payments = trip.payments || [];
                const totalCost = payments.reduce((sum, p) => sum + Number(p.amount), 0);
                const collectedAmount = payments
                    .filter((p) => p.status === PaymentStatus.PAID)
                    .reduce((sum, p) => sum + Number(p.amount), 0);
                const pendingAmount = totalCost - collectedAmount;

                return {
                    ...trip,
                    paymentsCount: payments.length,
                    totalCost,
                    collectedAmount,
                    pendingAmount,
                    payments: undefined,
                };
            }),
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async getOne(id: string) {
        return this.tripRepository.findOne({
            where: { id },
            relations: ["payments", "payments.student", "payments.student.school"],
        });
    }

    async create(data: {
        bookingId?: string;
        name: string;
        destination: string;
        description?: string;
        departureDate: string;
        returnDate: string;
        costPerStudent: number;
        currency?: string;
        emiEnabled?: boolean;
        emiMonths?: number;
        emiType?: string;
        emiSchedule?: EmiScheduleItem[];
    }) {
        const trip = new Trip();
        trip.bookingId = data.bookingId || "";
        trip.name = data.name;
        trip.destination = data.destination;
        trip.description = data.description || "";
        trip.departureDate = new Date(data.departureDate);
        trip.returnDate = new Date(data.returnDate);
        trip.costPerStudent = data.costPerStudent;
        trip.currency = data.currency || "USD";
        trip.emiEnabled = data.emiEnabled || false;
        trip.emiMonths = data.emiMonths || null as any;
        trip.emiType = data.emiType || "MONTHLY";
        trip.emiSchedule = data.emiSchedule || null as any;
        trip.status = TripStatus.UPCOMING;

        return this.tripRepository.save(trip);
    }

    async update(id: string, data: Partial<{
        bookingId: string;
        name: string;
        destination: string;
        description: string;
        departureDate: string;
        returnDate: string;
        costPerStudent: number;
        currency: string;
        emiEnabled: boolean;
        emiMonths: number;
        emiType: string;
        emiSchedule: EmiScheduleItem[];
        status: TripStatus;
    }>) {
        const trip = await this.tripRepository.findOne({ where: { id } });
        if (!trip) return null;

        if (data.bookingId !== undefined) trip.bookingId = data.bookingId;
        if (data.name) trip.name = data.name;
        if (data.destination) trip.destination = data.destination;
        if (data.description !== undefined) trip.description = data.description;
        if (data.departureDate) trip.departureDate = new Date(data.departureDate);
        if (data.returnDate) trip.returnDate = new Date(data.returnDate);
        if (data.costPerStudent) trip.costPerStudent = data.costPerStudent;
        if (data.currency) trip.currency = data.currency;
        if (data.emiEnabled !== undefined) trip.emiEnabled = data.emiEnabled;
        if (data.emiMonths !== undefined) trip.emiMonths = data.emiMonths;
        if (data.emiType !== undefined) trip.emiType = data.emiType;
        if (data.emiSchedule !== undefined) trip.emiSchedule = data.emiSchedule;
        if (data.status) trip.status = data.status;

        return this.tripRepository.save(trip);
    }

    async delete(id: string) {
        const trip = await this.tripRepository.findOne({ where: { id } });
        if (!trip) return null;

        await this.tripRepository.remove(trip);
        return { success: true };
    }

    async getUpcoming(limit = 5) {
        const today = new Date();
        return this.tripRepository.find({
            where: {
                status: In([TripStatus.UPCOMING, TripStatus.ONGOING]),
                departureDate: MoreThanOrEqual(today),
            },
            order: { departureDate: "ASC" },
            take: limit,
        });
    }

    async getAllSimple() {
        return this.tripRepository.find({
            order: { departureDate: "DESC" },
            select: ["id", "name", "costPerStudent", "currency"],
        });
    }
}
