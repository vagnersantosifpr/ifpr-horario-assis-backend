"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Constraint_1 = __importDefault(require("./Constraint"));
class ConstraintTeacherMaxDaysPerWeekCustom extends Constraint_1.default {
    constructor(teacher, maxDays, weight = 100, active = true, comments = '') {
        super('ConstraintTeacherMaxDaysPerWeekCustom', weight, active, comments);
        this.maxDays = maxDays;
        this.teacher = teacher;
    }
    getXML() {
        return `
    <ConstraintTeacherMaxDaysPerWeek>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Teacher_Name>${this.teacher}</Teacher_Name>
        <Max_Days_Per_Week>${this.maxDays}</Max_Days_Per_Week>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintTeacherMaxDaysPerWeek>`;
    }
    getTargetDescription() {
        return `Máximo de ${this.maxDays} dias/semana para o professor ${this.teacher}`;
    }
}
exports.default = ConstraintTeacherMaxDaysPerWeekCustom;
