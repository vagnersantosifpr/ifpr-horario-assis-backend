"use strict";
// src/models/ConstraintMaxDaysBetweenActivities.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const NumberOfActivities_1 = __importDefault(require("./NumberOfActivities"));
/**
 * Represents the ConstraintMaxDaysBetweenActivities constraint in FET.
 * Limits the maximum number of days between a set of activities.
 */
class ConstraintMaxDaysBetweenActivities extends NumberOfActivities_1.default {
    /**
     * Creates an instance of ConstraintMaxDaysBetweenActivities.
     * @param activitiesId An array of activity IDs.
     * @param maxDays The maximum number of days (defaults to 1).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(activitiesId = [], maxDays = 1, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintMaxDaysBetweenActivities", activitiesId, weightPercentage, active, comments);
        this.maxDays = maxDays;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("MaxDays", this.maxDays));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintMaxDaysBetweenActivities;
