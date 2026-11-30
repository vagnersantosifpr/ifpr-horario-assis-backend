"use strict";
// src/models/ConstraintActivitiesMaxHourlySpan.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const NumberOfActivities_1 = __importDefault(require("./NumberOfActivities"));
/**
 * Represents the ConstraintActivitiesMaxHourlySpan constraint in FET.
 * Limits the maximum hourly span (difference between start of first and end of last activity) for a set of activities on the same day.
 */
class ConstraintActivitiesMaxHourlySpan extends NumberOfActivities_1.default {
    /**
     * Creates an instance of ConstraintActivitiesMaxHourlySpan.
     * @param activitiesId An array of activity IDs.
     * @param maxHourlySpan The maximum hourly span (defaults to 1).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(activitiesId = [], maxHourlySpan = 1, weightPercentage = 100, active = true, comments = "") {
        super("ConstraintActivitiesMaxHourlySpan", activitiesId, weightPercentage, active, comments);
        this.maxHourlySpan = maxHourlySpan;
    }
    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        xml.push(this.s(ident + 1) + this.wapperXml("MaxHourlySpan", this.maxHourlySpan));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}
exports.default = ConstraintActivitiesMaxHourlySpan;
