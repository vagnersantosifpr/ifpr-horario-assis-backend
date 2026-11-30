"use strict";
// src/models/ConstraintStudentsSetMaxDaysPerWeek.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneStudent_1 = __importDefault(require("./OneStudent"));
/**
 * Represents the ConstraintStudentsSetMaxDaysPerWeek constraint in FET.
 * Limits the maximum number of days per week for a specific students set.
 */
class ConstraintStudentsSetMaxDaysPerWeek extends OneStudent_1.default {
    /**
     * Creates an instance of ConstraintStudentsSetMaxDaysPerWeek.
     * @param student The name of the students set.
     * @param max The maximum number of days per week.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(student, max, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintStudentsSetMaxDaysPerWeek", student, weightPercentage, active, comments); // Note: multLine defaults to true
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
        xml.push(this.s(ident + 1) + this.wapperXml("Max_Days_Per_Week", this.max));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintStudentsSetMaxDaysPerWeek;
