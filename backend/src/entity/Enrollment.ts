import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
    ManyToOne, JoinColumn, DeleteDateColumn, OneToMany
} from "typeorm";
import { Farmer } from "./Farmer";
import { Program } from "./Program";
import { Technician } from "./Technician";
import { EnrollmentResponse } from "./EnrollmentResponse";
import { response } from "express";

@Entity("enrollments")
export class Enrollment {

    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: "varchar", length: 50, unique: true, nullable: true })
    enrollmentId: string;

    // The Paperclip connecting to the Farmer
    @ManyToOne(() => Farmer)
    @JoinColumn({ name: "farmerId", referencedColumnName: "farmerId" })
    farmer: Farmer;

    // The Paperclip connecting to the Program
    @ManyToOne(() => Program)
    @JoinColumn({ name: "programId", referencedColumnName: "programId" })
    program: Program;

    // The Paperclip connecting to the Technician who did the work
    @ManyToOne(() => Technician)
    @JoinColumn({ name: "technicianId", referencedColumnName: "technicianId" })
    technician: Technician;

    // connect to submitted responses
    @OneToMany(() => EnrollmentResponse, (response) => response.enrollment)
    responses: EnrollmentResponse[];

    @Column({ type: "varchar", length: 50, default: "Active" })
    status: string;

    @CreateDateColumn()
    enrollmentDate: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
