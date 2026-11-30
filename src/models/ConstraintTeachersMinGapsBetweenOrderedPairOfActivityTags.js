"use strict";
// src/models/ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const FirstSecondActivityTag_1 = __importDefault(require("./FirstSecondActivityTag"));
/**
 * Represents the ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags constraint in FET.
 * Ensures a minimum number of gaps between activities of two specified tags, in a specific order.
 */
class ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags extends FirstSecondActivityTag_1.default {
    /**
     * Creates an instance of ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags.
     * @param firstActivityTag The name of the first activity tag.
     * @param secondActivityTag The name of the second activity tag.
     * @param minGaps The minimum number of gaps.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(firstActivityTag, secondActivityTag, minGaps, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags", firstActivityTag, secondActivityTag, weightPercentage, active, comments); // Note: multLine defaults to true
        this.minGaps = minGaps;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("MinGaps", this.minGaps));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags;
