"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Constraint_1 = __importDefault(require("./Constraint"));
class ConstraintStudentsSetMaxGapsPerDay extends Constraint_1.default {
    constructor(studentGroup, maxGaps, weight = 100, active = true, comments = '') {
        super('ConstraintStudentsSetMaxGapsPerDay', weight, active, comments);
        this.studentGroup = studentGroup;
        this.maxGaps = maxGaps;
    }
    getXML() {
        return `
    <ConstraintStudentsSetMaxGapsPerDay>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Students>${this.studentGroup}</Students>
        <Max_Gaps>${this.maxGaps}</Max_Gaps>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintStudentsSetMaxGapsPerDay>`;
    }
    getTargetDescription() {
        return `Máximo de ${this.maxGaps} janelas/dia para a turma ${this.studentGroup}`;
    }
}
exports.default = ConstraintStudentsSetMaxGapsPerDay;
