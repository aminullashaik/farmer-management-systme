import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn,
    UpdateDateColumn, DeleteDateColumn, OneToOne
} from "typeorm";
import { FormTemplate } from "./FormTemplate";

@Entity("programs")
export class Program {

    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: "varchar", length: 50, unique: true, nullable: true })
    programId: string;


    @Column({ type: "varchar", length: 150 })
    programName: string;

    @Column({ type: "text" })
    description: string;

    @Column({ type: "date" })
    startDate: Date;

    @Column({ type: "date" })
    endDate: Date;

    @Column({ type: "boolean", default: true })
    isActive: boolean;

    @Column({ type: "varchar", length: 100 })
    createdBy: string;

    @OneToOne(() => FormTemplate, (form) => form.program)
    formTemplate: FormTemplate;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;
}
