"use strict";
// src/models/ConstraintTeacherMaxGapsPerWeek.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const TeacherMax_1 = __importDefault(require("./TeacherMax"));
/**
 * Represents the ConstraintTeacherMaxGapsPerWeek constraint in FET.
 * Limits the maximum number of gaps per week for a specific teacher.
 */
class ConstraintTeacherMaxGapsPerWeek extends TeacherMax_1.default {
    /**
     * Creates an instance of ConstraintTeacherMaxGapsPerWeek.
     * @param teacher The name of the teacher.
     * @param max The maximum number of gaps per week.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(teacher, max, weightPercentage = 100, active = true, comments = "") {
        // Use "Teacher_Name" and "Max_Gaps" as the XML tag names for properties
        super("ConstraintTeacherMaxGapsPerWeek", teacher, max, "Teacher_Name", "Max_Gaps", weightPercentage, active, comments);
    }
    /**
     * Generates the XML string for the constraint.
     * Inherits teacher and max properties with custom tags from TeacherMax.
     * @param extras Additional XML content strings (not typically used for this constraint).
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        // This constraint has no specific properties beyond the base and teacher/max
        return super.getXML(extras, ident);
    }
}
exports.default = ConstraintTeacherMaxGapsPerWeek;
