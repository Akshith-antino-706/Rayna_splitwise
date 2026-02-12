import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    OneToMany,
    CreateDateColumn,
    UpdateDateColumn,
    JoinColumn,
} from "typeorm";
import { School } from "./School";
import { Payment } from "./Payment";

@Entity()
export class Student {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    name!: string;

    @Column()
    email!: string;

    @ManyToOne(() => School, (school) => school.students, { onDelete: "CASCADE" })
    @JoinColumn({ name: "schoolId" })
    school!: School;

    @Column()
    schoolId!: string;

    @OneToMany(() => Payment, (payment) => payment.student, {
        cascade: true,
    })
    payments!: Payment[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
