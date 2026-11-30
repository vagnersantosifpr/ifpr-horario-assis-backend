"use strict";
// src/models/FirstSecondActivityTag.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const TimeConstraint_1 = __importDefault(require("./TimeConstraint"));
/**
 * Base class for time constraints that involve two activity tags.
 * Adds firstActivityTag and secondActivityTag properties.
 */
class FirstSecondActivityTag extends TimeConstraint_1.default {
    /**
     * Creates an instance of FirstSecondActivityTag.
     * @param xmlTag The name of the XML tag.
     * @param firstActivityTag The name of the first activity tag.
     * @param secondActivityTag The name of the second activity tag.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag, firstActivityTag, secondActivityTag, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super(xmlTag, weightPercentage, active, comments, multLine);
        this.firstActivityTag = firstActivityTag;
        this.secondActivityTag = secondActivityTag;
    }
    /**
     * Generates the XML string, including the two activity tags.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("First_Activity_Tag", this.firstActivityTag));
        xml.push(this.s(ident + 1) + this.wapperXml("Second_Activity_Tag", this.secondActivityTag));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = FirstSecondActivityTag;
