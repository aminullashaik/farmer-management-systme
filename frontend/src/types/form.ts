import type { Enrollment } from "./enrollment";
import type { Program } from "./program";

export type QuestionType =
    | "text"
    | "number"
    | "yes_no"
    | "single_select"
    | "multiple_select"
    | "date";

export interface QuestionOption {
    id?: string;
    optionText: string;
    nextQuestionId?: string | null;
    nextQuestion?: Question | null;
}

export interface Question {
    id?: string;
    title: string;
    type: QuestionType;
    isRequired: boolean;
    displayOrder: number;
    options?: QuestionOption[];
}

export interface FormTemplate {
    id: string;
    title: string;
    description: string;
    program?: Program;
    questions: Question[];
    createdAt?: Date;
    updatedAt?: Date;
}

export interface SaveFormInput {
    title: string;
    description?: string;
    questions: Array<{
        id?: string;
        title: string;
        type: QuestionType;
        isRequired: boolean;
        displayOrder?: number;
        options?: Array<string | {
            id?: string; optionText: string;
            nextQuestionId?: string | null
        }>;
    }>;
}

export interface EnrollmentResponse {
    id: string;
    answerText: string;
    selectedOptionId?: string | null;
    selectedOption?: QuestionOption | null;
    question: Question;
    createdAt: string;
    updatedAt: string;
}

export interface SubmitResponsesInput {
    responses: Array<{
        questionId: string; // Links response to Question.id
        answerText: string;
        selectedOptionId?: string | null;
    }>;
}

export interface EnrollmentResponseData {
    enrollment: Enrollment;
    form: FormTemplate;
    responses: EnrollmentResponse[];
}
