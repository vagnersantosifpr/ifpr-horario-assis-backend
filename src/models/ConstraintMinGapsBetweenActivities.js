"use strict";
// src/models/ConstraintMinGapsBetweenActivities.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const NumberOfActivities_1 = __importDefault(require("./NumberOfActivities"));
/**
 * Represents the ConstraintMinGapsBetweenActivities constraint in FET.
 * Ensures a minimum number of gaps between a set of activities on the same day.
 */
class ConstraintMinGapsBetweenActivities extends NumberOfActivities_1.default {
    /**
     * Creates an instance of ConstraintMinGapsBetweenActivities.
     * @param activitiesId An array of activity IDs.
     * @param minGaps The minimum number of gaps (defaults to 1).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(activitiesId = [], minGaps = 1, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super("ConstraintMinGapsBetweenActivities", activitiesId, weightPercentage, active, comments, multLine);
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
exports.default = ConstraintMinGapsBetweenActivities;
