import {
    Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany,
    JoinColumn, OneToOne, DeleteDateColumn
} from "typeorm";
import { Program } from "./Program";
import { Question } from "./Question";

@Entity("formTemplates")
export class FormTemplate {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: "varchar", length: 100 })
    title: string;

    @Column({ type: "varchar", length: 500, nullable: true })
    description: string;

    // form template for it enrollment
    @OneToOne(() => Program)
    @JoinColumn({ name: "programId", referencedColumnName: "programId" })
    program: Program;

    // One template - Many Ques
    @OneToMany(() => Question, (question) => question.formTemplate)
    questions: Question[];

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;

    @DeleteDateColumn()
    deletedAt: Date;

}