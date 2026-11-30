"use strict";
// src/models/ConstraintTeacherNotAvailableTimes.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneTeacher_1 = __importDefault(require("./OneTeacher")); // Assuming OneTeacher.ts exists
/**
 * Represents the ConstraintTeacherNotAvailableTimes constraint in FET.
 * Specifies times when a specific teacher is not available.
 */
class ConstraintTeacherNotAvailableTimes extends OneTeacher_1.default {
    /**
     * Creates an instance of ConstraintTeacherNotAvailableTimes.
     * @param teacherName The name of the teacher.
     * @param notAvailableTimes An array of NotAvailableTime instances.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(teacherName, notAvailableTimes = [], weightPercentage = 100, active = true, comments = "") {
        // The XML tag name is "ConstraintTeacherNotAvailableTimes"
        super("ConstraintTeacherNotAvailableTimes", teacherName, weightPercentage, active, comments); // Note: multLine defaults to true
        this.notAvailableTimes = notAvailableTimes;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Not_Available_Times", this.notAvailableTimes.length));
        for (const time of this.notAvailableTimes) {
            // NotAvailableTime's getXML handles its own indentation (ident+1)
            xml.push(time.getXML([], ident + 1));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintTeacherNotAvailableTimes;
