"use strict";
// src/models/ConstraintStudentsSetActivityTagMinHoursDaily.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneStudent_1 = __importDefault(require("./OneStudent"));
/**
 * Represents the ConstraintStudentsSetActivityTagMinHoursDaily constraint in FET.
 * Ensures a minimum number of hours per day for activities with a specific tag for a students set.
 */
class ConstraintStudentsSetActivityTagMinHoursDaily extends OneStudent_1.default {
    /**
     * Creates an instance of ConstraintStudentsSetActivityTagMinHoursDaily.
     * @param student The name of the students set.
     * @param activityTag The name of the activity tag.
     * @param minimumHoursDaily The minimum number of hours daily for activities with the tag.
     * @param allowEmptyDays Whether empty days are allowed (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(student, activityTag, minimumHoursDaily, allowEmptyDays = true, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintStudentsSetActivityTagMinHoursDaily", student, weightPercentage, active, comments); // Note: multLine defaults to true
        this.activityTag = activityTag;
        this.minimumHoursDaily = minimumHoursDaily;
        this.allowEmptyDays = allowEmptyDays;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Activity_Tag", this.activityTag));
        xml.push(this.s(ident + 1) + this.wapperXml("Minimum_Hours_Daily", this.minimumHoursDaily));
        xml.push(this.s(ident + 1) + this.wapperXml("Allow_Empty_Days", this.allowEmptyDays));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintStudentsSetActivityTagMinHoursDaily;
