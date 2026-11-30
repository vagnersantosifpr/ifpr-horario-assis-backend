"use strict";
// src/models/ConstraintActivitiesNotOverlapping.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const NumberOfActivities_1 = __importDefault(require("./NumberOfActivities"));
/**
 * Represents the ConstraintActivitiesNotOverlapping constraint in FET.
 * Ensures that a set of activities do not overlap in time.
 */
class ConstraintActivitiesNotOverlapping extends NumberOfActivities_1.default {
    /**
     * Creates an instance of ConstraintActivitiesNotOverlapping.
     * @param activitiesId An array of activity IDs.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(activitiesId = [], weightPercentage = 100, active = true, comments = "", multLine = true) {
        // The XML tag name is the class name itself
        super("ConstraintActivitiesNotOverlapping", activitiesId, weightPercentage, active, comments, multLine);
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
exports.default = ConstraintActivitiesNotOverlapping;
