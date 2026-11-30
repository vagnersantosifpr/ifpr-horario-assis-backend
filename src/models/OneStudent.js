"use strict";
// src/models/OneStudent.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const TimeConstraint_1 = __importDefault(require("./TimeConstraint"));
/**
 * Base class for time constraints that apply to a single students set (Year).
 * Adds the student property (students set name).
 */
class OneStudent extends TimeConstraint_1.default {
    /**
     * Creates an instance of OneStudent.
     * @param xmlTag The name of the XML tag.
     * @param student The name of the students set.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag, student, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super(xmlTag, weightPercentage, active, comments, multLine);
        this.student = student;
    }
    /**
     * Generates the XML string, including the students set name.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @param order The order of the students tag (1 for first, otherwise last).
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0, order = 1) {
        const xml = [];
        if (order === 1) {
            xml.push(this.s(ident + 1) + this.wapperXml("Students", this.student));
            for (const e of extras) {
                xml.push(e);
            }
        }
        else {
            for (const e of extras) {
                xml.push(e);
            }
            xml.push(this.s(ident + 1) + this.wapperXml("Students", this.student));
        }
        return super.getXML(xml, ident);
    }
}
exports.default = OneStudent;
