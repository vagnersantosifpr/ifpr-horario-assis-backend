// src/models/ConstraintActivitiesSameStartingDay.ts

import NumberOfActivities from './NumberOfActivities';

/**
 * Represents the ConstraintActivitiesSameStartingDay constraint in FET.
 * Forces a set of activities to start on the same day.
 */
class ConstraintActivitiesSameStartingDay extends NumberOfActivities {
    /**
     * Creates an instance of ConstraintActivitiesSameStartingDay.
     * @param activitiesId An array of activity IDs.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activitiesId: string[] = [],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintActivitiesSameStartingDay", activitiesId, weightPercentage, active, comments);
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

export default ConstraintActivitiesSameStartingDay;