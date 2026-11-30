"use strict";
// src/models/ConstraintTwoActivitiesOrderedIfSameDay.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const FirstSecondActivityId_1 = __importDefault(require("./FirstSecondActivityId"));
/**
 * Represents the ConstraintTwoActivitiesOrderedIfSameDay constraint in FET.
 * Forces the first activity to occur before the second activity *if* they are on the same day.
 */
class ConstraintTwoActivitiesOrderedIfSameDay extends FirstSecondActivityId_1.default {
    /**
     * Creates an instance of ConstraintTwoActivitiesOrderedIfSameDay.
     * @param firstActivityId The ID of the first activity.
     * @param secondActivityId The ID of the second activity.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(firstActivityId, secondActivityId, weightPercentage = 100, active = true, comments = "") {
        // The XML tag name is the class name itself
        super("ConstraintTwoActivitiesOrderedIfSameDay", firstActivityId, secondActivityId, weightPercentage, active, comments);
    }
    /**
     * Generates the XML string for the constraint.
     * Inherits activity IDs from FirstSecondActivityId and base properties from TimeConstraint.
     * @param extras Additional XML content strings (not typically used for this constraint).
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        // This constraint has no specific properties beyond the base and activity IDs
        return super.getXML(extras, ident);
    }
}
exports.default = ConstraintTwoActivitiesOrderedIfSameDay;
