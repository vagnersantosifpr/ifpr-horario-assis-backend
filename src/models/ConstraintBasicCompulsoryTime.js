"use strict";
// src/models/ConstraintBasicCompulsoryTime.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const TimeConstraint_1 = __importDefault(require("./TimeConstraint"));
/**
 * Represents the ConstraintBasicCompulsoryTime constraint in FET.
 * Forces all activities to be placed.
 */
class ConstraintBasicCompulsoryTime extends TimeConstraint_1.default {
    /**
     * Creates an instance of ConstraintBasicCompulsoryTime.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(weightPercentage = 100, active = true, comments = "") {
        // The XML tag name is the class name itself
        super("ConstraintBasicCompulsoryTime", weightPercentage, active, comments);
    }
    /**
     * Generates the XML string for the constraint.
     * Inherits most of the structure from TimeConstraint.
     * @param extras Additional XML content strings (not typically used for this constraint).
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        // This constraint has no specific properties beyond the base ones
        return super.getXML(extras, ident);
    }
}
exports.default = ConstraintBasicCompulsoryTime;
