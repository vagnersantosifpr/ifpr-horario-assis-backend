"use strict";
// src/models/TimeConstraint.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Constraint_1 = __importDefault(require("./Constraint"));
/**
 * Base class for time-related constraints.
 * Currently just inherits from Constraint, but serves as a semantic marker.
 */
class TimeConstraint extends Constraint_1.default {
    /**
     * Creates an instance of TimeConstraint.
     * @param xmlTag The name of the XML tag.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag, weightPercentage = 100, active = true, comments = "", multLine = true) {
        super(xmlTag, weightPercentage, active, comments, multLine);
    }
}
exports.default = TimeConstraint;
