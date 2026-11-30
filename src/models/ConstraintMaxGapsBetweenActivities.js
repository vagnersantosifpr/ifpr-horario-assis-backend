"use strict";
// src/models/ConstraintMaxGapsBetweenActivities.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const NumberOfActivities_1 = __importDefault(require("./NumberOfActivities"));
/**
 * Represents the ConstraintMaxGapsBetweenActivities constraint in FET.
 * Limits the maximum number of gaps between a set of activities on the same day.
 */
class ConstraintMaxGapsBetweenActivities extends NumberOfActivities_1.default {
    /**
     * Creates an instance of ConstraintMaxGapsBetweenActivities.
     * @param activitiesId An array of activity IDs.
     * @param maxGaps The maximum number of gaps (defaults to 1).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(activitiesId = [], maxGaps = 1, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintMaxGapsBetweenActivities", activitiesId, weightPercentage, active, comments);
        this.maxGaps = maxGaps;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("MaxGaps", this.maxGaps));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintMaxGapsBetweenActivities;
