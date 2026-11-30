"use strict";
// src/models/ConstraintActivitiesSameStartingDay.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const NumberOfActivities_1 = __importDefault(require("./NumberOfActivities"));
/**
 * Represents the ConstraintActivitiesSameStartingDay constraint in FET.
 * Forces a set of activities to start on the same day.
 */
class ConstraintActivitiesSameStartingDay extends NumberOfActivities_1.default {
    /**
     * Creates an instance of ConstraintActivitiesSameStartingDay.
     * @param activitiesId An array of activity IDs.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(activitiesId = [], weightPercentage = 100, active = true, comments = "") {
        super("ConstraintActivitiesSameStartingDay", activitiesId, weightPercentage, active, comments);
    }
    /**
     * Generates the XML string for the constraint.
     * Inherits activitiesId from NumberOfActivities and base properties from TimeConstraint.
     * @param extras Additional XML content strings (not typically used for this constraint).
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        // This constraint has no specific properties beyond the base and activitiesId
        return super.getXML(extras, ident);
    }
}
exports.default = ConstraintActivitiesSameStartingDay;
