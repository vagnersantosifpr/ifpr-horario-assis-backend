"use strict";
// src/models/ConstraintStudentsSetMaxHoursDaily.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneStudent_1 = __importDefault(require("./OneStudent"));
/**
 * Represents the ConstraintStudentsSetMaxHoursDaily constraint in FET.
 * Limits the maximum number of hours per day for a students set.
 */
class ConstraintStudentsSetMaxHoursDaily extends OneStudent_1.default {
    /**
     * Creates an instance of ConstraintStudentsSetMaxHoursDaily.
     * @param student The name of the students set.
     * @param max The maximum number of hours daily.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(student, max, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super("ConstraintStudentsSetMaxHoursDaily", student, weightPercentage, active, comments, multLine);
        this.max = max;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Maximum_Hours_Daily", this.max));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintStudentsSetMaxHoursDaily;
