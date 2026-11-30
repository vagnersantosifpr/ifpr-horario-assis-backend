"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Constraint_1 = __importDefault(require("./Constraint"));
class ConstraintTeachersMinRestingHours extends Constraint_1.default {
    constructor(minHours, weight = 100, active = true, comments = '') {
        // A tag XML é no plural
        super('ConstraintTeachersMinRestingHours', weight, active, comments);
        this.minHours = minHours;
    }
    getXML() {
        return `
    <ConstraintTeachersMinRestingHours>
        <Weight_Percentage>${this.weight}</Weight_Percentage>
        <Minimum_Resting_Hours>${Math.floor(this.minHours)}</Minimum_Resting_Hours>
        <Active>${this.active}</Active>
        <Comments>${this.comments}</Comments>
    </ConstraintTeachersMinRestingHours>`;
    }
}
exports.default = ConstraintTeachersMinRestingHours;
