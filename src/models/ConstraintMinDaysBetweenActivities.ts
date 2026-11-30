// src/models/ConstraintMinDaysBetweenActivities.ts

import NumberOfActivities from './NumberOfActivities';

/**
 * Represents the ConstraintMinDaysBetweenActivities constraint in FET.
 * Ensures a minimum number of days between a set of activities.
 */
class ConstraintMinDaysBetweenActivities extends NumberOfActivities {
    minDays: number;
    consecutiveIfSameDay: boolean;

    /**
     * Creates an instance of ConstraintMinDaysBetweenActivities.
     * @param activitiesId An array of activity IDs.
     * @param minDays The minimum number of days (defaults to 1).
     * @param consecutiveIfSameDay Whether activities must be consecutive if on the same day (defaults to true).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activitiesId: string[] = [],
        minDays: number = 1,
        consecutiveIfSameDay: boolean = true,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintMinDaysBetweenActivities", activitiesId, weightPercentage, active, comments);
        this.minDays = minDays;
        this.consecutiveIfSameDay = consecutiveIfSameDay;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("MinDays", this.minDays));
        xml.push(this.s(ident + 1) + this.wapperXml("Consecutive_If_Same_Day", this.consecutiveIfSameDay));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintMinDaysBetweenActivities;