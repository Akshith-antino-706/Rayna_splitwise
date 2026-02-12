import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    CreateDateColumn,
    UpdateDateColumn,
    JoinColumn,
} from "typeorm";
import { Student } from "./Student";
import { Trip } from "./Trip";

export enum PaymentStatus {
    PENDING = "PENDING",
    PAID = "PAID",
    FAILED = "FAILED",
}

@Entity()
export class Payment {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Student, (student) => student.payments, { onDelete: "CASCADE" })
    @JoinColumn({ name: "studentId" })
    student!: Student;

    @Column()
    studentId!: string;

    @ManyToOne(() => Trip, (trip) => trip.payments, { onDelete: "CASCADE" })
    @JoinColumn({ name: "tripId" })
    trip!: Trip;

    @Column()
    tripId!: string;

    @Column("decimal", { precision: 10, scale: 2 })
    amount!: number;

    @Column({
        type: "enum",
        enum: PaymentStatus,
        default: PaymentStatus.PENDING,
    })
    status!: PaymentStatus;

    @Column({ nullable: true })
    paymentLink!: string;

    @Column({ type: "timestamp", nullable: true })
    linkSentAt!: Date;

    @Column({ type: "timestamp", nullable: true })
    lastReminderAt!: Date;

    @Column({ type: "timestamp", nullable: true })
    paidAt!: Date;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
