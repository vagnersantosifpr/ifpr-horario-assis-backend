"use strict";
// src/models/ConstraintStudentsSetMinHoursDaily.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneStudent_1 = __importDefault(require("./OneStudent"));
/**
 * Represents the ConstraintStudentsSetMinHoursDaily constraint in FET.
 * Ensures a minimum number of hours per day for a students set.
 */
class ConstraintStudentsSetMinHoursDaily extends OneStudent_1.default {
    /**
     * Creates an instance of ConstraintStudentsSetMinHoursDaily.
     * @param student The name of the students set.
     * @param minimumHoursDaily The minimum number of hours daily.
     * @param allowEmptyDays Whether empty days are allowed (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(student, minimumHoursDaily, allowEmptyDays = true, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super("ConstraintStudentsSetMinHoursDaily", student, weightPercentage, active, comments, multLine);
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
        xml.push(this.s(ident + 1) + this.wapperXml("Minimum_Hours_Daily", this.minimumHoursDaily));
        xml.push(this.s(ident + 1) + this.wapperXml("Allow_Empty_Days", this.allowEmptyDays));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintStudentsSetMinHoursDaily;
