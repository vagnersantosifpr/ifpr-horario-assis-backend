"use strict";
// src/models/ConstraintTeachersMaxDaysPerWeek.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const TimeConstraint_1 = __importDefault(require("./TimeConstraint"));
/**
 * Represents the ConstraintTeachersMaxDaysPerWeek constraint in FET.
 * Limits the maximum number of working days per week for all teachers.
 */
class ConstraintTeachersMaxDaysPerWeek extends TimeConstraint_1.default {
    /**
     * Creates an instance of ConstraintTeachersMaxDaysPerWeek.
     * @param max The maximum number of working days per week.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(max, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintTeachersMaxDaysPerWeek", weightPercentage, active, comments);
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
exports.default = ConstraintTeachersMaxDaysPerWeek;
