"use strict";
// src/models/ConstraintMinDaysBetweenActivities.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const NumberOfActivities_1 = __importDefault(require("./NumberOfActivities"));
/**
 * Represents the ConstraintMinDaysBetweenActivities constraint in FET.
 * Ensures a minimum number of days between a set of activities.
 */
class ConstraintMinDaysBetweenActivities extends NumberOfActivities_1.default {
    /**
     * Creates an instance of ConstraintMinDaysBetweenActivities.
     * @param activitiesId An array of activity IDs.
     * @param minDays The minimum number of days (defaults to 1).
     * @param consecutiveIfSameDay Whether activities must be consecutive if on the same day (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(activitiesId = [], minDays = 1, consecutiveIfSameDay = true, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintMinDaysBetweenActivities", activitiesId, weightPercentage, active, comments);
        this.minDays = minDays;
        this.consecutiveIfSameDay = consecutiveIfSameDay;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("MinDays", this.minDays));
        xml.push(this.s(ident + 1) + this.wapperXml("Consecutive_If_Same_Day", this.consecutiveIfSameDay));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintMinDaysBetweenActivities;
