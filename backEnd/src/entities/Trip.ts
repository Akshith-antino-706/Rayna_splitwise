import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from "typeorm";
import { Payment } from "./Payment";

export enum TripStatus {
    UPCOMING = "UPCOMING",
    ONGOING = "ONGOING",
    COMPLETED = "COMPLETED",
    CANCELLED = "CANCELLED",
}

export enum EmiType {
    MONTHLY = "MONTHLY",
    CUSTOM_DATEWISE = "CUSTOM_DATEWISE",
}

export interface EmiScheduleItem {
    date: string;
    amount: number;
}

@Entity()
export class Trip {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column({ nullable: true })
    bookingId!: string;

    @Column()
    name!: string;

    @Column()
    destination!: string;

    @Column({ type: "text", nullable: true })
    description!: string;

    @Column({ type: "date" })
    departureDate!: Date;

    @Column({ type: "date" })
    returnDate!: Date;

    @Column("decimal", { precision: 10, scale: 2 })
    costPerStudent!: number;

    @Column({ default: "USD" })
    currency!: string;

    @Column({ default: false })
    emiEnabled!: boolean;

    @Column({ nullable: true })
    emiMonths!: number;

    @Column({
        type: "varchar",
        length: 50,
        default: "MONTHLY",
        nullable: true,
    })
    emiType!: string;

    @Column({ type: "text", nullable: true, transformer: {
        to: (value: EmiScheduleItem[] | null) => value ? JSON.stringify(value) : null,
        from: (value: string | null) => value ? JSON.parse(value) : null,
    }})
    emiSchedule!: EmiScheduleItem[];

    @Column({
        type: "enum",
        enum: TripStatus,
        default: TripStatus.UPCOMING,
    })
    status!: TripStatus;

    @OneToMany(() => Payment, (payment) => payment.trip, {
        cascade: true,
    })
    payments!: Payment[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
