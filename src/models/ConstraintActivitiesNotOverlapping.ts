// src/models/ConstraintActivitiesNotOverlapping.ts

import NumberOfActivities from './NumberOfActivities';

/**
 * Represents the ConstraintActivitiesNotOverlapping constraint in FET.
 * Ensures that a set of activities do not overlap in time.
 */
class ConstraintActivitiesNotOverlapping extends NumberOfActivities {
    /**
     * Creates an instance of ConstraintActivitiesNotOverlapping.
     * @param activitiesId An array of activity IDs.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        activitiesId: string[] = [],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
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
    getXML(extras: string[] = [], ident: number = 0): string {
        // This constraint has no specific properties beyond the base and activitiesId
        return super.getXML(extras, ident);
    }
}

export default ConstraintActivitiesNotOverlapping;