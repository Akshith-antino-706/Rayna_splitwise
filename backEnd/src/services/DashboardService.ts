import { AppDataSource } from "../data-source";
import { School } from "../entities/School";
import { Trip, TripStatus } from "../entities/Trip";
import { Student } from "../entities/Student";
import { Payment, PaymentStatus } from "../entities/Payment";
import { MoreThanOrEqual, In } from "typeorm";

export class DashboardService {
    private schoolRepository = AppDataSource.getRepository(School);
    private tripRepository = AppDataSource.getRepository(Trip);
    private studentRepository = AppDataSource.getRepository(Student);
    private paymentRepository = AppDataSource.getRepository(Payment);

    async getStats() {
        const totalSchools = await this.schoolRepository.count();
        const totalTrips = await this.tripRepository.count();
        const totalStudents = await this.studentRepository.count();

        const totalPayments = await this.paymentRepository.count();
        const paidPayments = await this.paymentRepository.count({
            where: { status: PaymentStatus.PAID },
        });
        const pendingPayments = await this.paymentRepository.count({
            where: { status: PaymentStatus.PENDING },
        });
        const failedPayments = await this.paymentRepository.count({
            where: { status: PaymentStatus.FAILED },
        });

        const collectionRate =
            totalPayments > 0
                ? Math.round((paidPayments / totalPayments) * 100)
                : 0;

        const totalAmount = await this.paymentRepository
            .createQueryBuilder("payment")
            .select("SUM(payment.amount)", "sum")
            .getRawOne();

        const collectedAmount = await this.paymentRepository
            .createQueryBuilder("payment")
            .select("SUM(payment.amount)", "sum")
            .where("payment.status = :status", { status: PaymentStatus.PAID })
            .getRawOne();

        return {
            totalSchools,
            totalTrips,
            totalStudents,
            collectionRate,
            totalAmount: Number(totalAmount?.sum || 0),
            collectedAmount: Number(collectedAmount?.sum || 0),
            pendingPayments,
            failedPayments,
            totalPayments,
        };
    }

    async getRecentPayments(limit = 10) {
        return this.paymentRepository.find({
            relations: ["student", "trip"],
            order: { createdAt: "DESC" },
            take: limit,
        });
    }

    async getUpcomingTrips(limit = 5) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return this.tripRepository.find({
            where: {
                status: In([TripStatus.UPCOMING, TripStatus.ONGOING]),
            },
            order: { departureDate: "ASC" },
            take: limit,
        });
    }
}
