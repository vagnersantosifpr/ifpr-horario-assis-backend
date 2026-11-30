"use strict";
// src/models/ConstraintStudentsSetNotAvailableTimes.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneStudent_1 = __importDefault(require("./OneStudent"));
/**
 * Represents the ConstraintStudentsSetNotAvailableTimes constraint in FET.
 * Specifies times when a students set is not available.
 */
class ConstraintStudentsSetNotAvailableTimes extends OneStudent_1.default {
    /**
     * Creates an instance of ConstraintStudentsSetNotAvailableTimes.
     * @param students The name of the students set.
     * @param notAvailableTimes An array of NotAvailableTime instances.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(students, notAvailableTimes = [], weightPercentage = 100, active = true, comments = "") {
        // The XML tag name is "ConstraintStudentsSetNotAvailableTimes"
        super("ConstraintStudentsSetNotAvailableTimes", students, weightPercentage, active, comments); // Note: multLine defaults to true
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
exports.default = ConstraintStudentsSetNotAvailableTimes;
