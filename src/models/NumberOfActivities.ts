// src/models/NumberOfActivities.ts

import TimeConstraint from './TimeConstraint';

/**
 * Base class for time constraints that apply to a set of activities.
 * Adds the activitiesId property (an array of activity IDs).
 */
class NumberOfActivities extends TimeConstraint {
    activitiesId: string[];

    /**
     * Creates an instance of NumberOfActivities.
     * @param xmlTag The name of the XML tag.
     * @param activitiesId An array of activity IDs.
     * @param weightPercentage The weight percentage (defaults to 100).
     * @param active Whether the constraint is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(
        xmlTag: string,
        activitiesId: string[] = [],
        weightPercentage: number = 100,
        active: boolean = true,
        comments: string = "",
        multLine: boolean = true
    ) {
        super(xmlTag, weightPercentage, active, comments, multLine);
        this.activitiesId = activitiesId;
    }

    /**
     * Generates the XML string, including the number of activities and each activity ID.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.s(ident + 1) + this.wapperXml("Number_of_Activities", this.activitiesId.length));
        for (const id of this.activitiesId) {
            xml.push(this.s(ident + 1) + this.wapperXml("Activity_Id", id));
        }
        for (const e of extras) {
            xml.push(e);
        }
        return super.getXML(xml, ident);
    }
}

export default NumberOfActivities;
