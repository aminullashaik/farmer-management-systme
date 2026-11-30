import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn
} from "typeorm";
import { Enrollment } from "./Enrollment";
import { Question } from "./Question";
import { QuestionOption } from "./QuestionOption";

@Entity("enrollmentResponses")
export class EnrollmentResponse {
    @PrimaryGeneratedColumn("uuid")
    id: string;

    @Column({ type: "varchar", length: 500, nullable: true })
    answerText: string;

    @Column({ type: "uuid", nullable: true })
    selectedOptionId?: string | null;

    // selected Opt --> Realted Ques
    @ManyToOne(() => QuestionOption, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "selectedOptionId", referencedColumnName: "id" })
    selectedOption?: QuestionOption | null;

    @ManyToOne(() => Enrollment, { onDelete: "CASCADE" })
    @JoinColumn({ name: "enrollmentId", referencedColumnName: "id" })
    enrollment: Enrollment;

    @ManyToOne(() => Question, { onDelete: "CASCADE" })
    @JoinColumn({ name: "questionId", referencedColumnName: "id" })
    question: Question;

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}