"use strict";
// src/models/SpaceConstraints.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Constraint_1 = __importDefault(require("./Constraint"));
/**
 * Base class for space-related constraints (rooms).
 * Currently just inherits from Constraint, but serves as a semantic marker.
 */
class SpaceConstraints extends Constraint_1.default {
    /**
     * Creates an instance of SpaceConstraints.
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
exports.default = SpaceConstraints;
