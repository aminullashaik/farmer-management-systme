import dotenv from "dotenv";
import "reflect-metadata";
import { DataSource } from "typeorm";
import { Farmer } from "./entity/Farmer";
import { Technician } from "./entity/Technician";
import { Program } from "./entity/Program";
import { User } from "./entity/User";
import { Enrollment } from "./entity/Enrollment";
import { FormTemplate } from "./entity/FormTemplate";
import { Question } from "./entity/Question";
import { QuestionOption } from "./entity/QuestionOption";
import { EnrollmentResponse } from "./entity/EnrollmentResponse";

dotenv.config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: false,
    logging: false,
    entities: [
        Farmer,
        Technician,
        Program,
        User,
        Enrollment,
        FormTemplate,
        Question,
        QuestionOption,
        EnrollmentResponse,
    ],
    migrations: [],
    subscribers: [],
});
