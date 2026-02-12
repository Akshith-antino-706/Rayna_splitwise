import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    OneToMany,
} from "typeorm";
import { Student } from "./Student";

@Entity()
export class School {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Column()
    name!: string;

    @Column()
    address!: string;

    @Column()
    contactEmail!: string;

    @Column()
    contactPhone!: string;

    @OneToMany(() => Student, (student) => student.school, {
        cascade: true,
    })
    students!: Student[];

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
