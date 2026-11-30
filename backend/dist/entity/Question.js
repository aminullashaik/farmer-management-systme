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
exports.Question = void 0;
const typeorm_1 = require("typeorm");
const FormTemplate_1 = require("./FormTemplate");
const QuestionOption_1 = require("./QuestionOption");
let Question = class Question {
};
exports.Question = Question;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Question.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 255 }),
    __metadata("design:type", String)
], Question.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 50 }),
    __metadata("design:type", String)
], Question.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "boolean", default: true }),
    __metadata("design:type", Boolean)
], Question.prototype, "isRequired", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "int", default: 0 }),
    __metadata("design:type", Number)
], Question.prototype, "displayOrder", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => FormTemplate_1.FormTemplate, (formTemplate) => formTemplate.questions, { onDelete: "CASCADE" }),
    (0, typeorm_1.JoinColumn)({ name: "formTemplateId", referencedColumnName: "id" }),
    __metadata("design:type", FormTemplate_1.FormTemplate)
], Question.prototype, "formTemplate", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => QuestionOption_1.QuestionOption, (option) => option.question),
    __metadata("design:type", Array)
], Question.prototype, "options", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)(),
    __metadata("design:type", Date)
], Question.prototype, "deletedAt", void 0);
exports.Question = Question = __decorate([
    (0, typeorm_1.Entity)("questions")
], Question);
