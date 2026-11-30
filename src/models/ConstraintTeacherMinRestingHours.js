"use strict";
// src/models/ConstraintTeacherMinRestingHours.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneTeacher_1 = __importDefault(require("./OneTeacher"));
/**
 * Represents the ConstraintTeacherMinRestingHours constraint in FET.
 * Ensures a minimum resting time between days for a specific teacher.
 */
class ConstraintTeacherMinRestingHours extends OneTeacher_1.default {
    /**
     * Creates an instance of ConstraintTeacherMinRestingHours.
     * @param teacherName The name of the teacher.
     * @param minimumRestingHours The minimum number of resting hours.
     * @param circular Whether the constraint is circular (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(teacherName, minimumRestingHours, circular = true, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintTeacherMinRestingHours", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.minimumRestingHours = minimumRestingHours;
        this.circular = circular;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Minimum_Resting_Hours", this.minimumRestingHours));
        xml.push(this.s(ident + 1) + this.wapperXml("Circular", this.circular));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintTeacherMinRestingHours;
