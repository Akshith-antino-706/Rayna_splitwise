import { AppDataSource } from "../data-source";
import { Payment, PaymentStatus } from "../entities/Payment";
import { Trip } from "../entities/Trip";
import { Student } from "../entities/Student";
import { IsNull, Not, LessThan, In } from "typeorm";
import { emailService } from "./EmailService";

export class PaymentService {
    private paymentRepository = AppDataSource.getRepository(Payment);
    private tripRepository = AppDataSource.getRepository(Trip);
    private studentRepository = AppDataSource.getRepository(Student);

    async getAll(
        page = 1,
        limit = 10,
        status?: PaymentStatus,
        tripId?: string,
        schoolId?: string
    ) {
        const queryBuilder = this.paymentRepository
            .createQueryBuilder("payment")
            .leftJoinAndSelect("payment.student", "student")
            .leftJoinAndSelect("student.school", "school")
            .leftJoinAndSelect("payment.trip", "trip");

        if (status) {
            queryBuilder.andWhere("payment.status = :status", { status });
        }
        if (tripId) {
            queryBuilder.andWhere("payment.tripId = :tripId", { tripId });
        }
        if (schoolId) {
            queryBuilder.andWhere("student.schoolId = :schoolId", { schoolId });
        }

        queryBuilder
            .orderBy("payment.createdAt", "DESC")
            .skip((page - 1) * limit)
            .take(limit);

        const [payments, total] = await queryBuilder.getManyAndCount();

        return {
            data: payments,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async getStats() {
        const total = await this.paymentRepository.count();
        const pending = await this.paymentRepository.count({
            where: { status: PaymentStatus.PENDING },
        });
        const paid = await this.paymentRepository.count({
            where: { status: PaymentStatus.PAID },
        });
        const failed = await this.paymentRepository.count({
            where: { status: PaymentStatus.FAILED },
        });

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
            total,
            pending,
            paid,
            failed,
            totalAmount: Number(totalAmount?.sum || 0),
            collectedAmount: Number(collectedAmount?.sum || 0),
        };
    }

    async createBulk(data: { tripId: string; studentIds: string[] }) {
        const trip = await this.tripRepository.findOne({
            where: { id: data.tripId },
        });
        if (!trip) return null;

        const students = await this.studentRepository.find({
            where: { id: In(data.studentIds) },
        });
        if (students.length === 0) return null;

        const payments = students.map((student) => {
            const payment = new Payment();
            payment.studentId = student.id;
            payment.tripId = trip.id;
            payment.amount = trip.costPerStudent;
            payment.status = PaymentStatus.PENDING;
            return payment;
        });

        return this.paymentRepository.save(payments);
    }

    async sendPaymentLink(paymentId: string) {
        const payment = await this.paymentRepository.findOne({
            where: { id: paymentId },
            relations: ["student", "trip"],
        });
        if (!payment) return null;

        if (!payment.paymentLink) {
            payment.paymentLink = `https://pay.raynacollege.com/${payment.id}`;
        }
        payment.linkSentAt = new Date();

        // Send actual email
        await emailService.sendPaymentLink(
            payment.student.email,
            payment.student.name,
            payment.trip.name,
            payment.amount,
            payment.paymentLink
        );

        await this.paymentRepository.save(payment);

        return {
            paymentLink: payment.paymentLink,
            sentTo: payment.student.email,
        };
    }

    async updateStatus(paymentId: string, status: PaymentStatus) {
        const payment = await this.paymentRepository.findOne({
            where: { id: paymentId },
        });
        if (!payment) return null;

        payment.status = status;
        if (status === PaymentStatus.PAID) {
            payment.paidAt = new Date();
        }

        return this.paymentRepository.save(payment);
    }

    async getRecentPayments(limit = 10) {
        return this.paymentRepository.find({
            relations: ["student", "trip"],
            order: { createdAt: "DESC" },
            take: limit,
        });
    }

    async getPendingForReminders() {
        return this.paymentRepository.find({
            where: { status: PaymentStatus.PENDING },
            relations: ["student", "student.school", "trip"],
            order: { createdAt: "ASC" },
        });
    }

    async getReminderStats() {
        const pending = await this.paymentRepository.count({
            where: { status: PaymentStatus.PENDING },
        });

        const linkNotSent = await this.paymentRepository.count({
            where: {
                status: PaymentStatus.PENDING,
                linkSentAt: IsNull(),
            },
        });

        const noReminderYet = await this.paymentRepository.count({
            where: {
                status: PaymentStatus.PENDING,
                lastReminderAt: IsNull(),
            },
        });

        const fourteenDaysAgo = new Date();
        fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

        const urgent = await this.paymentRepository.count({
            where: {
                status: PaymentStatus.PENDING,
                createdAt: LessThan(fourteenDaysAgo),
            },
        });

        return {
            pending,
            linkNotSent,
            noReminderYet,
            urgent,
        };
    }

    async sendReminders(paymentIds: string[]) {
        const payments = await this.paymentRepository.find({
            where: { id: In(paymentIds) },
            relations: ["student", "trip"],
        });

        const emailResults: string[] = [];

        for (const payment of payments) {
            payment.lastReminderAt = new Date();
            if (!payment.paymentLink) {
                payment.paymentLink = `https://pay.raynacollege.com/${payment.id}`;
            }
            if (!payment.linkSentAt) {
                payment.linkSentAt = new Date();
            }

            // Calculate days pending
            const daysPending = Math.floor(
                (Date.now() - new Date(payment.createdAt).getTime()) / (1000 * 60 * 60 * 24)
            );

            // Send actual email
            const sent = await emailService.sendPaymentReminder(
                payment.student.email,
                payment.student.name,
                payment.trip.name,
                payment.amount,
                payment.paymentLink,
                daysPending
            );

            if (sent) {
                emailResults.push(payment.student.email);
            }
        }

        await this.paymentRepository.save(payments);

        return {
            sent: emailResults.length,
            recipients: emailResults,
        };
    }
}
