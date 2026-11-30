"use strict";
// src/models/ConstraintTeacherMaxHoursDaily.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneTeacher_1 = __importDefault(require("./OneTeacher"));
/**
 * Represents the ConstraintTeacherMaxHoursDaily constraint in FET (simple version).
 * Limits the maximum number of hours per day for a specific teacher.
 */
class ConstraintTeacherMaxHoursDaily extends OneTeacher_1.default {
    /**
     * Creates an instance of ConstraintTeacherMaxHoursDaily.
     * @param teacherName The name of the teacher.
     * @param maximumHoursDaily The maximum number of hours daily.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(teacherName, maximumHoursDaily, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintTeacherMaxHoursDaily", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.maximumHoursDaily = maximumHoursDaily;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Maximum_Hours_Daily", this.maximumHoursDaily));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintTeacherMaxHoursDaily;
