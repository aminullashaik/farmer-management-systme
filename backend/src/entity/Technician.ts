import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from "typeorm";

@Entity("technicians")
export class Technician {

    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: "varchar", length: 50, unique: true, nullable: true })
    technicianId: string;


    @Column({ type: "varchar", length: 100 })
    name: string;

    @Column({ type: "varchar", length: 15, nullable: true })
    phoneNumber: string;

    @Column({ type: "varchar", length: 40, unique: true })
    email: string;

    @Column({ type: "varchar", nullable: true })
    password: string;

    @Column({ type: "boolean", default: true })
    isActive: boolean;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
