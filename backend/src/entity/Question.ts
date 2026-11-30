import {
    Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany,
    DeleteDateColumn
} from "typeorm";
import { FormTemplate } from "./FormTemplate";
import { QuestionOption } from "./QuestionOption";

@Entity("questions")
export class Question {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: "varchar", length: 255 })
    title: string;

    @Column({ type: "varchar", length: 50 })
    type: string;

    @Column({ type: "boolean", default: true })
    isRequired: boolean;

    @Column({ type: "int", default: 0 })
    displayOrder: number;

    // Question
    @ManyToOne(() => FormTemplate, (formTemplate) =>
        formTemplate.questions, { onDelete: "CASCADE" })

    @JoinColumn({ name: "formTemplateId", referencedColumnName: "id" })
    formTemplate: FormTemplate;

    // Options
    @OneToMany(() =>
        QuestionOption, (option) => option.question)
    options: QuestionOption[];

    @DeleteDateColumn()
    deletedAt: Date;
}