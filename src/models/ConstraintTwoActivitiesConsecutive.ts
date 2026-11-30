// src/models/ConstraintTwoActivitiesConsecutive.ts

import FirstSecondActivityId from './FirstSecondActivityId';

/**
 * Represents the ConstraintTwoActivitiesConsecutive constraint in FET.
 * Forces two specific activities to be consecutive (immediately following each other).
 */
class ConstraintTwoActivitiesConsecutive extends FirstSecondActivityId {
    /**
     * Creates an instance of ConstraintTwoActivitiesConsecutive.
     * @param firstActivityId The ID of the first activity.
     * @param secondActivityId The ID of the second activity.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        firstActivityId: string,
        secondActivityId: string,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        // The XML tag name is the class name itself
        super("ConstraintTwoActivitiesConsecutive", firstActivityId, secondActivityId, weightPercentage, active, comments);
    }

    /**
     * Generates the XML string for the constraint.
     * Inherits activity IDs from FirstSecondActivityId and base properties from TimeConstraint.
     * @param extras Additional XML content strings (not typically used for this constraint).
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        // This constraint has no specific properties beyond the base and activity IDs
        return super.getXML(extras, ident);
    }
}

export default ConstraintTwoActivitiesConsecutive;
