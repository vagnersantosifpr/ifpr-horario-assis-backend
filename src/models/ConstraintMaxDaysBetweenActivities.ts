// src/models/ConstraintMaxDaysBetweenActivities.ts

import NumberOfActivities from './NumberOfActivities';

/**
 * Represents the ConstraintMaxDaysBetweenActivities constraint in FET.
 * Limits the maximum number of days between a set of activities.
 */
class ConstraintMaxDaysBetweenActivities extends NumberOfActivities {
    maxDays: number;

    /**
     * Creates an instance of ConstraintMaxDaysBetweenActivities.
     * @param activitiesId An array of activity IDs.
     * @param maxDays The maximum number of days (defaults to 1).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activitiesId: string[] = [],
        maxDays: number = 1,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintMaxDaysBetweenActivities", activitiesId, weightPercentage, active, comments);
        this.maxDays = maxDays;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("MaxDays", this.maxDays));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintMaxDaysBetweenActivities;