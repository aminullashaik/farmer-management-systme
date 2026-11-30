import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from "typeorm";
import { Question } from "./Question";

@Entity("questionOptions")
export class QuestionOption {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: "varchar", length: 150 })
    optionText: string;

    @Column({ type: "uuid", nullable: true })
    nextQuestionId?: string | null;

    @Column({ type: "int", default: 1 })
    displayOrder: number;

    // Opt -> question
    @ManyToOne(() => Question, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "nextQuestionId", referencedColumnName: "id" })
    nextQuestion?: Question | null;

    @ManyToOne(() => Question, (question) =>
        question.options, { onDelete: "CASCADE" })
    @JoinColumn({ name: "questionId", referencedColumnName: "id" })
    question: Question;
}
