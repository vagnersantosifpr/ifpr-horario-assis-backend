// src/models/ConstraintActivitiesMaxHourlySpan.ts

import NumberOfActivities from './NumberOfActivities';

/**
 * Represents the ConstraintActivitiesMaxHourlySpan constraint in FET.
 * Limits the maximum hourly span (difference between start of first and end of last activity) for a set of activities on the same day.
 */
class ConstraintActivitiesMaxHourlySpan extends NumberOfActivities {
    maxHourlySpan: number;

    /**
     * Creates an instance of ConstraintActivitiesMaxHourlySpan.
     * @param activitiesId An array of activity IDs.
     * @param maxHourlySpan The maximum hourly span (defaults to 1).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activitiesId: string[] = [],
        maxHourlySpan: number = 1,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintActivitiesMaxHourlySpan", activitiesId, weightPercentage, active, comments);
        this.maxHourlySpan = maxHourlySpan;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("MaxHourlySpan", this.maxHourlySpan));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintActivitiesMaxHourlySpan;
