"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnrollmentResponse = void 0;
const typeorm_1 = require("typeorm");
const Enrollment_1 = require("./Enrollment");
const Question_1 = require("./Question");
const QuestionOption_1 = require("./QuestionOption");
let EnrollmentResponse = class EnrollmentResponse {
};
exports.EnrollmentResponse = EnrollmentResponse;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], EnrollmentResponse.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 500, nullable: true }),
    __metadata("design:type", String)
], EnrollmentResponse.prototype, "answerText", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "uuid", nullable: true }),
    __metadata("design:type", Object)
], EnrollmentResponse.prototype, "selectedOptionId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => QuestionOption_1.QuestionOption, { nullable: true, onDelete: "SET NULL" }),
    (0, typeorm_1.JoinColumn)({ name: "selectedOptionId", referencedColumnName: "id" }),
    __metadata("design:type", Object)
], EnrollmentResponse.prototype, "selectedOption", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Enrollment_1.Enrollment, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "enrollmentId", referencedColumnName: "id" }),
    __metadata("design:type", Enrollment_1.Enrollment)
], EnrollmentResponse.prototype, "enrollment", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Question_1.Question, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "questionId", referencedColumnName: "id" }),
    __metadata("design:type", Question_1.Question)
], EnrollmentResponse.prototype, "question", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], EnrollmentResponse.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], EnrollmentResponse.prototype, "updatedAt", void 0);
exports.EnrollmentResponse = EnrollmentResponse = __decorate([
    (0, typeorm_1.Entity)("enrollmentResponses")
], EnrollmentResponse);
