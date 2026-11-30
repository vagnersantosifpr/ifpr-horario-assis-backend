"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Constraint_1 = __importDefault(require("./Constraint"));
class ConstraintTeacherMaxSpanPerDay extends Constraint_1.default {
    constructor(teacher, maxSpan, weight = 100, active = true, comments = '') {
        super('ConstraintTeacherMaxSpanPerDay', weight, active, comments);
        this.teacher = teacher;
        this.maxSpan = maxSpan;
    }
    getXML() {
        return `
    <ConstraintTeacherMaxSpanPerDay>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Teacher_Name>${this.teacher}</Teacher_Name>
        <Max_Span>${this.maxSpan}</Max_Span>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintTeacherMaxSpanPerDay>`;
    }
}
exports.default = ConstraintTeacherMaxSpanPerDay;
