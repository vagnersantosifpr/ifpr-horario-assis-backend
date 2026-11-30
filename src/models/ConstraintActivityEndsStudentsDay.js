"use strict";
// src/models/ConstraintActivityEndsStudentsDay.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const OneActivity_1 = __importDefault(require("./OneActivity"));
/**
 * Represents the ConstraintActivityEndsStudentsDay constraint in FET.
 * Forces a specific activity to be the last one in the day for its students.
 */
class ConstraintActivityEndsStudentsDay extends OneActivity_1.default {
    /**
     * Creates an instance of ConstraintActivityEndsStudentsDay.
     * @param activityId The ID of the activity.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(activityId, weightPercentage = 100, active = true, comments = "") {
        // The XML tag name is the class name itself
        super("ConstraintActivityEndsStudentsDay", activityId, weightPercentage, active, comments);
    }
    /**
     * Generates the XML string for the constraint.
     * Inherits activityId from OneActivity and base properties from TimeConstraint.
     * @param extras Additional XML content strings (not typically used for this constraint).
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        // This constraint has no specific properties beyond the base and activityId
        return super.getXML(extras, ident);
    }
}
exports.default = ConstraintActivityEndsStudentsDay;
