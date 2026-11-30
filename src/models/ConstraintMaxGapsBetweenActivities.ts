// src/models/ConstraintMaxGapsBetweenActivities.ts

import NumberOfActivities from './NumberOfActivities';

/**
 * Represents the ConstraintMaxGapsBetweenActivities constraint in FET.
 * Limits the maximum number of gaps between a set of activities on the same day.
 */
class ConstraintMaxGapsBetweenActivities extends NumberOfActivities {
    maxGaps: number;

    /**
     * Creates an instance of ConstraintMaxGapsBetweenActivities.
     * @param activitiesId An array of activity IDs.
     * @param maxGaps The maximum number of gaps (defaults to 1).
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        activitiesId: string[] = [],
        maxGaps: number = 1,
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = ""
    ) {
        super("ConstraintMaxGapsBetweenActivities", activitiesId, weightPercentage, active, comments);
        this.maxGaps = maxGaps;
    }

    /**
     * Generates the XML string for the constraint.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("MaxGaps", this.maxGaps));
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default ConstraintMaxGapsBetweenActivities;