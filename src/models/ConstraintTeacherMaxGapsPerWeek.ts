// src/models/ConstraintTeacherMaxGapsPerWeek.ts

import TeacherMax from './TeacherMax';

/**
 * Represents the ConstraintTeacherMaxGapsPerWeek constraint in FET.
 * Limits the maximum number of gaps per week for a specific teacher.
 */
class ConstraintTeacherMaxGapsPerWeek extends TeacherMax {
    /**
     * Creates an instance of ConstraintTeacherMaxGapsPerWeek.
     * @param teacher The name of the teacher.
     * @param max The maximum number of gaps per week.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        teacher: string,
        max: number,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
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
    getXML(extras: string[] = [], ident: number = 0): string {
        // This constraint has no specific properties beyond the base and teacher/max
        return super.getXML(extras, ident);
    }
}

export default ConstraintTeacherMaxGapsPerWeek;