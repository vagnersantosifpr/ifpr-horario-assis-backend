"use strict";
// src/models/ConstraintTeacherIntervalMaxDaysPerWeek.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneTeacher_1 = __importDefault(require("./OneTeacher"));
/**
 * Represents the ConstraintTeacherIntervalMaxDaysPerWeek constraint in FET.
 * Limits the maximum number of days per week a teacher can have activities within a specific time interval.
 */
class ConstraintTeacherIntervalMaxDaysPerWeek extends OneTeacher_1.default {
    /**
     * Creates an instance of ConstraintTeacherIntervalMaxDaysPerWeek.
     * @param teacherName The name of the teacher.
     * @param intervalStartHour The starting hour of the interval (as string).
     * @param intervalEndHour The ending hour of the interval (as string).
     * @param maxDaysPerWeek The maximum number of days per week within the interval.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(teacherName, intervalStartHour, intervalEndHour, maxDaysPerWeek, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintTeacherIntervalMaxDaysPerWeek", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.intervalStartHour = intervalStartHour;
        this.intervalEndHour = intervalEndHour;
        this.maxDaysPerWeek = maxDaysPerWeek;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Interval_Start_Hour", this.intervalStartHour));
        xml.push(this.s(ident + 1) + this.wapperXml("Interval_End_Hour", this.intervalEndHour));
        xml.push(this.s(ident + 1) + this.wapperXml("Max_Days_Per_Week", this.maxDaysPerWeek));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintTeacherIntervalMaxDaysPerWeek;
