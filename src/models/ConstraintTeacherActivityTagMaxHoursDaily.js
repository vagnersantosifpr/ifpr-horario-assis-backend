"use strict";
// src/models/ConstraintTeacherActivityTagMaxHoursDaily.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneTeacher_1 = __importDefault(require("./OneTeacher"));
/**
 * Represents the ConstraintTeacherActivityTagMaxHoursDaily constraint in FET.
 * Limits the maximum number of hours per day for activities with a specific tag for a teacher.
 */
class ConstraintTeacherActivityTagMaxHoursDaily extends OneTeacher_1.default {
    /**
     * Creates an instance of ConstraintTeacherActivityTagMaxHoursDaily.
     * @param teacherName The name of the teacher.
     * @param activityTagName The name of the activity tag.
     * @param maximumHoursDaily The maximum number of hours daily for activities with the tag.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(teacherName, activityTagName, maximumHoursDaily, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintTeacherActivityTagMaxHoursDaily", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.activityTagName = activityTagName;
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
        xml.push(this.s(ident + 1) + this.wapperXml("Activity_Tag_Name", this.activityTagName));
        xml.push(this.s(ident + 1) + this.wapperXml("Maximum_Hours_Daily", this.maximumHoursDaily));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintTeacherActivityTagMaxHoursDaily;
