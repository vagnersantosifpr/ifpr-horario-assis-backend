"use strict";
// src/models/FirstSecondActivityId.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const TimeConstraint_1 = __importDefault(require("./TimeConstraint"));
/**
 * Base class for time constraints that involve two specific activities by ID.
 * Adds firstActivityId and secondActivityId properties.
 */
class FirstSecondActivityId extends TimeConstraint_1.default {
    /**
     * Creates an instance of FirstSecondActivityId.
     * @param xmlTag The name of the XML tag.
     * @param firstActivityId The ID of the first activity.
     * @param secondActivityId The ID of the second activity.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag, firstActivityId, secondActivityId, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super(xmlTag, weightPercentage, active, comments, multLine);
        this.firstActivityId = firstActivityId;
        this.secondActivityId = secondActivityId;
    }
    /**
     * Generates the XML string, including the two activity IDs.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("First_Activity_Id", this.firstActivityId));
        xml.push(this.s(ident + 1) + this.wapperXml("Second_Activity_Id", this.secondActivityId));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = FirstSecondActivityId;
