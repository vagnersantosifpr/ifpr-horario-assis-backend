"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Constraint_1 = __importDefault(require("./Constraint"));
class ConstraintTeachersMaxDaysPerWeekCustom extends Constraint_1.default {
    constructor(maxDays, weight = 100, active = true, comments = '') {
        super('ConstraintTeachersMaxDaysPerWeek', weight, active, comments);
        this.maxDays = maxDays;
    }
    getXML() {
        return `
    <ConstraintTeachersMaxDaysPerWeek>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Max_Days_Per_Week>${this.maxDays}</Max_Days_Per_Week>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintTeachersMaxDaysPerWeek>`;
    }
    getTargetDescription() {
        return `Máximo de ${this.maxDays} dias/semana para TODOS os professores`;
    }
}
exports.default = ConstraintTeachersMaxDaysPerWeekCustom;
