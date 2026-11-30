// src/models/ConstraintActivityEndsStudentsDay.ts

import OneActivity from './OneActivity';

/**
 * Represents the ConstraintActivityEndsStudentsDay constraint in FET.
 * Forces a specific activity to be the last one in the day for its students.
 */
class ConstraintActivityEndsStudentsDay extends OneActivity {
    /**
     * Creates an instance of ConstraintActivityEndsStudentsDay.
     * @param activityId The ID of the activity.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activityId: string,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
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
    getXML(extras: string[] = [], ident: number = 0): string {
        // This constraint has no specific properties beyond the base and activityId
        return super.getXML(extras, ident);
    }
}

export default ConstraintActivityEndsStudentsDay;