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
exports.Enrollment = void 0;
const typeorm_1 = require("typeorm");
const Farmer_1 = require("./Farmer");
const Program_1 = require("./Program");
const Technician_1 = require("./Technician");
const EnrollmentResponse_1 = require("./EnrollmentResponse");
let Enrollment = class Enrollment {
};
exports.Enrollment = Enrollment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)("uuid"),
    __metadata("design:type", String)
], Enrollment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 50, unique: true, nullable: true }),
    __metadata("design:type", String)
], Enrollment.prototype, "enrollmentId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Farmer_1.Farmer),
    (0, typeorm_1.JoinColumn)({ name: "farmerId", referencedColumnName: "farmerId" }),
    __metadata("design:type", Farmer_1.Farmer)
], Enrollment.prototype, "farmer", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Program_1.Program),
    (0, typeorm_1.JoinColumn)({ name: "programId", referencedColumnName: "programId" }),
    __metadata("design:type", Program_1.Program)
], Enrollment.prototype, "program", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Technician_1.Technician),
    (0, typeorm_1.JoinColumn)({ name: "technicianId", referencedColumnName: "technicianId" }),
    __metadata("design:type", Technician_1.Technician)
], Enrollment.prototype, "technician", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => EnrollmentResponse_1.EnrollmentResponse, (response) => response.enrollment),
    __metadata("design:type", Array)
], Enrollment.prototype, "responses", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: "varchar", length: 50, default: "Active" }),
    __metadata("design:type", String)
], Enrollment.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Enrollment.prototype, "enrollmentDate", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Enrollment.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)(),
    __metadata("design:type", Date)
], Enrollment.prototype, "deletedAt", void 0);
exports.Enrollment = Enrollment = __decorate([
    (0, typeorm_1.Entity)("enrollments")
], Enrollment);
