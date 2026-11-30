"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const Farmer_1 = require("./entity/Farmer");
const Technician_1 = require("./entity/Technician");
const Program_1 = require("./entity/Program");
const User_1 = require("./entity/User");
const Enrollment_1 = require("./entity/Enrollment");
const FormTemplate_1 = require("./entity/FormTemplate");
const Question_1 = require("./entity/Question");
const QuestionOption_1 = require("./entity/QuestionOption");
const EnrollmentResponse_1 = require("./entity/EnrollmentResponse");
dotenv_1.default.config();
exports.AppDataSource = new typeorm_1.DataSource({
    type: "postgres",
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: false,
    logging: false,
    entities: [
        Farmer_1.Farmer,
        Technician_1.Technician,
        Program_1.Program,
        User_1.User,
        Enrollment_1.Enrollment,
        FormTemplate_1.FormTemplate,
        Question_1.Question,
        QuestionOption_1.QuestionOption,
        EnrollmentResponse_1.EnrollmentResponse,
    ],
    migrations: [],
    subscribers: [],
});
